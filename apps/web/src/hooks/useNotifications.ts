import { useEffect, useRef } from 'react';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

export function useNotifications(): void {
  const pushToast = useUIStore((s) => s.pushToast);
  const previousStationId = useRef<string | null>(null);
  const previousFavCount = useRef<number | null>(null);
  const previousSleepTimer = useRef<number | null>(null);
  const previousError = useRef<string | null>(null);

  useEffect(() => {
    const unsubPlayer = usePlayerStore.subscribe((state, prev) => {
      // Station change
      const currentId = state.currentStation?.id ?? null;
      if (currentId !== previousStationId.current && state.currentStation) {
        if (previousStationId.current !== null) {
          pushToast({
            message: `Now playing · ${state.currentStation.name}`,
            description: state.currentStation.genre,
            tone: 'info',
          });
        }
        previousStationId.current = currentId;
      }

      // Sleep timer state changes
      if (state.sleepTimer !== prev.sleepTimer) {
        if (state.sleepTimer && previousSleepTimer.current === null) {
          pushToast({
            message: 'Sleep timer set',
            description: `Will fade out in ${state.sleepTimer} minute${state.sleepTimer === 1 ? '' : 's'}`,
            tone: 'success',
          });
        } else if (state.sleepTimer === null && previousSleepTimer.current !== null) {
          if (prev.sleepTimerRemaining && prev.sleepTimerRemaining <= 1) {
            pushToast({ message: 'Sleep timer complete · paused', tone: 'info' });
          } else {
            pushToast({ message: 'Sleep timer cancelled', tone: 'info' });
          }
        }
        previousSleepTimer.current = state.sleepTimer;
      }

      // Errors
      if (state.lastError && state.lastError !== previousError.current) {
        pushToast({
          message: 'Stream error',
          description: state.lastError,
          tone: 'error',
        });
      }
      previousError.current = state.lastError;
    });

    const unsubLibrary = useLibraryStore.subscribe((state) => {
      const favCount = state.favorites.length;
      if (previousFavCount.current === null) {
        previousFavCount.current = favCount;
        return;
      }
      if (favCount > previousFavCount.current) {
        const currentStation = usePlayerStore.getState().currentStation;
        pushToast({
          message: 'Added to favorites',
          description: currentStation?.name,
          tone: 'success',
        });
      } else if (favCount < previousFavCount.current) {
        pushToast({ message: 'Removed from favorites', tone: 'info' });
      }
      previousFavCount.current = favCount;
    });

    return () => {
      unsubPlayer();
      unsubLibrary();
    };
  }, [pushToast]);
}
