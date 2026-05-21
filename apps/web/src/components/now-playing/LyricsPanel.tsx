/**
 * LyricsPanel — synced + plain lyrics with seek-on-tap.
 *
 * HALFTONE_SPEC.md §4.6:
 *   - LRCLIB synced lyrics scrolling with track position
 *   - Current line highlighted (size up + Risograph Orange color)
 *   - Tap a line → seek to that timestamp
 *   - "Tell me about this song" inline button below lyrics
 *
 * We fetch from the existing /api/lyrics edge function (see CLAUDE.md §AI API
 * routes). The response can be:
 *   - synced (LRC string) → parsed into `LyricLine[]` with timestamps
 *   - plain only → displayed as a non-scrolling block
 *   - instrumental → "no words for this one" empty state
 *   - 404 → "No lyrics on file" empty state
 *
 * Scroll behavior: smooth, anchored on the active line. We use `scrollIntoView`
 * with `block: 'center'` so the active lyric sits in the middle of the panel.
 * Each line is keyboard-focusable so screen-reader users can navigate + Enter
 * to seek.
 */

import { Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface LyricLine {
  /** Start time in ms. */
  timeMs: number;
  text: string;
}

interface LyricsResult {
  state: 'idle' | 'loading' | 'synced' | 'plain' | 'instrumental' | 'missing' | 'error';
  lines: LyricLine[];
  plain?: string;
  message?: string;
}

interface LRCLibPayload {
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
  instrumental?: boolean;
  error?: string;
}

const LRC_LINE_RE = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?]\s*(.*)$/;

function parseLRC(lrc: string): LyricLine[] {
  const out: LyricLine[] = [];
  for (const raw of lrc.split(/\r?\n/)) {
    const m = raw.match(LRC_LINE_RE);
    if (!m) continue;
    const minutes = Number(m[1]);
    const seconds = Number(m[2]);
    const fracStr = m[3] ?? '0';
    const frac = Number(fracStr.padEnd(3, '0').slice(0, 3));
    const timeMs = minutes * 60_000 + seconds * 1000 + frac;
    const text = (m[4] ?? '').trim();
    if (text.length === 0) continue;
    out.push({ timeMs, text });
  }
  return out.sort((a, b) => a.timeMs - b.timeMs);
}

export interface LyricsPanelProps {
  artist: string;
  title: string;
  positionMs: number;
  isPlaying: boolean;
  onSeek: (positionMs: number) => void;
  /** Called when the "Tell me about this song" button is pressed. */
  onAskAboutSong?: () => void;
}

export function LyricsPanel({
  artist,
  title,
  positionMs,
  isPlaying,
  onSeek,
  onAskAboutSong,
}: LyricsPanelProps) {
  const [result, setResult] = useState<LyricsResult>({ state: 'idle', lines: [] });
  const listRef = useRef<HTMLOListElement>(null);

  // Fetch whenever the (artist, title) identity changes.
  useEffect(() => {
    if (!artist || !title) {
      setResult({ state: 'idle', lines: [] });
      return;
    }
    const ctrl = new AbortController();
    setResult({ state: 'loading', lines: [] });
    const url = `/api/lyrics?artist=${encodeURIComponent(artist)}&title=${encodeURIComponent(title)}`;
    void (async () => {
      try {
        const resp = await fetch(url, { signal: ctrl.signal });
        if (resp.status === 404) {
          setResult({ state: 'missing', lines: [] });
          return;
        }
        if (!resp.ok) {
          setResult({ state: 'error', lines: [], message: `Lyrics unavailable (${resp.status})` });
          return;
        }
        const data = (await resp.json()) as LRCLibPayload;
        if (data.instrumental) {
          setResult({ state: 'instrumental', lines: [] });
          return;
        }
        if (data.syncedLyrics) {
          const lines = parseLRC(data.syncedLyrics);
          if (lines.length > 0) {
            setResult({ state: 'synced', lines });
            return;
          }
        }
        if (data.plainLyrics) {
          setResult({ state: 'plain', lines: [], plain: data.plainLyrics });
          return;
        }
        setResult({ state: 'missing', lines: [] });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setResult({ state: 'error', lines: [], message: 'Lyrics unavailable' });
      }
    })();
    return () => ctrl.abort();
  }, [artist, title]);

  // Active line index — the last line whose timeMs <= positionMs.
  const activeIdx = useMemo(() => {
    if (result.state !== 'synced') return -1;
    let lo = 0;
    let hi = result.lines.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (result.lines[mid].timeMs <= positionMs) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }, [result, positionMs]);

  // Smooth-scroll the active lyric into the center of the panel.
  useEffect(() => {
    if (result.state !== 'synced' || activeIdx < 0) return;
    const list = listRef.current;
    if (!list) return;
    const active = list.querySelector<HTMLLIElement>(`li[data-idx="${activeIdx}"]`);
    if (!active) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    active.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [activeIdx, result.state]);

  if (result.state === 'loading') {
    return (
      <PanelShell title="Lyrics">
        <Skeleton />
      </PanelShell>
    );
  }

  if (result.state === 'missing') {
    return (
      <PanelShell title="Lyrics">
        <EmptyMessage
          headline="No lyrics on file"
          body="LRCLIB hasn't logged this track yet. Want to be the first?"
        />
        {onAskAboutSong && <AskButton onClick={onAskAboutSong} />}
      </PanelShell>
    );
  }

  if (result.state === 'instrumental') {
    return (
      <PanelShell title="Lyrics">
        <EmptyMessage
          headline="No words for this one."
          body="An instrumental. The song speaks for itself."
        />
        {onAskAboutSong && <AskButton onClick={onAskAboutSong} />}
      </PanelShell>
    );
  }

  if (result.state === 'error') {
    return (
      <PanelShell title="Lyrics">
        <EmptyMessage
          headline="Lyrics unavailable"
          body={result.message ?? "LRCLIB didn't respond. Try again in a moment."}
        />
        {onAskAboutSong && <AskButton onClick={onAskAboutSong} />}
      </PanelShell>
    );
  }

  if (result.state === 'plain' && result.plain) {
    return (
      <PanelShell title="Lyrics">
        <p
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 16,
            lineHeight: 1.7,
            color: 'var(--ht-text)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {result.plain}
        </p>
        {onAskAboutSong && <AskButton onClick={onAskAboutSong} />}
      </PanelShell>
    );
  }

  if (result.state === 'synced') {
    return (
      <PanelShell title="Lyrics">
        <ol ref={listRef} className="space-y-3" aria-label="Synced lyrics">
          {result.lines.map((line, i) => {
            const isActive = i === activeIdx;
            const isPast = i < activeIdx;
            return (
              <li key={`${i}-${line.timeMs}`} data-idx={i}>
                <button
                  type="button"
                  onClick={() => onSeek(line.timeMs)}
                  className="block w-full text-left transition-all"
                  style={{
                    fontFamily: 'var(--ht-font-display)',
                    fontStyle: 'italic',
                    fontWeight: 500,
                    fontSize: isActive ? 'clamp(28px, 4vw, 42px)' : 'clamp(18px, 2.2vw, 22px)',
                    lineHeight: 1.15,
                    color: isActive
                      ? 'var(--ht-accent)'
                      : isPast
                        ? 'var(--ht-text-muted)'
                        : 'var(--ht-text)',
                    opacity: isActive ? 1 : isPast ? 0.4 : 0.75,
                    letterSpacing: '-0.01em',
                    transitionDuration: '280ms',
                    transitionTimingFunction: 'var(--ht-ease-poster)',
                  }}
                >
                  {line.text}
                </button>
              </li>
            );
          })}
        </ol>
        {onAskAboutSong && <AskButton onClick={onAskAboutSong} />}
        {!isPlaying && (
          <p
            className="mt-4 italic"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              color: 'var(--ht-text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Tap a line to seek
          </p>
        )}
      </PanelShell>
    );
  }

  return (
    <PanelShell title="Lyrics">
      <EmptyMessage headline="No lyrics yet" body="Start playing a track." />
    </PanelShell>
  );
}

function PanelShell({ title, children }: { title: string; children: React.ReactNode }) {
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
          {title}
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
          via LRCLIB
        </span>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto pr-2">{children}</div>
    </div>
  );
}

function EmptyMessage({ headline, body }: { headline: string; body: string }) {
  return (
    <div className="py-8">
      <p
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 28,
          color: 'var(--ht-text)',
          lineHeight: 1.2,
          marginBottom: 12,
        }}
      >
        {headline}
      </p>
      <p
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 14,
          color: 'var(--ht-text-muted)',
          lineHeight: 1.5,
        }}
      >
        {body}
      </p>
    </div>
  );
}

const SKELETON_WIDTHS = ['62%', '78%', '54%', '70%', '66%', '48%'] as const;

function Skeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {SKELETON_WIDTHS.map((w) => (
        <div
          key={w}
          style={{
            height: 22,
            width: w,
            background: 'rgba(11,10,7,0.08)',
            borderRadius: 4,
          }}
        />
      ))}
    </div>
  );
}

function AskButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 inline-flex items-center gap-2 transition-colors"
      style={{
        padding: '8px 14px',
        border: '1px solid var(--ht-rule-strong)',
        background: 'transparent',
        color: 'var(--ht-text)',
        fontFamily: 'var(--ht-font-machine)',
        fontSize: 12,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
    >
      <Sparkles size={14} aria-hidden="true" style={{ color: 'var(--ht-ai)' }} />
      Tell me about this song
    </button>
  );
}
