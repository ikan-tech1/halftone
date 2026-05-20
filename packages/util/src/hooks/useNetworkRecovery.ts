import { usePlayerStore } from '@halftone/state';
import { useUIStore } from '@halftone/state';
import { useEffect, useRef } from 'react';

/**
 * Listens for network reconnects. When the browser comes back online while
 * a track is selected but not playing (or last attempt failed), automatically
 * retries so users don't have to click retry themselves.
 *
 * HALFTONE-TEAM-4: Wire auto-reconnect logic once AudioGraph play() is implemented.
 */
export function useNetworkRecovery(): void {
  const wasOffline = useRef<boolean>(false);

  useEffect(() => {
    const onOffline = (): void => {
      wasOffline.current = true;
      const player = usePlayerStore.getState();
      if (player.isPlaying) {
        useUIStore.getState().pushToast({
          message: 'You went offline',
          description: "Streams paused — they'll reconnect when you're back.",
          tone: 'warning',
        });
      }
    };

    const onOnline = (): void => {
      if (!wasOffline.current) return;
      wasOffline.current = false;
      const player = usePlayerStore.getState();
      const trackName = player.currentTrack?.title ?? player.currentStation?.name;
      useUIStore.getState().pushToast({
        message: 'Back online',
        description: trackName ? `Reconnecting to ${trackName}…` : undefined,
        tone: 'success',
      });
      // HALFTONE-TEAM-4: call player.play() to auto-reconnect once AudioGraph is wired
      if (player.currentTrack) {
        player.play();
      }
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);
}
