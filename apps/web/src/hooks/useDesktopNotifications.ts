import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../stores/playerStore';

/**
 * Show OS-level desktop notifications when the now-playing track changes.
 * Quietly no-ops when the API is missing, denied, or the page is focused.
 */
export function useDesktopNotifications(): void {
  const lastTrackKey = useRef<string | null>(null);
  const lastNotification = useRef<Notification | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    // Request permission once on first user interaction. Browsers ignore the
    // request unless triggered from a gesture, so we wait for one.
    const requestOnce = (): void => {
      if (Notification.permission === 'default') {
        void Notification.requestPermission();
      }
      window.removeEventListener('pointerdown', requestOnce);
      window.removeEventListener('keydown', requestOnce);
    };
    window.addEventListener('pointerdown', requestOnce, { once: true });
    window.addEventListener('keydown', requestOnce, { once: true });

    const unsub = usePlayerStore.subscribe((state) => {
      if (!state.currentStation) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        // If the user is looking at the app, the in-app toast is enough.
        lastTrackKey.current = trackKey(state);
        return;
      }
      if (Notification.permission !== 'granted') return;

      const key = trackKey(state);
      if (!key || key === lastTrackKey.current) return;

      const station = state.currentStation;
      const title = state.nowPlaying?.title ?? station.name;
      const body =
        state.nowPlaying?.artist && state.nowPlaying?.title
          ? `${state.nowPlaying.artist} · ${station.name}`
          : state.nowPlaying?.title
            ? station.name
            : station.genre;

      try {
        // Close the previous one so we don't pile up a stack of stale tracks.
        lastNotification.current?.close();
        const n = new Notification(title, {
          body,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: 'halftone-track',
          silent: true,
        });
        n.onclick = (): void => {
          window.focus();
          n.close();
        };
        lastNotification.current = n;
      } catch (err) {
        console.warn('[useDesktopNotifications] Failed to show notification', err);
      }
      lastTrackKey.current = key;
    });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', requestOnce);
      window.removeEventListener('keydown', requestOnce);
      lastNotification.current?.close();
    };
  }, []);
}

function trackKey(state: ReturnType<typeof usePlayerStore.getState>): string | null {
  if (!state.currentStation) return null;
  const t = state.nowPlaying?.title?.trim();
  const a = state.nowPlaying?.artist?.trim();
  if (t || a) return `${state.currentStation.id}::${t ?? ''}::${a ?? ''}`;
  return `${state.currentStation.id}::station`;
}
