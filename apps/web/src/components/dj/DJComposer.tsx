/**
 * DJComposer — the bottom input row.
 *
 * HALFTONE_SPEC.md §4.7:
 *   - text input (auto-resize textarea, max 4 lines)
 *   - voice button (Mic icon, toggles SpeechRecognition if available)
 *   - send button (Risograph Orange filled disc with arrow)
 *   - chip row of starter prompts above the input
 *
 * Keyboard:
 *   - Enter sends, Shift+Enter newline
 *   - Esc clears
 *
 * Voice input:
 *   - Tap-to-toggle press (hold pattern would conflict with screen readers)
 *   - SpeechRecognition results fill the input; user reviews and sends
 *   - Browsers without SpeechRecognition show a disabled mic with tooltip
 */

import { Mic, MicOff, Send } from 'lucide-react';
import {
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

// ---------------------------------------------------------------------------
// SpeechRecognition typings — not always present in TS DOM lib
// ---------------------------------------------------------------------------

type SpeechRecognitionResultAlt = { transcript: string };
type SpeechRecognitionResultList = { length: number } & Record<
  number,
  { length: number } & Record<number, SpeechRecognitionResultAlt>
>;
interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface SpeechRecognitionWindow {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as SpeechRecognitionWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// ---------------------------------------------------------------------------
// Starter chips — shown above the input even after the chat has scrolled
// ---------------------------------------------------------------------------

export const COMPOSER_CHIPS = [
  'more like this',
  'make it brighter',
  'go weirder',
  'tell me about this song',
  'take me somewhere',
] as const;

// ---------------------------------------------------------------------------
// Composer
// ---------------------------------------------------------------------------

interface DJComposerProps {
  value: string;
  onChange: (next: string) => void;
  onSend: () => void;
  /** True while the SSE stream is in flight — disables send + chips. */
  busy: boolean;
  /** Click handler for the starter-chip row. */
  onChip: (chip: string) => void;
}

export const DJComposer = forwardRef<HTMLTextAreaElement, DJComposerProps>(function DJComposer(
  { value, onChange, onSend, busy, onChip },
  externalRef,
) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const ref = (externalRef as React.RefObject<HTMLTextAreaElement>) ?? internalRef;
  const id = useId();
  const [voiceListening, setVoiceListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceSupported = getSpeechRecognitionCtor() !== null;

  // Tear down the recognition when the composer unmounts.
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  // Resize the textarea to fit content up to 4 visible lines. Called from
  // change (typing) and after voice-recognition fills the field.
  const resizeTextarea = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    // line-height 1.5 * 17px = ~25.5px; 4 lines + padding ≈ 120px
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [ref]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    // Schedule after the controlled re-render commits the new value.
    requestAnimationFrame(resizeTextarea);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!busy && value.trim().length > 0) onSend();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onChange('');
    }
  };

  const handleVoiceToggle = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    if (voiceListening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const first = event.results[0]?.[0]?.transcript ?? '';
      if (first) {
        const next = value.trim().length > 0 ? `${value} ${first}` : first;
        onChange(next);
        ref.current?.focus();
        requestAnimationFrame(resizeTextarea);
      }
    };
    recognition.onerror = () => {
      setVoiceListening(false);
    };
    recognition.onend = () => {
      setVoiceListening(false);
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setVoiceListening(true);
    } catch {
      setVoiceListening(false);
    }
  };

  const canSend = !busy && value.trim().length > 0;

  return (
    <div className="px-6 pb-6 pt-3" style={{ background: 'var(--bg-primary)' }}>
      {/* Starter chips — magazine pills, Risograph Orange outline */}
      <div className="flex flex-wrap gap-2 mb-3">
        {COMPOSER_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onChip(chip)}
            disabled={busy}
            className="px-3 py-1.5 transition-colors disabled:opacity-50 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            style={{
              border: '1px solid var(--border-strong)',
              color: 'var(--text-secondary)',
              background: 'transparent',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.04em',
              borderRadius: 999,
              transitionDuration: '120ms',
              transitionTimingFunction: 'var(--ease-poster)',
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Composer row */}
      <div
        className="flex items-end gap-2 px-3 py-2"
        style={{
          border: '1px solid var(--ink)',
          background: 'var(--bg-surface)',
        }}
      >
        <label htmlFor={id} className="sr-only">
          Message the DJ
        </label>
        <textarea
          id={id}
          ref={ref}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Tell the DJ what you want next…"
          rows={1}
          disabled={busy}
          className="flex-1 resize-none bg-transparent focus:outline-none disabled:opacity-60"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '17px',
            lineHeight: 1.5,
            color: 'var(--text-primary)',
            maxHeight: 120,
            minHeight: 28,
            padding: '4px 4px 2px',
          }}
        />

        <VoiceButton
          supported={voiceSupported}
          listening={voiceListening}
          onToggle={handleVoiceToggle}
        />

        <button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          className="inline-flex items-center justify-center transition-opacity disabled:opacity-30 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'var(--risograph-orange)',
            color: 'var(--paper)',
            transitionDuration: '120ms',
            transitionTimingFunction: 'var(--ease-poster)',
          }}
          aria-label="Send to the DJ"
          title="Send (Enter)"
        >
          <Send size={14} strokeWidth={2.5} />
        </button>
      </div>

      <p
        className="mt-3 text-center"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.08em',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          margin: '12px 0 0',
        }}
      >
        Enter sends · Shift+Enter for a newline · Esc clears
      </p>
    </div>
  );
});

// ---------------------------------------------------------------------------
// VoiceButton — separates the mic state from the rest of the composer
// ---------------------------------------------------------------------------

function VoiceButton({
  supported,
  listening,
  onToggle,
}: {
  supported: boolean;
  listening: boolean;
  onToggle: () => void;
}): ReactNode {
  if (!supported) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex items-center justify-center"
        style={{
          width: 36,
          height: 36,
          color: 'var(--text-tertiary)',
          opacity: 0.5,
        }}
        title="Voice input is not available in this browser"
        aria-label="Voice input unavailable"
      >
        <MicOff size={16} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={listening}
      className="inline-flex items-center justify-center focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      style={{
        width: 36,
        height: 36,
        color: listening ? 'var(--ink)' : 'var(--text-secondary)',
        background: listening ? 'var(--acid-lime)' : 'transparent',
        borderRadius: 999,
        transition: 'background 120ms var(--ease-poster), color 120ms var(--ease-poster)',
      }}
      title={listening ? 'Stop listening' : 'Speak to the DJ'}
      aria-label={listening ? 'Stop voice input' : 'Start voice input'}
    >
      <Mic size={16} aria-hidden="true" />
    </button>
  );
}
