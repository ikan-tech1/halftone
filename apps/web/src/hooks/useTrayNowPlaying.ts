/**
 * useTrayNowPlaying — keeps the system-tray tooltip in sync with the current
 * player state by calling the Rust `update_now_playing` command.
 *
 * No-op in the browser/PWA.
 */
import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../stores/playerStore';

function isTauriEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.__TAURI__ || w.__TAURI_INTERNALS__);
}

export function useTrayNowPlaying(): void {
  const currentStation = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const invokeRef = useRef<((cmd: string, args: unknown) => Promise<void>) | null>(null);

  useEffect(() => {
    if (!isTauriEnv()) return;
    import('@tauri-apps/api/core').then(({ invoke }) => {
      invokeRef.current = invoke as (cmd: string, args: unknown) => Promise<void>;
    });
  }, []);

  useEffect(() => {
    if (!isTauriEnv() || !invokeRef.current) return;
    const meta = {
      title: nowPlaying?.title ?? currentStation?.name ?? '',
      artist: nowPlaying?.artist ?? currentStation?.genre ?? '',
      album: 'Halftone',
      artwork_url: currentStation?.icon ?? '',
      is_playing: isPlaying,
      duration_ms: 0,
      position_ms: 0,
    };
    invokeRef.current('update_now_playing', { meta }).catch(() => {});
  }, [currentStation, isPlaying, nowPlaying]);
}
