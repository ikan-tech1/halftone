/**
 * ProgressBar — click + drag to seek, keyboard accessible.
 *
 * HALFTONE_SPEC.md §4.6: "Progress bar with click-to-seek — Risograph Orange
 * fill, paper-on-ink track". The track is a thin 3px bar; the fill is
 * `var(--ht-accent)` which carries the adaptive palette when one is set. A
 * 12px hover-revealed handle gives a tactile target without crowding the bar
 * at rest. ArrowLeft / ArrowRight seek 5s when the bar holds focus.
 */

import { useCallback, useEffect, useRef } from 'react';
import { formatTime } from './formatTime';

export interface ProgressBarProps {
  /** Current track position in milliseconds. */
  positionMs: number;
  /** Track duration in milliseconds. 0 disables seek. */
  durationMs: number;
  /** Called with a new position when the user seeks. */
  onSeek: (positionMs: number) => void;
  /** Optional override for the fill color. Defaults to `var(--ht-accent)`. */
  accentColor?: string;
}

export function ProgressBar({ positionMs, durationMs, onSeek, accentColor }: ProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const seekable = durationMs > 0;
  const pct = seekable ? Math.min(100, Math.max(0, (positionMs / durationMs) * 100)) : 0;

  const positionFromClient = useCallback(
    (clientX: number): number => {
      const el = trackRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(f * durationMs);
    },
    [durationMs],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!seekable) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      draggingRef.current = true;
      onSeek(positionFromClient(e.clientX));
    },
    [seekable, onSeek, positionFromClient],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current || !seekable) return;
      onSeek(positionFromClient(e.clientX));
    },
    [seekable, onSeek, positionFromClient],
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!seekable) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSeek(Math.min(durationMs, positionMs + 5000));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSeek(Math.max(0, positionMs - 5000));
      } else if (e.key === 'Home') {
        e.preventDefault();
        onSeek(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        onSeek(durationMs);
      }
    },
    [seekable, durationMs, positionMs, onSeek],
  );

  // Defensive cleanup if the component unmounts mid-drag.
  useEffect(() => {
    return () => {
      draggingRef.current = false;
    };
  }, []);

  const fill = accentColor ?? 'var(--ht-accent)';

  return (
    <div className="w-full">
      <div
        ref={trackRef}
        role="slider"
        aria-label="Track progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, durationMs)}
        aria-valuenow={positionMs}
        aria-valuetext={`${formatTime(positionMs)} of ${formatTime(durationMs)}`}
        tabIndex={seekable ? 0 : -1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="group relative w-full"
        style={{
          height: 18,
          padding: '8px 0',
          cursor: seekable ? 'pointer' : 'default',
          touchAction: 'none',
        }}
      >
        <div
          className="relative w-full overflow-hidden"
          style={{
            height: 3,
            background: 'rgba(11,10,7,0.18)',
            borderRadius: 999,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${pct}%`,
              background: fill,
              borderRadius: 999,
              transition: 'width 120ms linear',
            }}
          />
          <div
            aria-hidden="true"
            className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
            style={{
              position: 'absolute',
              left: `calc(${pct}% - 6px)`,
              top: -4.5,
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: fill,
              boxShadow: '0 0 0 2px var(--ht-surface)',
              transition: 'opacity 120ms var(--ht-ease-poster)',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
      <div className="flex justify-between mt-1.5 select-none">
        <span
          className="tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.04em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {formatTime(positionMs)}
        </span>
        <span
          className="tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.04em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {formatTime(durationMs)}
        </span>
      </div>
    </div>
  );
}
