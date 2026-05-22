/**
 * AboutPanel — "Tell me about this song" — Wave C5
 *
 * Lives in the Now Playing right rail (PanelDock) alongside Lyrics / Queue /
 * Why / Stems. Fetches /api/about as an SSE stream and renders the editorial
 * paragraph progressively (streaming pulse + paragraph fade).
 *
 * Brand:
 *   - PanelShell title "About" — display italic (matches LyricsPanel)
 *   - Streaming dot — Acid Lime (matches DJStreamingDot)
 *   - Body — Söhne/Inter 17px line-height 1.5 per HALFTONE_SPEC.md §3.6
 *   - Follow-up chips: mono uppercase, ink underline on hover
 *   - "via Owl Alpha" mono caption — trust line + AI attribution per §5.D
 *
 * Behaviour:
 *   - Auto-fetches on (artist, title) change
 *   - User can re-trigger via the "Refresh" chip
 *   - Cancels in-flight fetch on unmount or input change
 *   - Errors render an editorial empty state with one retry CTA
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { explainApiBase } from '../../utils/explain-api-base';
import { keyframes as dotKeyframes } from '../dj/pulse-keyframes';

interface AboutPanelProps {
  trackId: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
}

type FetchState = 'idle' | 'loading' | 'streaming' | 'done' | 'error';

interface FollowUpChip {
  id: string;
  label: string;
  prompt: string;
}

const FOLLOW_UPS: FollowUpChip[] = [
  { id: 'producer', label: 'Tell me about the producer', prompt: 'producer' },
  { id: 'similar', label: 'What sounds like this', prompt: 'similar' },
  { id: 'find-similar', label: 'Find similar', prompt: 'find-similar' },
];

interface SSEEvent {
  type: 'text_delta' | 'done' | 'error';
  delta?: string;
  message?: string;
}

export function AboutPanel({ trackId, title, artist, album, year }: AboutPanelProps) {
  const [body, setBody] = useState('');
  const [state, setState] = useState<FetchState>('idle');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [seed, setSeed] = useState(0); // bumps to force re-fetch
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleChipNavigate = useCallback(
    (chip: FollowUpChip) => {
      const params = new URLSearchParams();
      if (chip.id === 'producer') {
        params.set('q', `${artist} ${title} producer`);
      } else if (chip.id === 'similar' || chip.id === 'find-similar') {
        params.set('q', `like ${artist} ${title}`);
      }
      // Navigate via location — keeps the panel decoupled from react-router.
      window.location.href = `/search?${params.toString()}`;
    },
    [artist, title],
  );

  useEffect(() => {
    if (!trackId || !title || !artist) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setBody('');
    setError(null);
    setState('loading');

    (async () => {
      try {
        const base = explainApiBase();
        const resp = await fetch(`${base}/about`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({ trackId, title, artist, album, year }),
          signal: controller.signal,
        });

        if (!resp.ok || !resp.body) {
          throw new Error(`Couldn't load the writeup (HTTP ${resp.status})`);
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let firstChunk = true;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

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
            if (parsed.type === 'text_delta' && parsed.delta) {
              if (firstChunk) {
                setState('streaming');
                firstChunk = false;
              }
              accumulated += parsed.delta;
              setBody(accumulated);
            } else if (parsed.type === 'error') {
              throw new Error(parsed.message ?? 'The booth is dark right now.');
            } else if (parsed.type === 'done') {
              setState('done');
            }
          }
        }
        if (accumulated.length === 0) {
          // Stream ended with no content — fail soft so the user gets ONE retry CTA.
          setState('error');
          setError('No writeup arrived. Try again in a moment.');
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'The booth is dark right now.';
        setError(msg);
        setState('error');
      }
    })();

    return () => controller.abort();
  }, [trackId, title, artist, album, year, seed]);

  return (
    <div className="flex flex-col h-full">
      <style>{dotKeyframes}</style>
      <header className="flex items-baseline justify-between mb-4 flex-shrink-0">
        <h3
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 22,
            color: 'var(--ht-text)',
            fontWeight: 500,
          }}
        >
          About
        </h3>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--ht-caption)',
          }}
        >
          via Owl Alpha
        </span>
      </header>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto pr-2">
        {/* Track header — keeps the writeup grounded in what's playing */}
        <div style={{ marginBottom: 16 }}>
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 28,
              lineHeight: 1.05,
              color: 'var(--ht-text)',
              fontWeight: 500,
            }}
          >
            {title}
          </p>
          <p
            style={{
              margin: '6px 0 0',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            {artist}
            {album ? ` · ${album}` : ''}
            {year ? ` · ${year}` : ''}
          </p>
        </div>

        {state === 'loading' && <LoadingPlaceholder />}

        {(state === 'streaming' || state === 'done') && (
          <article
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: 17,
              lineHeight: 1.5,
              color: 'var(--ht-text)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {body}
            {state === 'streaming' && <StreamingDot />}
          </article>
        )}

        {state === 'error' && (
          <ErrorState
            message={error ?? 'Could not load the writeup.'}
            onRetry={() => setSeed((s) => s + 1)}
          />
        )}

        {/* Follow-up chips — always present once the writeup has any content */}
        {(state === 'done' || state === 'streaming') && body.length > 40 && (
          <div
            role="group"
            aria-label="Follow-up actions"
            style={{
              marginTop: 24,
              paddingTop: 18,
              borderTop: '1px solid var(--ht-rule)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            {FOLLOW_UPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleChipNavigate(chip)}
                style={{
                  padding: '8px 12px',
                  background: 'transparent',
                  border: '1px solid var(--ht-rule-strong)',
                  color: 'var(--ht-text)',
                  cursor: 'pointer',
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  transition: 'border-color 120ms var(--ht-ease-poster), color 120ms var(--ht-ease-poster)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--ht-text)';
                  e.currentTarget.style.color = 'var(--ht-risograph-orange)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
                  e.currentTarget.style.color = 'var(--ht-text)';
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StreamingDot() {
  return (
    <output
      aria-label="Still writing"
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        marginLeft: 6,
        width: 8,
        height: 8,
        background: 'var(--ht-acid-lime)',
        border: '1px solid var(--ht-ink)',
        animation: 'ht-dj-pulse 1.6s ease-in-out infinite',
      }}
    />
  );
}

const SKELETON_WIDTHS = ['82%', '94%', '88%', '70%', '92%', '76%', '60%'] as const;

function LoadingPlaceholder() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {SKELETON_WIDTHS.map((w) => (
        <div
          key={w}
          style={{
            height: 14,
            width: w,
            background: 'rgba(11,10,7,0.08)',
            borderRadius: 2,
          }}
        />
      ))}
      <p
        style={{
          marginTop: 12,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        Pulling the file
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="py-8">
      <p
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 26,
          color: 'var(--ht-text)',
          lineHeight: 1.2,
          marginBottom: 10,
        }}
      >
        The booth went quiet.
      </p>
      <p
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 14,
          color: 'var(--ht-text-muted)',
          lineHeight: 1.5,
          marginBottom: 18,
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
          transition: 'border-color 120ms var(--ht-ease-poster), color 120ms var(--ht-ease-poster)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-text)';
          e.currentTarget.style.color = 'var(--ht-risograph-orange)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
          e.currentTarget.style.color = 'var(--ht-text)';
        }}
      >
        Try again
      </button>
    </div>
  );
}
