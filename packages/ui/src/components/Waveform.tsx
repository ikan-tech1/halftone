/**
 * `Waveform` — the seek-bar waveform.
 *
 * Renders a precomputed peak array (256-512 floats, 0-1 each) as a vertical
 * bar graph. The played portion fills with `--ht-accent` (or `--ht-cobalt`);
 * the unplayed portion uses `--ht-rule`. Click anywhere on the strip to seek;
 * arrow keys step the seek when focused.
 *
 * Per the manifesto: this is the "real waveform seek bar" for musicians.
 */

import { type CSSProperties, type KeyboardEvent, type MouseEvent, useId, useRef } from 'react';
import { cn } from '../utils/cn.ts';

export interface WaveformProps {
  /** Normalized peak amplitudes, length ≈ 256-512. Values 0..1. */
  peaks: ArrayLike<number>;
  /** Progress 0..1 (played fraction). */
  progress: number;
  /** Pixel height. */
  height?: number;
  /** Color of the played portion. */
  playedColor?: string;
  /** Color of the unplayed portion. */
  unplayedColor?: string;
  onSeek?: (fraction: number) => void;
  className?: string;
  style?: CSSProperties;
  /** Accessible label for the seek control. */
  label?: string;
}

export function Waveform({
  peaks,
  progress,
  height = 56,
  playedColor = 'var(--ht-cobalt)',
  unplayedColor = 'var(--ht-rule-strong)',
  onSeek,
  className,
  style,
  label = 'Seek',
}: WaveformProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const clipId = useId();
  const count = peaks.length;
  const barW = 2;
  const gap = 1;
  const width = count * (barW + gap);
  const mid = height / 2;

  const seekFromClient = (clientX: number): void => {
    if (!onSeek || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(f);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>): void => seekFromClient(e.clientX);

  const handleKey = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (!onSeek) return;
    const step = e.shiftKey ? 0.1 : 0.02;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSeek(Math.min(1, progress + step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSeek(Math.max(0, progress - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSeek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSeek(1);
    }
  };

  // Build the bar path once; the played fraction is drawn by clipping the
  // colored rect to the same path. Avoids dual-loops over peaks.
  const path: string[] = [];
  for (let i = 0; i < count; i++) {
    const v = Math.max(0.02, Math.min(1, peaks[i] ?? 0));
    const h = v * (height - 4);
    const x = i * (barW + gap);
    const y = mid - h / 2;
    path.push(`M${x} ${y}h${barW}v${h}h-${barW}z`);
  }
  const d = path.join('');

  return (
    <div
      ref={containerRef}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={progress}
      tabIndex={onSeek ? 0 : -1}
      onClick={onSeek ? handleClick : undefined}
      onKeyDown={onSeek ? handleKey : undefined}
      className={cn(
        'block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
        className,
      )}
      style={{ height, ...style }}
    >
      <svg
        aria-hidden
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ display: 'block' }}
      >
        <title>{label}</title>
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={width * Math.max(0, Math.min(1, progress))} height={height} />
          </clipPath>
        </defs>
        <path d={d} fill={unplayedColor} />
        <path d={d} fill={playedColor} clipPath={`url(#${clipId})`} />
      </svg>
    </div>
  );
}

/**
 * Convenience: build a fake peaks array for demos. NOT for production.
 */
export function fakePeaks(count = 320, seed = 1): Float32Array {
  const arr = new Float32Array(count);
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280;
    const wave = 0.55 + 0.3 * Math.sin(i / 12) + 0.2 * Math.sin(i / 4);
    arr[i] = Math.max(0.06, Math.min(1, wave * (0.7 + 0.6 * r)));
  }
  return arr;
}
