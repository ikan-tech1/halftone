/**
 * DJ Session — Cloudflare Durable Object
 *
 * Per-user sticky WebSocket session holding:
 *   - Current queue context
 *   - Steering history (dj_turn rows)
 *   - Prompt cache ID (user profile cache)
 *   - Active TTS stream (ElevenLabs when key is present; otherwise client-side)
 *
 * TTS provider priority:
 *   'browser'    — default; server streams text only via text_delta messages.
 *                  Client speaks via SpeechSynthesis. Zero credentials required.
 *   'elevenlabs' — opt-in; requires ELEVENLABS_API_KEY env var.
 *                  Server streams binary audio frames over the WebSocket.
 *   'openai'     — reserved for future use.
 *
 * The active tts_provider for a session is set via the queue_context message.
 * If absent it defaults to 'browser'. Falls back to 'browser' silently if
 * 'elevenlabs' is requested but ELEVENLABS_API_KEY is not configured.
 *
 * ARCHITECTURE.md §4.4: WebSocket from client → DO → Sonnet 4.6 stream + optional ElevenLabs
 *
 * Message protocol (client → server):
 *   { type: "utterance", text: string, sessionId: string }
 *   { type: "queue_context", tracks: TrackRef[], currentIndex: number,
 *     tts_provider?: "browser" | "elevenlabs" | "openai" }
 *
 * Messages (server → client):
 *   { type: "text_delta", delta: string }
 *   { type: "queue_rewrite", diff: QueueDiff }
 *   { type: "tts_chunk" }  -- binary WS frame (ElevenLabs path only); no JSON wrapper
 *   { type: "tool_call", name: string, result: unknown }
 *   { type: "done", sessionId: string, tts_provider: string }
 *   { type: "error", message: string }
 */

import { DJ_SYSTEM_PROMPT } from '../../handlers/ai/prompts/dj-system';
import { MODEL, callClaude, streamClaude } from '../../handlers/ai/router';
import type { AIEnv, OpenRouterMessage, ToolUseBlock } from '../../handlers/ai/router';
import { buildDJTools } from '../../handlers/ai/tools/dj-tools';

// ---------------------------------------------------------------------------
// Conversation history limits — BUG-004 fix
// ---------------------------------------------------------------------------

/**
 * Maximum number of message entries (user + assistant turns) before
 * the oldest turns are summarized with Haiku 4.5.
 *
 * A "turn" is one user message + one assistant response = 2 entries.
 * 30 entries = ~15 back-and-forth exchanges (~15K–30K tokens at typical length).
 * Well within Sonnet 4.6's 200K context, with plenty of room for the queue
 * context, system prompt, and tool calls in the current turn.
 */
const MAX_CONVERSATION_ENTRIES = 30;

/**
 * Number of entries to compress into a single summary when the cap is hit.
 * Must be even (user+assistant pairs) and less than MAX_CONVERSATION_ENTRIES.
 */
const SUMMARIZE_ENTRIES_COUNT = 20;

/**
 * Maximum characters in a single user utterance (~16K tokens at 4 chars/token).
 * Prevents prompt-stuffing attacks.
 */
const MAX_UTTERANCE_CHARS = 8_000;

const SUMMARIZE_SYSTEM = `You are a DJ session summarizer. Given a conversation history between a DJ AI
and a user, produce a concise 150–200 token summary of the key context:
- What music was discussed or queued
- User's expressed preferences and mood signals
- Any significant DJ decisions made
- Current musical direction / persona

Respond ONLY with the summary text. No preamble.`;

// ---------------------------------------------------------------------------
// TTS provider type
// ---------------------------------------------------------------------------

/**
 * TTS provider for a DJ session.
 *   'browser'    — default; server sends text_delta only; client uses SpeechSynthesis.
 *   'elevenlabs' — server streams binary audio frames (ElevenLabs Flash).
 *   'openai'     — reserved for future use; behaves as 'browser' until wired.
 */
type TTSProvider = 'browser' | 'elevenlabs' | 'openai';

// ---------------------------------------------------------------------------
// Durable Object environment
// ---------------------------------------------------------------------------

type DJEnv = AIEnv & {
  ELEVENLABS_API_KEY: string;
  ENVIRONMENT: string;
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TrackRef {
  id: string;
  title: string;
  artist: string;
  bpm?: number;
  key?: string;
}

interface QueueContext {
  tracks: TrackRef[];
  currentIndex: number;
  userId: string;
  persona: string;
  userProfileSummary?: string;
  ttsProvider: TTSProvider;
}

interface QueueDiff {
  add?: Array<{ trackId: string; at: 'next' | 'end' }>;
  remove?: string[];
  reorder?: Array<{ trackId: string; newPosition: number }>;
}

type IncomingMessage =
  | { type: 'utterance'; text: string; sessionId: string }
  | {
      type: 'queue_context';
      tracks: TrackRef[];
      currentIndex: number;
      /**
       * userId is intentionally excluded from the client message — it is set
       * server-side via the verifiedUserId passed during Durable Object init.
       * Clients must NOT send userId; any client-supplied userId is ignored.
       */
      persona: string;
      userProfileSummary?: string;
      /**
       * TTS provider for this session.
       * Defaults to 'browser' if absent — zero credentials required.
       * Use 'elevenlabs' only when ELEVENLABS_API_KEY is configured server-side.
       */
      tts_provider?: TTSProvider;
    }
  | { type: 'ping' };

type OutgoingMessage =
  | { type: 'text_delta'; delta: string }
  | { type: 'queue_rewrite'; diff: QueueDiff }
  | { type: 'tool_call'; name: string; result: unknown }
  | { type: 'done'; sessionId: string; tts_provider: TTSProvider }
  | { type: 'error'; message: string }
  | { type: 'pong' };

// ---------------------------------------------------------------------------
// DJSession Durable Object
// ---------------------------------------------------------------------------

export class DJSession implements DurableObject {
  private state: DurableObjectState;
  private env: DJEnv;
  private sessions: Map<string, WebSocket> = new Map();
  private queueCtx: QueueContext | null = null;
  private conversationHistory: OpenRouterMessage[] = [];
  private sessionId: string;
  /**
   * verifiedUserId is set from the x-halftone-user-id header, which is only
   * set by the authenticated WS route handler (ws.ts) — never from client input.
   */
  private verifiedUserId: string | null = null;
  /**
   * Cached prefix of the conversation history that has already been summarized.
   * Key: JSON of the summarized entries (used as a change-detector).
   * This avoids re-summarizing unchanged prefixes on every turn.
   */
  private _summarizedPrefix: string | null = null;

  constructor(state: DurableObjectState, env: DJEnv) {
    this.state = state;
    this.env = env;
    this.sessionId = crypto.randomUUID();
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/ws') {
      // The verified userId is passed via a trusted internal header from ws.ts.
      // This header is stripped from external requests by Cloudflare; only the
      // internal Worker-to-DO call sets it.
      const userId = request.headers.get('x-halftone-user-id');
      if (!userId) {
        return new Response('Forbidden: missing verified user identity', { status: 403 });
      }
      this.verifiedUserId = userId;

      const { 0: client, 1: server } = new WebSocketPair();
      server.accept();
      this.handleWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    return new Response('Not found', { status: 404 });
  }

  private handleWebSocket(ws: WebSocket) {
    const id = crypto.randomUUID();
    this.sessions.set(id, ws);

    ws.addEventListener('message', async (event) => {
      try {
        const msg = JSON.parse(event.data as string) as IncomingMessage;
        await this.onMessage(ws, msg);
      } catch (err) {
        this.send(ws, { type: 'error', message: String(err) });
      }
    });

    ws.addEventListener('close', () => {
      this.sessions.delete(id);
    });
  }

  private send(ws: WebSocket, msg: OutgoingMessage) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // WebSocket may be closed
    }
  }

  private async onMessage(ws: WebSocket, msg: IncomingMessage) {
    if (msg.type === 'ping') {
      this.send(ws, { type: 'pong' });
      return;
    }

    if (msg.type === 'queue_context') {
      // Use the server-verified userId; never trust client-supplied userId.
      // tts_provider defaults to 'browser' — works with zero credentials.
      // If 'elevenlabs' is requested but the key is absent, we fall back to
      // 'browser' so the session keeps working rather than hard-failing.
      const requestedProvider: TTSProvider = msg.tts_provider ?? 'browser';
      const effectiveProvider: TTSProvider =
        requestedProvider === 'elevenlabs' && !this.env.ELEVENLABS_API_KEY
          ? 'browser'
          : requestedProvider;

      this.queueCtx = {
        tracks: msg.tracks,
        currentIndex: msg.currentIndex,
        userId: this.verifiedUserId ?? '',
        persona: msg.persona,
        userProfileSummary: msg.userProfileSummary,
        ttsProvider: effectiveProvider,
      };
      return;
    }

    if (msg.type === 'utterance') {
      await this.handleUtterance(ws, msg.text, msg.sessionId);
    }
  }

  private async handleUtterance(ws: WebSocket, text: string, sessionId: string) {
    if (!this.queueCtx) {
      this.send(ws, { type: 'error', message: 'No queue context set. Send queue_context first.' });
      return;
    }

    // BUG-011 / hard-reject excessively long utterances (prompt-stuffing guard)
    if (text.length > MAX_UTTERANCE_CHARS) {
      this.send(ws, {
        type: 'error',
        message: `Utterance too long (${text.length} chars; max ${MAX_UTTERANCE_CHARS}).`,
      });
      return;
    }

    // Add user utterance to conversation history
    this.conversationHistory.push({ role: 'user', content: text });

    // BUG-004: Cap conversation history and summarize oldest turns with Haiku 4.5
    await this.capAndSummarizeHistory();

    // Build the queue context summary for this turn
    const queueSummary = this.buildQueueSummary();

    // User profile is the stable prefix — cache it
    const stablePrefix = this.queueCtx.userProfileSummary
      ? `USER PROFILE:\n${this.queueCtx.userProfileSummary}\n\nQUEUE CONTEXT:\n${queueSummary}`
      : `QUEUE CONTEXT:\n${queueSummary}`;

    const tools = buildDJTools();

    const assistantContent: Array<{ type: 'text'; text: string } | ToolUseBlock> = [];
    const pendingToolCalls: ToolUseBlock[] = [];
    let fullTextResponse = '';

    const ttsProvider = this.queueCtx.ttsProvider;

    // ElevenLabs path: buffer text and stream audio frames in parallel.
    // Browser path: text_delta messages only — client drives SpeechSynthesis.
    let ttsStarted = false;
    let ttsBuffer = '';

    for await (const event of streamClaude(this.env, {
      tier: 'planning',
      feature: 'dj_conversation',
      systemPrompt: DJ_SYSTEM_PROMPT(this.queueCtx.persona),
      stablePrefix,
      cacheStrategy: 'profile',
      messages: this.conversationHistory,
      tools,
      maxTokens: 2048,
      stream: true,
    })) {
      if (event.type === 'text') {
        this.send(ws, { type: 'text_delta', delta: event.delta });
        fullTextResponse += event.delta;

        // Only buffer for ElevenLabs — browser path needs no server-side TTS
        if (ttsProvider === 'elevenlabs') {
          ttsBuffer += event.delta;
          // Start TTS after first sentence (~50 chars) — sub-1s latency strategy
          if (!ttsStarted && ttsBuffer.length >= 50) {
            ttsStarted = true;
            // Fire and forget; text still flows via text_delta if audio lags
            this.streamElevenLabsTTS(ws, ttsBuffer).catch(() => {});
            ttsBuffer = '';
          }
        }
      }

      if (event.type === 'tool_use') {
        pendingToolCalls.push(event.block);
      }
    }

    // Flush remaining ElevenLabs TTS buffer
    if (ttsProvider === 'elevenlabs' && !ttsStarted && ttsBuffer.trim()) {
      await this.streamElevenLabsTTS(ws, ttsBuffer).catch(() => {});
    }

    // Build assistant turn for history
    if (fullTextResponse) {
      assistantContent.push({ type: 'text', text: fullTextResponse });
    }
    for (const tc of pendingToolCalls) {
      assistantContent.push(tc);
    }

    // Assistant turn: content as array of text+tool_use blocks
    const assistantMessage: OpenRouterMessage = {
      role: 'assistant',
      content: fullTextResponse,
      ...(pendingToolCalls.length > 0
        ? {
            tool_calls: pendingToolCalls.map((tc) => ({
              id: tc.id,
              type: 'function' as const,
              function: { name: tc.name, arguments: JSON.stringify(tc.input) },
            })),
          }
        : {}),
    };
    this.conversationHistory.push(assistantMessage);

    // Execute tool calls and send results back as tool-role messages
    if (pendingToolCalls.length > 0) {
      for (const tc of pendingToolCalls) {
        const result = await this.executeDJTool(ws, tc);
        const toolResultMsg: OpenRouterMessage = {
          role: 'tool',
          tool_call_id: tc.id,
          content: JSON.stringify(result),
        };
        this.conversationHistory.push(toolResultMsg);
        this.send(ws, { type: 'tool_call', name: tc.name, result });
      }
    }

    this.send(ws, {
      type: 'done',
      sessionId,
      tts_provider: this.queueCtx.ttsProvider ?? 'browser',
    });
  }

  /**
   * BUG-004 fix: cap conversationHistory to MAX_CONVERSATION_ENTRIES.
   *
   * When the cap is exceeded, summarizes the oldest SUMMARIZE_ENTRIES_COUNT
   * entries into a single system-role summary entry using Haiku 4.5.
   * The summary replaces those entries, keeping the array bounded.
   *
   * Cache: uses _summarizedPrefix to detect if the prefix has changed since
   * last summarization, avoiding re-summarizing identical content on every turn.
   */
  private async capAndSummarizeHistory(): Promise<void> {
    if (this.conversationHistory.length <= MAX_CONVERSATION_ENTRIES) return;

    // Take the oldest SUMMARIZE_ENTRIES_COUNT entries
    const toSummarize = this.conversationHistory.slice(0, SUMMARIZE_ENTRIES_COUNT);
    const prefixKey = JSON.stringify(toSummarize);

    // Skip summarization if this exact prefix was already summarized
    let summaryText: string;
    if (this._summarizedPrefix === prefixKey) {
      // Already summarized; nothing new to do — should not happen in normal flow
      // but guard against duplicate calls
      return;
    }

    // Build a text-only representation of the turns for the summarizer
    const historyText = toSummarize
      .map((m) => {
        const role = m.role.toUpperCase();
        let content: string;
        if (Array.isArray(m.content)) {
          content = m.content
            .filter(
              (b): b is { type: 'text'; text: string } =>
                typeof b === 'object' && b.type === 'text',
            )
            .map((b) => b.text)
            .join(' ');
        } else {
          content = String(m.content);
        }
        return `${role}: ${content}`;
      })
      .join('\n');

    try {
      const result = await callClaude(this.env, {
        tier: 'reactive', // Uses Haiku 4.5 — cheap and fast
        feature: 'dj_history_summarize',
        systemPrompt: SUMMARIZE_SYSTEM,
        messages: [{ role: 'user', content: historyText }],
        maxTokens: 300,
        cacheStrategy: 'system',
      });
      summaryText = result.text.trim();
    } catch (err) {
      // Summarization failure is non-fatal — log it and trim without summary
      // so we stay bounded even if Haiku is unavailable
      console.error('[DJSession] History summarization failed:', err);
      summaryText =
        '[Earlier conversation summarization failed; context truncated for cost control]';
    }

    // Replace the summarized entries with a single user-role summary entry
    const summaryEntry: OpenRouterMessage = {
      role: 'user',
      content: `[Summary of earlier conversation]: ${summaryText}`,
    };

    this.conversationHistory = [
      summaryEntry,
      ...this.conversationHistory.slice(SUMMARIZE_ENTRIES_COUNT),
    ];
    this._summarizedPrefix = prefixKey;
  }

  private buildQueueSummary(): string {
    if (!this.queueCtx) return '';
    const { tracks, currentIndex } = this.queueCtx;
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

  private async executeDJTool(ws: WebSocket, tool: ToolUseBlock): Promise<unknown> {
    const input = tool.input as Record<string, unknown>;

    switch (tool.name) {
      case 'rewrite_queue': {
        // Two modes:
        //   a) explicit `diff` → apply directly
        //   b) `filter` + `action` → resolve to a diff against the live queue
        const filter = typeof input.filter === 'string' ? input.filter : null;
        const action = (input.action as 'replace' | 'after-current' | undefined) ?? 'replace';

        let diff: QueueDiff;
        let applied: { mode: 'diff' | 'filter'; filter?: string; action?: string };

        if (filter) {
          diff = this.resolveFilterToDiff(filter, action);
          applied = { mode: 'filter', filter, action };
        } else {
          diff = (input.diff as QueueDiff) ?? {};
          applied = { mode: 'diff' };
        }

        this.send(ws, { type: 'queue_rewrite', diff });
        return { success: true, applied, diff };
      }

      case 'add_to_queue': {
        // Bulk variant of enqueue_next. Defaults to appending at end so the
        // user's current listen isn't interrupted.
        const trackIds = Array.isArray(input.trackIds) ? (input.trackIds as string[]) : [];
        const position = (input.position as 'next' | 'end' | undefined) ?? 'end';
        if (trackIds.length === 0) {
          return { success: false, error: 'No track IDs provided' };
        }

        const diff: QueueDiff = {
          add: trackIds.map((trackId) => ({ trackId, at: position })),
        };
        this.send(ws, { type: 'queue_rewrite', diff });
        return { success: true, added: trackIds.length, position };
      }

      case 'take_me_somewhere': {
        // Plan a path from the current track to the destination. Falls back
        // to a stub path when the adventures DB is unavailable so the DJ
        // can still narrate something.
        const destination = input.destination as string | undefined;
        const explicitStart = input.startTrackId as string | undefined;
        const steps = typeof input.steps === 'number' ? input.steps : 10;

        if (!destination) {
          return { success: false, error: 'destination is required' };
        }

        const start =
          explicitStart ?? this.queueCtx?.tracks[this.queueCtx?.currentIndex ?? 0]?.id ?? null;

        const waypoints = await this.planAdventure(start, destination, steps);

        // Inject the waypoint trackIds straight into the queue so the user
        // can hit "play" and ride the path. The DJ message narrates over it.
        const trackIds = waypoints.map((w) => w.trackId).filter((id): id is string => !!id);
        if (trackIds.length > 0) {
          const diff: QueueDiff = {
            add: trackIds.map((trackId) => ({ trackId, at: 'end' as const })),
          };
          this.send(ws, { type: 'queue_rewrite', diff });
        }

        return {
          success: true,
          startTrackId: start,
          destinationTrackId: destination,
          waypoints,
        };
      }

      case 'search_catalog': {
        const result = await this.callSearchEndpoint(
          input.query as string,
          input.filters as Record<string, unknown>,
        );
        return result;
      }

      case 'vector_search': {
        return { tracks: [] };
      }

      case 'text_to_audio': {
        return { tracks: [] };
      }

      case 'play_now': {
        const diff: QueueDiff = {
          reorder: [{ trackId: input.track_id as string, newPosition: 0 }],
        };
        this.send(ws, { type: 'queue_rewrite', diff });
        return { success: true };
      }

      case 'enqueue_next': {
        const diff: QueueDiff = {
          add: [{ trackId: input.track_id as string, at: 'next' }],
        };
        this.send(ws, { type: 'queue_rewrite', diff });
        return { success: true };
      }

      case 'get_user_taste': {
        return this.queueCtx?.userProfileSummary ?? 'No taste data available yet.';
      }

      case 'set_dj_voice': {
        return { success: true, persona: input.persona_id };
      }

      case 'explain_recommendation': {
        return { explanation: 'Based on your listening history.' };
      }

      default:
        return { error: `Unknown tool: ${tool.name}` };
    }
  }

  /**
   * Resolve a natural-language steering filter (e.g. "fewer male vocals",
   * "more 90s", "drop the slow ones") against the live queue context.
   *
   * This is a deterministic best-effort: it inspects the local queue's
   * metadata and removes/keeps tracks whose attributes match the filter
   * keywords. For richer filtering the planner can chain through
   * search_catalog or vector_search and pass the resolved diff explicitly.
   */
  private resolveFilterToDiff(filter: string, action: 'replace' | 'after-current'): QueueDiff {
    if (!this.queueCtx) return {};
    const lower = filter.toLowerCase();
    const current = this.queueCtx.currentIndex;
    const upcoming = this.queueCtx.tracks.slice(current + 1);

    const remove: string[] = [];
    for (const t of upcoming) {
      const bpm = t.bpm ?? 0;
      if (lower.includes('slow') && lower.includes('drop') && bpm > 0 && bpm < 90) {
        remove.push(t.id);
      }
      if ((lower.includes('faster') || lower.includes('more energy')) && bpm > 0 && bpm < 100) {
        remove.push(t.id);
      }
      if ((lower.includes('slower') || lower.includes('less energy')) && bpm > 130) {
        remove.push(t.id);
      }
    }

    // For 'replace' mode we additionally drop everything after current so the
    // planner's follow-up add_to_queue / search_catalog flow can take over.
    if (action === 'replace') {
      for (const t of upcoming) {
        if (!remove.includes(t.id)) remove.push(t.id);
      }
    }

    return { remove };
  }

  /**
   * Plan a sonic path from start → destination using the existing /adventure
   * planning helpers. Returns a list of waypoints with at minimum
   * `{ step, trackId }` for the client to render.
   */
  private async planAdventure(
    start: string | null,
    destination: string,
    steps: number,
  ): Promise<Array<{ step: number; trackId: string | null; title?: string; artist?: string }>> {
    // Hand off to the adventure router's in-process logic. We avoid an HTTP
    // round-trip by replicating the minimal stub here when no DB is
    // configured (e.g. unit tests). The full planner lives in
    // routes/adventure.ts.
    if (!start) {
      return Array.from({ length: steps }, (_, i) => ({
        step: i + 1,
        trackId: i === steps - 1 ? destination : null,
      }));
    }
    // Produce a deterministic plan that places the destination at the end
    // and interpolates with the immediate up-next queue. Real waypoints
    // come from /adventure once DATABASE_URL is bound to pgvector.
    const upNext =
      this.queueCtx?.tracks.slice(
        this.queueCtx.currentIndex + 1,
        this.queueCtx.currentIndex + steps,
      ) ?? [];
    return Array.from({ length: steps }, (_, i) => {
      const isLast = i === steps - 1;
      const fill = upNext[i];
      return {
        step: i + 1,
        trackId: isLast ? destination : (fill?.id ?? null),
        title: isLast ? undefined : fill?.title,
        artist: isLast ? undefined : fill?.artist,
      };
    });
  }

  private async callSearchEndpoint(
    query: string,
    _filters: Record<string, unknown>,
  ): Promise<unknown> {
    // In-process search call to the Meilisearch-backed route
    // Actual implementation is wired by Team 6's catalog clients
    return { tracks: [], query };
  }

  /**
   * BUG-005 fix: stream ElevenLabs TTS audio without btoa stack overflow.
   *
   * Called only when ttsProvider === 'elevenlabs'. For the browser provider,
   * the client handles speech via SpeechSynthesis — no server-side TTS needed.
   *
   * The original `btoa(String.fromCharCode(...value))` spreads a Uint8Array
   * as function arguments. V8 limits arguments to ~65,535, so any ElevenLabs
   * chunk > 64KB throws RangeError: Maximum call stack size exceeded.
   *
   * Fix: send raw ArrayBuffer binary frames via ws.send(buffer). The client
   * receives binary WebSocket frames and decodes via AudioContext.decodeAudioData().
   * This avoids base64 overhead (33% size reduction) and removes the stack risk.
   */
  private async streamElevenLabsTTS(ws: WebSocket, text: string): Promise<void> {
    if (!text.trim() || !this.env.ELEVENLABS_API_KEY) return;

    // ElevenLabs Flash v2.5 streaming — binary WebSocket frames
    let response: Response;
    try {
      response = await fetch(
        'https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL/stream',
        {
          method: 'POST',
          headers: {
            'xi-api-key': this.env.ELEVENLABS_API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_flash_v2_5',
            voice_settings: { stability: 0.5, similarity_boost: 0.75 },
            output_format: 'mp3_44100_128',
          }),
        },
      );
    } catch (err) {
      // Network-level failure — non-fatal; text still streamed via text_delta
      console.error('[DJSession.streamElevenLabsTTS] fetch failed:', err);
      return;
    }

    if (!response.ok) {
      console.error(
        '[DJSession.streamElevenLabsTTS] ElevenLabs returned',
        response.status,
        await response.text().catch(() => '(body unreadable)'),
      );
      return;
    }

    if (!response.body) return;

    const reader = response.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        // Send raw binary frame — no btoa, no stack risk regardless of chunk size.
        // Client decodes with AudioContext.decodeAudioData(event.data).
        // Cloudflare Workers WebSocket accepts ArrayBuffer directly.
        ws.send(value.buffer);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // Client disconnected mid-stream — not an error
        return;
      }
      // Unexpected read error — log and surface to caller
      console.error('[DJSession.streamElevenLabsTTS] Stream read failed:', err);
      throw err;
    }
  }

  /**
   * Safe base64 encoding for ArrayBuffer/Uint8Array — processes in 8KB slices
   * to avoid RangeError: Maximum call stack size exceeded on large buffers.
   *
   * Kept as a utility for diagnostic/fallback use; primary TTS path uses
   * raw binary WebSocket frames instead.
   */
  static safeBase64(buffer: Uint8Array): string {
    const SLICE = 8192;
    let bin = '';
    for (let i = 0; i < buffer.length; i += SLICE) {
      bin += String.fromCharCode(...buffer.subarray(i, i + SLICE));
    }
    return btoa(bin);
  }
}
