/**
 * GET /api/search?q=...&limit=...
 * POST /api/search { q, limit }
 *
 * NL semantic search — Vercel Edge Function
 * Replaces services/api/src/routes/search.ts
 *
 * Without Meilisearch/pgvector bound, intent classification runs via Owl Alpha
 * and returns empty result arrays (the client has mock fallbacks for dev mode).
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from './_lib/openrouter';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SearchIntent = 'literal' | 'vibe' | 'artist' | 'discovery';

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
  intent: SearchIntent;
  results: TrackResult[];
  cached: boolean;
  latencyMs: number;
}

// ---------------------------------------------------------------------------
// Intent prompt
// ---------------------------------------------------------------------------

const SEARCH_INTENT_PROMPT = `Classify the user's music search intent into exactly one of:
  literal   — searching for a specific track, album, or artist by name
  vibe      — describing a feeling, atmosphere, or sound quality
  artist    — asking about a specific artist's work or discography
  discovery — asking for new music to explore

Respond with exactly one word: literal, vibe, artist, or discovery.`;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashQuery(query: string): string {
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    hash = (hash << 5) - hash + query.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function parseIntent(text: string): SearchIntent {
  const lower = text.toLowerCase().trim();
  if (lower.includes('vibe')) return 'vibe';
  if (lower.includes('artist')) return 'artist';
  if (lower.includes('discovery')) return 'discovery';
  return 'literal';
}

async function classifyIntent(query: string): Promise<SearchIntent> {
  const cacheKey = `intent:${hashQuery(query)}`;
  const cached = lruGet<SearchIntent>(cacheKey);
  if (cached) return cached;

  try {
    const text = await callOwl({
      messages: [{ role: 'user', content: query }],
      systemPrompt: SEARCH_INTENT_PROMPT,
      maxTokens: 16,
    });
    const intent = parseIntent(text);
    lruSet(cacheKey, intent);
    return intent;
  } catch {
    return 'literal';
  }
}

// ---------------------------------------------------------------------------
// Meilisearch (optional — graceful degradation when not configured)
// ---------------------------------------------------------------------------

async function searchMeilisearch(query: string, limit: number): Promise<TrackResult[]> {
  const meilisearchUrl = process.env.MEILISEARCH_URL;
  const meilisearchKey = process.env.MEILISEARCH_KEY;
  if (!meilisearchUrl || !meilisearchKey) return [];

  try {
    const response = await fetch(`${meilisearchUrl}/indexes/tracks/search`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${meilisearchKey}`,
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
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const start = Date.now();
  let q: string;
  let limit: number;

  if (req.method === 'GET') {
    const url = new URL(req.url);
    q = url.searchParams.get('q') ?? '';
    limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') ?? '20')));
  } else if (req.method === 'POST') {
    let body: { q?: string; limit?: number };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return errorResponse('Invalid JSON body', 400);
    }
    q = body.q ?? '';
    limit = Math.min(50, Math.max(1, Number(body.limit ?? 20)));
  } else {
    return errorResponse('Method not allowed', 405);
  }

  if (!q || q.trim().length === 0) {
    return errorResponse('q is required', 400);
  }
  if (q.length > 500) {
    return errorResponse('q must be 500 chars or less', 400);
  }

  const trimmed = q.trim();
  const resultCacheKey = `search:${hashQuery(trimmed)}:${limit}`;

  // Check in-memory cache
  const cachedResult = lruGet<SearchResponse>(resultCacheKey);
  if (cachedResult) {
    return jsonResponse({ ...cachedResult, cached: true, latencyMs: Date.now() - start });
  }

  // Run intent + meilisearch in parallel
  const [intent, meilisearchResults] = await Promise.all([
    classifyIntent(trimmed),
    searchMeilisearch(trimmed, limit),
  ]);

  // For vibe/discovery intent we'd call CLAP pgvector — not available here,
  // so vibe results will be empty until DATABASE_URL + MODAL_API_TOKEN are set.
  const results = meilisearchResults.slice(0, limit);

  const response: SearchResponse = {
    query: trimmed,
    intent,
    results,
    cached: false,
    latencyMs: Date.now() - start,
  };

  lruSet(resultCacheKey, response);
  return jsonResponse(response);
}
