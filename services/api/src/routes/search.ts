/**
 * NL Search endpoint — ARCHITECTURE.md §5.4
 *
 * Strategy:
 * 1. Hash the query → check Cloudflare KV cache (24h TTL)
 * 2. Run Meilisearch for literal text hits (fast, parallel)
 * 3. Run Haiku 4.5 intent classifier in parallel
 * 4. If intent = vibe → also run CLAP cross-modal retrieval
 * 5. Merge results; write to KV; return
 *
 * p95 latency target: <300ms for literal queries, <800ms for vibe queries
 */

import { zValidator } from '@hono/zod-validator';
import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { createDb } from '../db';
import { SEARCH_INTENT_PROMPT } from '../handlers/ai/prompts/search-intent';
import { type AIEnv, callClaude, callOwlAlpha } from '../handlers/ai/router';

type SearchEnv = AIEnv & {
  KV: KVNamespace;
  MEILISEARCH_URL?: string;
  MEILISEARCH_KEY?: string;
  DATABASE_URL: string;
  MODAL_API_URL?: string;
  MODAL_API_TOKEN?: string;
};

type AppEnv = { Bindings: SearchEnv };

export const searchRouter = new Hono<AppEnv>();

// ---------------------------------------------------------------------------
// Request / response schemas
// ---------------------------------------------------------------------------

const searchQuerySchema = z.object({
  q: z.string().min(1).max(500),
  limit: z.coerce.number().min(1).max(50).default(20),
  providers: z.string().optional(), // comma-sep list of provider IDs
});

interface TrackResult {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  providerId: string;
  score: number;
  isVibeMatch?: boolean;
}

interface SearchResponse {
  query: string;
  intent: 'literal' | 'vibe' | 'artist' | 'discovery';
  results: TrackResult[];
  cached: boolean;
  latencyMs: number;
}

// ---------------------------------------------------------------------------
// Intent classification prompt (Haiku 4.5 / Owl Alpha)
// ---------------------------------------------------------------------------

const INTENT_CACHE_KEY_PREFIX = 'intent:';

async function classifyIntent(
  env: SearchEnv,
  query: string,
): Promise<'literal' | 'vibe' | 'artist' | 'discovery'> {
  // Check KV cache for this query's intent (24h TTL)
  const cacheKey = `${INTENT_CACHE_KEY_PREFIX}${hashQuery(query)}`;
  const cached = await env.KV.get<'literal' | 'vibe' | 'artist' | 'discovery'>(cacheKey, 'json');
  if (cached) return cached;

  let intentText: string;

  try {
    // Use Owl Alpha first (free tier) for simple intent classification
    intentText = await callOwlAlpha(env, SEARCH_INTENT_PROMPT, query, 64);
  } catch {
    // Fallback to Haiku 4.5
    const result = await callClaude(env, {
      tier: 'reactive',
      feature: 'nl_search_intent',
      systemPrompt: SEARCH_INTENT_PROMPT,
      messages: [{ role: 'user', content: query }],
      maxTokens: 64,
      cacheStrategy: 'system',
    });
    intentText = result.text;
  }

  const intent = parseIntent(intentText.toLowerCase().trim());
  await env.KV.put(cacheKey, JSON.stringify(intent), { expirationTtl: 86400 });
  return intent;
}

function parseIntent(text: string): 'literal' | 'vibe' | 'artist' | 'discovery' {
  if (text.includes('vibe')) return 'vibe';
  if (text.includes('artist')) return 'artist';
  if (text.includes('discovery')) return 'discovery';
  return 'literal';
}

// ---------------------------------------------------------------------------
// Query hashing for KV cache keys
// ---------------------------------------------------------------------------

function hashQuery(query: string): string {
  // Simple deterministic hash — not crypto-secure but sufficient for caching
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    hash = (hash << 5) - hash + query.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

// ---------------------------------------------------------------------------
// Meilisearch search
// ---------------------------------------------------------------------------

async function searchMeilisearch(
  env: SearchEnv,
  query: string,
  limit: number,
): Promise<TrackResult[]> {
  if (!env.MEILISEARCH_URL || !env.MEILISEARCH_KEY) {
    // Meilisearch not configured — return empty (graceful degradation)
    return [];
  }

  try {
    const response = await fetch(`${env.MEILISEARCH_URL}/indexes/tracks/search`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.MEILISEARCH_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: query, limit }),
    });

    if (!response.ok) return [];

    const data = (await response.json()) as {
      hits: Array<{
        id: string;
        title: string;
        artist: string;
        album?: string;
        artworkUrl?: string;
        providerId: string;
        _rankingScore?: number;
      }>;
    };

    return data.hits.map((h) => ({
      id: h.id,
      title: h.title,
      artist: h.artist,
      album: h.album,
      artworkUrl: h.artworkUrl,
      providerId: h.providerId,
      score: h._rankingScore ?? 0.5,
    }));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// CLAP vibe search — text → 512-d embedding → pgvector ANN
// ---------------------------------------------------------------------------

/**
 * Calls the CLAP Modal `embed_text` function to get a 512-d text embedding,
 * then runs pgvector cosine ANN against embedding_clap to find matching tracks.
 *
 * Falls back to empty array if MODAL_API_TOKEN or DATABASE_URL is unset.
 */
async function searchVibeClap(
  env: SearchEnv,
  query: string,
  limit: number,
): Promise<TrackResult[]> {
  if (!env.MODAL_API_TOKEN || !env.DATABASE_URL) return [];

  // 1. Embed the text query via CLAP Modal endpoint
  let vec: number[];
  try {
    const baseUrl = env.MODAL_API_URL ?? 'https://api.modal.com';
    const embedResp = await fetch(`${baseUrl}/v1/apps/halftone-clap/functions/embed_text/invoke`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.MODAL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ args: [query] }),
    });
    if (!embedResp.ok) return [];
    const payload = (await embedResp.json()) as { result?: number[] };
    vec = payload.result ?? [];
    if (vec.length !== 512) return [];
  } catch {
    return [];
  }

  // 2. pgvector ANN: nearest neighbours in embedding_clap, joined to track
  const pgVec = `[${vec.join(',')}]`;
  try {
    const db = createDb(env);
    const rows = await db.execute<{
      track_id: string;
      title: string;
      artist_name: string;
      album_title: string | null;
      artwork_url: string | null;
      distance: number;
    }>(sql`
      SELECT
        ec.track_id,
        t.title,
        a.name  AS artist_name,
        al.title AS album_title,
        t.artwork_url,
        ec.vec  <=>  ${pgVec}::vector AS distance
      FROM embedding_clap ec
      JOIN track t ON t.id = ec.track_id
      LEFT JOIN artist a ON a.id = t.primary_artist_id
      LEFT JOIN album al ON al.id = t.album_id
      ORDER BY distance ASC
      LIMIT ${limit}
    `);

    return rows.rows.map((r) => ({
      id: r.track_id,
      title: r.title,
      artist: r.artist_name,
      album: r.album_title ?? undefined,
      artworkUrl: r.artwork_url ?? undefined,
      providerId: 'clap',
      score: 1 - r.distance, // cosine distance → similarity
      isVibeMatch: true,
    }));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Main search route
// ---------------------------------------------------------------------------

searchRouter.get('/', zValidator('query', searchQuerySchema), async (c) => {
  const start = Date.now();
  const { q, limit } = c.req.valid('query');
  const env = c.env;

  // Check full-result KV cache first
  const resultCacheKey = `search:${hashQuery(q)}:${limit}`;
  const cachedResult = await env.KV.get<SearchResponse>(resultCacheKey, 'json');
  if (cachedResult) {
    return c.json({ ...cachedResult, cached: true, latencyMs: Date.now() - start });
  }

  // Run Meilisearch + intent classification in parallel
  const [meilisearchResults, intent] = await Promise.all([
    searchMeilisearch(env, q, limit),
    classifyIntent(env, q),
  ]);

  let vibeResults: TrackResult[] = [];
  if (intent === 'vibe' || intent === 'discovery') {
    vibeResults = await searchVibeClap(env, q, Math.min(limit, 10));
    vibeResults = vibeResults.map((r) => ({ ...r, isVibeMatch: true }));
  }

  // Merge: literal results first, then vibe hits (deduplicated)
  const seenIds = new Set(meilisearchResults.map((r) => r.id));
  const uniqueVibeResults = vibeResults.filter((r) => !seenIds.has(r.id));
  const results = [...meilisearchResults, ...uniqueVibeResults].slice(0, limit);

  const response: SearchResponse = {
    query: q,
    intent,
    results,
    cached: false,
    latencyMs: Date.now() - start,
  };

  // Cache for 24h
  await env.KV.put(resultCacheKey, JSON.stringify(response), {
    expirationTtl: 86400,
  });

  return c.json(response);
});

export default searchRouter;
