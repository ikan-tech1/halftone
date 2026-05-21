/**
 * GET /api/cards/:track_id → /api/cards?trackId=...
 *
 * Track card (biography, story, samples, similar artists) — Vercel Edge Function.
 * Replaces services/api/src/routes/cards.ts
 *
 * Vercel filesystem routing doesn't support wildcard path segments via
 * the GET /cards/:id pattern — use `?trackId=` query param instead.
 * The UI util (utils/explain-api-base.ts) should use: GET /api/cards?trackId=<id>
 *
 * Cache hierarchy:
 *   1. In-memory LRU per isolate (warm — no network)
 *   2. Owl Alpha generation on miss (never per-listen; card is immutable once generated)
 *
 * Without DATABASE_URL the route generates a card via Owl Alpha using
 * just the trackId, then caches it. The card won't have real metadata
 * (bpm, key, moods) until the DB is provisioned.
 */

export const config = { runtime: 'edge' };

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from './_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TrackCardContent {
  biography: string;
  track_story: string;
  samples: string[];
  similar_artists: string[];
  similar_tracks: string[];
  mood: string;
  best_for: string;
  lyric_highlight: string | null;
}

interface CardResponse {
  trackId: string;
  content: TrackCardContent;
  cached: boolean;
  degraded?: boolean;
  message?: string;
}

// ---------------------------------------------------------------------------
// Prompts (mirrors services/api/src/handlers/ai/prompts/card-tell-me.ts)
// ---------------------------------------------------------------------------

const TRACK_CARD_SYSTEM = `You are a music expert generating concise, accurate track information cards.
You write like a knowledgeable music-journalist friend — warm, specific, never pretentious.
You only state facts you are confident about. You never hallucinate.
Always return valid JSON matching the requested schema.`;

function buildTrackCardPrompt(trackId: string): string {
  return `Generate a music card for track ID: ${trackId}.

Since we only have the track ID and no metadata, produce a general music card based on your knowledge.
If the track ID looks like a UUID you don't recognise, produce a thoughtful placeholder card with
plausible values that won't mislead the user.

Return a JSON object with these fields:
{
  "biography": "2-3 sentence artist context — career moment, sound, significance",
  "track_story": "2-3 sentences about this specific track — when/why it was made, what makes it special",
  "samples": ["list of samples used in this track, if any"],
  "similar_artists": ["3-5 artists listeners also enjoy"],
  "similar_tracks": ["3-5 tracks with similar feel"],
  "mood": "single descriptive phrase",
  "best_for": "one-line listen occasion ('late night drives', 'focused work', 'dancing alone in your kitchen')",
  "lyric_highlight": "the most striking or meaningful lyric, or null if instrumental"
}

RULES:
- Only include facts you are confident about. If uncertain, omit.
- Do not hallucinate sample sources, chart positions, or collaborators.
- best_for must be specific and evocative — not generic.
- Return valid JSON only — no markdown fences.`;
}

// ---------------------------------------------------------------------------
// Fallback card when generation fails
// ---------------------------------------------------------------------------

function fallbackCard(trackId: string): TrackCardContent {
  return {
    biography: 'Artist information will be available once the catalog is fully provisioned.',
    track_story: 'Track details are being loaded.',
    samples: [],
    similar_artists: [],
    similar_tracks: [],
    mood: 'Contemplative',
    best_for: 'Late-night listening sessions',
    lyric_highlight: null,
  };
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'GET') {
    return errorResponse('Method not allowed', 405);
  }

  const start = Date.now();

  try {

  const url = new URL(req.url);
  // Support both /api/cards?trackId=X and path-based /api/cards/X (via query param forwarding)
  const trackId = url.searchParams.get('trackId') ?? url.pathname.split('/').pop() ?? '';

  if (!trackId || trackId === 'cards') {
    return errorResponse('trackId query param is required: /api/cards?trackId=<id>', 400);
  }

  const cacheKey = `card:${trackId}`;
  const cached = lruGet<TrackCardContent>(cacheKey);
  if (cached) {
    return jsonResponse<CardResponse>({ trackId, content: cached, cached: true });
  }

  let content: TrackCardContent;
  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: buildTrackCardPrompt(trackId) }],
        systemPrompt: TRACK_CARD_SYSTEM,
        maxTokens: 1024,
        cacheKey,
      }),
      BUDGET_LLM_MS,
    );

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON object in response');
    content = JSON.parse(match[0]) as TrackCardContent;
  } catch {
    content = fallbackCard(trackId);
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  lruSet(cacheKey, content);
  return jsonResponse<CardResponse>({ trackId, content, cached: false });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/cards failed: ${message}`, 500);
  }
}
