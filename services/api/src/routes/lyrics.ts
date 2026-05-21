/**
 * Lyrics routes — GET /lyrics/:track_id, POST /lyrics/:track_id/qa
 *
 * Lyric Q&A cached per (track_id, question_hash) — ARCHITECTURE.md §4.3.
 * Never generates a new LLM response for an already-answered question.
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { createDb } from '../db';
import { type AIEnv, callClaude } from '../handlers/ai/router';

type LyricsEnv = AIEnv & {
  KV: KVNamespace;
  DATABASE_URL: string;
  LRCLIB_URL?: string;
};
type AppEnv = { Bindings: LyricsEnv };

export const lyricsRouter = new Hono<AppEnv>();

const qaBodySchema = z.object({
  question: z.string().min(1).max(500),
  lineRef: z.string().optional(),
});

function hashQuestion(q: string): string {
  let hash = 0;
  for (let i = 0; i < q.length; i++) {
    hash = (hash << 5) - hash + q.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

// GET /lyrics/:track_id — returns synced lyrics
lyricsRouter.get('/:track_id', async (c) => {
  const trackId = c.req.param('track_id');
  const env = c.env;
  const db = createDb(env);

  const lyricRow = await db.query.lyrics.findFirst({
    where: (l, { eq }) => eq(l.trackId, trackId),
  });

  if (!lyricRow) {
    // Fallback: try LRCLIB
    if (env.LRCLIB_URL) {
      try {
        const resp = await fetch(`${env.LRCLIB_URL}/api/get?track_id=${trackId}`);
        if (resp.ok) {
          const data = await resp.json();
          return c.json({ trackId, source: 'lrclib', lyrics: data });
        }
      } catch {
        // LRCLib unavailable
      }
    }
    return c.json({ error: 'Lyrics not found' }, 404);
  }

  return c.json({
    trackId,
    source: lyricRow.source,
    synced: lyricRow.synced,
    plain: lyricRow.plain,
    lang: lyricRow.lang,
  });
});

// POST /lyrics/:track_id/qa — Q&A with caching
lyricsRouter.post('/:track_id/qa', zValidator('json', qaBodySchema), async (c) => {
  const trackId = c.req.param('track_id');
  const { question, lineRef } = c.req.valid('json');
  const env = c.env;

  // Cache key: (track_id, question_hash)
  const qHash = hashQuestion(question + (lineRef ?? ''));
  const cacheKey = `lyric-qa:${trackId}:${qHash}`;

  const cached = await env.KV.get(cacheKey, { type: 'text' });
  if (cached) {
    return c.json({ answer: cached, cached: true });
  }

  // Fetch lyrics for context
  const db = createDb(env);
  const lyricRow = await db.query.lyrics.findFirst({
    where: (l, { eq }) => eq(l.trackId, trackId),
  });

  if (!lyricRow?.plain) {
    return c.json({ error: 'No lyrics available for this track' }, 404);
  }

  const context = lineRef
    ? `The user is asking about this lyric: "${lineRef}"\n\nFull lyrics:\n${lyricRow.plain}`
    : `Full lyrics:\n${lyricRow.plain}`;

  const { text } = await callClaude(env, {
    tier: 'planning',
    feature: 'lyric_qa',
    systemPrompt: `You are a music lyric expert. Answer questions about song lyrics with depth and accuracy.
You draw on music history, cultural context, and literary analysis. Be specific and cite line references when relevant.
Keep answers to 2-4 sentences unless complexity demands more.`,
    messages: [
      {
        role: 'user',
        content: `${context}\n\nQuestion: ${question}`,
      },
    ],
    maxTokens: 512,
    cacheStrategy: 'system',
  });

  // Cache per (track_id, question_hash) — permanent (1 year TTL)
  await env.KV.put(cacheKey, text, { expirationTtl: 60 * 60 * 24 * 365 });

  return c.json({ answer: text, cached: false });
});

export default lyricsRouter;
