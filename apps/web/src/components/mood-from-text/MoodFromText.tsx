/**
 * MoodFromText — the "natural language → music" hero band — Wave C6
 *
 * Lives on Home, above the For-You shelf. The promise of the product:
 * type a vibe like "rainy sunday morning" or "running through the forest at
 * dusk" and get a curated 12-track playlist back.
 *
 * Layout:
 *   - Italic display placeholder ("describe a moment", "what's the feeling")
 *   - Mic icon → SpeechRecognition (Web Speech API)
 *   - Submit on Enter; Cmd+Enter for "deeper search" (sends count=20)
 *   - Results render BELOW the input as a horizontal art-card scroll
 *   - "Play this mood" button + "Save as playlist" stub
 *
 * Brand:
 *   - Display italic input — magazine cover scale (clamp 32-56px)
 *   - Mono caption for state (LISTENING · WORKING · PRESS ENTER · NEW MIX)
 *   - Acid Lime hairline below — AI/Owl Alpha attribution per §5.D
 *   - Track cards: cover image + italic title + mono artist (matches Home's
 *     TrackCard rhythm)
 */

import { Mic, MicOff, Play, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { explainApiBase } from '../../utils/explain-api-base';
import { keyframes as pulseKeyframes } from '../dj/pulse-keyframes';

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

interface MoodResponse {
  text: string;
  intent: MoodIntent;
  tagline: string;
  subtitle: string;
  tracks: CatalogTrack[];
  cached: boolean;
}

type FetchState = 'idle' | 'loading' | 'done' | 'error';

// SpeechRecognition (Web Speech API) — narrow web type so we don't pull DOM lib
interface SpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
interface SpeechRecognitionCtor {
  new (): SpeechRecognitionInstance;
}

// ---------------------------------------------------------------------------
// Placeholder rotation — keeps the input feeling alive
// ---------------------------------------------------------------------------

const PLACEHOLDERS = [
  'describe a moment',
  "what's the feeling",
  'a room and a time',
  'a weather and a year',
  'name the room',
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MoodFromText() {
  const navigate = useNavigate();
  const playTrack = usePlayerStore((s) => s.playTrack);

  const [text, setText] = useState('');
  const [response, setResponse] = useState<MoodResponse | null>(null);
  const [state, setState] = useState<FetchState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const inputId = useId();

  // Rotate the placeholder every 4 seconds while empty + idle.
  useEffect(() => {
    if (text.length > 0 || state !== 'idle') return;
    const t = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(t);
  }, [text.length, state]);

  // Submit the mood text → /api/mood
  const submit = useCallback(
    async (count: number) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setError(null);
      setState('loading');

      try {
        const base = explainApiBase();
        const resp = await fetch(`${base}/mood`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed, count }),
          signal: controller.signal,
        });
        if (!resp.ok) {
          throw new Error(`Couldn't translate that yet (HTTP ${resp.status})`);
        }
        const data = (await resp.json()) as MoodResponse;
        setResponse(data);
        setState('done');
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Could not translate that yet.';
        setError(msg);
        setState('error');
      }
    },
    [text],
  );

  // Voice input — SpeechRecognition
  const startVoice = useCallback(() => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript ?? '')
        .join('');
      setText(transcript);
    };
    recognition.onerror = () => {
      setRecording(false);
    };
    recognition.onend = () => {
      setRecording(false);
    };
    recognitionRef.current = recognition;
    setRecording(true);
    recognition.start();
  }, []);

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop();
    setRecording(false);
  }, []);

  const onKey = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.metaKey || e.ctrlKey) {
          void submit(20);
        } else {
          void submit(12);
        }
      }
    },
    [submit],
  );

  const onPlayMood = useCallback(() => {
    if (!response || response.tracks.length === 0) return;
    const [head, ...rest] = response.tracks;
    playTrack(head, { queue: rest });
  }, [response, playTrack]);

  const onSaveAsPlaylist = useCallback(() => {
    if (!response) return;
    // Navigate to Library with the title pre-filled — handoff via querystring.
    const params = new URLSearchParams({
      new: '1',
      title: response.tagline,
      from: 'mood',
      text: response.text,
    });
    navigate(`/library/playlists?${params.toString()}`);
  }, [navigate, response]);

  const voiceSupported =
    typeof window !== 'undefined' &&
    !!(
      (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
        .webkitSpeechRecognition
    );

  return (
    <section
      aria-label="Mood from text"
      style={{
        position: 'relative',
        padding: 'clamp(36px, 6vw, 64px) clamp(24px, 6vw, 80px) 56px',
        borderTop: '1px solid var(--ht-rule)',
        borderBottom: '1px solid var(--ht-rule)',
        background: 'var(--ht-surface)',
      }}
    >
      <style>{pulseKeyframes}</style>

      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {/* Kicker */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--ht-acid-lime)',
              border: '1px solid var(--ht-ink)',
              animation: state === 'loading' ? 'ht-dj-pulse 1.6s ease-in-out infinite' : 'none',
            }}
          />
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            {state === 'loading'
              ? 'Working'
              : recording
                ? 'Listening'
                : response
                  ? 'New mix'
                  : 'Mood from text · type or speak'}
          </p>
        </div>

        {/* Input row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            paddingBottom: 14,
            borderBottom: `2px solid ${
              state === 'loading' ? 'var(--ht-acid-lime)' : 'var(--ht-text)'
            }`,
            transition: 'border-color 280ms var(--ht-ease-poster)',
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            Describe a moment
          </label>
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKey}
            placeholder={PLACEHOLDERS[placeholderIdx]}
            autoComplete="off"
            spellCheck="false"
            style={{
              flex: 1,
              minWidth: 0,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              padding: '6px 0',
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(28px, 5vw, 56px)',
              lineHeight: 1.1,
              color: 'var(--ht-text)',
              letterSpacing: '-0.01em',
            }}
            aria-label="Describe a moment"
          />
          {voiceSupported && (
            <button
              type="button"
              onClick={recording ? stopVoice : startVoice}
              aria-pressed={recording}
              aria-label={recording ? 'Stop voice input' : 'Speak the mood'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: recording ? 'var(--ht-hot-coral)' : 'transparent',
                color: recording ? 'var(--ht-paper)' : 'var(--ht-text)',
                border: `1.5px solid ${recording ? 'var(--ht-hot-coral)' : 'var(--ht-rule-strong)'}`,
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'background 120ms var(--ht-ease-poster), border-color 120ms var(--ht-ease-poster), color 120ms var(--ht-ease-poster)',
              }}
            >
              {recording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => void submit(12)}
            disabled={state === 'loading' || text.trim().length === 0}
            aria-label="Translate the mood into a playlist"
            style={{
              padding: '12px 22px',
              background: 'var(--ht-risograph-orange)',
              color: 'var(--ht-paper)',
              border: 'none',
              cursor:
                state === 'loading' || text.trim().length === 0 ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontSize: 14,
              fontWeight: 700,
              flexShrink: 0,
              opacity: state === 'loading' || text.trim().length === 0 ? 0.4 : 1,
              transition: 'filter 120ms var(--ht-ease-poster), opacity 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              if (state === 'loading' || text.trim().length === 0) return;
              e.currentTarget.style.filter = 'brightness(1.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            Translate
          </button>
        </div>

        {/* Helper line */}
        <p
          style={{
            margin: '10px 0 0',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          Press Enter · Cmd+Enter for a deeper search
        </p>

        {/* Results */}
        {response && state !== 'loading' && (
          <ResultBand
            response={response}
            onPlay={onPlayMood}
            onSave={onSaveAsPlaylist}
            onAgain={() => void submit(12)}
          />
        )}

        {state === 'loading' && <LoadingPlaceholder />}

        {state === 'error' && (
          <ErrorState
            message={error ?? 'Could not translate that yet.'}
            onRetry={() => void submit(12)}
          />
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

interface ResultBandProps {
  response: MoodResponse;
  onPlay: () => void;
  onSave: () => void;
  onAgain: () => void;
}

function ResultBand({ response, onPlay, onSave, onAgain }: ResultBandProps) {
  const playTrack = usePlayerStore((s) => s.playTrack);

  return (
    <div style={{ marginTop: 36 }}>
      {/* Editorial tagline + subtitle */}
      <p
        style={{
          margin: 0,
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 'clamp(28px, 4vw, 44px)',
          lineHeight: 1.05,
          color: 'var(--ht-text)',
          fontWeight: 500,
          letterSpacing: '-0.01em',
        }}
      >
        {response.tagline}
      </p>
      <p
        style={{
          margin: '12px 0 0',
          fontFamily: 'var(--ht-font-body)',
          fontSize: 16,
          lineHeight: 1.5,
          maxWidth: '60ch',
          color: 'var(--ht-text-muted)',
        }}
      >
        {response.subtitle}
      </p>

      {/* Action row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 22,
          alignItems: 'center',
        }}
      >
        <button
          type="button"
          onClick={onPlay}
          disabled={response.tracks.length === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 20px 12px 16px',
            background: 'var(--ht-text)',
            color: 'var(--ht-surface)',
            border: 'none',
            cursor: response.tracks.length === 0 ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--ht-font-body)',
            fontSize: 14,
            fontWeight: 700,
            opacity: response.tracks.length === 0 ? 0.4 : 1,
            transition: 'background 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            if (response.tracks.length === 0) return;
            e.currentTarget.style.background = 'var(--ht-risograph-orange)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--ht-text)';
          }}
        >
          <Play size={14} fill="currentColor" stroke="none" aria-hidden="true" />
          Play this mood
        </button>
        <button
          type="button"
          onClick={onSave}
          style={{
            padding: '12px 18px',
            background: 'transparent',
            border: '1.5px solid var(--ht-rule-strong)',
            color: 'var(--ht-text)',
            cursor: 'pointer',
            fontFamily: 'var(--ht-font-body)',
            fontSize: 14,
            fontWeight: 600,
            transition: 'border-color 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--ht-text)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
          }}
        >
          Save as playlist
        </button>
        <button
          type="button"
          onClick={onAgain}
          aria-label="Try again"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '12px 14px',
            background: 'transparent',
            border: 'none',
            color: 'var(--ht-text-muted)',
            cursor: 'pointer',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            transition: 'color 120ms var(--ht-ease-poster)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--ht-text)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--ht-text-muted)';
          }}
        >
          <RefreshCw size={12} aria-hidden="true" />
          Try another reading
        </button>
        {response.cached && (
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-ochre)',
            }}
          >
            From cache
          </span>
        )}
      </div>

      {/* Track scroller */}
      {response.tracks.length > 0 ? (
        <ul
          aria-label="Mood playlist"
          style={{
            listStyle: 'none',
            margin: '28px 0 0',
            padding: '0 0 8px',
            display: 'flex',
            gap: 16,
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {response.tracks.map((t, i) => (
            <li key={t.id} style={{ flexShrink: 0, scrollSnapAlign: 'start' }}>
              <button
                type="button"
                onClick={() => {
                  const rest = response.tracks.slice(i + 1);
                  playTrack(t, { queue: rest });
                }}
                aria-label={`Play ${t.title} by ${t.artist}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: 0,
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  width: 180,
                  textAlign: 'left',
                  color: 'var(--ht-text)',
                  transition: 'transform 120ms var(--ht-ease-poster)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: 180,
                    height: 180,
                    background: t.accentColor ?? 'var(--ht-surface-sunk)',
                    overflow: 'hidden',
                  }}
                >
                  {t.artworkUrl ? (
                    <img
                      src={t.artworkUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : null}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p
                    style={{
                      margin: 0,
                      fontFamily: 'var(--ht-font-display)',
                      fontStyle: 'italic',
                      fontSize: 17,
                      lineHeight: 1.2,
                      color: 'var(--ht-text)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.title}
                  </p>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontFamily: 'var(--ht-font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--ht-text-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.artist}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p
          style={{
            marginTop: 28,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          The catalog didn't have anything matching that yet. Try a different angle.
        </p>
      )}
    </div>
  );
}

const SKELETON_TILES = [180, 180, 180, 180, 180, 180] as const;

function LoadingPlaceholder() {
  return (
    <div style={{ marginTop: 28 }} aria-hidden="true">
      <div
        style={{
          height: 28,
          width: '40%',
          background: 'rgba(11,10,7,0.08)',
          marginBottom: 18,
        }}
      />
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          gap: 16,
          overflow: 'hidden',
        }}
      >
        {SKELETON_TILES.map((w, i) => (
          <li
            key={`s-${
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders are positionally meaningful
              i
            }`}
            style={{ flexShrink: 0 }}
          >
            <div
              style={{
                width: w,
                height: w,
                background: 'rgba(11,10,7,0.08)',
                marginBottom: 10,
              }}
            />
            <div
              style={{
                width: 140,
                height: 12,
                background: 'rgba(11,10,7,0.08)',
                marginBottom: 6,
              }}
            />
            <div
              style={{
                width: 90,
                height: 10,
                background: 'rgba(11,10,7,0.06)',
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div style={{ marginTop: 28 }}>
      <p
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 28,
          color: 'var(--ht-text)',
          margin: 0,
          marginBottom: 8,
        }}
      >
        Couldn't translate that yet.
      </p>
      <p
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 15,
          color: 'var(--ht-text-muted)',
          margin: 0,
          marginBottom: 14,
        }}
      >
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        style={{
          padding: '10px 16px',
          background: 'transparent',
          border: '1px solid var(--ht-rule-strong)',
          color: 'var(--ht-text)',
          cursor: 'pointer',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          transition: 'border-color 120ms var(--ht-ease-poster)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-text)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
        }}
      >
        Try again
      </button>
    </div>
  );
}
