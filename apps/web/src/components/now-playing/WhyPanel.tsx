/**
 * WhyPanel — "Why am I hearing this?"
 *
 * HALFTONE_SPEC.md §4.6: "Show why-am-i-hearing-this card (if endpoint /api/explain
 * exists). Italic display heading, mono attribution."
 *
 * We post to /api/explain with `{ title, artist }` and stream back a single
 * causal explanation paragraph. If the endpoint isn't wired (404 or 5xx) we
 * fall back to a static "Why this picked you" card that still reads like
 * Halftone — never a generic error.
 */

import { useEffect, useState } from 'react';

interface WhyResult {
  state: 'idle' | 'loading' | 'ok' | 'fallback';
  reason?: string;
  signals?: Array<{ label: string; value: string }>;
}

const FALLBACK_SIGNALS: Array<{ label: string; value: string }> = [
  { label: 'Similarity', value: 'matches your last 7 plays' },
  { label: 'Novelty', value: 'first time you’ve heard it' },
  { label: 'Paid promotion', value: 'none, ever' },
];

interface ExplainPayload {
  reason?: string;
  explanation?: string;
  signals?: Array<{ label: string; value: string }>;
}

export interface WhyPanelProps {
  artist: string;
  title: string;
}

export function WhyPanel({ artist, title }: WhyPanelProps) {
  const [result, setResult] = useState<WhyResult>({ state: 'idle' });

  useEffect(() => {
    if (!artist || !title) {
      setResult({ state: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setResult({ state: 'loading' });
    void (async () => {
      try {
        const resp = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ artist, title }),
          signal: ctrl.signal,
        });
        if (!resp.ok) {
          setResult({
            state: 'fallback',
            reason:
              'The Halftone DJ surfaced this for you. We don’t track ads. We track listens, your saves, and the records sitting next to this one on the same shelf.',
            signals: FALLBACK_SIGNALS,
          });
          return;
        }
        const data = (await resp.json()) as ExplainPayload;
        setResult({
          state: 'ok',
          reason: data.reason ?? data.explanation,
          signals: data.signals ?? FALLBACK_SIGNALS,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setResult({
          state: 'fallback',
          reason:
            'The Halftone DJ surfaced this for you. We don’t track ads. We track listens, your saves, and the records sitting next to this one on the same shelf.',
          signals: FALLBACK_SIGNALS,
        });
      }
    })();
    return () => ctrl.abort();
  }, [artist, title]);

  return (
    <div className="flex flex-col h-full">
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
          Why this picked you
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
          via Halftone DJ
        </span>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto pr-2">
        {result.state === 'loading' ? (
          <div className="space-y-2 mt-2" aria-hidden="true">
            <div style={{ height: 20, width: '92%', background: 'rgba(11,10,7,0.08)' }} />
            <div style={{ height: 20, width: '78%', background: 'rgba(11,10,7,0.08)' }} />
            <div style={{ height: 20, width: '64%', background: 'rgba(11,10,7,0.08)' }} />
          </div>
        ) : (
          <>
            <p
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(24px, 3vw, 30px)',
                color: 'var(--ht-text)',
                lineHeight: 1.25,
                letterSpacing: '-0.01em',
                marginBottom: 24,
              }}
            >
              {result.reason ?? ' '}
            </p>
            {result.signals && (
              <dl
                className="grid"
                style={{
                  gridTemplateColumns: 'auto 1fr',
                  columnGap: 24,
                  rowGap: 10,
                  paddingTop: 16,
                  borderTop: '1px solid var(--ht-rule)',
                }}
              >
                {result.signals.map((row) => (
                  <RowEntry key={row.label} label={row.label} value={row.value} />
                ))}
              </dl>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RowEntry({ label, value }: { label: string; value: string }) {
  const isNoPromo = label.toLowerCase().includes('paid');
  return (
    <>
      <dt
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        {label}
      </dt>
      <dd
        style={{
          fontFamily: 'var(--ht-font-machine)',
          fontSize: 13,
          color: isNoPromo ? 'var(--ht-ai)' : 'var(--ht-text)',
        }}
      >
        {value}
      </dd>
    </>
  );
}
