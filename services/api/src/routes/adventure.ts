/**
 * Sonic Adventures route — POST /adventure
 *
 * Takes a start_track_id + destination_track_id and returns a morphing
 * playlist path through the catalog (CLAP + MERT vector interpolation).
 *
 * Uses Sonnet 4.6 for path planning; embedding retrieval from pgvector.
 * See ARCHITECTURE.md §4.5 and 04-ai-features.md §1.1 (Plexamp Sonic Adventures).
 */

import { zValidator } from '@hono/zod-validator';
import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { createDb } from '../db';
import { type AIEnv, callClaude, callOwlAlpha } from '../handlers/ai/router';
import type { AuthVariables } from '../middleware/auth';

type AdventureEnv = AIEnv & {
  DATABASE_URL: string;
  MODAL_API_URL?: string;
  MODAL_API_TOKEN?: string;
};
type AppEnv = { Bindings: AdventureEnv; Variables: AuthVariables };

export const adventureRouter = new Hono<AppEnv>();

// userId comes from requireAuth middleware — never from client body
const adventureBodySchema = z.object({
  startTrackId: z.string().uuid(),
  destinationTrackId: z.string().uuid(),
  steps: z.number().min(5).max(30).default(15),
  /**
   * When true the response includes a short prose narration of the journey
   * written by Owl Alpha (free tier). UI surfaces this above the waypoint
   * timeline as the editorial frame for the adventure.
   */
  narrate: z.boolean().default(true),
});

const ADVENTURE_SYSTEM = `You are a music path planner. Given a start track and destination track, you plan a
playlist arc that gradually morphs from one to the other — like a sonic journey.

You describe each step of the journey in terms of what sonic qualities are evolving:
- BPM (how tempo is shifting)
- Energy (how intensity is changing)
- Mood (what emotional territory we're crossing)
- Genre blend (what elements are appearing/fading)

Return a JSON array of waypoint descriptors that the retrieval system will use to find matching tracks.
Each waypoint: { step: number, bpm_target: number | null, energy: 0-1, mood_tags: string[], genre_hint: string }`;

const NARRATION_SYSTEM = `You write the editorial blurb for a Halftone Sonic Adventure.

Tone: warm, specific, like a friend explaining a mix they made. 2-3 sentences.
No hedging ("you might like"); always name what changes between the start and
end (tempo arc, mood shift, the bridge zone in the middle).

Constraints:
- Reference the start track and destination by name
- Mention the journey shape (uphill / valley / inward / outward)
- Never use words: "vibe", "experience", "immerse"`;

interface TrackMeta {
  title: string;
  artistName: string;
  bpm: number | null;
  energy: number | null;
  moodTags: string[];
}

interface Waypoint {
  step: number;
  bpm_target: number | null;
  energy: number;
  mood_tags: string[];
  genre_hint: string;
  trackId: string | null;
  title?: string;
  artist?: string;
}

async function fetchTrackMeta(env: AdventureEnv, trackId: string): Promise<TrackMeta | null> {
  if (!env.DATABASE_URL) return null;
  try {
    const db = createDb(env);
    const rows = await db.execute<{
      title: string;
      artist_name: string | null;
      bpm: number | null;
      energy: number | null;
      mood_tags: string | null;
    }>(sql`
      SELECT t.title, a.name AS artist_name, af.bpm, af.energy, af.mood_tags
      FROM track t
      LEFT JOIN artist a ON a.id = t.primary_artist_id
      LEFT JOIN audio_features af ON af.track_id = t.id
      WHERE t.id = ${trackId}
      LIMIT 1
    `);
    const r = rows.rows[0];
    if (!r) return null;
    return {
      title: r.title,
      artistName: r.artist_name ?? 'Unknown',
      bpm: r.bpm ?? null,
      energy: r.energy ?? null,
      moodTags: r.mood_tags ? (JSON.parse(r.mood_tags) as string[]) : [],
    };
  } catch {
    return null;
  }
}

/**
 * For each waypoint, find the closest track by MERT embedding interpolation.
 * We use the start/end track embeddings and lerp along the path.
 * Falls back to null trackId if pgvector is unavailable.
 */
async function retrieveWaypointTrack(
  env: AdventureEnv,
  startVec: number[] | null,
  endVec: number[] | null,
  t: number, // 0..1 along the journey
  excludeIds: Set<string>,
): Promise<{ trackId: string; title: string; artist: string } | null> {
  if (!startVec || !endVec || !env.DATABASE_URL) return null;

  // Linear interpolation between start and end embeddings
  const interpVec = startVec.map((v, i) => v * (1 - t) + (endVec[i] ?? 0) * t);
  // Re-normalise
  const norm = Math.sqrt(interpVec.reduce((s, v) => s + v * v, 0));
  const normVec = norm > 0 ? interpVec.map((v) => v / norm) : interpVec;

  const pgVec = `[${normVec.join(',')}]`;
  const excluded = [...excludeIds];

  try {
    const db = createDb(env);
    const rows = await db.execute<{
      track_id: string;
      title: string;
      artist_name: string | null;
    }>(sql`
      SELECT em.track_id, t.title, a.name AS artist_name
      FROM embedding_mert em
      JOIN track t ON t.id = em.track_id
      LEFT JOIN artist a ON a.id = t.primary_artist_id
      WHERE em.track_id <> ALL(${excluded}::uuid[])
      ORDER BY em.vec <=> ${pgVec}::vector ASC
      LIMIT 1
    `);
    const r = rows.rows[0];
    if (!r) return null;
    return { trackId: r.track_id, title: r.title, artist: r.artist_name ?? 'Unknown' };
  } catch {
    return null;
  }
}

async function fetchMertVec(env: AdventureEnv, trackId: string): Promise<number[] | null> {
  if (!env.DATABASE_URL) return null;
  try {
    const db = createDb(env);
    const rows = await db.execute<{ vec: string }>(sql`
      SELECT vec::text FROM embedding_mert WHERE track_id = ${trackId} LIMIT 1
    `);
    const r = rows.rows[0];
    if (!r?.vec) return null;
    return r.vec.slice(1, -1).split(',').map(Number);
  } catch {
    return null;
  }
}

/**
 * Generate the 1-paragraph editorial narration for an adventure.
 * Uses Owl Alpha (free tier) per BEYOND spec: planning on Qwen overflow,
 * narration on Owl Alpha. Falls back to a deterministic blurb on failure.
 */
async function generateNarration(
  env: AdventureEnv,
  startMeta: TrackMeta | null,
  endMeta: TrackMeta | null,
  waypoints: Waypoint[],
): Promise<string> {
  const startName = startMeta ? `"${startMeta.title}" by ${startMeta.artistName}` : 'the start';
  const endName = endMeta ? `"${endMeta.title}" by ${endMeta.artistName}` : 'the destination';

  // Brief sketch of the energy arc for context
  const energyArc = waypoints
    .filter((w) => w.energy !== undefined && w.energy !== null)
    .map((w) => w.energy.toFixed(2))
    .slice(0, 6)
    .join(' → ');

  const userPrompt = `Write the blurb for an adventure from ${startName} to ${endName}.
Stops: ${waypoints.length}. Energy arc: ${energyArc || 'unknown'}.`;

  try {
    const text = await callOwlAlpha(env, NARRATION_SYSTEM, userPrompt, 240);
    return text.trim().replace(/^["']|["']$/g, '');
  } catch {
    return `A ${waypoints.length}-step path from ${startName} to ${endName}. The middle stretches into a new territory, then funnels back toward the destination.`;
  }
}

adventureRouter.post('/', zValidator('json', adventureBodySchema), async (c) => {
  const { startTrackId, destinationTrackId, steps, narrate } = c.req.valid('json');
  const env = c.env;

  // Fetch track metadata to give Sonnet rich context
  const [startMeta, endMeta] = await Promise.all([
    fetchTrackMeta(env, startTrackId),
    fetchTrackMeta(env, destinationTrackId),
  ]);

  const startDesc = startMeta
    ? `"${startMeta.title}" by ${startMeta.artistName}${startMeta.bpm ? ` (${startMeta.bpm}BPM` : ''}${startMeta.energy !== null ? `, energy ${startMeta.energy.toFixed(2)}` : ''}${startMeta.bpm || startMeta.energy !== null ? ')' : ''}${startMeta.moodTags.length ? `. Mood: ${startMeta.moodTags.join(', ')}` : ''}`
    : `track ID ${startTrackId}`;

  const endDesc = endMeta
    ? `"${endMeta.title}" by ${endMeta.artistName}${endMeta.bpm ? ` (${endMeta.bpm}BPM` : ''}${endMeta.energy !== null ? `, energy ${endMeta.energy.toFixed(2)}` : ''}${endMeta.bpm || endMeta.energy !== null ? ')' : ''}${endMeta.moodTags.length ? `. Mood: ${endMeta.moodTags.join(', ')}` : ''}`
    : `track ID ${destinationTrackId}`;

  const planPrompt = `Plan a ${steps}-step sonic journey from ${startDesc} to ${endDesc}.

Return ONLY a JSON array of exactly ${steps} waypoint objects, no prose.`;

  const { text } = await callClaude(env, {
    tier: 'planning',
    feature: 'sonic_adventures',
    systemPrompt: ADVENTURE_SYSTEM,
    messages: [{ role: 'user', content: planPrompt }],
    maxTokens: 2048,
    cacheStrategy: 'system',
  });

  let rawWaypoints: Waypoint[];
  try {
    rawWaypoints = JSON.parse(text) as Waypoint[];
  } catch {
    return c.json({ error: 'Path planning failed' }, 500);
  }

  // Fetch MERT embeddings for start + end to interpolate
  const [startVec, endVec] = await Promise.all([
    fetchMertVec(env, startTrackId),
    fetchMertVec(env, destinationTrackId),
  ]);

  // Retrieve nearest track for each waypoint along the MERT interpolation path
  const usedIds = new Set<string>([startTrackId, destinationTrackId]);
  const waypoints: Waypoint[] = [];

  for (let i = 0; i < rawWaypoints.length; i++) {
    const wp = rawWaypoints[i] as Waypoint;
    const t = rawWaypoints.length > 1 ? i / (rawWaypoints.length - 1) : 0;
    const nearest = await retrieveWaypointTrack(env, startVec, endVec, t, usedIds);
    if (nearest) usedIds.add(nearest.trackId);
    waypoints.push({
      step: i + 1,
      bpm_target: wp.bpm_target ?? null,
      energy: wp.energy ?? 0.5,
      mood_tags: wp.mood_tags ?? [],
      genre_hint: wp.genre_hint ?? '',
      trackId: nearest?.trackId ?? null,
      title: nearest?.title,
      artist: nearest?.artist,
    });
  }

  // Generate narration via Owl Alpha (free tier) when requested
  const narration = narrate ? await generateNarration(env, startMeta, endMeta, waypoints) : null;

  return c.json({
    startTrackId,
    destinationTrackId,
    steps,
    waypoints,
    narration,
  });
});

export default adventureRouter;
