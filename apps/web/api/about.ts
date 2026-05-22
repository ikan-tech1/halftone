/**
 * POST /api/about — "Tell me about this song" — Wave C5
 *
 * Streaming SSE endpoint. Owl Alpha generates a short editorial paragraph
 * about a track: the artist's significance, the album's place, what to
 * listen for, comparable music. Caller is the Now Playing Lyrics panel
 * "Tell me about this song" button + the new ABOUT panel on PanelDock.
 *
 * Request shape:
 *   POST /api/about
 *   { trackId, title, artist, album?, year? }
 *
 * SSE event stream:
 *   data: {"type":"text_delta","delta":"..."}\n\n
 *   data: {"type":"done"}\n\n
 *   data: {"type":"error","message":"..."}\n\n
 *
 * Cached: same-trackId responses served from in-memory LRU.
 *
 * Voice rules (HALFTONE_SPEC.md §3.3): warm, knowing, slightly cheeky.
 * Music-nerd friend. Never em-dash AI slop. Reference proper names with
 * correct casing. The body should read like liner notes you'd save.
 */

import {
  CORS_HEADERS,
  type OpenRouterMessage,
  errorResponse,
  lruGet,
  lruSet,
  streamOwl,
} from './_lib/openrouter';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

const ABOUT_SYSTEM_PROMPT = `You are Halftone's resident music writer. You write
short editorial pieces about songs for a curious listener who has just hit
"Tell me about this song" mid-play.

Voice:
- Warm, knowing, music-nerd friend. Slightly cheeky.
- Never bro. Never em-dash AI slop. Never "you might enjoy".
- Use proper names (Bon Iver, Sigur Rós) with their correct casing.
- Reads like the liner notes on a record you'd actually save.

Structure (4 short paragraphs, each 1-3 sentences):
1. Who the artist is and why they matter (a single, specific claim — not a
   resume).
2. Where the album / track sits in their arc (era, scene, what was around it).
3. What to listen for in THIS track — a specific moment, instrument, or
   production decision.
4. If they like this, try [Artist — Album]. Three comparables, one line each.

Rules:
- Total length: 220-340 words. Tight. Dense.
- No headers, no bullets, no markdown — just prose with line breaks
  between the four paragraphs.
- Never hedge ("maybe", "perhaps"). Speak with conviction.
- If you don't know the track, say so plainly in one line and pivot to the
  artist's broader work — never invent details.`;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AboutRequest {
  trackId: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
}

type SSEEvent =
  | { type: 'text_delta'; delta: string }
  | { type: 'done' }
  | { type: 'error'; message: string };

// ---------------------------------------------------------------------------
// SSE helper
// ---------------------------------------------------------------------------

function encodeSSE(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

function makeCacheKey(req: AboutRequest): string {
  const slug = `${req.title}::${req.artist}::${req.album ?? ''}::${req.year ?? ''}`
    .toLowerCase()
    .replace(/\s+/g, '-')
    .slice(0, 240);
  return `about:${req.trackId}:${slug}`;
}

function buildUserPrompt(req: AboutRequest): string {
  const lines = [
    `Track: ${req.title}`,
    `Artist: ${req.artist}`,
  ];
  if (req.album) lines.push(`Album: ${req.album}`);
  if (req.year) lines.push(`Year: ${req.year}`);
  lines.push('', 'Write the editorial piece now. Four paragraphs, plain prose.');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateAboutRequest(body: unknown): AboutRequest | null {
  if (!body || typeof body !== 'object') return null;
  const o = body as Record<string, unknown>;
  if (typeof o.trackId !== 'string' || o.trackId.length === 0 || o.trackId.length > 256) return null;
  if (typeof o.title !== 'string' || o.title.length === 0 || o.title.length > 240) return null;
  if (typeof o.artist !== 'string' || o.artist.length === 0 || o.artist.length > 240) return null;
  const album =
    typeof o.album === 'string' && o.album.length > 0 && o.album.length <= 240 ? o.album : undefined;
  const year =
    typeof o.year === 'number' && Number.isInteger(o.year) && o.year > 1800 && o.year < 3000
      ? o.year
      : undefined;
  return { trackId: o.trackId, title: o.title, artist: o.artist, album, year };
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

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  const aboutReq = validateAboutRequest(raw);
  if (!aboutReq) {
    return errorResponse('trackId, title, artist are required strings', 400);
  }

  const cacheKey = makeCacheKey(aboutReq);
  const cached = lruGet<string>(cacheKey);

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (event: SSEEvent) => {
        controller.enqueue(encoder.encode(encodeSSE(event)));
      };

      try {
        if (cached) {
          // Replay cached text in small chunks so the client still gets the
          // streaming reveal — the brand's signature pulse + paragraph fade.
          const chunks = cached.match(/.{1,40}/gs) ?? [cached];
          for (const c of chunks) {
            enqueue({ type: 'text_delta', delta: c });
            // Tiny pause so the reveal feels considered, not instant.
            await new Promise((r) => setTimeout(r, 12));
          }
          enqueue({ type: 'done' });
          controller.close();
          return;
        }

        const messages: OpenRouterMessage[] = [
          { role: 'user', content: buildUserPrompt(aboutReq) },
        ];

        let accumulated = '';
        for await (const event of streamOwl({
          messages,
          systemPrompt: ABOUT_SYSTEM_PROMPT,
          maxTokens: 800,
        })) {
          if (event.type === 'text') {
            accumulated += event.delta;
            enqueue({ type: 'text_delta', delta: event.delta });
          }
        }

        if (accumulated.trim().length > 0) {
          lruSet(cacheKey, accumulated);
        }
        enqueue({ type: 'done' });
      } catch (err) {
        enqueue({
          type: 'error',
          message: err instanceof Error ? err.message : 'Could not load the writeup right now.',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      ...CORS_HEADERS,
    },
  });
}
