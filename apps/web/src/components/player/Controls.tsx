import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { ripple } from '../../utils/animations';
import { cn } from '../../utils/cn';
import { Tooltip } from '../shared/Tooltip';

interface RipplePoint {
  id: number;
  x: number;
  y: number;
}

export function Controls() {
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const station = usePlayerStore((s) => s.currentStation);
  const [ripples, setRipples] = useState<RipplePoint[]>([]);
  const prefersReduced = usePrefersReducedMotion();

  const accent = station?.color ?? 'var(--accent-purple)';

  const handlePlayClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 650);
    togglePlay();
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      <Tooltip content="Previous station">
        <button
          type="button"
          onClick={prev}
          disabled={!station}
          aria-label="Previous station"
          className={cn(
            'w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-all',
            'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] hover:scale-110',
            'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100',
          )}
        >
          <SkipBack size={20} fill="currentColor" aria-hidden="true" />
        </button>
      </Tooltip>

      <Tooltip content={isPlaying ? 'Pause (Space)' : 'Play (Space)'}>
        <div className="relative">
          {/* Outer ping ring when playing — station-colored, slow pulse. */}
          {station && isPlaying && !isBuffering && !prefersReduced && (
            <>
              <span
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: 'transparent',
                  boxShadow: `0 0 0 0 ${accent}`,
                  animation: 'glow-pulse 2.6s ease-in-out infinite',
                }}
                aria-hidden="true"
              />
              <span
                className="absolute inset-[-4px] rounded-full pointer-events-none animate-ping"
                style={{
                  background: 'transparent',
                  border: `2px solid ${accent}55`,
                  animationDuration: '2.8s',
                }}
                aria-hidden="true"
              />
            </>
          )}
          <motion.button
            type="button"
            onClick={handlePlayClick}
            disabled={!station}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            aria-pressed={isPlaying}
            whileHover={prefersReduced ? undefined : { scale: 1.1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.92 }}
            transition={
              prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 18 }
            }
            className={cn(
              'relative overflow-hidden flex items-center justify-center w-14 h-14 rounded-full text-white shadow-lg active:scale-95',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              station && isPlaying && !isBuffering && 'animate-pulse-soft',
            )}
            style={{
              background: station
                ? `linear-gradient(135deg, ${accent}, var(--accent-indigo))`
                : 'var(--bg-surface)',
              boxShadow: station
                ? `var(--shadow-lg), 0 0 0 4px ${accent}22, 0 0 36px ${accent}55`
                : 'none',
            }}
          >
            {/* Ripple layer */}
            <AnimatePresence>
              {ripples.map((r) => (
                <motion.span
                  key={r.id}
                  variants={ripple}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute w-10 h-10 rounded-full"
                  style={{
                    left: r.x - 20,
                    top: r.y - 20,
                    background: 'rgba(255,255,255,0.45)',
                  }}
                  aria-hidden="true"
                />
              ))}
            </AnimatePresence>
            <span className="relative">
              {isBuffering ? (
                <Loader2 size={20} className="animate-spin-slow" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause size={20} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={20} fill="currentColor" className="ml-0.5" aria-hidden="true" />
              )}
            </span>
          </motion.button>
        </div>
      </Tooltip>

      <Tooltip content="Next station">
        <button
          type="button"
          onClick={next}
          disabled={!station}
          aria-label="Next station"
          className={cn(
            'w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-all',
            'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] hover:scale-110',
            'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100',
          )}
        >
          <SkipForward size={20} fill="currentColor" aria-hidden="true" />
        </button>
      </Tooltip>
    </div>
  );
}
