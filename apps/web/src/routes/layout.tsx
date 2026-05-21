/**
 * Root layout — wraps all routes.
 *
 * HALFTONE_SPEC.md §4.1: magazine-style horizontal top bar (TopNav) +
 * <Outlet /> + PlayerBar. No sidebar. No legacy left nav.
 *
 * Shell structure:
 *   <header>   ← TopNav (sticky, 64px, magazine-style)
 *   <main>     ← Outlet (route content scrolls here)
 *   <footer>   ← PlayerBar (fixed bottom, via AppShell miniPlayer slot)
 *
 * Persistent panels (Queue, History, Saved Songs, Settings, Stats) are
 * overlay components — they portal themselves above the shell.
 *
 * Mobile (< 768px): TopNav center items hidden; MobileBottomTabs owns
 * primary navigation. The PlayerBar sits above the MobileBottomTabs
 * (z-index hierarchy: tabs < player).
 *
 * DESIGN_MANIFESTO §10.5: banned Spotify shell (sidebar + main + player).
 * We use horizontal magazine top nav on desktop, bottom tabs on mobile.
 */

import { AppShell } from '@halftone/ui/layout';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HistoryPanel } from '../components/library/HistoryPanel';
import { ListeningTimelinePanel } from '../components/library/ListeningTimelinePanel';
import { SavedSongsPanel } from '../components/library/SavedSongsPanel';
import { OfflineIndicator } from '../components/mobile/OfflineIndicator';
import { CommandPalette } from '../components/nav/CommandPalette';
import { MobileBottomTabs } from '../components/nav/MobileBottomTabs';
import { TopNav } from '../components/nav/TopNav';
import { FirstTimeDetector } from '../components/onboarding/FirstTimeDetector';
import { AlarmClock } from '../components/player/AlarmClock';
import { AmbientMixer } from '../components/player/AmbientMixer';
import { MiniPlayer } from '../components/player/MiniPlayer';
import { PlayerBar } from '../components/player/PlayerBar';
import { YouTubeEmbedProvider } from '../components/player/YouTubeEmbed';
import { QueuePanel } from '../components/queue/QueuePanel';
import { AppLoader } from '../components/shared/AppLoader';
import { ErrorToast } from '../components/shared/ErrorToast';
import { HelpOverlay } from '../components/shared/HelpOverlay';
import { NotificationCenter } from '../components/shared/NotificationCenter';
import { OfflineBanner } from '../components/shared/OfflineBanner';
import { SrAnnouncer } from '../components/shared/SrAnnouncer';
import { UploadZone } from '../components/upload/UploadZone';
import { NowPlayingView } from '../components/views/NowPlayingView';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useLibraryStore } from '../stores/libraryStore';
import { useLocalFilesStore } from '../stores/localFilesStore';

const SettingsPanel = lazy(() =>
  import('../components/settings/SettingsPanel').then((m) => ({ default: m.SettingsPanel })),
);

const StatsPanel = lazy(() =>
  import('../components/stats/StatsPanel').then((m) => ({ default: m.StatsPanel })),
);

export default function RootLayout() {
  const [commandOpen, setCommandOpen] = useState(false);
  const initLibrary = useLibraryStore((s) => s.initLibrary);
  const initLocalFiles = useLocalFilesStore((s) => s.initLocalFiles);

  // Mount global keyboard shortcuts (Space, /, Q, L, M, T, ⌘K, etc.)
  useKeyboardShortcuts();

  // Hydrate library and local files from IDB once on mount.
  useEffect(() => {
    void initLibrary();
    void initLocalFiles();
  }, [initLibrary, initLocalFiles]);

  // Listen for the global toggle event fired by ⌘K keyboard hook.
  useEffect(() => {
    const handler = (): void => setCommandOpen((open) => !open);
    window.addEventListener('halftone:toggle-command-palette', handler);
    return () => window.removeEventListener('halftone:toggle-command-palette', handler);
  }, []);

  return (
    <>
      {/* YouTube IFrame Player — hidden singleton, drives YT-source tracks */}
      <YouTubeEmbedProvider />

      <AppShell
        className="ht-grain"
        topBar={<TopNav onOpenCommandPalette={() => setCommandOpen(true)} />}
        miniPlayer={<PlayerBar />}
      >
        <div id="main-content" className="flex flex-col min-h-[calc(100vh-64px-88px)]">
          <Outlet />
        </div>

        {/* Persistent panels — overlay, portaled by the components themselves */}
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

        {/* Now Playing expansion overlay */}
        <NowPlayingView />

        {/* Legacy MiniPlayer (floating, not inside PlayerBar) */}
        <MiniPlayer />

        {/* Utility overlays */}
        <NotificationCenter />
        <OfflineIndicator />
        <OfflineBanner />
        <ErrorToast />
        <HelpOverlay />
        <SrAnnouncer />
        <FirstTimeDetector />
        <AppLoader />

        {/* Global drag-drop upload zone — activates when audio files are dragged in */}
        <UploadZone />
      </AppShell>

      {/* ⌘K Command Palette — portals above everything */}
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />

      {/* Mobile bottom tabs — route-aware, hidden >= 768px */}
      <MobileBottomTabs />
    </>
  );
}
