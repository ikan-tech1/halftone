/**
 * POST /playlist/title — AI-3 playlist titler
 *
 * Body: { tracks: Array<{ title, artist, mood?, era?, energy?, genre? }> }
 * Returns 3 candidate titles + a 1-line tagline for the user to pick from.
 *
 * Cached per content hash of the track list in KV (24h). Different orderings
 * of the same tracks produce the same hash → same title proposals.
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { type AIEnv, callClaude } from '../../handlers/ai/router';

type PlaylistEnv = AIEnv & {
  KV: KVNamespace;
};

type AppEnv = { Bindings: PlaylistEnv };

export const playlistTitleRouter = new Hono<AppEnv>();

const trackHintSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(160),
  artist: z.string().min(1).max(160),
  mood: z.string().optional(),
  era: z.string().optional(),
  energy: z.number().min(0).max(1).optional(),
  genre: z.string().optional(),
});

const titleBodySchema = z.object({
  tracks: z.array(trackHintSchema).min(5).max(40),
  intent: z.string().max(280).optional(),
});

export interface PlaylistTitleProposal {
  title: string;
  tagline: string;
}

interface TitleResponse {
  proposals: PlaylistTitleProposal[];
  cached: boolean;
}

const TITLE_SYSTEM_PROMPT = `You name playlists the way a thoughtful person would label a mixtape.

Rules:
- The title is a phrase, not a sentence. 2-6 words.
- Specific, never generic. Avoid: "My Vibes", "Chill Mix", "Good Times".
- Lean editorial / literary. Reference places, weather, time-of-day, materials,
  objects, smells when it fits.
- Tagline is one short clause that sharpens what the title evokes.
- Never repeat words across titles.
- Match the music: ambient tracks get patience; loud tracks get edges.

Return exactly this JSON shape, no preamble:
{
  "proposals": [
    { "title": "Late-night kitchen wandering", "tagline": "for the 2am stretch" },
    { "title": "...", "tagline": "..." },
    { "title": "...", "tagline": "..." }
  ]
}`;

function buildPrompt(tracks: z.infer<typeof titleBodySchema>['tracks'], intent?: string): string {
  const lines = tracks
    .map((t, i) => {
      const tags = [
        t.mood,
        t.era,
        t.genre,
        t.energy !== undefined ? `energy ${t.energy.toFixed(2)}` : null,
      ]
        .filter(Boolean)
        .join(', ');
      return `${i + 1}. ${t.title} — ${t.artist}${tags ? ` (${tags})` : ''}`;
    })
    .join('\n');
  return `${intent ? `Listener intent: ${intent}\n\n` : ''}Tracks:\n${lines}\n\nReturn the JSON now.`;
}

function hashTracks(tracks: z.infer<typeof titleBodySchema>['tracks'], intent?: string): string {
  // Order-insensitive content hash so identical track sets yield the same key.
  const canonical = tracks
    .map((t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}`)
    .sort()
    .join('|');
  const full = `${intent ?? ''}::${canonical}`;
  let hash = 0;
  for (let i = 0; i < full.length; i++) {
    hash = (hash << 5) - hash + full.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function parseProposals(text: string): PlaylistTitleProposal[] | null {
  // Extract the first {...} block — models sometimes wrap with prose
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]) as {
      proposals?: Array<{ title?: unknown; tagline?: unknown }>;
    };
    const arr = parsed.proposals;
    if (!Array.isArray(arr)) return null;
    const cleaned: PlaylistTitleProposal[] = arr
      .map((p) => ({
        title: typeof p.title === 'string' ? p.title.trim() : '',
        tagline: typeof p.tagline === 'string' ? p.tagline.trim() : '',
      }))
      .filter((p) => p.title.length > 0)
      .slice(0, 3);
    return cleaned.length > 0 ? cleaned : null;
  } catch {
    return null;
  }
}

function fallbackProposals(
  tracks: z.infer<typeof titleBodySchema>['tracks'],
): PlaylistTitleProposal[] {
  const firstMood = tracks.find((t) => t.mood)?.mood ?? 'late-night';
  const firstEra = tracks.find((t) => t.era)?.era;
  return [
    {
      title: `${firstMood} — selected pieces`,
      tagline: firstEra ? `mostly ${firstEra}` : 'a long-form sit',
    },
    {
      title: 'Kitchen at midnight',
      tagline: 'low light, slow pace',
    },
    {
      title: 'The shape of next week',
      tagline: 'a quiet preview',
    },
  ];
}

playlistTitleRouter.post('/', zValidator('json', titleBodySchema), async (c) => {
  const body = c.req.valid('json');
  const env = c.env;
  const key = `playlist:title:${hashTracks(body.tracks, body.intent)}`;

  try {
    const cached = await env.KV.get<TitleResponse['proposals']>(key, 'json');
    if (cached) {
      return c.json<TitleResponse>({ proposals: cached, cached: true });
    }
  } catch {
    // ignore
  }

  let proposals: PlaylistTitleProposal[];
  try {
    const { text } = await callClaude(env, {
      tier: 'planning',
      feature: 'playlist_title',
      systemPrompt: TITLE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildPrompt(body.tracks, body.intent) }],
      maxTokens: 320,
      cacheStrategy: 'system',
    });
    proposals = parseProposals(text) ?? fallbackProposals(body.tracks);
  } catch {
    proposals = fallbackProposals(body.tracks);
  }

  try {
    await env.KV.put(key, JSON.stringify(proposals), { expirationTtl: 86400 });
  } catch {
    // ignore
  }

  return c.json<TitleResponse>({ proposals, cached: false });
});

export default playlistTitleRouter;
