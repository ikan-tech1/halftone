import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

export function OfflineIndicator() {
  const isOnline = useUIStore((s) => s.isOnline);
  const prefersReduced = usePrefersReducedMotion();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          key="offline-indicator"
          initial={prefersReduced ? false : { opacity: 0, y: -20 }}
          animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -20 }}
          transition={
            prefersReduced ? { duration: 0 } : { duration: 0.3, ease: [0.16, 1.04, 0.32, 1.02] }
          }
          className="lg:hidden fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium"
          style={{
            top: 'calc(env(safe-area-inset-top, 0px) + 12px)',
            background: 'rgba(20, 20, 30, 0.92)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: 'var(--ht-hot-coral)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          role="status"
          aria-live="polite"
        >
          <WifiOff size={11} aria-hidden="true" />
          You're offline — showing cached stations
        </motion.div>
      )}
    </AnimatePresence>
  );
}
