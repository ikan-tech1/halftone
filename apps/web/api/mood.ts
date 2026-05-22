/**
 * POST /api/mood — "Mood from text" — Wave C6
 *
 * Free-form text → curated playlist. Owl Alpha parses the mood text into a
 * structured query intent ({ tempo, energy, instrumentation, decade,
 * lyrical_themes, search_terms }), then we run the search terms against the
 * local seed catalog (apps/web/public/seed/catalog.json), rank the results,
 * and return a 12-track playlist plus the editorial framing the model wrote
 * for the listener.
 *
 * Request:
 *   POST /api/mood
 *   { text: "rainy sunday morning", count?: 12 }
 *
 * Response:
 *   {
 *     text: string,
 *     intent: { tempo, energy, instrumentation, decade, lyrical_themes, search_terms },
 *     tagline: string,         // editorial single line — "for the slow waking up"
 *     subtitle: string,        // 1-2 sentence body — what the playlist is doing
 *     tracks: CatalogTrack[],  // up to count tracks from the seed catalog
 *     cached: boolean
 *   }
 *
 * Free at the floor: no external API key required. The local seed catalog is
 * already shipped with the web app; the LLM call is the only cost — and it's
 * Owl Alpha (free tier).
 *
 * NOTE: We deliberately do NOT call /api/search from inside this function
 * (it would mean a same-origin self-fetch in a single edge isolate, which
 * adds latency and a failure surface). The seed catalog is small and we can
 * search it inline far more cheaply.
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from './_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

const MOOD_SYSTEM_PROMPT = `You are Halftone's mood translator. The listener
gives you a short evocative description ("rainy sunday morning", "driving
through the desert at dusk", "writing the email I keep avoiding") and you
return a structured JSON object describing what music fits.

Voice (for tagline + subtitle):
- Warm, literary, music-nerd friend. Slightly cheeky.
- No marketing-speak. No "perfect for". No "vibes". No "your moment".
- Reads like a thoughtful playlist note on a record sleeve.

Return EXACTLY this JSON shape, no preamble, no markdown:
{
  "tagline": "<5-9 word italic line, e.g. 'for the slow waking up'>",
  "subtitle": "<one or two sentences naming what the playlist is doing — concrete, not generic>",
  "intent": {
    "tempo": "<slow|midtempo|upbeat|frantic>",
    "energy": <number 0.0-1.0>,
    "instrumentation": ["<piano|guitar|strings|ambient pads|drum machine|...>", "..."],
    "decade": "<1960s|1970s|1980s|1990s|2000s|2010s|2020s|any>",
    "lyrical_themes": ["<one or two themes — leave [] if instrumental>"]
  },
  "search_terms": ["<3-6 short query terms that would surface fitting tracks in a music catalog>"]
}

Rules:
- search_terms should be GENRE / MOOD / ARTIST descriptors a music catalog would index — e.g. "ambient", "bossa nova", "lo-fi", "Nick Drake". Not full sentences.
- decade "any" means no decade preference.
- Never hedge.
- The tagline must NOT include the listener's literal phrase — it's a translation, not an echo.`;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MoodIntent {
  tempo: string;
  energy: number;
  instrumentation: string[];
  decade: string;
  lyrical_themes: string[];
}

interface MoodLLMResponse {
  tagline: string;
  subtitle: string;
  intent: MoodIntent;
  search_terms: string[];
}

interface CatalogTrackJson {
  id: string;
  iaIdentifier?: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  durationMs: number;
  streamUrl: string;
  artworkUrl?: string;
  year?: number;
  license?: string;
  description?: string;
  source?: string;
}

interface CatalogJson {
  tracks: CatalogTrackJson[];
}

interface MoodResponse {
  text: string;
  intent: MoodIntent;
  tagline: string;
  subtitle: string;
  tracks: CatalogTrackJson[];
  cached: boolean;
}

// ---------------------------------------------------------------------------
// Catalog fetch + ranking
// ---------------------------------------------------------------------------

let _catalogCache: CatalogTrackJson[] | null = null;

async function loadCatalog(baseUrl: string): Promise<CatalogTrackJson[]> {
  if (_catalogCache) return _catalogCache;
  try {
    const res = await fetch(`${baseUrl}/seed/catalog.json`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      _catalogCache = [];
      return _catalogCache;
    }
    const data = (await res.json()) as CatalogJson | CatalogTrackJson[];
    _catalogCache = Array.isArray(data) ? data : (data.tracks ?? []);
    return _catalogCache;
  } catch {
    _catalogCache = [];
    return _catalogCache;
  }
}

function scoreTrack(track: CatalogTrackJson, terms: string[], intent: MoodIntent): number {
  const haystack = [track.title, track.artist, track.album, track.genre, track.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let score = 0;
  for (const term of terms) {
    const t = term.toLowerCase().trim();
    if (!t) continue;
    if (haystack.includes(t)) score += 3;
    // Subword bonus — partial term match
    for (const word of t.split(/\s+/)) {
      if (word.length > 2 && haystack.includes(word)) score += 0.5;
    }
  }
  // Instrumentation match
  for (const inst of intent.instrumentation) {
    if (haystack.includes(inst.toLowerCase())) score += 1.5;
  }
  // Decade match
  if (intent.decade !== 'any' && track.year) {
    const decade = Math.floor(track.year / 10) * 10;
    if (`${decade}s` === intent.decade.toLowerCase()) score += 1;
  }
  return score;
}

/**
 * Pick tracks from the catalog matching the search terms + intent.
 * If too few match, top up with the highest-scoring near-matches so the
 * playlist always reaches the requested count.
 */
function pickPlaylist(
  catalog: CatalogTrackJson[],
  terms: string[],
  intent: MoodIntent,
  count: number,
): CatalogTrackJson[] {
  if (catalog.length === 0) return [];

  const scored = catalog
    .map((t) => ({ t, score: scoreTrack(t, terms, intent) }))
    .sort((a, b) => b.score - a.score);

  const hits = scored.filter((s) => s.score > 0).map((s) => s.t);

  if (hits.length >= count) return hits.slice(0, count);

  // Top up — take a few near-matches by genre/mood, never duplicates.
  const seen = new Set(hits.map((t) => t.id));
  const fillers = scored
    .filter((s) => !seen.has(s.t.id))
    .slice(0, count - hits.length)
    .map((s) => s.t);
  return [...hits, ...fillers].slice(0, count);
}

// ---------------------------------------------------------------------------
// LLM parse
// ---------------------------------------------------------------------------

function parseLLMResponse(text: string): MoodLLMResponse | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const obj = JSON.parse(match[0]) as Partial<MoodLLMResponse>;
    const intent = obj.intent ?? ({} as Partial<MoodIntent>);
    if (typeof obj.tagline !== 'string' || obj.tagline.length === 0) return null;
    if (typeof obj.subtitle !== 'string' || obj.subtitle.length === 0) return null;
    if (!Array.isArray(obj.search_terms) || obj.search_terms.length === 0) return null;

    return {
      tagline: obj.tagline.trim(),
      subtitle: obj.subtitle.trim(),
      intent: {
        tempo: typeof intent.tempo === 'string' ? intent.tempo : 'midtempo',
        energy: typeof intent.energy === 'number' ? intent.energy : 0.5,
        instrumentation: Array.isArray(intent.instrumentation) ? intent.instrumentation : [],
        decade: typeof intent.decade === 'string' ? intent.decade : 'any',
        lyrical_themes: Array.isArray(intent.lyrical_themes) ? intent.lyrical_themes : [],
      },
      search_terms: obj.search_terms.filter((t): t is string => typeof t === 'string').slice(0, 8),
    };
  } catch {
    return null;
  }
}

function fallbackResponse(text: string): MoodLLMResponse {
  // Deterministic fallback — never empty, even if Owl Alpha is unavailable.
  const lower = text.toLowerCase();
  const isMorning = /morning|wake|sunrise|coffee|breakfast/.test(lower);
  const isNight = /night|midnight|late|sleep|dream|2am|insomnia/.test(lower);
  const isRain = /rain|stormy|grey|gray|cloudy|drizzle/.test(lower);
  const isUpbeat = /run|drive|gym|workout|party|dance|energy/.test(lower);

  const tempo = isUpbeat ? 'upbeat' : isNight ? 'slow' : 'midtempo';
  const energy = isUpbeat ? 0.8 : isNight ? 0.2 : isRain ? 0.35 : 0.5;
  const decade = 'any';
  const search_terms = isRain
    ? ['ambient', 'jazz', 'soft', 'piano']
    : isMorning
      ? ['acoustic', 'folk', 'soft', 'pastoral']
      : isNight
        ? ['ambient', 'late night', 'jazz', 'minimal']
        : isUpbeat
          ? ['electronic', 'dance', 'beat', 'rhythm']
          : ['indie', 'mellow', 'folk', 'instrumental'];

  return {
    tagline: isNight
      ? 'for the slow late hours'
      : isMorning
        ? 'for the slow waking up'
        : isUpbeat
          ? 'a pulse to keep'
          : 'a quiet sit',
    subtitle: 'A short selection that sits at the edge of the room — patient, considered, not a hurry.',
    intent: {
      tempo,
      energy,
      instrumentation: isRain ? ['piano', 'ambient pads'] : ['guitar', 'piano'],
      decade,
      lyrical_themes: [],
    },
    search_terms,
  };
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

  let body: { text?: unknown; count?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  if (typeof body.text !== 'string' || body.text.trim().length === 0) {
    return errorResponse('text is required', 400);
  }
  if (body.text.length > 500) {
    return errorResponse('text too long (max 500 chars)', 400);
  }
  const text = body.text.trim();
  const count = Math.max(4, Math.min(24, Number(body.count ?? 12) || 12));

  const cacheKey = `mood:${text.toLowerCase()}:${count}`;
  const cached = lruGet<MoodResponse>(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true });
  }

  try {
    // Resolve origin — prefer the incoming Host header so dev-mode middleware
    // (which sets req.url's host to "localhost" without a port) still finds
    // the seed catalog. Vercel edge wraps the real host onto the Request, so
    // this is also correct in production.
    const reqUrl = new URL(req.url);
    const forwardedHost = req.headers.get('host');
    const protocol =
      req.headers.get('x-forwarded-proto') ?? reqUrl.protocol.replace(':', '') ?? 'https';
    const host = forwardedHost ?? reqUrl.host;
    const baseUrl = `${protocol}://${host}`;

    // Parallel fan-out: load the catalog while the LLM parses the mood text.
    const [llmText, catalog] = await Promise.all([
      withTimeout(
        callOwl({
          messages: [{ role: 'user', content: `Listener says: "${text}". Return the JSON now.` }],
          systemPrompt: MOOD_SYSTEM_PROMPT,
          maxTokens: 600,
        }),
        BUDGET_LLM_MS,
      ).catch(() => ''),
      loadCatalog(baseUrl),
    ]);

    const parsed = parseLLMResponse(llmText) ?? fallbackResponse(text);
    const tracks = pickPlaylist(catalog, parsed.search_terms, parsed.intent, count);

    const response: MoodResponse = {
      text,
      intent: parsed.intent,
      tagline: parsed.tagline,
      subtitle: parsed.subtitle,
      tracks,
      cached: false,
    };

    if (Date.now() - start < BUDGET_TOTAL_MS) {
      lruSet(cacheKey, response);
    }
    return jsonResponse(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/mood failed: ${message}`, 500);
  }
}
