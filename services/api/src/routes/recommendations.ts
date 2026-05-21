/**
 * Recommendations route — GET /recommendations
 *
 * Explanation is computed alongside the rec itself and stored on the row.
 * Display is a pure DB read — no LLM call at serve time.
 * See ARCHITECTURE.md §4.3: "why-am-I-hearing-this" cache rule.
 */

import { zValidator } from '@hono/zod-validator';
import { desc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { createDb } from '../db';
import { recommendation } from '../db/schema';
import type { AuthVariables } from '../middleware/auth';

type RecEnv = { DATABASE_URL: string };
type AppEnv = { Bindings: RecEnv; Variables: AuthVariables };

export const recommendationsRouter = new Hono<AppEnv>();

// userId comes from requireAuth middleware set on the parent app — never from client
const recQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(50).default(25),
  source: z.string().optional(),
});

recommendationsRouter.get('/', zValidator('query', recQuerySchema), async (c) => {
  const { limit } = c.req.valid('query');
  const userId = c.get('userId');
  const db = createDb(c.env);

  const recs = await db
    .select()
    .from(recommendation)
    .where(eq(recommendation.userId, userId))
    .orderBy(desc(recommendation.generatedAt))
    .limit(limit);

  return c.json({ recommendations: recs });
});

// "Why am I hearing this?" — pure DB read; explanation was cached at rec-compute time
recommendationsRouter.get('/:rec_id/why', async (c) => {
  const recId = c.req.param('rec_id');
  const db = createDb(c.env);

  const rec = await db
    .select({
      id: recommendation.id,
      trackId: recommendation.trackId,
      seedTrackId: recommendation.seedTrackId,
      similarity: recommendation.similarity,
      cluster: recommendation.cluster,
      novelty: recommendation.novelty,
      source: recommendation.source,
      explanation: recommendation.explanation,
    })
    .from(recommendation)
    .where(eq(recommendation.id, recId))
    .limit(1);

  if (!rec.length) {
    return c.json({ error: 'Recommendation not found' }, 404);
  }

  return c.json({
    explanation: rec[0].explanation ?? 'Recommended based on your listening history.',
    causalChain: {
      seedTrackId: rec[0].seedTrackId,
      similarity: rec[0].similarity,
      cluster: rec[0].cluster,
      novelty: rec[0].novelty,
      source: rec[0].source,
    },
  });
});

export default recommendationsRouter;
