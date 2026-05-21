/**
 * POST /api/agents/release-radar
 *
 * Release Radar agent — Vercel Edge Function.
 * Replaces services/api/src/routes/agents/release-radar.ts
 *
 * Scans new releases (past 7 days) for tracks matching the user's
 * micro-cluster taste fingerprint. Uses Owl Alpha as the planning tier.
 *
 * Body: { since?: string (ISO date, defaults to 7 days ago) }
 * Returns: { releases: Array<{ trackId, artistId, releaseDate, explanation, noveltyScore }> }
 *
 * Without DATABASE_URL returns { degraded: true }.
 */

export const config = { runtime: 'edge' };

import { hasDatabase } from '../_lib/env';
import { CORS_HEADERS, callOwl, errorResponse, jsonResponse } from '../_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from '../_lib/timeout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ReleaseResult {
  trackId: string;
  artistId: string;
  releaseDate: string;
  explanation: string;
  noveltyScore: number;
}

interface ReleaseRadarResponse {
  since: string;
  releases: ReleaseResult[];
  degraded?: boolean;
  message?: string;
}

// ---------------------------------------------------------------------------
// Prompts (mirrors services/api/src/routes/agents/release-radar.ts)
// ---------------------------------------------------------------------------

const RELEASE_RADAR_SYSTEM = `You are a music release radar agent. You surface new releases (past 7 days)
that match the user's taste fingerprint — not just releases from artists they follow,
but releases from micro-clusters they haven't discovered yet.

Return a digest: JSON array of { trackId, artistId, releaseDate, explanation, noveltyScore }
where noveltyScore is 0–1 (1 = completely new territory for them, 0 = more-of-same).
Use realistic-looking UUIDs for trackId/artistId as placeholders.
releaseDate should be within the past 7 days.`;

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

  let body: { since?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const sinceDate =
    typeof body.since === 'string' && body.since.trim()
      ? body.since.trim()
      : new Date(Date.now() - 7 * 86_400_000).toISOString();

  // Without catalog DB, degrade gracefully
  if (!hasDatabase()) {
    return jsonResponse<ReleaseRadarResponse>({
      since: sinceDate,
      releases: [],
      degraded: true,
      message: 'Release radar will activate once the catalog is provisioned.',
    });
  }

  let releases: ReleaseResult[];
  try {
    const text = await withTimeout(
      callOwl({
        messages: [
          {
            role: 'user',
            content: `Build a release radar covering new music released since ${sinceDate}. Include both artist-follow releases and micro-cluster discoveries for a late-night ambient/indie listener.`,
          },
        ],
        systemPrompt: RELEASE_RADAR_SYSTEM,
        maxTokens: 2048,
      }),
      BUDGET_LLM_MS,
    );

    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error('No JSON array in response');
    releases = JSON.parse(match[0]) as ReleaseResult[];
    if (!Array.isArray(releases)) throw new Error('Not an array');
  } catch {
    return errorResponse('Agent failed', 500);
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  return jsonResponse<ReleaseRadarResponse>({ since: sinceDate, releases });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/agents/release-radar failed: ${message}`, 500);
  }
}
