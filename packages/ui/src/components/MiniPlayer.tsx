/**
 * `MiniPlayer` — the always-visible bottom strip with the current track.
 *
 * Per the manifesto:
 *  - The seek-bar fill *pulses* at the kick-drum BPM by ±2% width.
 *  - The mini-player's left-edge accent bar is a real-time three-band FFT.
 *  - Cover art at 1024+ px, never below 64 px in the mini-player.
 *
 * The mini-player is *calm chrome*. The hero is the content above it.
 */

import type { ReactNode } from 'react';
import { LosslessBadge } from '../brand/HalftoneMark.tsx';
import { BreathingPulse } from '../motion/BreathingPulse.tsx';
import { IconButton } from '../primitives/IconButton.tsx';
import { Slider } from '../primitives/Slider.tsx';
import type { TrackSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';
import { CoverImage } from './CoverImage.tsx';

export interface MiniPlayerProps {
  track?: TrackSummary;
  /** Whether audio is currently playing. */
  playing?: boolean;
  /** Progress 0..1. */
  progress?: number;
  /** Callbacks. */
  onPlayPause?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek?: (fraction: number) => void;
  onExpand?: () => void;
  /** Visualizer micro-strip on the left edge. Caller-provided. */
  visualizer?: ReactNode;
  className?: string;
}

function fmt(sec?: number): string {
  if (sec == null) return '—:—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MiniPlayer({
  track,
  playing,
  progress = 0,
  onPlayPause,
  onPrev,
  onNext,
  onSeek,
  onExpand,
  visualizer,
  className,
}: MiniPlayerProps) {
  const bpm = playing && track?.bpm ? track.bpm : 0;
  const currentSec = track?.durationSec ? track.durationSec * progress : undefined;

  return (
    <div
      className={cn('relative flex items-center gap-4 px-4 py-3', 'min-h-[72px]', className)}
      aria-label="Mini player"
    >
      {/* Real-time 3-band FFT left-edge bar (visualizer is wired by consumer). */}
      <span
        aria-hidden
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ background: 'var(--ht-accent)' }}
      >
        {visualizer}
      </span>

      <button
        type="button"
        onClick={onExpand}
        className="flex items-center gap-3 min-w-0 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 rounded-small"
        aria-label="Expand Now Playing"
      >
        <CoverImage
          src={track?.coverUrl}
          alt={track ? `${track.title} cover` : 'No track playing'}
          size={56}
          radius="sharp"
        />
        <div className="flex flex-col min-w-0 text-left">
          <span className="font-body font-medium text-body text-text truncate max-w-[40ch]">
            {track?.title ?? 'Nothing playing'}
          </span>
          <span className="font-body text-body-sm text-text-muted truncate">
            {track?.artistName ?? 'Press play on anything.'}
          </span>
        </div>
      </button>

      <div className="flex-1 hidden md:flex flex-col gap-1 min-w-0 max-w-[640px] mx-auto">
        <div className="flex items-center gap-1 justify-center">
          <IconButton label="Previous" variant="ghost" size="sm" onClick={onPrev}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M3 2v10M12 2L5 7l7 5V2Z" fill="currentColor" />
            </svg>
          </IconButton>
          <IconButton
            label={playing ? 'Pause' : 'Play'}
            variant="accent"
            size="md"
            onClick={onPlayPause}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <rect x="3" y="2" width="3" height="10" fill="currentColor" />
                <rect x="8" y="2" width="3" height="10" fill="currentColor" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M3 2L11.5 7L3 12V2Z" fill="currentColor" />
              </svg>
            )}
          </IconButton>
          <IconButton label="Next" variant="ghost" size="sm" onClick={onNext}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M11 2v10M2 2l7 5-7 5V2Z" fill="currentColor" />
            </svg>
          </IconButton>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-caption text-text-muted tabular-nums">
            {fmt(currentSec)}
          </span>
          <BreathingPulse bpm={bpm} shape="width" className="flex-1">
            <Slider
              value={[progress * 100]}
              max={100}
              step={0.1}
              size="seek"
              useAccent
              onValueChange={(v) => onSeek?.((v[0] ?? 0) / 100)}
              aria-label="Seek"
            />
          </BreathingPulse>
          <span className="font-mono text-caption text-text-muted tabular-nums">
            {fmt(track?.durationSec)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {track?.quality && <LosslessBadge quality={track.quality} size={16} />}
        <IconButton label="Like" variant="ghost" size="sm">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path
              d="M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
        </IconButton>
        <IconButton label="Queue" variant="ghost" size="sm">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path
              d="M2 4h12M2 8h12M2 12h8"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="square"
            />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
