/**
 * Root layout — wraps all routes.
 * Keeps MiniPlayer, BottomNav, Sidebar, panels, and overlays persistent.
 * Route content renders in the <Outlet> inside the main content area.
 */

import { Suspense, lazy } from 'react';
import { Outlet } from 'react-router-dom';
import { HistoryPanel } from '../components/library/HistoryPanel';
import { ListeningTimelinePanel } from '../components/library/ListeningTimelinePanel';
import { SavedSongsPanel } from '../components/library/SavedSongsPanel';
import { BottomNav } from '../components/mobile/BottomNav';
import { OfflineIndicator } from '../components/mobile/OfflineIndicator';
import { AlarmClock } from '../components/player/AlarmClock';
import { AmbientMixer } from '../components/player/AmbientMixer';
import { MiniPlayer } from '../components/player/MiniPlayer';
import { PlayerBar } from '../components/player/PlayerBar';
import { QueuePanel } from '../components/queue/QueuePanel';
import { AppLoader } from '../components/shared/AppLoader';
import { CommandPalette } from '../components/shared/CommandPalette';
import { ErrorToast } from '../components/shared/ErrorToast';
import { HelpOverlay } from '../components/shared/HelpOverlay';
import { NotificationCenter } from '../components/shared/NotificationCenter';
import { OfflineBanner } from '../components/shared/OfflineBanner';
import { SrAnnouncer } from '../components/shared/SrAnnouncer';
import { Sidebar } from '../components/sidebar/Sidebar';
import { NowPlayingView } from '../components/views/NowPlayingView';
import { useUIStore } from '../stores/uiStore';

import { Menu } from 'lucide-react';
import { useState, useEffect } from 'react';
import { FirstTimeDetector } from '../components/onboarding/FirstTimeDetector';

const SettingsPanel = lazy(() =>
  import('../components/settings/SettingsPanel').then((m) => ({ default: m.SettingsPanel })),
);

const StatsPanel = lazy(() =>
  import('../components/stats/StatsPanel').then((m) => ({ default: m.StatsPanel })),
);

export default function RootLayout() {
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const [commandOpen, setCommandOpen] = useState(false);

  // Listen for the global toggle event from the keyboard hook.
  useEffect(() => {
    const handler = (): void => setCommandOpen((open) => !open);
    window.addEventListener('halftone:toggle-command-palette', handler);
    return () => window.removeEventListener('halftone:toggle-command-palette', handler);
  }, []);

  // Edge-swipe from left to open the sidebar drawer on mobile.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let startX: number | null = null;
    let startY: number | null = null;
    let startedAtEdge = false;

    const onTouchStart = (e: TouchEvent): void => {
      if (sidebarOpen) return;
      if (window.innerWidth >= 1024) return;
      const touch = e.touches[0];
      if (!touch) return;
      startedAtEdge = touch.clientX < 24;
      startX = touch.clientX;
      startY = touch.clientY;
    };

    const onTouchEnd = (e: TouchEvent): void => {
      if (!startedAtEdge || startX === null || startY === null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = Math.abs(touch.clientY - startY);
      if (dx > 48 && dy < 60) setSidebarOpen(true);
      startedAtEdge = false;
      startX = null;
      startY = null;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [sidebarOpen, setSidebarOpen]);

  return (
    <div
      className="h-full w-full flex flex-col lg:flex-row"
      style={{ background: 'var(--bg-primary)' }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-[var(--ink)] focus:text-[var(--paper)] focus:rounded-none"
      >
        Skip to main content
      </a>

      <Sidebar />

      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
        className="lg:hidden fixed top-4 left-4 z-20 p-2"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <Menu size={16} aria-hidden="true" />
      </button>

      {/* Route content */}
      <div id="main-content" className="flex-1 min-w-0 flex flex-col h-full">
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col" style={{ background: 'var(--bg-primary)' }}>
          <Outlet />
        </main>
        <PlayerBar />
      </div>

      {/* Persistent panels and overlays */}
      <QueuePanel />
      <SavedSongsPanel />
      <HistoryPanel />
      <Suspense fallback={null}>
        <SettingsPanel />
      </Suspense>
      <Suspense fallback={null}>
        <StatsPanel />
      </Suspense>
      <AmbientMixer />
      <AlarmClock />
      <ListeningTimelinePanel />

      <NowPlayingView />

      <MiniPlayer />
      <NotificationCenter />
      <BottomNav />
      <OfflineIndicator />
      <OfflineBanner />
      <ErrorToast />
      <HelpOverlay />
      <SrAnnouncer />
      <FirstTimeDetector />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <AppLoader />
    </div>
  );
}
