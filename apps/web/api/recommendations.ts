/**
 * GET /api/recommendations
 *
 * User recommendations — Vercel Edge Function.
 * Replaces services/api/src/routes/recommendations.ts
 *
 * Without DATABASE_URL returns { degraded: true } so the UI shows
 * "Provisioning catalog…" instead of crashing.
 *
 * Note: auth is not enforced here (no session token infrastructure yet).
 * The route returns recommendations keyed by a client-supplied userId
 * query param. Full auth will be wired by Team-5.
 */

export const config = { runtime: 'edge' };

import { hasDatabase } from './_lib/env';
import { CORS_HEADERS, errorResponse, jsonResponse, lruGet, lruSet } from './_lib/openrouter';
import { BUDGET_TOTAL_MS } from './_lib/timeout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Recommendation {
  id: string;
  trackId: string;
  seedTrackId: string | null;
  similarity: number | null;
  cluster: string | null;
  novelty: number | null;
  source: string | null;
  explanation: string | null;
  generatedAt: string;
}

interface RecommendationsResponse {
  recommendations: Recommendation[];
  degraded?: boolean;
  message?: string;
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
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') ?? '25')));
  const userId = url.searchParams.get('userId') ?? 'anonymous';

  // Without DATABASE_URL, return a degraded response so the UI can show
  // "Provisioning catalog…" rather than a 500 error.
  if (!hasDatabase()) {
    return jsonResponse<RecommendationsResponse & { degraded: true; message: string }>({
      recommendations: [],
      degraded: true,
      message: 'Catalog is being provisioned — check back soon.',
    });
  }

  const cacheKey = `recs:${userId}:${limit}`;
  const cached = lruGet<Recommendation[]>(cacheKey);
  if (cached) {
    return jsonResponse<RecommendationsResponse>({ recommendations: cached });
  }

  // With DATABASE_URL, query would go here. For now return degraded
  // until Team-6 wires the DB client that works on Edge (no Node pg driver).
  // HALFTONE-TEAM-6: replace this stub with a Neon serverless query.
  const placeholder: Recommendation[] = [];

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  lruSet(cacheKey, placeholder);
  return jsonResponse<RecommendationsResponse>({ recommendations: placeholder });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/recommendations failed: ${message}`, 500);
  }
}
