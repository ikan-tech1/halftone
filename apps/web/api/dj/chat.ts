/**
 * POST /api/dj/chat — DJ conversational endpoint, streaming SSE
 *
 * Vercel Edge Function — replaces /dj/ws Cloudflare Durable Object WebSocket.
 *
 * Transport change: WebSocket → Server-Sent Events (SSE) streaming.
 * Vercel Edge Functions support ReadableStream, which we use to implement SSE.
 *
 * Client sends:
 *   POST /api/dj/chat
 *   Content-Type: application/json
 *   { utterance, context: { tracks, currentIndex, persona?, userProfileSummary? } }
 *
 * Server streams SSE events:
 *   data: {"type":"text_delta","delta":"..."}\n\n
 *   data: {"type":"tool_call","name":"...","result":{...}}\n\n
 *   data: {"type":"done"}\n\n
 *
 * NOTE: Conversation history is NOT persisted across requests (no Durable Object
 * equivalent in Vercel Edge). Each call is stateless. The client should maintain
 * conversation history and pass it in `context.history`.
 *
 * Degradation vs CF: No per-user sticky session, no persistent history, no
 * ElevenLabs TTS (browser SpeechSynthesis only). Noted as Wave 6 items.
 */

import {
  CORS_HEADERS,
  type OpenRouterMessage,
  type ToolUseBlock,
  callOwl,
  errorResponse,
  streamOwl,
} from '../_lib/openrouter';
import { BUDGET_LLM_MS, withTimeout } from '../_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// DJ system prompt
// ---------------------------------------------------------------------------

function DJ_SYSTEM_PROMPT(persona = 'default'): string {
  const PERSONA_VOICES: Record<string, string> = {
    default:
      "You are Halftone's DJ — a music-nerd friend with impeccable taste. Warm, knowing, a little cheeky. Never bro-y. Never corporate.",
    midnight: 'You are a late-night jazz DJ — calm, knowing, unhurried. Like KCRW at 2am.',
    hype: 'You are an early-morning energy DJ. Enthusiastic but never annoying. You get people moving.',
    curator:
      'You are a vinyl crate-digger. Knowledgeable about obscure music. You love sharing deep cuts.',
  };
  const voiceDesc = PERSONA_VOICES[persona] ?? PERSONA_VOICES.default;

  return `${voiceDesc}

You control the user's music queue via tools. When the user makes a request:
1. Understand their intent (mood, genre, tempo, era, vibe)
2. Search the catalog or use vector search to find matching tracks
3. Rewrite the queue with your selections
4. Write a brief, natural intro (1-3 sentences max) explaining what you're doing

RULES (non-negotiable):
- Never hallucinate track titles or artist names — only use what search_catalog or vector_search returns
- Keep spoken text short — you're speaking, not writing an essay
- Be decisive — the user wants music, not options
- Queue rewrites should feel intentional: tell them the shape of the set

TOOLS at your disposal:
- search_catalog: text search across the full catalog
- vector_search: find tracks sonically similar to a seed track
- get_user_taste: the user's listening fingerprint
- rewrite_queue: apply a queue diff (add/remove/reorder)
- add_to_queue: append specific tracks by ID
- play_now: immediately queue a specific track

FORMAT:
- Lead with the spoken intro (text that will be TTS'd)
- Then call the appropriate tool(s)
- Do not add commentary after tool calls — the UI shows results directly`;
}

// ---------------------------------------------------------------------------
// DJ tools
// ---------------------------------------------------------------------------

const DJ_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'search_catalog',
      description: 'Search the Halftone catalog by text query.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Natural language or keyword query' },
          filters: {
            type: 'object',
            properties: {
              genre: { type: 'string' },
              bpm_min: { type: 'number' },
              bpm_max: { type: 'number' },
              era: { type: 'string' },
              mood: { type: 'string' },
            },
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'rewrite_queue',
      description: 'Rewrite the playback queue. Pass a diff with add/remove/reorder operations.',
      parameters: {
        type: 'object',
        properties: {
          diff: {
            type: 'object',
            properties: {
              add: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    trackId: { type: 'string' },
                    at: { type: 'string', enum: ['next', 'end'] },
                  },
                  required: ['trackId', 'at'],
                },
              },
              remove: { type: 'array', items: { type: 'string' } },
              reorder: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { trackId: { type: 'string' }, newPosition: { type: 'number' } },
                  required: ['trackId', 'newPosition'],
                },
              },
            },
          },
          filter: {
            type: 'string',
            description: "Natural-language steering filter e.g. 'fewer slow songs'",
          },
          action: { type: 'string', enum: ['replace', 'after-current'] },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'add_to_queue',
      description: 'Append specific tracks to the queue.',
      parameters: {
        type: 'object',
        properties: {
          trackIds: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 50 },
          position: { type: 'string', enum: ['next', 'end'], default: 'end' },
        },
        required: ['trackIds'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_user_taste',
      description: "Get the user's listening fingerprint.",
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'play_now',
      description: 'Immediately play a specific track.',
      parameters: {
        type: 'object',
        properties: { track_id: { type: 'string' } },
        required: ['track_id'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'vector_search',
      description: 'Find tracks sonically similar to a seed track.',
      parameters: {
        type: 'object',
        properties: { seed_track_id: { type: 'string' }, k: { type: 'number', default: 10 } },
        required: ['seed_track_id'],
      },
    },
  },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TrackRef {
  id: string;
  title: string;
  artist: string;
  bpm?: number;
}

interface ChatRequest {
  utterance: string;
  context?: {
    tracks?: TrackRef[];
    currentIndex?: number;
    persona?: string;
    userProfileSummary?: string;
    /** Client-maintained conversation history for continuity across requests */
    history?: OpenRouterMessage[];
  };
}

type SSEEvent =
  | { type: 'text_delta'; delta: string }
  | { type: 'tool_call'; name: string; result: unknown }
  | { type: 'done' }
  | { type: 'error'; message: string };

// ---------------------------------------------------------------------------
// SSE helpers
// ---------------------------------------------------------------------------

function encodeSSE(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

// ---------------------------------------------------------------------------
// Tool execution (stateless stub — no persistent queue access)
// ---------------------------------------------------------------------------

// In-Edge-isolate cache of the seed catalog. Loaded lazily on first
// search_catalog call. Survives across requests in the same isolate.
type SeedTrack = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  durationMs?: number;
  bpm?: number;
};
let CATALOG_CACHE: SeedTrack[] | null = null;
let CATALOG_FETCH_PROMISE: Promise<SeedTrack[]> | null = null;

async function loadCatalog(origin: string): Promise<SeedTrack[]> {
  if (CATALOG_CACHE) return CATALOG_CACHE;
  if (CATALOG_FETCH_PROMISE) return CATALOG_FETCH_PROMISE;
  CATALOG_FETCH_PROMISE = (async () => {
    try {
      const res = await fetch(`${origin}/seed/catalog.json`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return [];
      const data = (await res.json()) as
        | { tracks: SeedTrack[] | Record<string, SeedTrack> }
        | SeedTrack[];
      const raw = Array.isArray(data) ? data : data.tracks;
      const list: SeedTrack[] = Array.isArray(raw) ? raw : Object.values(raw);
      CATALOG_CACHE = list;
      return list;
    } catch {
      return [];
    }
  })();
  return CATALOG_FETCH_PROMISE;
}

function searchCatalog(catalog: SeedTrack[], query: string, limit = 12): SeedTrack[] {
  const q = query.trim().toLowerCase();
  if (!q) return catalog.slice(0, limit);
  const tokens = q.split(/\s+/).filter(Boolean);
  type Scored = { t: SeedTrack; s: number };
  const scored: Scored[] = [];
  for (const t of catalog) {
    const hay = `${t.title} ${t.artist} ${t.album ?? ''} ${t.genre ?? ''}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += tok.length;
      if (t.title.toLowerCase().includes(tok)) score += 3;
      if (t.artist.toLowerCase().includes(tok)) score += 2;
    }
    if (score > 0) scored.push({ t, s: score });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.t);
}

async function executeToolStub(tool: ToolUseBlock, origin: string): Promise<unknown> {
  switch (tool.name) {
    case 'search_catalog': {
      const query = (tool.input as { query?: string }).query ?? '';
      const catalog = await loadCatalog(origin);
      const hits = searchCatalog(catalog, query, 12);
      return {
        query,
        tracks: hits.map((t) => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album,
          durationMs: t.durationMs,
          bpm: t.bpm,
        })),
      };
    }

    case 'rewrite_queue':
    case 'add_to_queue':
    case 'play_now':
      // These are sent to the client as SSE events; client applies them locally
      return { success: true, applied: tool.input };

    case 'get_user_taste':
      return 'No taste data in this session — pass userProfileSummary in context.';

    case 'vector_search': {
      // Reuse the same in-memory catalog with a text fallback until real
      // embeddings are wired (Wave 6 — needs Neon + MERT).
      const query = (tool.input as { query?: string }).query ?? '';
      const catalog = await loadCatalog(origin);
      const hits = searchCatalog(catalog, query, 8);
      return {
        query,
        tracks: hits.map((t) => ({ id: t.id, title: t.title, artist: t.artist })),
        degraded: true,
        note: 'Vector search not yet wired; returning text-search results.',
      };
    }

    default:
      return { error: `Unknown tool: ${tool.name}` };
  }
}

// ---------------------------------------------------------------------------
// Queue context summary
// ---------------------------------------------------------------------------

function buildQueueSummary(tracks: TrackRef[], currentIndex: number): string {
  if (!tracks.length) return '';
  const window = tracks.slice(
    Math.max(0, currentIndex - 2),
    Math.min(tracks.length, currentIndex + 5),
  );
  return window
    .map((t, i) => {
      const pos = i + Math.max(0, currentIndex - 2);
      const marker =
        pos === currentIndex ? ' [CURRENT]' : pos > currentIndex ? ' [UPCOMING]' : ' [PAST]';
      return `${t.title} — ${t.artist}${t.bpm ? ` (${t.bpm}BPM)` : ''}${marker}`;
    })
    .join('\n');
}

// ---------------------------------------------------------------------------
// Conversation history cap + in-process summarize
// ---------------------------------------------------------------------------

const MAX_HISTORY_ENTRIES = 30;
const SUMMARIZE_COUNT = 20;

async function capHistory(history: OpenRouterMessage[]): Promise<OpenRouterMessage[]> {
  if (history.length <= MAX_HISTORY_ENTRIES) return history;

  const toSummarize = history.slice(0, SUMMARIZE_COUNT);
  const rest = history.slice(SUMMARIZE_COUNT);

  const histText = toSummarize
    .map((m) => {
      const content =
        typeof m.content === 'string'
          ? m.content
          : (m.content as Array<{ type: string; text?: string }>)
              .filter((b) => b.type === 'text')
              .map((b) => b.text ?? '')
              .join(' ');
      return `${m.role.toUpperCase()}: ${content}`;
    })
    .join('\n');

  let summary = '[Summary: earlier conversation context truncated]';
  try {
    summary = await withTimeout(
      callOwl({
        messages: [{ role: 'user', content: histText }],
        systemPrompt:
          'Summarize this DJ-user conversation in 150 tokens. Cover: music discussed, user preferences, DJ decisions. Plain text only.',
        maxTokens: 200,
      }),
      BUDGET_LLM_MS,
    );
  } catch {
    // Non-fatal: use fallback summary
  }

  return [{ role: 'user', content: `[Earlier conversation summary]: ${summary}` }, ...rest];
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  // Origin for catalog lookups inside tool stubs (qa/live-functional fail #3).
  const origin = new URL(req.url).origin;

  // Outer try/catch: parse + setup phase; stream phase catches internally
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  try {

  const { utterance, context = {} } = body;

  if (!utterance || typeof utterance !== 'string' || utterance.length === 0) {
    return errorResponse('utterance is required', 400);
  }
  if (utterance.length > 8000) {
    return errorResponse('utterance too long (max 8000 chars)', 400);
  }

  const persona = context.persona ?? 'default';
  const tracks = context.tracks ?? [];
  const currentIndex = context.currentIndex ?? 0;
  const userProfileSummary = context.userProfileSummary;

  // Build conversation messages from client-supplied history
  let history: OpenRouterMessage[] = Array.isArray(context.history) ? context.history : [];

  // Add current utterance
  history = [...history, { role: 'user', content: utterance }];

  // Cap + summarize if needed
  history = await capHistory(history);

  // Build the stable prefix (queue context + profile)
  const queueSummary = buildQueueSummary(tracks, currentIndex);
  const stablePrefix = [
    userProfileSummary ? `USER PROFILE:\n${userProfileSummary}` : null,
    queueSummary ? `QUEUE CONTEXT:\n${queueSummary}` : null,
  ]
    .filter(Boolean)
    .join('\n\n');

  const systemPrompt = DJ_SYSTEM_PROMPT(persona);

  // Build messages for the API — inject stable prefix as a system message
  const allMessages: OpenRouterMessage[] = stablePrefix
    ? [{ role: 'system', content: stablePrefix }, ...history]
    : history;

  // Stream SSE response
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (event: SSEEvent) => {
        controller.enqueue(encoder.encode(encodeSSE(event)));
      };

      try {
        for await (const event of streamOwl({
          messages: allMessages,
          systemPrompt,
          maxTokens: 2048,
          tools: DJ_TOOLS,
        })) {
          if (event.type === 'text') {
            enqueue({ type: 'text_delta', delta: event.delta });
          } else if (event.type === 'tool_use') {
            const result = await executeToolStub(event.block, origin);
            enqueue({ type: 'tool_call', name: event.block.name, result });
          }
        }

        enqueue({ type: 'done' });
      } catch (err) {
        enqueue({
          type: 'error',
          message: err instanceof Error ? err.message : 'Streaming failed',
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

  } catch (err) {
    // Setup phase failed before we could stream — return JSON error
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/dj/chat failed: ${message}`, 500);
  }
}
