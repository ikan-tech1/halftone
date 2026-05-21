/**
 * Release Radar agent — GET /agents/release-radar
 *
 * Opus 4.7 batch agent that scans new releases weekly for each user's
 * micro-clusters and builds a personalized new-release digest.
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AuthVariables } from '../../middleware/auth';
import { type AIEnv, callClaude } from '../../handlers/ai/router';
import { buildAgentTools } from '../../handlers/ai/tools/dj-tools';

type AgentEnv = AIEnv & { DATABASE_URL: string };
type AppEnv = { Bindings: AgentEnv; Variables: AuthVariables };

export const releaseRadarRouter = new Hono<AppEnv>();

const RELEASE_RADAR_SYSTEM = `You are a music release radar agent. You surface new releases (past 7 days)
that match the user's taste fingerprint — not just releases from artists they follow,
but releases from micro-clusters they haven't discovered yet.

Use vector_search and embed_query to match new releases against the user's taste vector.
Return a digest: JSON array of { trackId, artistId, releaseDate, explanation, noveltyScore }
where noveltyScore is 0–1 (1 = completely new territory for them, 0 = more-of-same).`;

// userId comes from requireAuth middleware — never trusted from client body
const releaseRadarSchema = z.object({
  since: z.string().optional(), // ISO date string, defaults to 7 days ago
});

releaseRadarRouter.post('/', zValidator('json', releaseRadarSchema), async (c) => {
  const { since } = c.req.valid('json');
  const userId = c.get('userId');
  const env = c.env;
  const sinceDate = since ?? new Date(Date.now() - 7 * 86400_000).toISOString();

  const { text } = await callClaude(env, {
    tier: 'agent',
    feature: 'release_radar_agent',
    systemPrompt: RELEASE_RADAR_SYSTEM,
    messages: [
      {
        role: 'user',
        content: `Build a release radar for user ${userId} covering releases since ${sinceDate}. Include both artist-follow releases and micro-cluster discoveries.`,
      },
    ],
    tools: buildAgentTools(),
    maxTokens: 4096,
    cacheStrategy: 'system',
  });

  let releases: unknown[];
  try {
    releases = JSON.parse(text) as unknown[];
  } catch {
    return c.json({ error: 'Agent failed', raw: text }, 500);
  }

  return c.json({ userId, since: sinceDate, releases });
});

export default releaseRadarRouter;
