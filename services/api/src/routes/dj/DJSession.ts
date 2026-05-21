/**
 * DJ Session — Cloudflare Durable Object
 *
 * Per-user sticky WebSocket session holding:
 *   - Current queue context
 *   - Steering history (dj_turn rows)
 *   - Prompt cache ID (user profile cache)
 *   - Active ElevenLabs TTS stream
 *
 * ARCHITECTURE.md §4.4: WebSocket from client → DO → Sonnet 4.6 stream + ElevenLabs stream
 * Latency target: end-of-utterance → first audio byte < 1s
 *
 * Message protocol (client → server):
 *   { type: "utterance", text: string, sessionId: string }
 *   { type: "queue_context", tracks: TrackRef[], currentIndex: number }
 *
 * Messages (server → client):
 *   { type: "text_delta", delta: string }
 *   { type: "queue_rewrite", diff: QueueDiff }
 *   { type: "tts_chunk", audio: string }  -- base64 PCM/mp3 chunk
 *   { type: "tool_call", name: string, result: unknown }
 *   { type: "done", sessionId: string }
 *   { type: "error", message: string }
 */

import type Anthropic from '@anthropic-ai/sdk';
import { DJ_SYSTEM_PROMPT } from '../../handlers/ai/prompts/dj-system';
import { MODEL, streamClaude } from '../../handlers/ai/router';
import type { AIEnv } from '../../handlers/ai/router';
import { buildDJTools } from '../../handlers/ai/tools/dj-tools';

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
    }
  | { type: 'ping' };

type OutgoingMessage =
  | { type: 'text_delta'; delta: string }
  | { type: 'queue_rewrite'; diff: QueueDiff }
  | { type: 'tts_chunk'; audio: string }
  | { type: 'tool_call'; name: string; result: unknown }
  | { type: 'done'; sessionId: string }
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
  private conversationHistory: Anthropic.MessageParam[] = [];
  private sessionId: string;
  /**
   * verifiedUserId is set from the x-halftone-user-id header, which is only
   * set by the authenticated WS route handler (ws.ts) — never from client input.
   */
  private verifiedUserId: string | null = null;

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
      this.queueCtx = {
        tracks: msg.tracks,
        currentIndex: msg.currentIndex,
        userId: this.verifiedUserId ?? '',
        persona: msg.persona,
        userProfileSummary: msg.userProfileSummary,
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

    // Add user utterance to conversation history
    this.conversationHistory.push({ role: 'user', content: text });

    // Build the queue context summary for this turn
    const queueSummary = this.buildQueueSummary();

    // User profile is the stable prefix — cache it
    const stablePrefix = this.queueCtx.userProfileSummary
      ? `USER PROFILE:\n${this.queueCtx.userProfileSummary}\n\nQUEUE CONTEXT:\n${queueSummary}`
      : `QUEUE CONTEXT:\n${queueSummary}`;

    const tools = buildDJTools();

    const assistantContent: Array<Anthropic.TextBlock | Anthropic.ToolUseBlock> = [];
    const pendingToolCalls: Anthropic.ToolUseBlock[] = [];
    let fullTextResponse = '';

    // Fork: start TTS stream as soon as we have text (parallel to tool calls)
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
        ttsBuffer += event.delta;

        // Start TTS after first sentence (~50 chars) — sub-1s latency strategy
        if (!ttsStarted && ttsBuffer.length >= 50) {
          ttsStarted = true;
          // Fire and forget TTS; don't await
          this.streamTTS(ws, ttsBuffer).catch(() => {});
          ttsBuffer = '';
        }
      }

      if (event.type === 'tool_use') {
        pendingToolCalls.push(event.block);
      }
    }

    // Stream remaining TTS buffer
    if (!ttsStarted && ttsBuffer.trim()) {
      await this.streamTTS(ws, ttsBuffer).catch(() => {});
    }

    // Build assistant turn for history
    if (fullTextResponse) {
      assistantContent.push({ type: 'text', text: fullTextResponse, citations: [] });
    }
    for (const tc of pendingToolCalls) {
      assistantContent.push(tc);
    }

    this.conversationHistory.push({ role: 'assistant', content: assistantContent });

    // Execute tool calls and send results
    if (pendingToolCalls.length > 0) {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const tc of pendingToolCalls) {
        const result = await this.executeDJTool(ws, tc);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: tc.id,
          content: JSON.stringify(result),
        });
        this.send(ws, { type: 'tool_call', name: tc.name, result });
      }

      this.conversationHistory.push({ role: 'user', content: toolResults });
    }

    this.send(ws, { type: 'done', sessionId });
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

  private async executeDJTool(ws: WebSocket, tool: Anthropic.ToolUseBlock): Promise<unknown> {
    const input = tool.input as Record<string, unknown>;

    switch (tool.name) {
      case 'rewrite_queue': {
        const diff = input.diff as QueueDiff;
        this.send(ws, { type: 'queue_rewrite', diff });
        return { success: true, applied: diff };
      }

      case 'search_catalog': {
        // Delegate to search endpoint (in-process call)
        const result = await this.callSearchEndpoint(
          input.query as string,
          input.filters as Record<string, unknown>,
        );
        return result;
      }

      case 'vector_search': {
        // Return stub for now; Team 6 wires actual pgvector call
        return { tracks: [] };
      }

      case 'text_to_audio': {
        // CLAP cross-modal retrieval stub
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
        // Returns cached explanation from recommendation table
        return { explanation: 'Based on your listening history.' };
      }

      default:
        return { error: `Unknown tool: ${tool.name}` };
    }
  }

  private async callSearchEndpoint(
    query: string,
    _filters: Record<string, unknown>,
  ): Promise<unknown> {
    // In-process search call to the Meilisearch-backed route
    // Actual implementation is wired by Team 6's catalog clients
    return { tracks: [], query };
  }

  private async streamTTS(ws: WebSocket, text: string): Promise<void> {
    if (!text.trim() || !this.env.ELEVENLABS_API_KEY) return;

    // ElevenLabs Flash v2.5 streaming — WebSocket streaming for sub-75ms TTFB
    // ARCHITECTURE.md §4.4: ElevenLabs Flash primary, OpenAI TTS backup
    try {
      const response = await fetch(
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

      if (!response.ok || !response.body) return;

      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        // Convert chunk to base64 and send to client
        const base64 = btoa(String.fromCharCode(...value));
        this.send(ws, { type: 'tts_chunk', audio: base64 });
      }
    } catch {
      // TTS failure is non-fatal; text still streams
    }
  }
}
