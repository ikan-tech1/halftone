import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Moon, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { cn } from '../../utils/cn';
import { Tooltip } from '../shared/Tooltip';

interface Preset {
  minutes: number;
  label: string;
}

const PRESETS: Preset[] = [
  { minutes: 15, label: '15m' },
  { minutes: 30, label: '30m' },
  { minutes: 45, label: '45m' },
  { minutes: 60, label: '1h' },
  { minutes: 120, label: '2h' },
];

// Radio streams don't expose "end of current song" so we approximate with 15m,
// which roughly matches the average song duration on most curated streams.
const END_OF_SONG_MINUTES = 15;

function formatRemaining(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function SleepTimer() {
  const sleepTimer = usePlayerStore((s) => s.sleepTimer);
  const sleepTimerRemaining = usePlayerStore((s) => s.sleepTimerRemaining);
  const setSleepTimer = usePlayerStore((s) => s.setSleepTimer);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const isActive = sleepTimer !== null && sleepTimerRemaining !== null;
  const totalSeconds = sleepTimer ? sleepTimer * 60 : 0;
  const progress = isActive && totalSeconds > 0 ? (sleepTimerRemaining ?? 0) / totalSeconds : 0;
  const isFading = isActive && (sleepTimerRemaining ?? 0) <= 30;

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', handle);
    return () => window.removeEventListener('mousedown', handle);
  }, [open]);

  if (!isActive) {
    return (
      <div ref={rootRef} className="relative hidden md:flex items-center">
        <Tooltip content="Sleep timer">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open sleep timer presets"
            aria-expanded={open}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium text-[var(--text-secondary)] border border-[var(--border-strong)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
          >
            <Moon size={12} aria-hidden="true" />
            <span>Sleep</span>
            <ChevronDown
              size={10}
              className={cn('transition-transform', open && 'rotate-180')}
              aria-hidden="true"
            />
          </button>
        </Tooltip>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.95 }}
              animate={
                prefersReduced ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, scale: 1 }
              }
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.95 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.15 }}
              className="absolute right-0 bottom-full mb-2 z-50 glass-surface rounded-[var(--radius)] p-2 border border-[var(--border-hover)] shadow-2xl flex flex-col gap-1 min-w-[180px]"
              role="menu"
              aria-label="Sleep timer presets"
            >
              <p className="px-2 pt-1 pb-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">
                Sleep in…
              </p>
              <div className="flex flex-wrap gap-1 px-1">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => {
                      setSleepTimer(preset.minutes);
                      setOpen(false);
                    }}
                    role="menuitem"
                    className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSleepTimer(END_OF_SONG_MINUTES);
                  setOpen(false);
                }}
                role="menuitem"
                className="mx-1 mt-1 px-2.5 py-1.5 rounded-[10px] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors text-left"
              >
                <span className="font-medium">End of current song</span>
                <span className="block text-[9px] text-[var(--text-tertiary)] font-mono">
                  ≈ {END_OF_SONG_MINUTES} min · radio estimate
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center gap-2">
      <div
        className={cn(
          'relative flex items-center gap-2 px-2.5 py-1 rounded-full border overflow-hidden',
          isFading
            ? 'bg-[var(--accent-pink)]/10 border-[var(--accent-pink)]/50'
            : 'bg-[var(--bg-surface)] border-[var(--accent-purple)]/40',
        )}
        title={`Sleep timer · ${formatRemaining(sleepTimerRemaining ?? 0)} remaining`}
      >
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-1000 ease-linear"
          style={{
            width: `${progress * 100}%`,
            background: isFading
              ? 'linear-gradient(90deg, var(--accent-pink), transparent)'
              : 'linear-gradient(90deg, var(--accent-purple), transparent)',
            opacity: 0.28,
          }}
          aria-hidden="true"
        />
        <Moon
          size={12}
          className={cn(
            'relative',
            isFading
              ? 'text-[var(--accent-pink)] animate-pulse-soft'
              : 'text-[var(--accent-purple)]',
          )}
          aria-hidden="true"
        />
        <span className="relative font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
          {formatRemaining(sleepTimerRemaining ?? 0)}
        </span>
        {isFading && (
          <span className="relative text-[9px] uppercase tracking-wider text-[var(--accent-pink)] font-mono">
            fade
          </span>
        )}
      </div>
      <Tooltip content="Add 10 minutes (snooze)">
        <button
          type="button"
          onClick={() => {
            const additional = Math.max(1, sleepTimer ?? 0) + 10;
            setSleepTimer(additional);
          }}
          aria-label="Snooze sleep timer 10 minutes"
          className="p-1 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-purple)] hover:bg-[var(--bg-surface-hover)] transition-colors"
        >
          <Plus size={12} aria-hidden="true" />
        </button>
      </Tooltip>
      <Tooltip content="Cancel sleep timer">
        <button
          type="button"
          onClick={() => setSleepTimer(null)}
          aria-label="Cancel sleep timer"
          className="p-1 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
        >
          <X size={12} aria-hidden="true" />
        </button>
      </Tooltip>
    </div>
  );
}
