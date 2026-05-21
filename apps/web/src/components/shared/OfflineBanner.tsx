import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

export function OfflineBanner() {
  const isOnline = useUIStore((s) => s.isOnline);
  const prefersReduced = usePrefersReducedMotion();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={prefersReduced ? false : { y: -40, opacity: 0 }}
          animate={prefersReduced ? { y: 0, opacity: 1 } : { y: 0, opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { y: -40, opacity: 0 }}
          transition={
            prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.16, 1.04, 0.32, 1.02] }
          }
          className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium "
          style={{
            background: 'rgba(239, 68, 68, 0.18)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: 'var(--ht-hot-coral)',
          }}
          role="status"
          aria-live="polite"
        >
          <WifiOff size={12} aria-hidden="true" />
          You're offline · streaming paused
        </motion.div>
      )}
    </AnimatePresence>
  );
}
