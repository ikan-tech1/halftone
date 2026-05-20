import { usePlayerStore as _usePlayerStore } from '@halftone/state';
/**
 * usePlayerStore — re-exports @halftone/state/playerStore for mobile.
 * Adds RNTP-specific side effects for play/pause/seek.
 */
import TrackPlayer from 'react-native-track-player';

export { usePlayerStore } from '@halftone/state';

/**
 * useRNTPPlayer — wraps Zustand actions with RNTP commands.
 * Use this in components that trigger actual playback (controls, gestures).
 * Do NOT use in render-only components — use usePlayerStore directly.
 */
export function useRNTPPlayer() {
  const store = _usePlayerStore();

  return {
    ...store,

    play: async () => {
      store.play();
      await TrackPlayer.play();
    },

    pause: async () => {
      store.pause();
      await TrackPlayer.pause();
    },

    togglePlay: async () => {
      if (store.isPlaying) {
        store.pause();
        await TrackPlayer.pause();
      } else {
        store.play();
        await TrackPlayer.play();
      }
    },

    next: async () => {
      store.next();
      try {
        await TrackPlayer.skipToNext();
      } catch {
        // End of queue — normal
      }
    },

    prev: async () => {
      store.prev();
      try {
        await TrackPlayer.skipToPrevious();
      } catch {}
    },

    seekTo: async (seconds: number) => {
      await TrackPlayer.seekTo(seconds);
    },

    setVolume: async (volume: number) => {
      store.setVolume(volume);
      await TrackPlayer.setVolume(volume);
    },
  };
}
