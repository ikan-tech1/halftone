import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, RotateCw, X } from 'lucide-react';
import { useEffect } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { Tooltip } from './Tooltip';

export function ErrorToast() {
  const lastError = usePlayerStore((s) => s.lastError);
  const setLastError = usePlayerStore((s) => s.setLastError);
  const currentStation = usePlayerStore((s) => s.currentStation);
  const setStation = usePlayerStore((s) => s.setStation);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!lastError) return;
    const id = window.setTimeout(() => setLastError(null), 5000);
    return () => window.clearTimeout(id);
  }, [lastError, setLastError]);

  return (
    <AnimatePresence>
      {lastError && (
        <motion.div
          initial={prefersReduced ? false : { y: 60, opacity: 0, x: 0 }}
          animate={
            prefersReduced
              ? { y: 0, opacity: 1, x: 0 }
              : { y: 0, opacity: 1, x: [0, -6, 6, -4, 4, -2, 2, 0] }
          }
          exit={prefersReduced ? { opacity: 0 } : { y: 60, opacity: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : {
                  y: { duration: 0.25, ease: [0.16, 1.04, 0.32, 1.02] },
                  opacity: { duration: 0.25, ease: [0.16, 1.04, 0.32, 1.02] },
                  x: { duration: 0.5, ease: [0.16, 1.04, 0.32, 1.02], delay: 0.2 },
                }
          }
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50  px-4 py-3 rounded-[var(--radius)] flex items-center gap-3 max-w-sm"
          style={{
            border: '1px solid rgba(239, 68, 68, 0.3)',
            background: 'rgba(20, 8, 8, 0.92)',
          }}
          role="alert"
          aria-live="assertive"
        >
          <AlertTriangle
            size={16}
            className="text-[var(--ht-hot-coral)] shrink-0"
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[var(--text-primary)] font-medium">{lastError}</p>
            <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">
              The stream may be temporarily down.
            </p>
          </div>
          {currentStation && (
            <Tooltip content="Retry stream">
              <button
                type="button"
                onClick={() => setStation(currentStation, { skipCrossfade: true })}
                aria-label="Retry stream"
                className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <RotateCw size={14} aria-hidden="true" />
              </button>
            </Tooltip>
          )}
          <Tooltip content="Dismiss">
            <button
              type="button"
              onClick={() => setLastError(null)}
              aria-label="Dismiss"
              className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </Tooltip>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
