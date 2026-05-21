import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const SPLASH_DURATION_MS = 500;

export function AppLoader() {
  const [visible, setVisible] = useState<boolean>(true);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), SPLASH_DURATION_MS);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={
            prefersReduced ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1.04, 0.32, 1.02] }
          }
          className="fixed inset-0 z-[80] flex items-center justify-center pointer-events-none"
          style={{ background: 'var(--bg-primary)' }}
          aria-hidden="true"
        >
          <motion.div
            initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
            animate={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.4, ease: [0.16, 1.04, 0.32, 1.02] }
            }
            className="flex flex-col items-center gap-3"
          >
            <span
              className="text-4xl w-16 h-16 rounded-3xl flex items-center justify-center"
              style={{
                background: 'var(--ht-accent)',
                boxShadow: 'var(--ht-elev-paper)',
              }}
            >
              ✦
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--text-tertiary)]">
              Halftone
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
