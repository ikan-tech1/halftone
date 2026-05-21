/**
 * DJ route — /dj
 * Conversational DJ: a persistent chat surface where Halftone's DJ persona
 * curates music, explains connections, and takes steering requests.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ChevronLeft, Radio, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isBrowserTTSSupported, selectDJVoice, speakDJ, stopDJSpeech } from '../utils/dj-tts';

interface Message {
  id: string;
  role: 'dj' | 'user';
  text: string;
  timestamp: Date;
  tracks?: DJTrackSuggestion[];
  chips?: string[];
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
    <button
      type="button"
      className="flex items-center gap-3 w-full text-left py-2 px-3 hover:bg-[var(--bg-inset)] transition-colors group"
      style={{ border: '1px solid var(--border)' }}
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
      <span
        className="text-[var(--text-tertiary)] flex-shrink-0"
        style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
      >
        {track.duration}
      </span>
    </button>
  );
}

function MessageBubble({ message }: { message: Message }) {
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
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate DJ response — real implementation connects to @halftone/ai
    // HALFTONE-TEAM-5: wire to DJ WebSocket endpoint
    setTimeout(() => {
      setIsTyping(false);
      const djResponse: Message = {
        id: `dj-${Date.now()}`,
        role: 'dj',
        text: "Good call. I'll pull the energy back a bit — here's a stretch that should feel like golden-hour light through a dusty window.",
        timestamp: new Date(),
        tracks: [
          { id: 'r1', title: 'Lua', artist: 'Bright Eyes', duration: '3:48', accent: '#E2A93B' },
          {
            id: 'r2',
            title: 'First Day of My Life',
            artist: 'Bright Eyes',
            duration: '3:27',
            accent: '#C8FF00',
          },
          {
            id: 'r3',
            title: 'Lua (Live)',
            artist: 'Bright Eyes',
            duration: '4:02',
            accent: '#FF4D2E',
          },
        ],
        chips: [
          'Perfect, queue these',
          'Too slow, pick up the pace',
          'More 2000s indie',
          'Surprise me',
        ],
      };
      setMessages((prev) => [...prev, djResponse]);
      // Speak the DJ message via browser TTS if the user has it enabled.
      // The server's tts_provider=browser path means no audio binary frames
      // arrive — the client is responsible for speech synthesis.
      if (djVoiceOn) {
        speakDJ(djResponse.text);
      }
    }, 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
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
            <MessageBubble key={message.id} message={message} />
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
            onClick={handleSend}
            disabled={!input.trim()}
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
