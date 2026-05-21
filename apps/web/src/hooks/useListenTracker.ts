import { useEffect } from 'react';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';

const TICK_SECONDS = 15;

export function useListenTracker(): void {
  useEffect(() => {
    let sessionStartedAt: number | null = null;

    const flush = (): void => {
      if (sessionStartedAt !== null) {
        const elapsed = (Date.now() - sessionStartedAt) / 1000;
        useLibraryStore.getState().finishListenSession(elapsed);
        sessionStartedAt = null;
      }
    };

    const tick = (): void => {
      const player = usePlayerStore.getState();
      const activelyPlaying = player.isPlaying && player.currentStation && !player.isBuffering;
      if (activelyPlaying && player.currentStation) {
        if (sessionStartedAt === null) sessionStartedAt = Date.now();
        useLibraryStore.getState().recordListenTick(player.currentStation.id, TICK_SECONDS);
      } else if (sessionStartedAt !== null) {
        flush();
      }
    };

    const id = window.setInterval(tick, TICK_SECONDS * 1000);
    window.addEventListener('beforeunload', flush);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, []);
}
