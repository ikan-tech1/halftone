import { useNotifications } from '@halftone/util';
import { useDesktopNotifications } from '@halftone/util';
import { Menu } from 'lucide-react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { HistoryPanel } from './components/library/HistoryPanel';
import { ListeningTimelinePanel } from './components/library/ListeningTimelinePanel';
import { SavedSongsPanel } from './components/library/SavedSongsPanel';
import { MainArea } from './components/main/MainArea';
import { BottomNav } from './components/mobile/BottomNav';
import { OfflineIndicator } from './components/mobile/OfflineIndicator';
import { MiniPlayer } from './components/player/MiniPlayer';
import { PlayerBar } from './components/player/PlayerBar';
import { QueuePanel } from './components/queue/QueuePanel';
import { CommandPalette } from './components/shared/CommandPalette';
import { HelpOverlay } from './components/shared/HelpOverlay';
import { NotificationCenter } from './components/shared/NotificationCenter';
import { OfflineBanner } from './components/shared/OfflineBanner';
import { Sidebar } from './components/sidebar/Sidebar';
import { NowPlayingView } from './components/views/NowPlayingView';
import { useStationMetadata } from './hooks/useStationMetadata';

import { useKeyboardShortcuts } from '@halftone/util';
import { useMediaSession } from '@halftone/util';
import { useOnlineStatus } from '@halftone/util';
import { useNetworkRecovery } from '@halftone/util';
import { useTauriIntegration } from '@halftone/util';
import { FirstTimeDetector } from './components/onboarding/FirstTimeDetector';
import { AlarmClock } from './components/player/AlarmClock';
import { AmbientMixer } from './components/player/AmbientMixer';
import { AppLoader } from './components/shared/AppLoader';
import { ErrorToast } from './components/shared/ErrorToast';
import { SrAnnouncer } from './components/shared/SrAnnouncer';
import { useAchievements } from './hooks/useAchievements';
import { useAlarm } from './hooks/useAlarm';
import { useAmbientSounds } from './hooks/useAmbientSounds';
import { useListenTracker } from './hooks/useListenTracker';
import { usePipBridge } from './hooks/usePipBridge';
import { useTrayNowPlaying } from './hooks/useTrayNowPlaying';
import { usePlayerStore } from './stores/playerStore';
import { useUIStore } from './stores/uiStore';

const SettingsPanel = lazy(() =>
  import('./components/settings/SettingsPanel').then((m) => ({ default: m.SettingsPanel })),
);

const StatsPanel = lazy(() =>
  import('./components/stats/StatsPanel').then((m) => ({ default: m.StatsPanel })),
);

function App() {
  useKeyboardShortcuts();
  useMediaSession();
  useListenTracker();
  useOnlineStatus();
  useNetworkRecovery();
  useTauriIntegration();
  useStationMetadata();
  useNotifications();
  useDesktopNotifications();
  useAmbientSounds();
  useAlarm();
  useAchievements();
  usePipBridge();
  useTrayNowPlaying();

  const tickSleepTimer = usePlayerStore((s) => s.tickSleepTimer);
  const sleepTimerRemaining = usePlayerStore((s) => s.sleepTimerRemaining);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const theme = useUIStore((s) => s.theme);
  const fontSize = useUIStore((s) => s.fontSize);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  // Listen for the global toggle event the keyboard hook dispatches.
  useEffect(() => {
    const handler = (): void => setCommandOpen((open) => !open);
    window.addEventListener('halftone:toggle-command-palette', handler);
    return () => window.removeEventListener('halftone:toggle-command-palette', handler);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (sleepTimerRemaining === null) return;
    const id = window.setInterval(tickSleepTimer, 1000);
    return () => window.clearInterval(id);
  }, [sleepTimerRemaining, tickSleepTimer]);

  // Edge-swipe from left to open the sidebar drawer on mobile.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let startX: number | null = null;
    let startY: number | null = null;
    let startedAtEdge = false;

    const onTouchStart = (e: TouchEvent): void => {
      if (sidebarOpen) return;
      // Only on narrow screens (mobile drawer mode).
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
      // Mostly-horizontal rightward swipe from the edge opens the sidebar.
      if (dx > 48 && dy < 60) {
        setSidebarOpen(true);
      }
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>
      <Sidebar />

      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
        className="lg:hidden fixed top-4 left-4 z-20 p-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] backdrop-blur-md"
      >
        <Menu size={16} aria-hidden="true" />
      </button>

      <div id="main-content" className="flex-1 min-w-0 flex flex-col h-full">
        <MainArea />
        <PlayerBar />
      </div>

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

export default App;
