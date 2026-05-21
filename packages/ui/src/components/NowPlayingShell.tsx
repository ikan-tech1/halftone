/**
 * `NowPlayingShell` — the full-bleed Now Playing surface.
 *
 * Per VISION §design ethos #2: "Every screen has exactly one hero motion.
 *  Now Playing's hero is the visualizer."
 *
 * Per the manifesto §4: "The hero on Now Playing breaks the grid. Title at
 *  96-180pt PP Editorial New, *cropped* on at least one edge. The crop is
 *  the point."
 *
 * Layout:
 *   ┌─ visualizer slot (full bleed, behind everything) ──────────┐
 *   │                                                            │
 *   │   (cropped title, top-left bleed)                          │
 *   │                                                            │
 *   │              caption (mono — bpm/key/folio)                │
 *   │                                                            │
 *   │   transport row (large, centered)                          │
 *   │                                                            │
 *   │   waveform / lyrics tabs                                   │
 *   │                                                            │
 *   └────────────────────────────────────────────────────────────┘
 */

import type { ReactNode } from 'react';
import { LosslessBadge } from '../brand/HalftoneMark.tsx';
import { BreathingPulse } from '../motion/BreathingPulse.tsx';
import type { TrackSummary } from '../types/index.ts';
import { cn } from '../utils/cn.ts';

export interface NowPlayingShellProps {
  track: TrackSummary;
  /** Visualizer canvas — full bleed behind everything. */
  visualizer?: ReactNode;
  /** Transport / seek / time row. */
  transport?: ReactNode;
  /** Tabs panel (Lyrics / Queue / Why am I hearing this). */
  panel?: ReactNode;
  /** Whether the audio is currently playing (drives the breath). */
  playing?: boolean;
  /** Optional callback to close / collapse. */
  onClose?: () => void;
  className?: string;
}

export function NowPlayingShell({
  track,
  visualizer,
  transport,
  panel,
  playing,
  onClose,
  className,
}: NowPlayingShellProps) {
  return (
    <section
      className={cn('relative w-full overflow-hidden', 'min-h-screen', 'ht-grain', className)}
      style={{
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
      }}
      aria-label="Now playing"
    >
      {/* Visualizer / generative field slot — sits behind everything. */}
      {visualizer && (
        <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ opacity: 0.85 }}>
          {visualizer}
        </div>
      )}

      {/* Editorial caption — folio numbers, BPM, key. */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
        <span className="font-mono text-micro uppercase tracking-loose text-text-muted">
          {track.albumName ?? track.artistName} · {track.year ?? ''}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono text-micro uppercase tracking-loose text-text-muted">
            {track.musicalKey ?? ''} {track.bpm ? `· ${Math.round(track.bpm)} BPM` : ''}
          </span>
          {track.quality && <LosslessBadge quality={track.quality} size={14} />}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Now Playing"
              className="text-text-muted hover:text-text"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                <path
                  d="M5 12L10 7L15 12"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Cropped title — the hero. Breathes with BPM. */}
      <div
        className="relative z-10 px-6 md:px-16 pt-32 pb-8"
        style={{ marginTop: 'min(8vh, 80px)' }}
      >
        <span className="font-mono text-caption uppercase tracking-loose text-caption block mb-2">
          Now playing — track {track.id.slice(0, 2)}
        </span>
        <BreathingPulse bpm={playing && track.bpm ? track.bpm : 0} shape="tracking">
          <h1
            className="font-display italic text-text leading-hero block"
            style={{
              fontSize: 'clamp(72px, 12vw, 180px)',
              letterSpacing: '-0.025em',
              // Crop off the left edge — the manifesto's point.
              marginLeft: 'clamp(-32px, -3vw, -8px)',
              maxWidth: 'min(95vw, 1400px)',
            }}
          >
            {track.title}
          </h1>
        </BreathingPulse>
        <span className="font-body text-body-lg text-text mt-2 block">{track.artistName}</span>
      </div>

      {/* Transport + tabs */}
      <div className="relative z-10 px-6 md:px-16 pb-12 flex flex-col gap-8">
        {transport}
        {panel}
      </div>
    </section>
  );
}
