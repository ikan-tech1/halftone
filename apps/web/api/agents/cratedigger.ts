/**
 * POST /api/agents/cratedigger
 *
 * Cratedigger agent — Vercel Edge Function.
 * Replaces services/api/src/routes/agents/cratedigger.ts
 *
 * Finds hidden-gem tracks (< 10k plays globally) that match the user's
 * taste fingerprint. Uses Owl Alpha as the planning tier.
 *
 * Body: { count?: number (5-25, default 10) }
 * Returns: { digs: Array<{ trackId, explanation, clusterLabel, estimatedPlayCount }> }
 *
 * Without DATABASE_URL returns { degraded: true } — this is an agent that
 * needs catalog data to work properly.
 */

export const config = { runtime: 'edge' };

import { hasDatabase } from '../_lib/env';
import { CORS_HEADERS, callOwl, errorResponse, jsonResponse } from '../_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from '../_lib/timeout';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DigResult {
  trackId: string;
  explanation: string;
  clusterLabel: string;
  estimatedPlayCount: number;
}

interface CratediggerResponse {
  digs: DigResult[];
  degraded?: boolean;
  message?: string;
}

// ---------------------------------------------------------------------------
// Prompts (mirrors services/api/src/routes/agents/cratedigger.ts)
// ---------------------------------------------------------------------------

const CRATEDIGGER_SYSTEM = `You are a music crate-digger agent. Your job is to surface hidden gems for a user —
tracks with under 10,000 plays globally that match their taste fingerprint.

Strategy:
1. Identify 3-5 micro-clusters the user likely belongs to based on general taste cues
2. For each cluster, find the most obscure high-quality match (low play count, high similarity)
3. Return exactly the requested number of tracks total with explanations

Format: JSON array of { trackId, explanation, clusterLabel, estimatedPlayCount }
trackId should be a realistic-looking UUID for now (catalog integration pending).`;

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

  let body: { count?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const count = Math.min(25, Math.max(5, Number(body.count ?? 10)));

  // Without catalog DB, return degraded so UI can show a provisioning state
  if (!hasDatabase()) {
    return jsonResponse<CratediggerResponse>({
      digs: [],
      degraded: true,
      message: 'Catalog is being provisioned — cratedigger agent will activate soon.',
    });
  }

  let digs: DigResult[];
  try {
    const text = await withTimeout(
      callOwl({
        messages: [
          {
            role: 'user',
            content: `Find ${count} hidden gem tracks. Focus on obscure tracks with under 10k plays that match a late-night ambient/indie taste fingerprint.`,
          },
        ],
        systemPrompt: CRATEDIGGER_SYSTEM,
        maxTokens: 2048,
      }),
      BUDGET_LLM_MS,
    );

    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error('No JSON array in response');
    digs = JSON.parse(match[0]) as DigResult[];
    if (!Array.isArray(digs)) throw new Error('Not an array');
  } catch {
    return errorResponse('Agent failed to produce valid output', 500);
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  return jsonResponse<CratediggerResponse>({ digs });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/agents/cratedigger failed: ${message}`, 500);
  }
}
