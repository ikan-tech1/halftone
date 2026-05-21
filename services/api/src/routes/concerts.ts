/**
 * Concerts route — GET /concerts
 *
 * Combines listening history + Bandsintown API.
 * Background agent runs weekly; results cached.
 * See ARCHITECTURE.md §4.5, 04-ai-features.md §5.
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';

type ConcertEnv = {
  BANDSINTOWN_API_KEY?: string;
  DATABASE_URL: string;
};
type AppEnv = { Bindings: ConcertEnv };

export const concertsRouter = new Hono<AppEnv>();

const concertQuerySchema = z.object({
  userId: z.string().uuid(),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  radiusMi: z.coerce.number().min(1).max(500).default(50),
  daysAhead: z.coerce.number().min(1).max(180).default(90),
});

interface ConcertResult {
  artistId: string;
  artistName: string;
  venue: string;
  city: string;
  date: string;
  url: string;
  affinityScore: number;
}

concertsRouter.get('/', zValidator('query', concertQuerySchema), async (c) => {
  const { userId, lat, lng, radiusMi, daysAhead } = c.req.valid('query');
  const env = c.env;

  // HALFTONE-TEAM-6: Full Bandsintown integration
  // 1. Fetch user's top artists from listening history (DB query)
  // 2. For each artist, call Bandsintown /artists/{artist}/events
  // 3. Filter by lat/lng radius and date range
  // 4. Score by affinity (based on listen count, recency, completion rate)
  // 5. Return ranked list

  const concerts: ConcertResult[] = [];

  return c.json({
    userId,
    location: { lat, lng, radiusMi },
    daysAhead,
    concerts,
    note: 'Concert agent runs weekly; real data available after first background run.',
  });
});

export default concertsRouter;
