/**
 * POST /api/playlist/title
 *
 * AI playlist titler — Vercel Edge Function
 * Replaces services/api/src/routes/playlist/title.ts
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from '../_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from '../_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TrackHint {
  id?: string;
  title: string;
  artist: string;
  mood?: string;
  era?: string;
  energy?: number;
  genre?: string;
}

interface PlaylistTitleProposal {
  title: string;
  tagline: string;
}

interface TitleResponse {
  proposals: PlaylistTitleProposal[];
  cached: boolean;
}

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashTracks(tracks: TrackHint[], intent?: string): string {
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

function buildPrompt(tracks: TrackHint[], intent?: string): string {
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

function parseProposals(text: string): PlaylistTitleProposal[] | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]) as {
      proposals?: Array<{ title?: unknown; tagline?: unknown }>;
    };
    const arr = parsed.proposals;
    if (!Array.isArray(arr)) return null;
    const cleaned = arr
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

function fallbackProposals(tracks: TrackHint[]): PlaylistTitleProposal[] {
  const firstMood = tracks.find((t) => t.mood)?.mood ?? 'late-night';
  const firstEra = tracks.find((t) => t.era)?.era;
  return [
    {
      title: `${firstMood} — selected pieces`,
      tagline: firstEra ? `mostly ${firstEra}` : 'a long-form sit',
    },
    { title: 'Kitchen at midnight', tagline: 'low light, slow pace' },
    { title: 'The shape of next week', tagline: 'a quiet preview' },
  ];
}

// ---------------------------------------------------------------------------
// Validate track hint
// ---------------------------------------------------------------------------

function validateTrackHint(t: unknown): t is TrackHint {
  if (!t || typeof t !== 'object') return false;
  const obj = t as Record<string, unknown>;
  return (
    typeof obj.title === 'string' &&
    obj.title.length > 0 &&
    obj.title.length <= 160 &&
    typeof obj.artist === 'string' &&
    obj.artist.length > 0 &&
    obj.artist.length <= 160
  );
}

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

  let body: { tracks?: unknown; intent?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  if (!Array.isArray(body.tracks)) {
    return errorResponse('tracks must be an array', 400);
  }

  const rawTracks = body.tracks as unknown[];
  if (rawTracks.length < 5 || rawTracks.length > 40) {
    return errorResponse('tracks must have 5-40 items', 400);
  }

  const tracks: TrackHint[] = [];
  for (const t of rawTracks) {
    if (!validateTrackHint(t)) {
      return errorResponse('Each track must have title and artist strings', 400);
    }
    tracks.push(t);
  }

  const intent = typeof body.intent === 'string' ? body.intent.slice(0, 280) : undefined;
  const key = `playlist:title:${hashTracks(tracks, intent)}`;

  // In-memory cache check
  const cached = lruGet<PlaylistTitleProposal[]>(key);
  if (cached) {
    return jsonResponse<TitleResponse>({ proposals: cached, cached: true });
  }

  let proposals: PlaylistTitleProposal[];
  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: buildPrompt(tracks, intent) }],
        systemPrompt: TITLE_SYSTEM_PROMPT,
        maxTokens: 320,
      }),
      BUDGET_LLM_MS,
    );
    proposals = parseProposals(text) ?? fallbackProposals(tracks);
  } catch {
    proposals = fallbackProposals(tracks);
  }

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  lruSet(key, proposals);
  return jsonResponse<TitleResponse>({ proposals, cached: false });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/playlist/title failed: ${message}`, 500);
  }
}
