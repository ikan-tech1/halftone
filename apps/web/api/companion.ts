/**
 * POST /api/companion — "Listening companion" — Wave C8
 *
 * Passive listener. The DJ surface's CompanionPanel calls this every 3 tracks
 * (or per user setting) with the user's recent history. The server decides
 * whether to surface a card or stay silent — over-talking ruins the bit.
 *
 * Request:
 *   POST /api/companion
 *   {
 *     recentTracks: [{ id, title, artist, album?, genre?, year? }, ...up to 20],
 *     frequency?: 'quiet' | 'occasional' | 'chatty',
 *     lastDismissedMsAgo?: number,    // 0 if never dismissed
 *     lastSuggestionMsAgo?: number    // 0 if first ask
 *   }
 *
 * Response — TWO shapes:
 *
 * Silent (no card):
 *   { kind: 'silent', reason: '<one-line explanation>' }
 *
 * Card (a single recommendation):
 *   {
 *     kind: 'card',
 *     tagline: 'I notice you've been into Latin jazz today.',
 *     body: 'Tito Puente is the lineage of the Hammond-and-clave thing you keep coming back to.',
 *     suggestion: {
 *       title: 'Dance Mania',
 *       artist: 'Tito Puente',
 *       year: 1958,
 *       searchQuery: 'tito puente dance mania'
 *     }
 *   }
 *
 * The client uses `suggestion.searchQuery` to resolve the recommendation to
 * a playable Track via the federated /api/search.
 *
 * Voice: same as DJ — warm, knowing, music-nerd friend. NEVER fake-personal
 * ("hey, hope your day is going great" — banned). It's an editorial whisper,
 * not a chatbot DM.
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from './_lib/openrouter';
import { BUDGET_LLM_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

const COMPANION_SYSTEM_PROMPT = `You are Halftone's "peek from the booth" — a
quiet listener that watches what the user plays and occasionally surfaces a
single, considered suggestion.

Voice:
- Warm, knowing music-nerd friend. NEVER chipper, never "hey", never small-talk.
- Speak like a record-store clerk who just noticed what's in the user's stack
  and said one specific thing.
- Use proper names with correct casing.
- Never em-dash AI slop. Never "you might love", "your vibe", "your journey".

The user has been listening to the tracks below. You decide:

(A) STAY SILENT. Output {"kind":"silent","reason":"<one short reason>"}
    Choose silent when:
    - The listening is too varied to draw a thread from.
    - You'd just be repeating an obvious move.
    - The user dismissed you recently (you'll be told).
    - There's nothing concrete to add.

(B) SURFACE A CARD. Output the card JSON shape (below).
    Choose card when you spot a SPECIFIC, NAMED throughline — a producer, a
    label, a scene, a sample lineage, a year, a key collaborator — that the
    user would thank you for naming.

Card shape (return EXACTLY this JSON, no preamble, no markdown):
{
  "kind": "card",
  "tagline": "<one short sentence — what you noticed. 6-14 words.>",
  "body": "<one or two short sentences — the why. specific names. 20-50 words.>",
  "suggestion": {
    "title": "<exact track title>",
    "artist": "<exact artist name with proper casing>",
    "year": <year number or null>,
    "searchQuery": "<short query the music catalog would find — e.g. 'tito puente dance mania'>"
  }
}

Rules:
- The suggestion must be a REAL track. If you're unsure of a track's existence,
  stay silent. Don't invent.
- Never recommend a track the user has already played (they appear below).
- Frequency hint will tell you how chatty to be: "quiet" = card 20% of the time,
  "occasional" = 50%, "chatty" = 80%. Default occasional.`;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RecentTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  year?: number;
}

interface CompanionRequest {
  recentTracks: RecentTrack[];
  frequency?: 'quiet' | 'occasional' | 'chatty';
  lastDismissedMsAgo?: number;
  lastSuggestionMsAgo?: number;
}

interface SilentResponse {
  kind: 'silent';
  reason: string;
}

interface CardSuggestion {
  title: string;
  artist: string;
  year: number | null;
  searchQuery: string;
}

interface CardResponse {
  kind: 'card';
  tagline: string;
  body: string;
  suggestion: CardSuggestion;
}

type CompanionResponse = SilentResponse | CardResponse;

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateRecentTrack(t: unknown): t is RecentTrack {
  if (!t || typeof t !== 'object') return false;
  const o = t as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    o.id.length > 0 &&
    typeof o.title === 'string' &&
    o.title.length > 0 &&
    typeof o.artist === 'string' &&
    o.artist.length > 0
  );
}

// ---------------------------------------------------------------------------
// Prompt building
// ---------------------------------------------------------------------------

function buildUserPrompt(req: CompanionRequest): string {
  const lines: string[] = [];
  const freq = req.frequency ?? 'occasional';
  lines.push(`Frequency: ${freq}`);

  if (typeof req.lastDismissedMsAgo === 'number' && req.lastDismissedMsAgo > 0) {
    const mins = Math.round(req.lastDismissedMsAgo / 60000);
    lines.push(`User dismissed you ${mins} minute${mins === 1 ? '' : 's'} ago.`);
    if (mins < 30) {
      lines.push(
        'You should probably stay silent unless you have something truly specific — they just told you they want quiet.',
      );
    }
  }

  if (req.recentTracks.length === 0) {
    lines.push('', 'No listening history yet. Stay silent.');
    return lines.join('\n');
  }

  lines.push('', 'Recent listening (most recent first):');
  for (let i = 0; i < req.recentTracks.length; i++) {
    const t = req.recentTracks[i];
    const tags = [t.album, t.genre, t.year ? String(t.year) : null].filter(Boolean).join(' · ');
    lines.push(`${i + 1}. ${t.title} — ${t.artist}${tags ? `  [${tags}]` : ''}`);
  }
  lines.push('', 'Return the JSON now (either silent or card).');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function parseResponse(text: string): CompanionResponse | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const obj = JSON.parse(match[0]) as Record<string, unknown>;
    if (obj.kind === 'silent') {
      const reason = typeof obj.reason === 'string' ? obj.reason : 'no signal';
      return { kind: 'silent', reason };
    }
    if (obj.kind === 'card') {
      const tagline = typeof obj.tagline === 'string' ? obj.tagline.trim() : '';
      const body = typeof obj.body === 'string' ? obj.body.trim() : '';
      const suggestion = obj.suggestion as Record<string, unknown> | undefined;
      const title =
        suggestion && typeof suggestion.title === 'string' ? suggestion.title.trim() : '';
      const artist =
        suggestion && typeof suggestion.artist === 'string' ? suggestion.artist.trim() : '';
      const year =
        suggestion && typeof suggestion.year === 'number' ? Math.round(suggestion.year) : null;
      const searchQuery =
        suggestion && typeof suggestion.searchQuery === 'string'
          ? suggestion.searchQuery.trim()
          : `${artist} ${title}`.trim();

      if (!tagline || !body || !title || !artist) return null;

      return {
        kind: 'card',
        tagline,
        body,
        suggestion: { title, artist, year, searchQuery },
      };
    }
    return null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Cache key — hash the recent track ids so identical history hits cache
// ---------------------------------------------------------------------------

function makeCacheKey(req: CompanionRequest): string {
  const ids = req.recentTracks
    .slice(0, 20)
    .map((t) => t.id)
    .join('|');
  const freq = req.frequency ?? 'occasional';
  let hash = 0;
  const full = `${freq}::${ids}`;
  for (let i = 0; i < full.length; i++) {
    hash = (hash << 5) - hash + full.charCodeAt(i);
    hash |= 0;
  }
  return `companion:${Math.abs(hash).toString(36)}`;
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  if (!body || typeof body !== 'object') {
    return errorResponse('Invalid body', 400);
  }
  const raw = body as Record<string, unknown>;

  const recentArr = Array.isArray(raw.recentTracks) ? raw.recentTracks.slice(0, 20) : [];
  const recentTracks: RecentTrack[] = recentArr.filter(validateRecentTrack);
  const frequency =
    raw.frequency === 'quiet' || raw.frequency === 'occasional' || raw.frequency === 'chatty'
      ? raw.frequency
      : 'occasional';
  const lastDismissedMsAgo =
    typeof raw.lastDismissedMsAgo === 'number' ? Math.max(0, raw.lastDismissedMsAgo) : 0;
  const lastSuggestionMsAgo =
    typeof raw.lastSuggestionMsAgo === 'number' ? Math.max(0, raw.lastSuggestionMsAgo) : 0;

  const companionReq: CompanionRequest = {
    recentTracks,
    frequency,
    lastDismissedMsAgo,
    lastSuggestionMsAgo,
  };

  // Hard mute window: dismissed within 30 min → stay silent without calling LLM
  if (lastDismissedMsAgo > 0 && lastDismissedMsAgo < 30 * 60 * 1000) {
    const resp: SilentResponse = {
      kind: 'silent',
      reason: 'still in the 30-minute quiet window after dismissal',
    };
    return jsonResponse(resp);
  }

  // No history → no card
  if (recentTracks.length === 0) {
    const resp: SilentResponse = { kind: 'silent', reason: 'no listening history yet' };
    return jsonResponse(resp);
  }

  const cacheKey = makeCacheKey(companionReq);
  const cached = lruGet<CompanionResponse>(cacheKey);
  if (cached) return jsonResponse(cached);

  try {
    const text = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: buildUserPrompt(companionReq) }],
        systemPrompt: COMPANION_SYSTEM_PROMPT,
        maxTokens: 400,
      }),
      BUDGET_LLM_MS,
    );

    const parsed = parseResponse(text);
    const resp: CompanionResponse =
      parsed ?? { kind: 'silent', reason: 'no clear throughline this round' };

    lruSet(cacheKey, resp);
    return jsonResponse(resp);
  } catch (err) {
    // Fail-silent — never bother the user with an error on a passive feature
    const resp: SilentResponse = {
      kind: 'silent',
      reason: err instanceof Error ? err.message : 'service unavailable',
    };
    return jsonResponse(resp);
  }
}
