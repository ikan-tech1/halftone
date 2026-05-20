import type { Toast, ToastTone } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

const AUTO_DISMISS_MS = 4000;

const TONE_STYLES: Record<
  ToastTone,
  {
    border: string;
    background: string;
    color: string;
    Icon: typeof Info;
  }
> = {
  info: {
    border: 'border-[var(--accent-indigo)]/40',
    background: 'rgba(99,102,241,0.12)',
    color: 'var(--accent-indigo)',
    Icon: Info,
  },
  success: {
    border: 'border-[var(--accent-green)]/40',
    background: 'rgba(52,211,153,0.12)',
    color: 'var(--accent-green)',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-[var(--accent-yellow)]/40',
    background: 'rgba(251,191,36,0.12)',
    color: 'var(--accent-yellow)',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-[var(--accent-red)]/40',
    background: 'rgba(239,68,68,0.12)',
    color: 'var(--accent-red)',
    Icon: AlertCircle,
  },
};

function ToastItem({ toast }: { toast: Toast }) {
  const dismissToast = useUIStore((s) => s.dismissToast);
  const tone = TONE_STYLES[toast.tone];
  const { Icon } = tone;
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const id = window.setTimeout(() => dismissToast(toast.id), AUTO_DISMISS_MS);
    return () => window.clearTimeout(id);
  }, [toast.id, dismissToast]);

  return (
    <motion.div
      layout
      initial={prefersReduced ? false : { opacity: 0, x: 80, scale: 0.85 }}
      animate={prefersReduced ? { opacity: 1, x: 0, scale: 1 } : { opacity: 1, x: 0, scale: 1 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 80, scale: 0.85 }}
      transition={
        prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 28 }
      }
      className={cn(
        'glass-surface flex items-start gap-3 px-4 py-3.5 rounded-[var(--radius)] border-2 shadow-2xl min-w-[280px] max-w-[400px]',
        tone.border,
      )}
      style={{
        background: tone.background,
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
      }}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
    >
      {toast.tone === 'success' ? (
        <svg
          width={16}
          height={16}
          viewBox="0 0 24 24"
          fill="none"
          stroke={tone.color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 mt-0.5"
          aria-hidden="true"
        >
          <motion.circle
            cx={12}
            cy={12}
            r={10}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          />
          <motion.path
            d="M8 12.5 L11 15.5 L16.5 9.5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
      ) : (
        <Icon
          size={16}
          style={{ color: tone.color }}
          aria-hidden="true"
          className="shrink-0 mt-0.5"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-[var(--text-primary)] leading-snug">
          {toast.message}
        </p>
        {toast.description && (
          <p className="text-sm text-[var(--text-secondary)] mt-1 leading-snug">
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 min-w-[28px] min-h-[28px] flex items-center justify-center p-0.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <X size={12} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function NotificationCenter() {
  const toasts = useUIStore((s) => s.toasts);

  return (
    <div
      className="fixed z-[60] flex flex-col gap-2 pointer-events-auto bottom-24 right-3 sm:bottom-auto sm:top-4 sm:right-4 max-w-[calc(100vw-1.5rem)]"
      aria-label="Notifications"
      role="region"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
