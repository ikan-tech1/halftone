import type { PanelId } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { Tooltip } from './Tooltip';

interface SidePanelProps {
  id: PanelId;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  side?: 'right' | 'left';
  width?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function SidePanel({
  id,
  title,
  subtitle,
  children,
  side = 'right',
  width = '380px',
}: SidePanelProps) {
  const isOpen = useUIStore((s) => s.openPanels.includes(id));
  const closePanel = useUIStore((s) => s.closePanel);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const focusable = panelRef.current?.querySelector<HTMLElement>(
      '[data-autofocus], ' + FOCUSABLE_SELECTOR,
    );
    focusable?.focus();
    return () => {
      previousFocus.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closePanel(id);
        return;
      }
      // Focus trap: keep Tab within the panel.
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, id, closePanel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close panel"
            tabIndex={-1}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={prefersReduced ? { duration: 0 } : undefined}
            onClick={() => closePanel(id)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            ref={panelRef}
            initial={prefersReduced ? false : { x: side === 'right' ? '100%' : '-100%' }}
            animate={prefersReduced ? { x: 0 } : { x: 0 }}
            exit={
              prefersReduced
                ? { x: side === 'right' ? '100%' : '-100%' }
                : { x: side === 'right' ? '100%' : '-100%' }
            }
            transition={
              prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }
            }
            className="fixed z-50 flex flex-col glass-surface shadow-2xl inset-x-0 bottom-0 rounded-t-[var(--radius-xl)] max-h-[92vh] sm:inset-y-0 sm:rounded-none sm:max-h-none border-t border-[var(--border-strong)] sm:border-t-0 sm:border-l"
            style={{
              [side]: 0,
              width:
                typeof window !== 'undefined' && window.innerWidth >= 640
                  ? `min(${width}, 100vw)`
                  : '100vw',
              background: 'rgba(10, 10, 16, 0.92)',
            }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <header className="px-5 py-4 flex items-start justify-between border-b border-[var(--border-strong)]">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
                )}
              </div>
              <Tooltip content={`Close ${title} (Esc)`} position="left">
                <button
                  type="button"
                  onClick={() => closePanel(id)}
                  aria-label={`Close ${title}`}
                  className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 sm:p-1.5 flex items-center justify-center rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </Tooltip>
            </header>
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
