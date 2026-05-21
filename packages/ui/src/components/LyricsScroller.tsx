/**
 * `LyricsScroller` — auto-scrolling lyrics.
 *
 * Per the manifesto: "Lyrics. Set in PP Editorial New Italic at 24-44pt
 * depending on viewport, line-height 1.15, max-width 28ch. Each line a
 * separate centered span; current line is `--paper` on dark, others fade
 * to 30% opacity. Karaoke wipe is a horizontal `--hot-coral` mask, not a
 * per-character bounce."
 */

import { type CSSProperties, useEffect, useRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface LyricLine {
  /** Time in seconds at which this line begins. */
  startSec: number;
  text: string;
}

export interface LyricsScrollerProps {
  lines: LyricLine[];
  /** Current playback time, seconds. */
  currentTimeSec: number;
  /** Karaoke wipe — when true, the current line fills with hot-coral. */
  karaoke?: boolean;
  /** Container height; if omitted, fills parent. */
  height?: string | number;
  /** Pixel size override for the lines. */
  fontSize?: number;
  className?: string;
  style?: CSSProperties;
  /** Wider lines for hero placement. */
  maxChars?: number;
}

export function LyricsScroller({
  lines,
  currentTimeSec,
  karaoke = true,
  height,
  fontSize = 36,
  className,
  style,
  maxChars = 28,
}: LyricsScrollerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLParagraphElement>(null);

  // Find the active line.
  let activeIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if ((lines[i]?.startSec ?? 0) <= currentTimeSec) activeIndex = i;
    else break;
  }
  const activeLine = lines[activeIndex];
  const nextLine = lines[activeIndex + 1];

  // Wipe progress for the karaoke mask.
  const lineDur =
    nextLine && activeLine ? Math.max(0.4, nextLine.startSec - activeLine.startSec) : 3;
  const lineElapsed = activeLine ? Math.max(0, currentTimeSec - activeLine.startSec) : 0;
  const wipe = Math.max(0, Math.min(1, lineElapsed / lineDur));

  useEffect(() => {
    if (!activeRef.current || !containerRef.current) return;
    const parent = containerRef.current;
    const el = activeRef.current;
    const target = el.offsetTop - parent.clientHeight / 2 + el.clientHeight / 2;
    parent.scrollTo({ top: target, behavior: 'smooth' });
  }, [activeIndex]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'h-full w-full overflow-y-auto px-6 py-12',
        'flex flex-col items-center gap-6 text-center',
        className,
      )}
      style={{ height, ...style }}
      aria-live="polite"
      aria-atomic="false"
    >
      {lines.map((l, i) => {
        const isActive = i === activeIndex;
        const isPast = i < activeIndex;
        return (
          <p
            key={`${l.startSec}-${i}`}
            ref={isActive ? activeRef : undefined}
            className="m-0 font-display italic text-text leading-[1.15] transition-opacity duration-standard ease-poster"
            style={{
              fontSize,
              maxWidth: `${maxChars}ch`,
              opacity: isActive ? 1 : isPast ? 0.25 : 0.4,
              position: 'relative',
            }}
          >
            <span>{l.text}</span>
            {isActive && karaoke && (
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  color: 'var(--ht-hot-coral)',
                  overflow: 'hidden',
                  whiteSpace: 'pre',
                  width: `${wipe * 100}%`,
                  transition: 'width 80ms linear',
                }}
              >
                {l.text}
              </span>
            )}
          </p>
        );
      })}
    </div>
  );
}
