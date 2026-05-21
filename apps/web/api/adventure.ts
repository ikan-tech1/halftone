/**
 * POST /api/adventure
 *
 * Sonic Adventures — Vercel Edge Function
 * Replaces services/api/src/routes/adventure.ts
 *
 * Without DATABASE_URL + pgvector, waypoints have null trackIds (the client
 * renders the demo path for non-UUID track IDs anyway).
 */

import { CORS_HEADERS, callOwl, errorResponse, jsonResponse } from './_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Waypoint {
  step: number;
  bpm_target: number | null;
  energy: number;
  mood_tags: string[];
  genre_hint: string;
  trackId: string | null;
  title?: string;
  artist?: string;
}

// ---------------------------------------------------------------------------
// Prompts
// ---------------------------------------------------------------------------

const ADVENTURE_SYSTEM = `You are a music path planner. Given a start track and destination track, you plan a
playlist arc that gradually morphs from one to the other — like a sonic journey.

You describe each step of the journey in terms of what sonic qualities are evolving:
- BPM (how tempo is shifting)
- Energy (how intensity is changing)
- Mood (what emotional territory we're crossing)
- Genre blend (what elements are appearing/fading)

Return a JSON array of waypoint descriptors that the retrieval system will use to find matching tracks.
Each waypoint: { step: number, bpm_target: number | null, energy: 0-1, mood_tags: string[], genre_hint: string }`;

const NARRATION_SYSTEM = `You write the editorial blurb for a Halftone Sonic Adventure.

Tone: warm, specific, like a friend explaining a mix they made. 2-3 sentences.
No hedging ("you might like"); always name what changes between the start and
end (tempo arc, mood shift, the bridge zone in the middle).

Constraints:
- Reference the start track and destination by name
- Mention the journey shape (uphill / valley / inward / outward)
- Never use words: "vibe", "experience", "immerse"`;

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
  let body: {
    startTrackId?: string;
    destinationTrackId?: string;
    steps?: number;
    narrate?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const { startTrackId, destinationTrackId, steps = 15, narrate = true } = body;

  // Validate UUIDs
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!startTrackId || !UUID_RE.test(startTrackId)) {
    return errorResponse('startTrackId must be a valid UUID', 400);
  }
  if (!destinationTrackId || !UUID_RE.test(destinationTrackId)) {
    return errorResponse('destinationTrackId must be a valid UUID', 400);
  }

  const clampedSteps = Math.max(5, Math.min(30, steps));

  const planPrompt = `Plan a ${clampedSteps}-step sonic journey from track ${startTrackId} to track ${destinationTrackId}.

Return ONLY a JSON array of exactly ${clampedSteps} waypoint objects, no prose.`;

  let rawWaypoints: Waypoint[];
  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: planPrompt }],
        systemPrompt: ADVENTURE_SYSTEM,
        maxTokens: 2048,
      }),
      BUDGET_LLM_MS,
    );

    // Extract JSON array from text
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error('No JSON array found in response');
    rawWaypoints = JSON.parse(match[0]) as Waypoint[];
    if (!Array.isArray(rawWaypoints)) throw new Error('Not an array');
  } catch {
    return errorResponse('Path planning failed — AI did not return a valid waypoint list', 500);
  }

  // Build waypoints — without pgvector, trackIds are null (client shows placeholders)
  const waypoints: Waypoint[] = rawWaypoints.slice(0, clampedSteps).map((wp, i) => ({
    step: i + 1,
    bpm_target: wp.bpm_target ?? null,
    energy: wp.energy ?? 0.5,
    mood_tags: Array.isArray(wp.mood_tags) ? wp.mood_tags : [],
    genre_hint: typeof wp.genre_hint === 'string' ? wp.genre_hint : '',
    trackId: null, // pgvector retrieval not available without DATABASE_URL
    title: undefined,
    artist: undefined,
  }));

  // Generate narration — with a shorter budget since we already spent time on planning
  let narration: string | null = null;
  if (narrate) {
    const energyArc = waypoints
      .map((w) => w.energy.toFixed(2))
      .slice(0, 6)
      .join(' → ');
    const narrationPrompt = `Write the blurb for an adventure from track ${startTrackId} to track ${destinationTrackId}.
Stops: ${waypoints.length}. Energy arc: ${energyArc}.`;

    const remainingBudget = Math.max(4000, BUDGET_TOTAL_MS - (Date.now() - start) - 1000);
    try {
      const text = await withTimeout(
        callOwl({
          messages: [{ role: 'user', content: narrationPrompt }],
          systemPrompt: NARRATION_SYSTEM,
          maxTokens: 240,
        }),
        Math.min(BUDGET_LLM_MS, remainingBudget),
      );
      narration = text.trim().replace(/^["']|["']$/g, '');
    } catch {
      narration = `A ${waypoints.length}-step path through the catalog — the middle stretches into new territory, then funnels back toward the destination.`;
    }
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  return jsonResponse({
    startTrackId,
    destinationTrackId,
    steps: clampedSteps,
    waypoints,
    narration,
  });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/adventure failed: ${message}`, 500);
  }
}
