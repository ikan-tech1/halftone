/**
 * Cratedigger agent — GET /agents/cratedigger
 *
 * Opus 4.7 agent that runs nightly on the user's top clusters and surfaces
 * tracks under 10k plays globally that match their taste.
 * See ARCHITECTURE.md §4.5, 04-ai-features.md §5.
 *
 * This is a BATCH endpoint — not latency-sensitive.
 * Called by the daily cron worker; results cached in recommendation table.
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthVariables } from '../../middleware/auth';
import { type AIEnv, callClaude } from '../../handlers/ai/router';
import { buildAgentTools as getDJAgentTools } from '../../handlers/ai/tools/dj-tools';

type AgentEnv = AIEnv & { DATABASE_URL: string };
type AppEnv = { Bindings: AgentEnv; Variables: AuthVariables };

export const cratediggerRouter = new Hono<AppEnv>();

const CRATEDIGGER_SYSTEM = `You are a music crate-digger agent. Your job is to surface hidden gems for a user —
tracks with under 10,000 plays globally that match their taste fingerprint.

You have access to:
- vector_search: find tracks similar to the user's taste vector
- cluster_summarize: understand what a group of tracks has in common
- embed_query: generate embeddings for text descriptions

Strategy:
1. Get the user's taste summary via get_user_taste
2. Identify 3-5 micro-clusters from their listening history
3. For each cluster, find the most obscure high-quality match (low play count, high similarity)
4. Return 10 tracks total with explanations

Format: JSON array of { trackId, explanation, clusterLabel, estimatedPlayCount }`;

// userId comes from requireAuth middleware — never trusted from client body
const cratediggerBodySchema = z.object({
  count: z.number().min(5).max(25).default(10),
});

cratediggerRouter.post('/', zValidator('json', cratediggerBodySchema), async (c) => {
  const { count } = c.req.valid('json');
  const userId = c.get('userId');
  const env = c.env;

  const { text } = await callClaude(env, {
    tier: 'agent',
    feature: 'cratedigger_agent',
    systemPrompt: CRATEDIGGER_SYSTEM,
    messages: [
      {
        role: 'user',
        content: `Find ${count} hidden gem tracks for user ${userId}. Focus on obscure tracks they haven't heard that match their taste fingerprint.`,
      },
    ],
    tools: getDJAgentTools(),
    maxTokens: 4096,
    cacheStrategy: 'system',
  });

  let digs: unknown[];
  try {
    digs = JSON.parse(text) as unknown[];
  } catch {
    return c.json({ error: 'Agent failed to produce valid output', raw: text }, 500);
  }

  return c.json({ userId, digs });
});

export default cratediggerRouter;
