/**
 * TransportRow — the center transport for the Now Playing surface.
 *
 * HALFTONE_SPEC.md §4.6: "Transport row (prev / play / next / shuffle / repeat)
 * — center-aligned below progress". One hero button (play / pause) sized 56px,
 * the rest 36px secondary glyphs. No glow. No rounded gradients. Paper-on-ink
 * disc with `var(--ht-accent)` for the play affordance so the adaptive palette
 * carries through.
 */

import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { useCallback } from 'react';

export type RepeatMode = 'off' | 'all' | 'one';

export interface TransportRowProps {
  isPlaying: boolean;
  isBuffering: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  shuffleOn: boolean;
  onToggleShuffle: () => void;
  repeatMode: RepeatMode;
  onCycleRepeat: () => void;
  /** Hex or CSS variable; defaults to the live accent. */
  accentColor?: string;
}

export function TransportRow({
  isPlaying,
  isBuffering,
  onTogglePlay,
  onPrev,
  onNext,
  shuffleOn,
  onToggleShuffle,
  repeatMode,
  onCycleRepeat,
  accentColor,
}: TransportRowProps) {
  const handleCycleRepeat = useCallback(() => onCycleRepeat(), [onCycleRepeat]);
  const accent = accentColor ?? 'var(--ht-accent)';

  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6">
      <button
        type="button"
        onClick={onToggleShuffle}
        aria-pressed={shuffleOn}
        aria-label={shuffleOn ? 'Shuffle on' : 'Shuffle off'}
        className="w-9 h-9 flex items-center justify-center transition-opacity hover:opacity-100"
        style={{
          color: shuffleOn ? accent : 'var(--ht-text-muted)',
          opacity: shuffleOn ? 1 : 0.85,
        }}
      >
        <Shuffle size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous track"
        className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
        style={{ color: 'var(--ht-text)' }}
      >
        <SkipBack size={22} fill="currentColor" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        disabled={isBuffering}
        className="flex items-center justify-center transition-transform hover:scale-[1.04] active:scale-95 disabled:opacity-70"
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: accent,
          color: 'var(--ht-accent-text)',
        }}
      >
        {isBuffering ? (
          <span
            aria-hidden="true"
            style={{
              width: 18,
              height: 18,
              border: '2px solid currentColor',
              borderRightColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
        ) : isPlaying ? (
          <Pause size={22} fill="currentColor" aria-hidden="true" />
        ) : (
          <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next track"
        className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
        style={{ color: 'var(--ht-text)' }}
      >
        <SkipForward size={22} fill="currentColor" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={handleCycleRepeat}
        aria-label={`Repeat ${repeatMode}`}
        className="w-9 h-9 flex items-center justify-center transition-opacity"
        style={{
          color: repeatMode === 'off' ? 'var(--ht-text-muted)' : accent,
          opacity: repeatMode === 'off' ? 0.85 : 1,
        }}
      >
        {repeatMode === 'one' ? (
          <Repeat1 size={16} aria-hidden="true" />
        ) : (
          <Repeat size={16} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
