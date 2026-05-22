/**
 * /dj — the conversational DJ.
 *
 * HALFTONE_SPEC.md §4.7. Wave B5 rebuild. Magazine-style chat surface
 * targeting Linear/Raycast ergonomics — NOT a ChatGPT clone.
 *
 * Architecture:
 *   - djStore       holds messages + isStreaming + voiceOn (session memory)
 *   - playerStore   the side-effect target for play_now / rewrite_queue / add_to_queue
 *   - useCatalog    resolves track ids returned by tool calls to full CatalogTracks
 *   - /api/dj/chat  the SSE endpoint (Vercel Edge, OpenRouter → Owl Alpha)
 *
 * SSE event handling: text_delta streams into the placeholder DJ message in
 * real time; tool_call events render as inline attachments and (for queue
 * mutations) trigger the playerStore. Errors surface as an editorial alert
 * inside the conversation — never a modal popup.
 *
 * What this surface does NOT do (out of scope by spec):
 *   - Show any "AI" label visible to user — the DJ is the brand
 *   - Use sparkle-icon or emoji as chrome — ink dot only
 *   - Use ChatGPT-style oval bubbles — editorial type + ink underline
 *   - Reference any model name (Sonnet/Claude/GPT) — only "Owl Alpha" / "The DJ"
 */

import { AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ListeningCompanion } from '../components/companion/ListeningCompanion';
import { DJComposer } from '../components/dj/DJComposer';
import { DJErrorState } from '../components/dj/DJErrorState';
import { DJHeader } from '../components/dj/DJHeader';
import { DJHero } from '../components/dj/DJHero';
import { DJMessage } from '../components/dj/DJMessage';
import { DJPersonas } from '../components/dj/DJPersonas';
import { DJScrollToLatest } from '../components/dj/DJScrollToLatest';
import {
  type PersonaId,
  getPersona,
  readPersistedPersona,
  writePersistedPersona,
} from '../components/dj/personas';
import { useCatalog } from '../hooks/useCatalog';
import { type AppliedToolCall, useDJStore } from '../stores/djStore';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { isBrowserTTSSupported, speakDJ, stopDJSpeech } from '../utils/dj-tts';
import { explainApiBase } from '../utils/explain-api-base';

// ---------------------------------------------------------------------------
// SSE event shape (mirrors apps/web/api/dj/chat.ts)
// ---------------------------------------------------------------------------

interface ToolHit {
  id: string;
  title: string;
  artist: string;
  album?: string;
  durationMs?: number;
  bpm?: number;
}

interface SearchToolResult {
  query: string;
  tracks: ToolHit[];
  degraded?: boolean;
}

interface QueueDiffAdd {
  trackId: string;
  at?: 'next' | 'end';
}

interface RewriteQueueInput {
  diff?: { add?: QueueDiffAdd[]; remove?: string[] };
  filter?: string;
  action?: 'replace' | 'after-current';
}

interface AddToQueueInput {
  trackIds: string[];
  position?: 'next' | 'end';
}

interface PlayNowInput {
  track_id: string;
}

interface ToolCallEvent {
  type: 'tool_call';
  name: string;
  result: unknown;
}

interface TextDeltaEvent {
  type: 'text_delta';
  delta: string;
}

interface DoneEvent {
  type: 'done';
}

interface ErrorEvent {
  type: 'error';
  message: string;
}

type SSEEvent = ToolCallEvent | TextDeltaEvent | DoneEvent | ErrorEvent;

// ---------------------------------------------------------------------------
// Shape of the OpenRouter-flavoured history we send back to the API
// ---------------------------------------------------------------------------

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isToolResult<T>(result: unknown, key: keyof T): result is T {
  return Boolean(result && typeof result === 'object' && key in (result as object));
}

function describeApplied(name: string, count: number): string {
  switch (name) {
    case 'rewrite_queue':
      return count > 0 ? `Queue rewritten · ${count} tracks` : 'Queue rewritten';
    case 'add_to_queue':
      return count === 1 ? 'Added 1 track to the queue' : `Added ${count} tracks to the queue`;
    case 'play_now':
      return 'Playing now';
    case 'take_me_somewhere':
      return count > 0 ? `Charted a ${count}-stop path` : 'Charted a path';
    default:
      return 'Queue updated';
  }
}

function followUpChips(applied: AppliedToolCall | null): string[] {
  if (applied) return ['Different angle', 'Take me deeper', 'Why these?', 'Surprise me'];
  return ['Make it brighter', 'Slow it down', 'Go weirder', 'Surprise me'];
}

/**
 * djErrorCopy — turn a raw HTTP failure into editorial DJ voice.
 *
 * The user runs `pnpm dev`, which now serves /api/* through a Vite middleware
 * (see apps/web/vite.config.ts). If the dev server hasn't restarted, the
 * middleware isn't loaded → 404. If the OPENROUTER_API_KEY isn't set in
 * .env.local or the user's vault, the openrouter helper drops to mock mode
 * and the API still 200s — so 401/403 typically means a real key with a
 * rate-limit issue. We map each case to a short, on-brand mono caption.
 */
function djErrorCopy(status: number): string {
  if (status === 404) {
    return 'The booth is dark in dev mode — restart `pnpm dev` to load the API middleware.';
  }
  if (status === 401 || status === 403) {
    return 'OpenRouter blocked the call — check the OPENROUTER_API_KEY in .env.local.';
  }
  if (status === 429) {
    return 'Owl Alpha is rate-limited right now. Try again in a moment.';
  }
  if (status >= 500) {
    return 'The DJ tripped on the cable. One more try.';
  }
  return `Line dropped (HTTP ${status}).`;
}

// ---------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------

export default function DJRoute() {
  const messages = useDJStore((s) => s.messages);
  const isStreaming = useDJStore((s) => s.isStreaming);
  const voiceOn = useDJStore((s) => s.voiceOn);
  const appendMessage = useDJStore((s) => s.appendMessage);
  const patchMessage = useDJStore((s) => s.patchMessage);
  const markUndone = useDJStore((s) => s.markUndone);
  const setStreaming = useDJStore((s) => s.setStreaming);
  const setVoiceOn = useDJStore((s) => s.setVoiceOn);

  const { tracks: catalog } = useCatalog();
  const catalogIndex = useMemo(() => {
    const map = new Map<string, CatalogTrack>();
    for (const t of catalog) map.set(t.id, t);
    return map;
  }, [catalog]);

  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showScrollLatest, setShowScrollLatest] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastUserUtteranceRef = useRef<string>('');

  // Hide voice toggle until we know the platform; SSR returns false safely.
  const [ttsSupported, setTtsSupported] = useState(false);
  useEffect(() => {
    setTtsSupported(isBrowserTTSSupported());
  }, []);

  // ── Active persona (C7) — persists to localStorage; sent on every chat call.
  const [personaId, setPersonaId] = useState<PersonaId>('default');
  useEffect(() => {
    setPersonaId(readPersistedPersona());
  }, []);
  const handlePersonaChange = useCallback((next: PersonaId) => {
    setPersonaId(next);
    writePersistedPersona(next);
  }, []);
  // Capture the latest persona so the inline TTS call inside sendUtterance
  // doesn't need it in the dependency list (which would re-create the callback
  // on every persona switch).
  const personaRef = useRef<PersonaId>('default');
  useEffect(() => {
    personaRef.current = personaId;
  }, [personaId]);

  // Auto-scroll behaviour ----------------------------------------------------
  // Track the previous "size signature" of the conversation. When it grows
  // (new message or streaming token) we snap to the bottom unless the user
  // has scrolled away. Using a ref + render-time compare avoids the biome
  // exhaustive-deps complaint about composite/derived dependencies.
  const prevSignatureRef = useRef('');
  const tailMsg = messages[messages.length - 1];
  const signature = `${messages.length}:${tailMsg?.id ?? ''}:${tailMsg?.text.length ?? 0}`;
  if (signature !== prevSignatureRef.current) {
    prevSignatureRef.current = signature;
    if (!showScrollLatest) {
      queueMicrotask(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      });
    }
  }

  // Track whether the user has scrolled away from the latest message.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
      setShowScrollLatest(distance > 220);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // Stop browser TTS when the route unmounts.
  useEffect(() => {
    return () => {
      stopDJSpeech();
      abortRef.current?.abort();
    };
  }, []);

  // -------------------------------------------------------------------------
  // Voice toggle wiring — flipping off also halts any in-flight utterance
  // -------------------------------------------------------------------------

  const handleToggleVoice = useCallback(() => {
    const next = !voiceOn;
    if (!next) stopDJSpeech();
    setVoiceOn(next);
  }, [voiceOn, setVoiceOn]);

  // -------------------------------------------------------------------------
  // Tool resolution — convert tool_call SSE events into UI patches + playback
  // -------------------------------------------------------------------------

  const applyToolCall = useCallback(
    (
      djMsgId: string,
      event: ToolCallEvent,
      collected: { tracks: CatalogTrack[]; applied: AppliedToolCall | null },
    ) => {
      const { name, result } = event;

      // search_catalog / vector_search — render an inline search result block
      if (name === 'search_catalog' || name === 'vector_search') {
        if (!isToolResult<SearchToolResult>(result, 'tracks')) return;
        const resolved = result.tracks
          .map((t) => catalogIndex.get(t.id))
          .filter((t): t is CatalogTrack => t !== undefined);
        patchMessage(djMsgId, {
          search: {
            id: `search-${Date.now()}`,
            query: result.query,
            tracks: resolved,
          },
        });
        return;
      }

      // play_now — fire playback immediately
      if (name === 'play_now') {
        if (!isToolResult<{ applied: PlayNowInput }>(result, 'applied')) return;
        const trackId = result.applied.track_id;
        const resolved = catalogIndex.get(trackId);
        if (resolved) {
          usePlayerStore.getState().playTrack(resolved);
          collected.applied = {
            id: `applied-${Date.now()}`,
            name: 'play_now',
            summary: describeApplied('play_now', 1),
            tracks: [resolved],
            undone: false,
          };
        }
        return;
      }

      // add_to_queue — append the resolved tracks
      if (name === 'add_to_queue') {
        if (!isToolResult<{ applied: AddToQueueInput }>(result, 'applied')) return;
        const ids = result.applied.trackIds ?? [];
        const resolved = ids
          .map((id) => catalogIndex.get(id))
          .filter((t): t is CatalogTrack => t !== undefined);
        if (resolved.length === 0) return;
        const store = usePlayerStore.getState();
        for (const t of resolved) store.addTrackToQueue(t);
        collected.applied = {
          id: `applied-${Date.now()}`,
          name: 'add_to_queue',
          summary: describeApplied('add_to_queue', resolved.length),
          tracks: resolved,
          undone: false,
        };
        return;
      }

      // rewrite_queue — start the first resolved track with the rest as queue
      if (name === 'rewrite_queue') {
        if (!isToolResult<{ applied: RewriteQueueInput }>(result, 'applied')) return;
        const adds = result.applied.diff?.add ?? [];
        const resolved = adds
          .map((a) => catalogIndex.get(a.trackId))
          .filter((t): t is CatalogTrack => t !== undefined);
        if (resolved.length === 0) return;
        const [head, ...rest] = resolved;
        if (head) usePlayerStore.getState().playTrack(head, { queue: rest });
        collected.applied = {
          id: `applied-${Date.now()}`,
          name: 'rewrite_queue',
          summary: describeApplied('rewrite_queue', resolved.length),
          tracks: resolved,
          undone: false,
        };
      }
    },
    [catalogIndex, patchMessage],
  );

  // -------------------------------------------------------------------------
  // Undo handler — restore the playerStore to its pre-tool state
  // -------------------------------------------------------------------------

  const handleUndo = useCallback(
    (messageId: string) => {
      const msg = useDJStore.getState().messages.find((m) => m.id === messageId);
      if (!msg?.applied) return;

      const store = usePlayerStore.getState();
      const trackIds = new Set(msg.applied.tracks.map((t) => t.id));

      // add_to_queue → strip the added tracks back out of trackQueue
      if (msg.applied.name === 'add_to_queue') {
        const remaining = store.trackQueue.filter((t) => !trackIds.has(t.id));
        usePlayerStore.setState({ trackQueue: remaining });
      }

      // rewrite_queue / play_now → can't fully restore prior state (no snapshot),
      // but we can clear the queue we just laid down so it stops auto-advancing.
      if (msg.applied.name === 'rewrite_queue' || msg.applied.name === 'play_now') {
        const remaining = store.trackQueue.filter((t) => !trackIds.has(t.id));
        usePlayerStore.setState({ trackQueue: remaining });
      }

      markUndone(messageId);
    },
    [markUndone],
  );

  // -------------------------------------------------------------------------
  // Send a user utterance and stream the DJ response
  // -------------------------------------------------------------------------

  const sendUtterance = useCallback(
    async (utterance: string) => {
      const trimmed = utterance.trim();
      if (!trimmed || isStreaming) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      lastUserUtteranceRef.current = trimmed;
      setError(null);

      const userMsgId = `user-${Date.now()}`;
      const djMsgId = `dj-${Date.now() + 1}`;

      appendMessage({
        id: userMsgId,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      });
      appendMessage({
        id: djMsgId,
        role: 'dj',
        text: '',
        timestamp: Date.now(),
        streaming: true,
      });
      setStreaming(true);

      // Build history for OpenRouter — assistant rows are the previous DJ
      // utterances; we strip empty placeholders.
      const history: HistoryMessage[] = useDJStore
        .getState()
        .messages.filter((m) => m.id !== djMsgId && m.text.trim().length > 0)
        .map<HistoryMessage>((m) => ({
          role: m.role === 'dj' ? 'assistant' : 'user',
          content: m.text,
        }));

      // Player context — pass the current queue head so the DJ knows what is on.
      const player = usePlayerStore.getState();
      const queueRefs = player.trackQueue.slice(0, 8).map((t) => ({
        id: t.id,
        title: t.title,
        artist: t.artist,
      }));

      const collected: { tracks: CatalogTrack[]; applied: AppliedToolCall | null } = {
        tracks: [],
        applied: null,
      };
      let fullText = '';

      try {
        const base = explainApiBase();
        const resp = await fetch(`${base}/dj/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            utterance: trimmed,
            context: {
              history: history.slice(-20),
              tracks: queueRefs,
              currentIndex: 0,
              // C7 — DJ persona id. chat.ts maps known ids ("default", "midnight",
              // "hype", "curator") to a system prompt; unknown ids fall through
              // to the default voice. "critic" and "historian" intentionally
              // graceful-degrade until chat.ts adds them to PERSONA_VOICES
              // (see CROSS_TEAM_NOTES.md Wave C7 → Wave B5).
              persona: personaRef.current,
            },
          }),
          signal: controller.signal,
        });

        if (!resp.ok || !resp.body) {
          // Friendlier copy than the raw HTTP code — dev mode 404 means the
          // user is running `pnpm dev` without the API middleware loaded,
          // 401/403 means the OPENROUTER key is missing or rate-limited.
          // Spec §4.7 — errors stay editorial, never modal.
          throw new Error(djErrorCopy(resp.status));
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE: events are separated by blank lines; each line starts "data: "
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const t = line.trim();
            if (!t || !t.startsWith('data: ')) continue;
            let parsed: SSEEvent;
            try {
              parsed = JSON.parse(t.slice(6)) as SSEEvent;
            } catch {
              continue;
            }

            if (parsed.type === 'text_delta') {
              fullText += parsed.delta;
              patchMessage(djMsgId, { text: fullText, streaming: true });
            } else if (parsed.type === 'tool_call') {
              applyToolCall(djMsgId, parsed, collected);
            } else if (parsed.type === 'error') {
              throw new Error(parsed.message);
            } else if (parsed.type === 'done') {
              break;
            }
          }
        }

        const finalText =
          fullText.trim().length > 0
            ? fullText
            : collected.applied
              ? 'Queued. Let me know how it lands.'
              : "I'm listening — tell me the room you're in.";

        patchMessage(djMsgId, {
          text: finalText,
          streaming: false,
          applied: collected.applied ?? undefined,
          chips: followUpChips(collected.applied),
        });

        if (useDJStore.getState().voiceOn && finalText) {
          const persona = getPersona(personaRef.current);
          speakDJ(finalText, { rate: persona.tts.rate, pitch: persona.tts.pitch });
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // Aborted by a fresh send — drop the placeholder silently.
          patchMessage(djMsgId, { streaming: false });
          return;
        }
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(msg);
        patchMessage(djMsgId, { text: '', streaming: false });
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setStreaming(false);
      }
    },
    [appendMessage, applyToolCall, isStreaming, patchMessage, setStreaming],
  );

  // -------------------------------------------------------------------------
  // Composer wiring
  // -------------------------------------------------------------------------

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    void sendUtterance(text);
  }, [input, sendUtterance]);

  const handleChip = useCallback(
    (chip: string) => {
      if (isStreaming) {
        setInput(chip);
        textareaRef.current?.focus();
        return;
      }
      setInput('');
      void sendUtterance(chip);
    },
    [isStreaming, sendUtterance],
  );

  const handleRetry = useCallback(() => {
    const last = lastUserUtteranceRef.current;
    if (!last) return;
    setError(null);
    void sendUtterance(last);
  }, [sendUtterance]);

  const handlePlayTrack = useCallback((track: CatalogTrack) => {
    usePlayerStore.getState().playTrack(track);
  }, []);

  const handleQueueTrack = useCallback((track: CatalogTrack) => {
    usePlayerStore.getState().addTrackToQueue(track);
  }, []);

  const handleScrollToLatest = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const hasMessages = messages.length > 0;

  return (
    <div className="flex-1 min-h-0 flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <DJHeader voiceOn={ttsSupported && voiceOn} onToggleVoice={handleToggleVoice} />

      {/* Persona picker — compact chip strip under the header (C7). */}
      <div
        className="px-6 pt-4 pb-3"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="max-w-[1200px] mx-auto">
          <DJPersonas active={personaId} onChange={handlePersonaChange} compact />
        </div>
      </div>

      {/* Main + aside layout. The aside is the C8 listening companion sidebar,
          only visible at >=1024px (lg). On narrow screens the chat takes the
          full column and the companion lives at the bottom of the scroll. */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Conversation scroll area — Linear/Raycast centered column. */}
        <div className="relative flex-1 min-h-0">
          <div
            ref={scrollRef}
            className="absolute inset-0 overflow-y-auto"
            role="log"
            aria-live="polite"
            aria-label="DJ conversation"
          >
            <div className="max-w-[760px] mx-auto px-6">
              {!hasMessages ? (
                <DJHero
                  onChip={handleChip}
                  onPlayTrack={handlePlayTrack}
                  onQueueTrack={handleQueueTrack}
                />
              ) : (
                <div className="py-8 space-y-8">
                  <AnimatePresence initial={false}>
                    {messages.map((message) => (
                      <DJMessage
                        key={message.id}
                        message={message}
                        onChip={handleChip}
                        onUndo={handleUndo}
                        onPlayTrack={handlePlayTrack}
                        onQueueTrack={handleQueueTrack}
                      />
                    ))}
                  </AnimatePresence>
                  {error && <DJErrorState message={error} onRetry={handleRetry} />}
                  <div ref={bottomRef} aria-hidden="true" />
                </div>
              )}
              {/* Inline companion on narrow screens — shown below the conversation. */}
              <div className="lg:hidden py-6">
                <ListeningCompanion />
              </div>
            </div>
          </div>

          <DJScrollToLatest visible={showScrollLatest} onClick={handleScrollToLatest} />
        </div>

        {/* Companion sidebar (>=lg). Sticky-ish width, scrollable independently. */}
        <aside
          className="hidden lg:flex flex-col flex-shrink-0"
          style={{
            width: 340,
            borderLeft: '1px solid var(--border)',
            background: 'var(--bg-primary)',
          }}
          aria-label="Listening companion sidebar"
        >
          <div className="overflow-y-auto p-5">
            <ListeningCompanion />
          </div>
        </aside>
      </div>

      {/* Composer — bordered top, sits flush with the player bar above it. */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-primary)',
        }}
      >
        <div className="max-w-[760px] mx-auto">
          <DJComposer
            ref={textareaRef}
            value={input}
            onChange={setInput}
            onSend={handleSend}
            busy={isStreaming}
            onChip={handleChip}
          />
        </div>
      </div>
    </div>
  );
}
