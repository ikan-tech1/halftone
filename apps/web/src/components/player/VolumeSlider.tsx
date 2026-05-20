import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Equal, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { Tooltip } from '../shared/Tooltip';

export function VolumeSlider() {
  const volume = usePlayerStore((s) => s.volume);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const currentStation = usePlayerStore((s) => s.currentStation);
  const perStationVolume = usePlayerStore((s) => s.perStationVolume);
  const hasMemorizedVolume = Boolean(
    currentStation && typeof perStationVolume[currentStation.id] === 'number',
  );

  const [active, setActive] = useState<boolean>(false);
  const [hovered, setHovered] = useState<boolean>(false);
  const [showPercent, setShowPercent] = useState<boolean>(false);
  const prefersReduced = usePrefersReducedMotion();
  const effectiveVolume = isMuted ? 0 : volume;
  const percent = Math.round(effectiveVolume * 100);

  // Briefly show the percent label when the user adjusts the volume.
  useEffect(() => {
    if (!active) {
      const id = window.setTimeout(() => setShowPercent(false), 600);
      return () => window.clearTimeout(id);
    }
    setShowPercent(true);
    return undefined;
  }, [percent, active]);

  const Icon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const accent = currentStation?.color ?? 'var(--accent-purple)';

  return (
    <div className="flex items-center gap-2">
      <Tooltip content={isMuted ? 'Unmute (M)' : 'Mute (M)'}>
        <motion.button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          aria-pressed={isMuted}
          whileTap={prefersReduced ? undefined : { scale: 0.9 }}
          className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1.5 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={Icon.name}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.8, rotate: -20 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, rotate: 20 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.18 }}
              className="flex items-center justify-center"
            >
              <Icon size={16} aria-hidden="true" />
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </Tooltip>
      <div
        className="group/slider relative flex items-center w-24 sm:w-28 h-6"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Track background */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 group-hover/slider:h-1.5 rounded-full bg-[var(--bg-surface-hover)] transition-all duration-200"
          aria-hidden="true"
        />
        {/* Filled track with gradient */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 group-hover/slider:h-1.5 rounded-full pointer-events-none transition-all duration-200"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}88 70%, ${accent}00 100%)`,
            boxShadow: active || hovered ? `0 0 12px 0 ${accent}aa` : '0 0 0 0 transparent',
          }}
          aria-hidden="true"
        />
        <input
          type="range"
          min={0}
          max={100}
          value={percent}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          onMouseDown={() => setActive(true)}
          onMouseUp={() => setActive(false)}
          onTouchStart={() => setActive(true)}
          onTouchEnd={() => setActive(false)}
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="relative w-full"
          style={
            currentStation
              ? ({
                  ['--thumb-color' as string]: currentStation.color,
                } as React.CSSProperties)
              : undefined
          }
        />

        {/* Floating percent badge on hover/drag */}
        <AnimatePresence>
          {(hovered || showPercent) && (
            <motion.span
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.15 }}
              className="pointer-events-none absolute -top-7 px-1.5 py-0.5 rounded-md font-mono text-[10px] tabular-nums text-white shadow-lg"
              style={{
                left: `${percent}%`,
                transform: 'translateX(-50%)',
                background: `linear-gradient(135deg, ${accent}, ${accent}cc)`,
                boxShadow: `0 4px 12px -2px ${accent}99`,
              }}
              aria-hidden="true"
            >
              {percent}%
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span className="hidden sm:inline font-mono text-[10px] text-[var(--text-tertiary)] w-7 tabular-nums">
        {percent}
      </span>
      {hasMemorizedVolume && (
        <Tooltip content="Volume remembered per station">
          <span
            className="hidden lg:inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 cursor-help"
            aria-label="Per-station volume memory active"
          >
            <Equal size={9} />
            norm
          </span>
        </Tooltip>
      )}
    </div>
  );
}
