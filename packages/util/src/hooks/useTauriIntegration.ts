import { usePlayerStore } from '@halftone/state';
import { useEffect } from 'react';

interface WindowWithTauri extends Window {
  __TAURI__?: unknown;
  __TAURI_INTERNALS__?: unknown;
}

interface TauriEventModule {
  listen: (
    event: string,
    handler: (payload: { event: string; payload: unknown }) => void,
  ) => Promise<() => void>;
}

interface MediaKeyEvent {
  event: string;
  payload: string;
}

interface TrayActionEvent {
  event: string;
  payload: 'play' | 'next' | 'prev' | string;
}

function isTauriEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as WindowWithTauri;
  return Boolean(w.__TAURI__ || w.__TAURI_INTERNALS__);
}

/**
 * Tauri desktop integration hook.
 * In web mode this is a no-op. In Tauri mode it:
 *   - Forwards media keys (Play/Pause, Next, Previous) to the player.
 *   - Listens for tray menu actions and routes them to the player.
 */
export function useTauriIntegration(): void {
  useEffect(() => {
    if (!isTauriEnv()) return;

    const player = usePlayerStore.getState();

    // Synchronous media key fallback for any DOM-level key events.
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'MediaPlayPause') player.togglePlay();
      else if (e.key === 'MediaTrackNext') player.next();
      else if (e.key === 'MediaTrackPrevious') player.prev();
    };

    window.addEventListener('keydown', handleKeyDown);

    // Async Tauri event listeners (dynamic import keeps this code out of the
    // web bundle when the @tauri-apps/api package isn't installed).
    let unsubMediaKey: (() => void) | null = null;
    let unsubTrayAction: (() => void) | null = null;

    (async () => {
      try {
        // Dynamic import via string variable so TypeScript doesn't require the
        // @tauri-apps/api package at build-time. Only resolves in Tauri runtime.
        const tauriEventModule = '@tauri-apps/api/event';
        const mod = (await import(/* @vite-ignore */ tauriEventModule)) as TauriEventModule;
        unsubMediaKey = await mod.listen('media-key', (evt) => {
          const key = (evt as unknown as MediaKeyEvent).payload;
          if (key.includes('PlayPause')) player.togglePlay();
          else if (key.includes('Next')) player.next();
          else if (key.includes('Previous')) player.prev();
        });
        unsubTrayAction = await mod.listen('tray-action', (evt) => {
          const action = (evt as unknown as TrayActionEvent).payload;
          if (action === 'play') player.togglePlay();
          else if (action === 'next') player.next();
          else if (action === 'prev') player.prev();
        });
      } catch (err) {
        // Only log in dev — this branch fires in web mode where @tauri-apps/api
        // is not installed, so the catch is expected in production.
        const isDev =
          typeof (import.meta as { env?: { DEV?: boolean } }).env?.DEV === 'boolean'
            ? (import.meta as { env?: { DEV?: boolean } }).env?.DEV
            : false;
        if (isDev) {
          console.info(
            '[useTauriIntegration] @tauri-apps/api unavailable; falling back to DOM media keys',
            err,
          );
        }
      }
    })();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (unsubMediaKey) unsubMediaKey();
      if (unsubTrayAction) unsubTrayAction();
    };
  }, []);
}
