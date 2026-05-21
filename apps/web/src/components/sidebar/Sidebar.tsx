import type { PanelId, UIState } from '@halftone/state';
import { useSwipe } from '@halftone/util';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Compass,
  History,
  LayoutGrid,
  Library,
  List,
  ListMusic,
  Radio,
  Settings,
  X,
} from 'lucide-react';
import { useRef } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { MiniVisualizer } from '../shared/MiniVisualizer';
import { Tooltip } from '../shared/Tooltip';
import { Filters } from './Filters';
import { MoodFilters } from './MoodFilters';
import { SearchBar } from './SearchBar';
import { StationGroups } from './StationGroups';
import { StationList } from './StationList';

type Section = UIState['activeSection'];

const NAV_ITEMS: Array<{ id: Section; label: string; icon: typeof Radio }> = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'stations', label: 'Stations', icon: Radio },
  { id: 'library', label: 'Library', icon: Library },
];

interface QuickAction {
  id: PanelId;
  label: string;
  icon: typeof Radio;
  countSelector: () => number;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'queue',
    label: 'Queue',
    icon: ListMusic,
    countSelector: () => usePlayerStore.getState().queue.length,
  },
  {
    id: 'saved',
    label: 'Saved',
    icon: Bookmark,
    countSelector: () => useLibraryStore.getState().savedSongs.length,
  },
  {
    id: 'history',
    label: 'History',
    icon: History,
    countSelector: () => usePlayerStore.getState().history.length,
  },
];

export function Sidebar() {
  const activeSection = useUIStore((s) => s.activeSection);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const viewMode = useUIStore((s) => s.viewMode);
  const setViewMode = useUIStore((s) => s.setViewMode);
  const openPanel = useUIStore((s) => s.openPanel);

  const currentStation = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const queueCount = usePlayerStore((s) => s.queue.length);
  const savedCount = useLibraryStore((s) => s.savedSongs.length);
  const historyCount = usePlayerStore((s) => s.history.length);

  const counts: Record<PanelId, number> = {
    queue: queueCount,
    saved: savedCount,
    history: historyCount,
    settings: 0,
    stats: 0,
    timeline: 0,
    ambient: 0,
    alarm: 0,
    recordings: 0,
  };

  const asideRef = useRef<HTMLElement | null>(null);
  // Swipe-left on the open mobile drawer closes it.
  useSwipe(asideRef as React.RefObject<HTMLElement | null>, {
    onSwipeLeft: () => {
      if (sidebarOpen && window.innerWidth < 1024) setSidebarOpen(false);
    },
    ignoreSelector: 'input, button, a, [role="button"]',
    threshold: 60,
  });

  // Per DESIGN_MANIFESTO §10.5, the sidebar is no longer the primary nav
  // surface — MagazineTopNav owns that role. The Sidebar lives only as an
  // on-demand stations drawer that slides in from the left when the user
  // clicks "Stations" in the top nav. It is hidden at all viewports until
  // `sidebarOpen` is true.
  if (!sidebarOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close stations"
        onClick={() => setSidebarOpen(false)}
        className="fixed inset-0 z-30"
        style={{ background: 'rgba(11, 10, 7, 0.55)', border: 'none' }}
      />
      <aside
        ref={asideRef}
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-[85vw] max-w-[420px] flex flex-col h-full safe-pad-top',
          'bg-[var(--ht-surface-sunk)] border-r border-[var(--ht-rule)]',
          'transition-transform duration-300 ease-[var(--ht-ease-poster)]',
          'translate-x-0',
        )}
        aria-label="Stations"
        role="dialog"
        aria-modal="true"
      >
        <header className="px-5 pt-5 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Brand glyph — flat orange ink-stamp, no gradient, no glow. */}
            <div
              className="relative w-9 h-9 flex items-center justify-center font-machine font-bold text-lg"
              style={{
                background: 'var(--ht-accent)',
                color: 'var(--ht-accent-text)',
                borderRadius: 'var(--ht-radius-sharp)',
              }}
              aria-hidden="true"
            >
              <span className="relative z-10">H</span>
            </div>
            <div className="flex flex-col">
              <h1
                className="font-machine text-base font-semibold leading-tight tracking-tight"
                style={{ color: 'var(--ht-text)' }}
              >
                Halftone
              </h1>
              {currentStation && isPlaying ? (
                <span
                  className="inline-flex items-center mt-0.5"
                  aria-hidden="true"
                  title={`Now playing: ${currentStation.name}`}
                >
                  <MiniVisualizer
                    width={56}
                    height={12}
                    color={currentStation.color}
                    mode="spectrum"
                  />
                </span>
              ) : (
                <p
                  className="font-mono leading-tight"
                  style={{
                    fontSize: 'var(--ht-size-micro)',
                    color: 'var(--ht-text-muted)',
                    letterSpacing: '0.04em',
                  }}
                >
                  music, structured around you
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip content="Settings">
              <button
                type="button"
                onClick={() => openPanel('settings')}
                aria-label="Open settings"
                className="min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-2.5 lg:p-1.5 flex items-center justify-center rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Settings size={16} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}>
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                aria-label={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
                className="min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-2.5 lg:p-1.5 flex items-center justify-center rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {viewMode === 'grid' ? (
                  <List size={16} aria-hidden="true" />
                ) : (
                  <LayoutGrid size={16} aria-hidden="true" />
                )}
              </button>
            </Tooltip>
            <Tooltip content="Close sidebar">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="lg:hidden min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        </header>

        <nav className="px-3 pb-2 flex gap-1 relative" aria-label="Main sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                aria-pressed={active}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex-1 flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 py-2.5 lg:py-2 rounded-[var(--radius)] text-[13px] font-medium transition-colors',
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-nav-indicator"
                    className="absolute inset-0 border border-[var(--ht-rule-strong)]"
                    style={{
                      background: 'var(--ht-surface)',
                      borderRadius: 'var(--ht-radius-sharp)',
                      boxShadow: 'var(--ht-elev-paper)',
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
                <Icon size={13} aria-hidden="true" className="relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-3 pb-2 flex gap-1" role="toolbar" aria-label="Quick actions">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            const count = counts[qa.id];
            return (
              <button
                key={qa.id}
                type="button"
                onClick={() => openPanel(qa.id)}
                aria-label={`Open ${qa.label}${count ? ` — ${count}` : ''}`}
                className="flex-1 flex items-center justify-center gap-1.5 px-2 min-h-[44px] lg:min-h-0 py-2.5 lg:py-1.5 rounded-full text-[11px] font-medium border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all"
              >
                <Icon size={11} />
                {qa.label}
                {count > 0 && <span className="font-mono text-[9px] opacity-60">{count}</span>}
              </button>
            );
          })}
        </div>

        <SearchBar />

        {activeSection === 'stations' && <Filters />}

        {activeSection === 'discover' && (
          <>
            <div className="px-5 pt-2 pb-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--ht-text-muted)] font-mono mb-2">
                Mood
              </p>
              <p className="font-display text-sm text-[var(--ht-text-muted)]">
                Pick a room. Find a station.
              </p>
            </div>
            <MoodFilters />
          </>
        )}

        {activeSection === 'library' && (
          <div className="px-5 pt-2 pb-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-tertiary)] font-mono mb-2">
              Your collection
            </p>
            <p className="font-display text-sm text-[var(--text-secondary)]">
              Favorites, history, playlists.
            </p>
          </div>
        )}

        {activeSection === 'stations' && (
          <div className="max-h-[28%] overflow-y-auto overflow-x-hidden shrink-0 border-b border-[var(--border)]">
            <StationGroups />
          </div>
        )}

        <StationList />
      </aside>
    </>
  );
}
