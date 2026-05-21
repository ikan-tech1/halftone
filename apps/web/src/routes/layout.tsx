/**
 * Root layout — wraps all routes.
 *
 * Structurally Halftone, not Spotify. We use the `<AppShell>` from
 * `@halftone/ui` (full-width TopBar + Nav column + Main + full-width
 * MiniPlayer) rather than the legacy sidebar-list-bottom-player triplet
 * (banned per DESIGN_MANIFESTO.md §10).
 *
 * The persistent panels (Queue, Saved, History, Settings, Stats, etc.) sit
 * as overlays alongside the shell — they portal themselves via Framer
 * Motion. The legacy PlayerBar is gone; the mini-player slot owns the
 * always-visible player chrome.
 */

import { AppShell } from '@halftone/ui/layout';
import { Menu } from 'lucide-react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HistoryPanel } from '../components/library/HistoryPanel';
import { ListeningTimelinePanel } from '../components/library/ListeningTimelinePanel';
import { SavedSongsPanel } from '../components/library/SavedSongsPanel';
import { BottomNav } from '../components/mobile/BottomNav';
import { OfflineIndicator } from '../components/mobile/OfflineIndicator';
import { FirstTimeDetector } from '../components/onboarding/FirstTimeDetector';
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

const SettingsPanel = lazy(() =>
  import('../components/settings/SettingsPanel').then((m) => ({ default: m.SettingsPanel })),
);

const StatsPanel = lazy(() =>
  import('../components/stats/StatsPanel').then((m) => ({ default: m.StatsPanel })),
);

/**
 * TopBar — a slim brand strip with the menu trigger for mobile and the
 * skip-to-content link. We deliberately keep this calm: a glyph, a name,
 * one affordance. Per Manifesto §9, the chrome stays quiet so content can
 * shout.
 */
function TopBar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  return (
    <div className="flex items-center gap-3 px-4 sm:px-6 h-[56px]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:px-3 focus:py-1.5 focus:bg-[var(--ht-ink)] focus:text-[var(--ht-paper)]"
      >
        Skip to main content
      </a>
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
        className="md:hidden inline-flex items-center justify-center w-9 h-9 -ml-1 text-[var(--ht-text)]"
      >
        <Menu size={18} aria-hidden="true" />
      </button>
      <div className="flex items-baseline gap-2">
        <span
          className="font-machine font-semibold text-[var(--ht-text)] tracking-tight"
          style={{ fontSize: 'var(--ht-size-body)' }}
        >
          HALFTONE
        </span>
        <span
          className="font-mono uppercase tracking-[0.18em] text-[var(--ht-text-muted)] hidden sm:inline"
          style={{ fontSize: 'var(--ht-size-micro)' }}
        >
          music, structured around you
        </span>
      </div>
    </div>
  );
}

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
    <AppShell
      className="ht-grain"
      topBar={<TopBar onOpenSidebar={() => setSidebarOpen(true)} />}
      nav={<Sidebar />}
      miniPlayer={<PlayerBar />}
    >
      <div id="main-content" className="flex flex-col min-h-[calc(100vh-56px-88px)]">
        <Outlet />
      </div>

      {/* Persistent panels and overlays — portaled by the components */}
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
    </AppShell>
  );
}
