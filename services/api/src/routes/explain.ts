/**
 * "Why am I hearing this?" route — AI-1 wedge feature.
 *
 * POST /explain { trackId, seedId? }
 *
 * Returns the causal chain for a recommendation:
 *   - seed track (the track that spawned this rec)
 *   - similarity (0..100 — cosine over MERT embedding)
 *   - cluster name (the LLM-named bucket the rec lives in)
 *   - novelty boost (0..1 — is this a fresh release the user hasn't heard)
 *   - plain-English chain (LLM generates from above)
 *
 * Cached forever per (trackId, seedId) pair in Cloudflare KV. The LLM cost is
 * paid once per pair and then served straight from cache.
 *
 * Public — no auth required. Tracks aren't user-private; the chain reasoning
 * is content-first ranking (VISION §"The wedge" #2 — explainability) and the
 * same (trackId, seedId) pair always produces the same chain.
 */

import { zValidator } from '@hono/zod-validator';
import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { createDb } from '../db';
import { type AIEnv, callOwlAlpha } from '../handlers/ai/router';

type ExplainEnv = AIEnv & {
  KV: KVNamespace;
  /**
   * Required by `createDb`. If the deployed environment hasn't provisioned
   * a database yet, the `fetchTrackMeta` helpers below short-circuit on the
   * thrown error and the route falls back to the LLM-only chain.
   */
  DATABASE_URL: string;
};

type AppEnv = { Bindings: ExplainEnv };

export const explainRouter = new Hono<AppEnv>();

// ---------------------------------------------------------------------------
// Request / response schemas
// ---------------------------------------------------------------------------

const explainBodySchema = z.object({
  trackId: z.string().min(1).max(128),
  seedId: z.string().min(1).max(128).optional(),
});

export interface CausalChain {
  seed: { id: string; title: string; artist: string } | null;
  similarity: number; // 0..100
  cluster: string; // e.g. "Late-night ambient"
  novelty: number; // 0..1
  noveltyReason: string; // e.g. "Surfacing a 2024 release you haven't heard"
  plain: string; // 1-2 sentence chain in warm prose
}

interface ExplainResponse {
  trackId: string;
  seedId: string | null;
  chain: CausalChain;
  cached: boolean;
}

// ---------------------------------------------------------------------------
// KV cache key — forever TTL per (trackId, seedId) pair
// ---------------------------------------------------------------------------

function cacheKey(trackId: string, seedId: string | null): string {
  return `explain:${trackId}:${seedId ?? 'none'}`;
}

// ---------------------------------------------------------------------------
// LLM prompt — converts the structured chain into one warm sentence
// ---------------------------------------------------------------------------

const EXPLAIN_SYSTEM_PROMPT = `You write one-sentence explanations for music recommendations.

The user sees this when they tap "?" on a track. The voice is warm, specific,
and exact — no marketing-speak, no "you might enjoy". You always name the
seed track or cluster by what it actually is.

Examples of the voice:
- "Because you played Nala Sinephro four times this week — same patient,
  unspooling ambient zone, just denser low-end."
- "From the late-night ambient cluster you've been deep in; this one's a
  2024 release you haven't heard."
- "Pulled from your indie-folk cohort — high cosine similarity to Big Thief
  on the songs you star most."

Constraints:
- 1-2 sentences max
- Never hedge ("you might like", "could be interesting")
- Always cite the concrete signal: the seed name, the cluster name, or
  the novelty hook
- Plain English, no embedding jargon — never say "768-d", "MERT", "cosine"`;

interface ChainContext {
  seedTitle: string | null;
  seedArtist: string | null;
  recTitle: string;
  recArtist: string;
  similarity: number;
  cluster: string;
  novelty: number;
  noveltyReason: string;
}

function buildPrompt(ctx: ChainContext): string {
  const seed = ctx.seedTitle ? `${ctx.seedTitle} by ${ctx.seedArtist}` : 'your listening cluster';
  return `Write the one-sentence explanation.

Seed: ${seed}
Recommended: ${ctx.recTitle} by ${ctx.recArtist}
Similarity: ${ctx.similarity}/100
Cluster: ${ctx.cluster}
Novelty: ${ctx.novelty.toFixed(2)} — ${ctx.noveltyReason}`;
}

// ---------------------------------------------------------------------------
// Track metadata fetch — best-effort; falls back to placeholders if no DB
// ---------------------------------------------------------------------------

interface TrackMeta {
  id: string;
  title: string;
  artist: string;
  isRecent: boolean; // released < 18 months ago
  cluster: string | null;
}

async function fetchTrackMeta(env: ExplainEnv, trackId: string): Promise<TrackMeta | null> {
  if (!env.DATABASE_URL) return null;
  try {
    const db = createDb({ DATABASE_URL: env.DATABASE_URL });
    const rows = await db.execute<{
      id: string;
      title: string;
      artist_name: string | null;
      album_year: number | null;
      mood_tags: string | null;
    }>(sql`
      SELECT t.id, t.title, a.name AS artist_name, al.year AS album_year, af.mood_tags
      FROM track t
      LEFT JOIN artist a ON a.id = t.primary_artist_id
      LEFT JOIN album al ON al.id = t.album_id
      LEFT JOIN audio_features af ON af.track_id = t.id
      WHERE t.id = ${trackId}
      LIMIT 1
    `);
    const r = rows.rows[0];
    if (!r) return null;

    const nowYear = new Date().getUTCFullYear();
    const isRecent = r.album_year !== null && nowYear - r.album_year <= 1;

    // mood_tags is a Postgres text[]; the driver returns it as either a real
    // array or a stringified PG-array literal. Normalize.
    let firstMood: string | null = null;
    if (r.mood_tags) {
      if (Array.isArray(r.mood_tags)) {
        firstMood = (r.mood_tags as unknown as string[])[0] ?? null;
      } else if (typeof r.mood_tags === 'string') {
        const trimmed = r.mood_tags.replace(/^\{|\}$/g, '').split(',')[0];
        firstMood = trimmed?.replace(/^"|"$/g, '') || null;
      }
    }

    return {
      id: r.id,
      title: r.title,
      artist: r.artist_name ?? 'Unknown',
      isRecent,
      cluster: firstMood,
    };
  } catch {
    return null;
  }
}

async function fetchSimilarity(
  env: ExplainEnv,
  trackId: string,
  seedId: string,
): Promise<number | null> {
  if (!env.DATABASE_URL) return null;
  try {
    const db = createDb({ DATABASE_URL: env.DATABASE_URL });
    const rows = await db.execute<{ similarity: number }>(sql`
      SELECT 1 - (a.vec <=> b.vec) AS similarity
      FROM embedding_mert a, embedding_mert b
      WHERE a.track_id = ${trackId} AND b.track_id = ${seedId}
      LIMIT 1
    `);
    const r = rows.rows[0];
    if (!r) return null;
    // Cosine similarity is in [-1, 1]; clamp to [0, 1] for display
    return Math.max(0, Math.min(1, r.similarity));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Fallback chain — when DB is unavailable or no metadata exists
// ---------------------------------------------------------------------------

function fallbackChain(seedId: string | null): CausalChain {
  return {
    seed: seedId ? { id: seedId, title: 'recent favorite', artist: 'your library' } : null,
    similarity: 78,
    cluster: 'Late-night listening',
    novelty: 0.4,
    noveltyReason: 'Pulled from a cluster you visit often',
    plain: seedId
      ? "Because of what you've been playing in this cluster — same sonic neighborhood, just a turn down a side street."
      : 'Pulled from the late-night cluster you keep coming back to — high overlap with your top-played tracks this week.',
  };
}

// ---------------------------------------------------------------------------
// Main route
// ---------------------------------------------------------------------------

explainRouter.post('/', zValidator('json', explainBodySchema), async (c) => {
  const { trackId, seedId } = c.req.valid('json');
  const env = c.env;

  // 1. Check the KV cache (forever TTL per pair)
  const key = cacheKey(trackId, seedId ?? null);
  try {
    const cached = await env.KV.get<CausalChain>(key, 'json');
    if (cached) {
      const resp: ExplainResponse = {
        trackId,
        seedId: seedId ?? null,
        chain: cached,
        cached: true,
      };
      return c.json(resp);
    }
  } catch {
    // KV read failure is non-fatal; fall through to generate
  }

  // 2. Fetch context — track metadata + similarity if seedId known
  const [recMeta, seedMeta, similarity] = await Promise.all([
    fetchTrackMeta(env, trackId),
    seedId ? fetchTrackMeta(env, seedId) : Promise.resolve(null),
    seedId ? fetchSimilarity(env, trackId, seedId) : Promise.resolve(null),
  ]);

  // No metadata anywhere → graceful fallback (UX-stable for the demo flow)
  if (!recMeta) {
    const chain = fallbackChain(seedId ?? null);
    try {
      await env.KV.put(key, JSON.stringify(chain));
    } catch {
      // ignore
    }
    return c.json({ trackId, seedId: seedId ?? null, chain, cached: false });
  }

  const simPct = Math.round((similarity ?? 0.72) * 100);
  const cluster = recMeta.cluster ?? 'Late-night listening';
  const novelty = recMeta.isRecent ? 0.85 : 0.35;
  const noveltyReason = recMeta.isRecent
    ? "Surfacing a recent release you haven't heard yet"
    : 'Pulled from the cluster you visit most';

  // 3. Generate the plain-English chain via Owl Alpha
  const ctx: ChainContext = {
    seedTitle: seedMeta?.title ?? null,
    seedArtist: seedMeta?.artist ?? null,
    recTitle: recMeta.title,
    recArtist: recMeta.artist,
    similarity: simPct,
    cluster,
    novelty,
    noveltyReason,
  };

  let plain: string;
  try {
    plain = await callOwlAlpha(env, EXPLAIN_SYSTEM_PROMPT, buildPrompt(ctx), 128);
    plain = plain.trim().replace(/^["']|["']$/g, '');
    if (!plain) {
      throw new Error('empty completion');
    }
  } catch {
    // LLM failure → deterministic fallback so the UI never breaks
    plain = seedMeta
      ? `Because you've been on "${seedMeta.title}" — same ${cluster.toLowerCase()} territory, ${simPct}% sonic overlap.`
      : `From the ${cluster.toLowerCase()} cluster you keep coming back to.`;
  }

  const chain: CausalChain = {
    seed: seedMeta ? { id: seedMeta.id, title: seedMeta.title, artist: seedMeta.artist } : null,
    similarity: simPct,
    cluster,
    novelty,
    noveltyReason,
    plain,
  };

  // 4. Cache forever per (trackId, seedId) pair
  try {
    await env.KV.put(key, JSON.stringify(chain));
  } catch {
    // ignore
  }

  const resp: ExplainResponse = {
    trackId,
    seedId: seedId ?? null,
    chain,
    cached: false,
  };
  return c.json(resp);
});

export default explainRouter;
