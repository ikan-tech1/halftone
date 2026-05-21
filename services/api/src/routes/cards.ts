/**
 * Track card route — GET /cards/:track_id
 *
 * Cache hierarchy (ARCHITECTURE.md §4.3):
 * 1. Postgres track_card table (permanent after first generation)
 * 2. Cloudflare KV (30-day fast-path, avoids DB round-trip)
 * 3. Generate with Haiku 4.5 on cache miss → write to both
 *
 * NEVER per-listen LLM calls. Card is immutable once generated.
 */

import { Hono } from 'hono';
import { type Db, createDb } from '../db';
import { TRACK_CARD_PROMPT, TRACK_CARD_SYSTEM } from '../handlers/ai/prompts/card-tell-me';
import { type AIEnv, callClaude } from '../handlers/ai/router';

type CardEnv = AIEnv & {
  KV: KVNamespace;
  DATABASE_URL: string;
};

type AppEnv = { Bindings: CardEnv };

export const cardsRouter = new Hono<AppEnv>();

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

const KV_CARD_PREFIX = 'card:';
const KV_CARD_TTL = 60 * 60 * 24 * 30; // 30 days

cardsRouter.get('/:track_id', async (c) => {
  const trackId = c.req.param('track_id');
  const env = c.env;

  // 1. Check KV fast path
  const kvKey = `${KV_CARD_PREFIX}${trackId}`;
  const kvCard = await env.KV.get<TrackCardContent>(kvKey, 'json');
  if (kvCard) {
    return c.json({ trackId, content: kvCard, cached: true });
  }

  // 2. Check Postgres
  const db = createDb(env);
  const existing = await db.query.trackCard.findFirst({
    where: (tc, { eq }) => eq(tc.trackId, trackId),
  });

  if (existing) {
    const content = existing.content as TrackCardContent;
    // Backfill KV
    await env.KV.put(kvKey, JSON.stringify(content), { expirationTtl: KV_CARD_TTL });
    return c.json({ trackId, content, cached: true });
  }

  // 3. Generate — fetch track metadata first
  const trackData = await db.query.track.findFirst({
    where: (t, { eq }) => eq(t.id, trackId),
    with: { primaryArtist: true, album: true },
  });

  if (!trackData) {
    return c.json({ error: 'Track not found' }, 404);
  }

  const features = await db.query.audioFeatures.findFirst({
    where: (af, { eq }) => eq(af.trackId, trackId),
  });

  const prompt = TRACK_CARD_PROMPT({
    title: trackData.title,
    artist:
      (trackData as unknown as { primaryArtist?: { name: string } }).primaryArtist?.name ??
      'Unknown Artist',
    album: (trackData as unknown as { album?: { title: string } }).album?.title,
    bpm: features?.bpm ?? undefined,
    key: features?.key ?? undefined,
    moodTags: features?.moodTags ?? undefined,
  });

  const { text } = await callClaude(env, {
    tier: 'reactive',
    feature: 'track_card',
    systemPrompt: TRACK_CARD_SYSTEM(),
    messages: [{ role: 'user', content: prompt }],
    maxTokens: 1024,
    cacheStrategy: 'system',
  });

  let content: TrackCardContent;
  try {
    content = JSON.parse(text) as TrackCardContent;
  } catch {
    return c.json({ error: 'Card generation failed — invalid JSON response' }, 500);
  }

  // Persist to Postgres and KV
  const { trackCard } = await import('../db/schema');
  const { eq } = await import('drizzle-orm');
  await db
    .insert(trackCard)
    .values({
      trackId,
      content,
      model: 'claude-haiku-4-5',
    })
    .onConflictDoNothing();

  await env.KV.put(kvKey, JSON.stringify(content), { expirationTtl: KV_CARD_TTL });

  return c.json({ trackId, content, cached: false });
});

export default cardsRouter;
