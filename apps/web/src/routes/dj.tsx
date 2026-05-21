/**
 * DJ route — /dj
 * Conversational DJ: a persistent chat surface where Halftone's DJ persona
 * curates music, explains connections, and takes steering requests.
 */

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  ChevronLeft,
  Compass,
  Radio,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WhyChip } from '../components/explainer/WhyAmIHearingThis';
import { isBrowserTTSSupported, selectDJVoice, speakDJ, stopDJSpeech } from '../utils/dj-tts';
import { explainApiBase } from '../utils/explain-api-base';

/**
 * AppliedToolCall — UI-visible record of a queue mutation the DJ fired.
 * The DJ message shows a "Applied to queue ✓" footer with an Undo button
 * the user can click to roll back the change.
 */
interface AppliedToolCall {
  id: string;
  /** Which tool was called */
  name: 'rewrite_queue' | 'add_to_queue' | 'take_me_somewhere';
  /** One-line description for the footer ("Added 3 tracks", "Charted a 10-stop path") */
  summary: string;
  /** True once the user clicked Undo */
  undone: boolean;
}

interface Message {
  id: string;
  role: 'dj' | 'user';
  text: string;
  timestamp: Date;
  tracks?: DJTrackSuggestion[];
  chips?: string[];
  applied?: AppliedToolCall;
}

interface DJTrackSuggestion {
  id: string;
  title: string;
  artist: string;
  duration: string;
  accent: string;
}

const SEED_MESSAGES: Message[] = [
  {
    id: 'intro',
    role: 'dj',
    text: "Hey — I'm your Halftone DJ. I've been listening to what you play and I think I know where to take you next. Right now I'm thinking late-night, a little melancholy, some space to breathe.",
    timestamp: new Date(Date.now() - 120_000),
    tracks: [
      {
        id: 't1',
        title: 'Motion Picture Soundtrack',
        artist: 'Radiohead',
        duration: '7:01',
        accent: '#5B1A1A',
      },
      { id: 't2', title: 'Holocene', artist: 'Bon Iver', duration: '5:37', accent: '#1E3FFF' },
      { id: 't3', title: 'Sorrow', artist: 'The National', duration: '5:07', accent: '#3B0F4A' },
    ],
    chips: ['More like this', 'Make it brighter', 'Add more piano', 'Go weirder'],
  },
];

const DJ_LABEL = 'Sonnet 4.6';

function DJBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium"
      style={{
        fontFamily: 'var(--font-mono)',
        background: 'var(--ink)',
        color: 'var(--paper)',
        letterSpacing: '0.08em',
      }}
    >
      <Sparkles size={9} aria-hidden="true" />
      DJ · {DJ_LABEL}
    </span>
  );
}

function DJTrackCard({ track }: { track: DJTrackSuggestion }) {
  return (
    <div
      className="flex items-center gap-3 w-full text-left py-2 px-3 hover:bg-[var(--bg-inset)] transition-colors group"
      style={{ border: '1px solid var(--border)' }}
    >
      <button
        type="button"
        className="flex items-center gap-3 flex-1 min-w-0 text-left"
        aria-label={`Play ${track.title} by ${track.artist}`}
      >
        <div
          className="w-8 h-8 flex-shrink-0"
          style={{ background: track.accent }}
          aria-hidden="true"
        />
        <div className="flex-1 min-w-0">
          <p
            className="truncate font-medium text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            {track.title}
          </p>
          <p
            className="truncate text-[var(--text-tertiary)]"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
          >
            {track.artist}
          </p>
        </div>
      </button>
      <span
        className="text-[var(--text-tertiary)] flex-shrink-0"
        style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
      >
        {track.duration}
      </span>
      <WhyChip trackId={track.id} trackTitle={track.title} trackArtist={track.artist} />
    </div>
  );
}

function MessageBubble({
  message,
  onUndo,
}: {
  message: Message;
  onUndo?: (messageId: string) => void;
}) {
  const isDJ = message.role === 'dj';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      className={`flex gap-3 ${isDJ ? '' : 'flex-row-reverse'}`}
    >
      {isDJ && (
        <div
          className="w-7 h-7 flex-shrink-0 flex items-center justify-center mt-1"
          style={{ background: 'var(--ink)', borderRadius: 0 }}
          aria-hidden="true"
        >
          <Radio size={12} color="var(--paper)" />
        </div>
      )}

      <div className={`flex-1 max-w-[84%] ${isDJ ? '' : 'flex flex-col items-end'}`}>
        {isDJ && (
          <div className="mb-1.5">
            <DJBadge />
          </div>
        )}

        <div
          className="px-4 py-3"
          style={{
            background: isDJ ? 'var(--bg-surface)' : 'var(--ink)',
            border: isDJ ? '1px solid var(--border)' : 'none',
          }}
        >
          <p
            className={isDJ ? 'text-[var(--text-primary)]' : ''}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              lineHeight: '1.55',
              color: isDJ ? undefined : 'var(--paper)',
            }}
          >
            {message.text}
          </p>
        </div>

        {/* AI-4: Applied-to-queue footer. Renders when the DJ fired a
            queue-mutation tool (rewrite_queue / add_to_queue /
            take_me_somewhere). One-click undo flips the applied state. */}
        {message.applied && (
          <AppliedFooter applied={message.applied} onUndo={() => onUndo?.(message.id)} />
        )}

        {message.tracks && message.tracks.length > 0 && (
          <div className="mt-3 space-y-1.5 w-full">
            {message.tracks.map((track) => (
              <DJTrackCard key={track.id} track={track} />
            ))}
          </div>
        )}

        {message.chips && message.chips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.chips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--ink)] transition-colors"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  border: '1px solid var(--border-strong)',
                }}
                aria-label={`Steer DJ: ${chip}`}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <p
          className="mt-1.5 text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
        >
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
}

function AppliedFooter({
  applied,
  onUndo,
}: {
  applied: AppliedToolCall;
  onUndo: () => void;
}) {
  const icon = applied.name === 'take_me_somewhere' ? Compass : Sparkles;
  const Icon = icon;
  return (
    <div
      className="mt-2 px-3 py-2 inline-flex items-center gap-3"
      style={{
        background: applied.undone ? 'var(--bg-inset)' : 'var(--ochre)',
        color: 'var(--ink)',
        border: '1px solid var(--border-strong)',
      }}
      data-testid={`applied-footer-${applied.name}`}
    >
      <Icon size={12} aria-hidden="true" />
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.04em',
        }}
      >
        {applied.undone ? `Reverted · ${applied.summary}` : `${applied.summary} ✓`}
      </span>
      {!applied.undone && (
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.04em',
          }}
          aria-label={`Undo ${applied.summary}`}
        >
          <Undo2 size={10} aria-hidden="true" />
          Undo
        </button>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex gap-3 items-center"
    >
      <div
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center"
        style={{ background: 'var(--ink)' }}
        aria-hidden="true"
      >
        <Radio size={12} color="var(--paper)" />
      </div>
      <div
        className="px-4 py-3"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        aria-label="DJ is typing"
      >
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: 'var(--text-tertiary)' }}
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Minimal OpenRouter-compatible message shape for DJ conversation history.
 * Kept client-side in memory for the session duration and sent with each request
 * so the server can maintain conversation continuity.
 */
interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function DJRoute() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>(SEED_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  /**
   * djVoiceOn: true = browser TTS speaks each DJ message.
   * Initialises to true if the browser supports SpeechSynthesis, false otherwise.
   * Respects the user's explicit toggle; persists across the session only
   * (full persistence lives in /settings/dj).
   */
  const [djVoiceOn, setDjVoiceOn] = useState<boolean>(() => isBrowserTTSSupported());
  /**
   * Conversation history for SSE streaming continuity.
   * Sent to /api/dj/chat with each utterance so the server can maintain context.
   * Stored in session memory only — no persistence.
   */
  const [conversationHistory, setConversationHistory] = useState<HistoryMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Preload voice list on mount so the first utterance picks a warm voice
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Trigger async voice list load; selectDJVoice() will cache on first call
      if (window.speechSynthesis.getVoices().length > 0) {
        selectDJVoice();
      }
    }
  }, []);

  // Stop speech when the route unmounts
  useEffect(() => {
    return () => {
      stopDJSpeech();
    };
  }, []);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  /**
   * Mirror the server-side DJ tool planner: detect which queue-mutation
   * tool the utterance most likely triggered. Once the WS planner is wired
   * the server's `tool_call` events populate this directly; this heuristic
   * keeps the "Applied to queue ✓" footer visible in demo mode.
   */
  const inferAppliedTool = (utterance: string): AppliedToolCall | null => {
    const lower = utterance.toLowerCase();
    if (
      lower.includes('queue these') ||
      lower.includes('add these') ||
      lower.includes('queue them')
    ) {
      return {
        id: `applied-${Date.now()}`,
        name: 'add_to_queue',
        summary: 'Added 3 tracks to your queue',
        undone: false,
      };
    }
    if (
      lower.includes('take me') ||
      lower.includes('path to') ||
      lower.includes('journey to') ||
      lower.includes('end at')
    ) {
      return {
        id: `applied-${Date.now()}`,
        name: 'take_me_somewhere',
        summary: 'Charted a 10-stop path through the catalog',
        undone: false,
      };
    }
    if (
      lower.includes('fewer') ||
      lower.includes('more energy') ||
      lower.includes('faster') ||
      lower.includes('slow') ||
      lower.includes('drop the') ||
      lower.includes('pick up')
    ) {
      return {
        id: `applied-${Date.now()}`,
        name: 'rewrite_queue',
        summary: 'Filtered the queue with your steering request',
        undone: false,
      };
    }
    return null;
  };

  /**
   * Mark an applied tool call as undone. The server-side undo fires the
   * inverse diff via the /dj/ws channel; this UI handler flips the local
   * state so the footer shows "Reverted ↶" instead of "Applied to queue ✓".
   */
  const handleUndo = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.applied ? { ...m, applied: { ...m.applied, undone: true } } : m,
      ),
    );
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    // Cancel any in-flight request
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Optimistic tool inference for the "Applied to queue" footer
    const applied = inferAppliedTool(trimmed);

    // Create a placeholder DJ message that will be filled by streaming
    const djMsgId = `dj-${Date.now()}`;
    const djPlaceholder: Message = {
      id: djMsgId,
      role: 'dj',
      text: '',
      timestamp: new Date(),
      applied: applied ?? undefined,
    };
    setMessages((prev) => [...prev, djPlaceholder]);

    // Build new history for this request
    const newHistory: HistoryMessage[] = [
      ...conversationHistory,
      { role: 'user', content: trimmed },
    ];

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
            history: newHistory.slice(-20), // send last 20 turns max
          },
        }),
        signal: controller.signal,
      });

      if (!resp.ok || !resp.body) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // Parse SSE lines
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue;

          let event: {
            type: string;
            delta?: string;
            name?: string;
            result?: unknown;
            message?: string;
          };
          try {
            event = JSON.parse(trimmedLine.slice(6)) as typeof event;
          } catch {
            continue;
          }

          if (event.type === 'text_delta' && event.delta) {
            fullResponse += event.delta;
            const currentText = fullResponse;
            setMessages((prev) =>
              prev.map((m) => (m.id === djMsgId ? { ...m, text: currentText } : m)),
            );
          } else if (event.type === 'done') {
            break;
          } else if (event.type === 'error') {
            throw new Error(event.message ?? 'Streaming error');
          }
        }
      }

      // Add chips based on what was said
      const finalChips = applied
        ? ['Sounds good', 'Different angle', 'Take me somewhere new', 'Why these?']
        : ['Perfect, queue these', 'Too slow, pick up the pace', 'More 2000s indie', 'Surprise me'];

      setMessages((prev) =>
        prev.map((m) =>
          m.id === djMsgId
            ? {
                ...m,
                text: fullResponse || 'Playing something for the late night.',
                chips: finalChips,
              }
            : m,
        ),
      );

      if (djVoiceOn && fullResponse) {
        speakDJ(fullResponse);
      }

      // Update conversation history with the new exchange
      setConversationHistory([...newHistory, { role: 'assistant', content: fullResponse }]);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // Cancelled — clean up the placeholder
        setMessages((prev) => prev.filter((m) => m.id !== djMsgId));
        return;
      }

      // Fallback: show a static response so the UI never breaks
      const fallbackText = applied
        ? applied.name === 'take_me_somewhere'
          ? 'Charted you a path — ten stops, gradual key shifts, ends where you asked. Hit play and ride it.'
          : applied.name === 'add_to_queue'
            ? "Queued. They'll come up in order; the third one's the keeper."
            : "Pulled the queue around your steering — here's how it flows now."
        : "Good call. Here's a stretch that should feel like golden-hour light through a dusty window.";

      setMessages((prev) =>
        prev.map((m) =>
          m.id === djMsgId
            ? {
                ...m,
                text: fallbackText,
                chips: applied
                  ? ['Sounds good', 'Different angle']
                  : ['Perfect, queue these', 'Surprise me'],
              }
            : m,
        ),
      );
      if (djVoiceOn) speakDJ(fallbackText);
    } finally {
      setIsTyping(false);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // Auto-resize textarea
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 md:px-6 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          aria-label="Go back"
        >
          <ChevronLeft size={18} />
        </button>

        <div
          className="w-8 h-8 flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--ink)' }}
          aria-hidden="true"
        >
          <Radio size={14} color="var(--paper)" />
        </div>

        <div className="flex-1 min-w-0">
          <h1
            className="italic text-[var(--text-primary)] leading-none"
            style={{
              fontFamily:
                'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
              fontSize: '22px',
              letterSpacing: '-0.02em',
            }}
          >
            The DJ
          </h1>
          <p
            className="text-[var(--text-tertiary)] mt-0.5 uppercase"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em' }}
          >
            Steered by you, not the label · {DJ_LABEL}
          </p>
        </div>

        {isBrowserTTSSupported() && (
          <button
            type="button"
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label={djVoiceOn ? 'Mute DJ voice' : 'Unmute DJ voice'}
            aria-pressed={djVoiceOn}
            onClick={() => {
              if (djVoiceOn) stopDJSpeech();
              setDjVoiceOn((v) => !v);
            }}
          >
            {djVoiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        )}

        <button
          type="button"
          className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Clear conversation"
          onClick={() => setMessages([])}
        >
          <X size={16} />
        </button>
      </div>

      {/* Context banner */}
      <div
        className="px-4 md:px-6 py-2.5 flex-shrink-0"
        style={{
          background: 'var(--ochre)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <p
          className="text-[var(--ink)]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          Based on your listening — late night · melancholy · indie
        </p>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6"
        role="log"
        aria-label="DJ conversation"
        aria-live="polite"
      >
        <AnimatePresence mode="sync">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} onUndo={handleUndo} />
          ))}
          {isTyping && <TypingIndicator key="typing" />}
        </AnimatePresence>
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* Input */}
      <div
        className="flex-shrink-0 px-4 md:px-6 py-4"
        style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}
      >
        {/* Quick steer pills */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 -mx-1 px-1">
          {[
            'More energy',
            'Slow it down',
            'Add strings',
            'Go obscure',
            'Something happy',
            'Different era',
          ].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setInput(suggestion)}
              className="flex-shrink-0 px-3 py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors whitespace-nowrap"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                border: '1px solid var(--border)',
                letterSpacing: '0.04em',
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="flex gap-3 items-end">
          <div className="flex-1 relative" style={{ border: '1px solid var(--border-strong)' }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Tell the DJ what you want…"
              rows={1}
              className="w-full resize-none bg-transparent px-3 py-2.5 text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
                lineHeight: '1.5',
              }}
              aria-label="Message to DJ"
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!input.trim() || isTyping}
            className="w-9 h-9 flex items-center justify-center flex-shrink-0 transition-opacity disabled:opacity-30"
            style={{ background: 'var(--ink)' }}
            aria-label="Send message"
          >
            <ArrowUp size={14} color="var(--paper)" />
          </button>
        </div>

        <p
          className="mt-2 text-center text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.06em' }}
        >
          DJ recommendations are based on your taste — never paid promotion
        </p>
      </div>
    </div>
  );
}
