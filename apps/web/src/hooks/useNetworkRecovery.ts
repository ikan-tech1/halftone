import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

/**
 * Listens for network reconnects. When the browser comes back online while
 * a station is selected but not playing (or last attempt failed), automatically
 * retry the stream so users don't have to click retry themselves.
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
      useUIStore.getState().pushToast({
        message: 'Back online',
        description: player.currentStation
          ? `Reconnecting to ${player.currentStation.name}…`
          : undefined,
        tone: 'success',
      });
      // Auto-reconnect if a station is selected.
      if (player.currentStation) {
        player.setStation(player.currentStation, { skipCrossfade: true });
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
