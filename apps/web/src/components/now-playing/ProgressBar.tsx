/**
 * ProgressBar — click + drag to seek, keyboard accessible.
 *
 * HALFTONE_SPEC.md §4.6: "Progress bar with click-to-seek — Risograph Orange
 * fill, paper-on-ink track". The track is 6px tall at rest (8px on hover) on a
 * `--ht-rule-strong` background so it stays visible across both canvases. The
 * fill is `var(--ht-accent)` which carries the adaptive palette when one is
 * set, with a 2px white inner-highlight strip for letterpress depth. A 14px
 * paper-filled / ink-bordered handle reveals on hover for a tactile target
 * without crowding the bar at rest. ArrowLeft / ArrowRight seek 5s when the
 * bar holds focus.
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
        className="group relative w-full ht-np-progress"
        style={{
          // Wider hit target — 24px total. Inner bar grows from 6px → 8px on hover.
          height: 24,
          padding: '9px 0',
          cursor: seekable ? 'pointer' : 'default',
          touchAction: 'none',
        }}
      >
        <style>{`
          .ht-np-progress .ht-np-track {
            height: 6px;
            transition: height 200ms var(--ht-ease-poster, cubic-bezier(0.16,1.04,0.32,1.02));
          }
          .ht-np-progress:hover .ht-np-track,
          .ht-np-progress:focus-within .ht-np-track {
            height: 8px;
          }
          .ht-np-progress .ht-np-handle {
            opacity: 0;
            transform: scale(0.85);
            transition:
              opacity 160ms var(--ht-ease-poster, cubic-bezier(0.16,1.04,0.32,1.02)),
              transform 160ms var(--ht-ease-poster, cubic-bezier(0.16,1.04,0.32,1.02));
          }
          .ht-np-progress:hover .ht-np-handle,
          .ht-np-progress:focus-within .ht-np-handle {
            opacity: 1;
            transform: scale(1);
          }
        `}</style>
        <div
          className="ht-np-track relative w-full overflow-hidden"
          style={{
            background: 'var(--ht-rule-strong)',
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
          {/* Inner highlight — 2px lighter line near the top for depth. */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              top: 1,
              height: 2,
              width: `${pct}%`,
              background: 'rgba(255,255,255,0.32)',
              borderRadius: 999,
              transition: 'width 120ms linear',
              pointerEvents: 'none',
            }}
          />
        </div>
        <div
          aria-hidden="true"
          className="ht-np-handle"
          style={{
            position: 'absolute',
            left: `calc(${pct}% - 7px)`,
            top: '50%',
            marginTop: -7,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: 'var(--ht-paper)',
            border: '2px solid var(--ht-ink)',
            boxShadow: '0 1px 2px rgba(11,10,7,0.18)',
            pointerEvents: 'none',
          }}
        />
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
