/**
 * POST /api/explain — "Why am I hearing this?" causal chain
 *
 * Vercel Edge Function — replaces services/api/src/routes/explain.ts
 * KV replaced by in-memory LRU per isolate (best-effort; cold starts re-call the model).
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from './_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CausalChain {
  seed: { id: string; title: string; artist: string } | null;
  similarity: number;
  cluster: string;
  novelty: number;
  noveltyReason: string;
  plain: string;
}

interface ExplainResponse {
  trackId: string;
  seedId: string | null;
  chain: CausalChain;
  cached: boolean;
}

// ---------------------------------------------------------------------------
// Prompt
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

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  const start = Date.now();

  try {
  let body: { trackId?: string; seedId?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const { trackId, seedId } = body;
  if (!trackId || typeof trackId !== 'string' || trackId.length === 0 || trackId.length > 128) {
    return errorResponse('trackId is required (1-128 chars)', 400);
  }
  if (
    seedId !== undefined &&
    (typeof seedId !== 'string' || seedId.length === 0 || seedId.length > 128)
  ) {
    return errorResponse('seedId must be a non-empty string (max 128 chars)', 400);
  }

  const resolvedSeedId = seedId ?? null;
  const cacheKey = `explain:${trackId}:${resolvedSeedId ?? 'none'}`;

  // Check in-memory cache
  const cached = lruGet<CausalChain>(cacheKey);
  if (cached) {
    const resp: ExplainResponse = { trackId, seedId: resolvedSeedId, chain: cached, cached: true };
    return jsonResponse(resp);
  }

  // Build prompt — without DB, use reasonable defaults
  const seed = resolvedSeedId ? `track ${resolvedSeedId}` : 'your listening cluster';
  const prompt = `Write the one-sentence explanation.

Seed: ${seed}
Recommended: track ${trackId}
Similarity: 78/100
Cluster: Late-night listening
Novelty: 0.40 — Pulled from the cluster you visit most`;

  let plain: string;
  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: prompt }],
        systemPrompt: EXPLAIN_SYSTEM_PROMPT,
        maxTokens: 128,
      }),
      BUDGET_LLM_MS,
    );
    plain = text.trim().replace(/^["']|["']$/g, '');
    if (!plain) throw new Error('empty completion');
  } catch {
    plain = resolvedSeedId
      ? `Because of what you've been playing in this cluster — same sonic neighborhood, just a turn down a side street.`
      : 'Pulled from the late-night cluster you keep coming back to.';
  }

  const chain: CausalChain = {
    seed: resolvedSeedId
      ? { id: resolvedSeedId, title: 'recent favorite', artist: 'your library' }
      : null,
    similarity: 78,
    cluster: 'Late-night listening',
    novelty: 0.4,
    noveltyReason: 'Pulled from the cluster you visit most',
    plain,
  };

  lruSet(cacheKey, chain);

  // Hard guard: return 504 if we somehow exceeded total route budget
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  const resp: ExplainResponse = { trackId, seedId: resolvedSeedId, chain, cached: false };
  return jsonResponse(resp);

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/explain failed: ${message}`, 500);
  }
}
