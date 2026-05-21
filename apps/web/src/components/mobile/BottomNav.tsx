import type { UIState } from '@halftone/state';
import { useSwipe } from '@halftone/util';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Library, Loader2, Pause, Play, Radio, Settings } from 'lucide-react';
import { useRef } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

type Section = UIState['activeSection'];

interface NavItem {
  id: Section | 'settings';
  label: string;
  icon: typeof Radio;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'stations', label: 'Stations', icon: Radio },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav() {
  const activeSection = useUIStore((s) => s.activeSection);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const openPanel = useUIStore((s) => s.openPanel);
  const openPanels = useUIStore((s) => s.openPanels);
  const setExpanded = useUIStore((s) => s.setNowPlayingExpanded);

  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const prefersReduced = usePrefersReducedMotion();

  const playerStripRef = useRef<HTMLDivElement | null>(null);
  // Swipe-up on the mini strip expands to the full Now Playing view.
  useSwipe(playerStripRef as React.RefObject<HTMLDivElement | null>, {
    onSwipeUp: () => setExpanded(true),
    threshold: 32,
    ignoreSelector: 'button, [data-no-expand]',
  });

  const handleNav = (id: Section | 'settings'): void => {
    if (id === 'settings') {
      openPanel('settings');
      return;
    }
    setActiveSection(id);
  };

  const accent = station?.color ?? 'var(--ht-accent)';
  const settingsActive = openPanels.includes('settings');

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 safe-pad-bottom"
      style={{
        background: 'rgba(10, 10, 16, 0.72)',
        borderTop: '1px solid var(--border-strong)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
      }}
      aria-label="Mobile navigation"
    >
      <AnimatePresence>
        {station && (
          <motion.div
            ref={playerStripRef}
            key="mini-strip"
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }
            }
            className="flex items-center gap-2 px-3 py-2 border-b border-[var(--border-strong)]"
            role="button"
            tabIndex={0}
            aria-label="Expand now playing"
            onClick={() => setExpanded(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setExpanded(true);
              }
            }}
            style={{ touchAction: 'pan-y' }}
          >
            <div
              className="w-9 h-9 rounded-[10px] flex items-center justify-center text-lg shrink-0"
              style={{
                background: `linear-gradient(135deg, ${station.color}66, ${station.color}22)`,
                border: `1px solid ${station.color}55`,
              }}
              aria-hidden="true"
            >
              {station.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                {station.name}
              </p>
              <p className="text-[10px] text-[var(--text-secondary)] truncate">
                {isBuffering ? 'Buffering…' : isPlaying ? 'Live · tap to expand' : 'Paused'}
              </p>
            </div>
            <button
              type="button"
              data-no-expand
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              aria-pressed={isPlaying}
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full text-white shrink-0 transition-transform active:scale-[0.92] touch-tap-feedback"
              style={{ background: accent, boxShadow: `0 6px 18px -4px ${accent}` }}
            >
              {isBuffering ? (
                <Loader2 size={14} className="animate-spin-slow" />
              ) : isPlaying ? (
                <Pause size={14} fill="currentColor" />
              ) : (
                <Play size={14} fill="currentColor" className="ml-0.5" />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === 'settings' ? settingsActive : activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-pressed={active}
              aria-current={active && item.id !== 'settings' ? 'page' : undefined}
              aria-label={item.label}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 py-3 min-h-[56px] transition-all active:scale-[0.94] touch-tap-feedback',
                active
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-dot"
                  className="absolute top-1.5 w-1.5 h-1.5 rounded-full"
                  style={{ background: accent, boxShadow: `0 0 10px ${accent}, 0 0 4px ${accent}` }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 30 }
                  }
                  aria-hidden="true"
                />
              )}
              <Icon size={19} aria-hidden="true" className="mt-1" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
