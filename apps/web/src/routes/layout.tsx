/**
 * Root layout — wraps all routes.
 *
 * Structurally Halftone, not Spotify. We use the `<AppShell>` from
 * `@halftone/ui` (full-width TopBar + Main + full-width MiniPlayer) with
 * the magazine-cover MagazineTopNav as the chrome. The legacy left
 * Sidebar (with stations + emoji icons) is no longer the primary surface
 * — it is reached on demand via the Stations sheet from the top bar, per
 * DESIGN_MANIFESTO §10.5.
 *
 * The persistent panels (Queue, Saved, History, Settings, Stats, etc.) sit
 * as overlays alongside the shell — they portal themselves via Framer
 * Motion. The legacy PlayerBar is gone; the mini-player slot owns the
 * always-visible player chrome.
 */

import { AppShell } from '@halftone/ui/layout';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HistoryPanel } from '../components/library/HistoryPanel';
import { ListeningTimelinePanel } from '../components/library/ListeningTimelinePanel';
import { SavedSongsPanel } from '../components/library/SavedSongsPanel';
import { BottomNav } from '../components/mobile/BottomNav';
import { OfflineIndicator } from '../components/mobile/OfflineIndicator';
import { MagazineTopNav } from '../components/nav/MagazineTopNav';
import { FirstTimeDetector } from '../components/onboarding/FirstTimeDetector';
import { AlarmClock } from '../components/player/AlarmClock';
import { AmbientMixer } from '../components/player/AmbientMixer';
import { MiniPlayer } from '../components/player/MiniPlayer';
import { PlayerBar } from '../components/player/PlayerBar';
import { YouTubeEmbedProvider } from '../components/player/YouTubeEmbed';
import { QueuePanel } from '../components/queue/QueuePanel';
import { AppLoader } from '../components/shared/AppLoader';
import { CommandPalette } from '../components/shared/CommandPalette';
import { ErrorToast } from '../components/shared/ErrorToast';
import { HelpOverlay } from '../components/shared/HelpOverlay';
import { NotificationCenter } from '../components/shared/NotificationCenter';
import { OfflineBanner } from '../components/shared/OfflineBanner';
import { SrAnnouncer } from '../components/shared/SrAnnouncer';
import { Sidebar } from '../components/sidebar/Sidebar';
import { UploadZone } from '../components/upload/UploadZone';
import { NowPlayingView } from '../components/views/NowPlayingView';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useLibraryStore } from '../stores/libraryStore';
import { useLocalFilesStore } from '../stores/localFilesStore';
import { useUIStore } from '../stores/uiStore';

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
  const initLibrary = useLibraryStore((s) => s.initLibrary);
  const initLocalFiles = useLocalFilesStore((s) => s.initLocalFiles);

  // Mount global keyboard shortcuts (Space, /, Q, L, M, T, etc.)
  useKeyboardShortcuts();

  // Hydrate library and local files from IDB once on mount.
  useEffect(() => {
    void initLibrary();
    void initLocalFiles();
  }, [initLibrary, initLocalFiles]);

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
    <>
      {/* YouTube IFrame Player — hidden singleton, drives YT-source tracks */}
      <YouTubeEmbedProvider />
      <AppShell
        className="ht-grain"
        topBar={<MagazineTopNav onOpenStations={() => setSidebarOpen(true)} />}
        miniPlayer={<PlayerBar />}
      >
        <div id="main-content" className="flex flex-col min-h-[calc(100vh-64px-88px)]">
          <Outlet />
        </div>

        {/* Stations overlay — the legacy Sidebar still ships, but only as
          an on-demand sheet, not as the primary nav surface. The Sidebar
          owns its own open/close state via `useUIStore.sidebarOpen`. */}
        <Sidebar />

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
        {/* Global drag-drop upload zone — activates when audio files are dragged in */}
        <UploadZone />
      </AppShell>
    </>
  );
}
