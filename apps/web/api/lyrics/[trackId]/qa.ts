/**
 * POST /api/lyrics/[trackId]/qa
 *
 * Lyrics Q&A — Vercel Edge Function.
 * Replaces services/api/src/routes/lyrics.ts (the POST /:track_id/qa handler).
 *
 * Body: { question: string, lineRef?: string }
 * Returns: { answer: string, cached: boolean }
 *
 * The track ID comes from the URL path segment ([trackId] → Vercel dynamic route).
 * Without DATABASE_URL the route answers using only the question (no lyrics context)
 * and degrades gracefully.
 *
 * Cache: in-memory LRU per (trackId, questionHash) — permanent within the
 * edge isolate's lifetime.
 */

export const config = { runtime: 'edge' };

import { getEnv } from '../../_lib/env';
import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from '../../_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from '../../_lib/timeout';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashQuestion(q: string): string {
  let hash = 0;
  for (let i = 0; i < q.length; i++) {
    hash = (hash << 5) - hash + q.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  const start = Date.now();

  try {

  // Extract trackId from URL path: /api/lyrics/<trackId>/qa
  const pathParts = new URL(req.url).pathname.split('/').filter(Boolean);
  // pathParts example: ['api', 'lyrics', '<trackId>', 'qa']
  const trackId = pathParts[pathParts.length - 2] ?? '';
  if (!trackId || trackId === 'lyrics') {
    return errorResponse('trackId missing from URL path', 400);
  }

  let body: { question?: unknown; lineRef?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question || question.length === 0 || question.length > 500) {
    return errorResponse('question must be 1-500 chars', 400);
  }

  const lineRef = typeof body.lineRef === 'string' ? body.lineRef.trim() : undefined;

  const env = getEnv();
  const qHash = hashQuestion(question + (lineRef ?? ''));
  const cacheKey = `lyric-qa:${trackId}:${qHash}`;

  // In-memory cache
  const cached = lruGet<string>(cacheKey);
  if (cached) {
    return jsonResponse({ answer: cached, cached: true });
  }

  // Build system prompt
  const systemPrompt = `You are a music lyric expert. Answer questions about song lyrics with depth and accuracy.
You draw on music history, cultural context, and literary analysis. Be specific and cite line references when relevant.
Keep answers to 2-4 sentences unless complexity demands more.`;

  // Build user message — without DB we have no lyrics, so we answer from knowledge
  const userContent = lineRef
    ? `The user is asking about this lyric: "${lineRef}"\n\nQuestion: ${question}\n\n(Note: Full lyrics not available — answer from your knowledge of this track.)`
    : `Track ID: ${trackId}\n\nQuestion: ${question}\n\n(Answer from your knowledge of this track.)`;

  let answer: string;
  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: userContent }],
        systemPrompt,
        maxTokens: 512,
      }),
      BUDGET_LLM_MS,
    );
    answer = text.trim();
    if (!answer) throw new Error('empty completion');
  } catch {
    answer = "I couldn't retrieve an answer for this track right now — try again in a moment.";
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  lruSet(cacheKey, answer);
  return jsonResponse({ answer, cached: false });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/lyrics/qa failed: ${message}`, 500);
  }
}
