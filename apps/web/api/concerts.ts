/**
 * GET /api/concerts?lat=...&lng=...&radiusMi=...&daysAhead=...
 *
 * Concert radar — Vercel Edge Function.
 * Replaces services/api/src/routes/concerts.ts
 *
 * Without BANDSINTOWN_API_KEY or DATABASE_URL, returns a graceful degraded
 * response so the UI shows "Concert agent runs weekly" instead of crashing.
 *
 * Full implementation (Bandsintown API + user listening history join) is
 * HALFTONE-TEAM-6 work — wired once DATABASE_URL + BANDSINTOWN_API_KEY are set.
 */

export const config = { runtime: 'edge' };

import { getEnv } from './_lib/env';
import { CORS_HEADERS, errorResponse, jsonResponse } from './_lib/openrouter';
import { BUDGET_TOTAL_MS } from './_lib/timeout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ConcertResult {
  artistId: string;
  artistName: string;
  venue: string;
  city: string;
  date: string;
  url: string;
  affinityScore: number;
}

interface ConcertsResponse {
  location: { lat: number; lng: number; radiusMi: number };
  daysAhead: number;
  concerts: ConcertResult[];
  note?: string;
  degraded?: boolean;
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
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  const radiusMi = Math.min(500, Math.max(1, Number(url.searchParams.get('radiusMi') ?? '50')));
  const daysAhead = Math.min(180, Math.max(1, Number(url.searchParams.get('daysAhead') ?? '90')));

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return errorResponse('lat and lng query params are required (numbers)', 400);
  }

  const env = getEnv();

  // Without Bandsintown key or DB, return a graceful stub so the UI never breaks.
  if (!env.BANDSINTOWN_API_KEY || !env.DATABASE_URL) {
    return jsonResponse<ConcertsResponse>({
      location: { lat, lng, radiusMi },
      daysAhead,
      concerts: [],
      degraded: true,
      note: 'Concert agent runs weekly — data will appear after first background run.',
    });
  }

  // HALFTONE-TEAM-6: Full Bandsintown integration
  // 1. Fetch user's top artists from listening history (DB query)
  // 2. For each artist, call Bandsintown /artists/{artist}/events
  // 3. Filter by lat/lng radius and date range
  // 4. Score by affinity (listen count, recency, completion rate)
  // 5. Return ranked list

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  return jsonResponse<ConcertsResponse>({
    location: { lat, lng, radiusMi },
    daysAhead,
    concerts: [],
    note: 'Concert agent runs weekly — data will appear after first background run.',
  });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/concerts failed: ${message}`, 500);
  }
}
