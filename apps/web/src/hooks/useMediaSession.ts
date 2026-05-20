import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';

export function useMediaSession(): void {
  const currentStation = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const play = usePlayerStore((s) => s.play);
  const pause = usePlayerStore((s) => s.pause);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!currentStation) {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }

    ms.metadata = new MediaMetadata({
      title: currentStation.name,
      artist: currentStation.genre,
      album: 'Halftone',
    });
    ms.playbackState = isPlaying ? 'playing' : 'paused';

    const setHandler = (action: MediaSessionAction, handler: (() => void) | null): void => {
      try {
        ms.setActionHandler(action, handler);
      } catch (err) {
        console.warn(`[useMediaSession] Unsupported media session action: ${action}`, err);
      }
    };

    setHandler('play', play);
    setHandler('pause', pause);
    setHandler('stop', pause);
    setHandler('previoustrack', prev);
    setHandler('nexttrack', next);

    return () => {
      setHandler('play', null);
      setHandler('pause', null);
      setHandler('stop', null);
      setHandler('previoustrack', null);
      setHandler('nexttrack', null);
    };
  }, [currentStation, isPlaying, play, pause, next, prev]);
}
