import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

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

export function isTauriEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as WindowWithTauri;
  return Boolean(w.__TAURI__ || w.__TAURI_INTERNALS__);
}

/**
 * Tauri desktop integration hook.
 * In web mode this is a no-op. In Tauri mode it:
 *   - Forwards media keys (Play/Pause, Next, Previous) to the player.
 *   - Listens for tray menu actions and routes them to the player.
 *   - Listens for native menu events (view:toggle-sidebar, playback:*, etc.)
 *     and routes them to the appropriate store actions.
 */
export function useTauriIntegration(): void {
  useEffect(() => {
    if (!isTauriEnv()) return;

    const player = usePlayerStore.getState();
    const ui = useUIStore.getState();

    // Synchronous media key fallback for any DOM-level key events.
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'MediaPlayPause') player.togglePlay();
      else if (e.key === 'MediaTrackNext') player.next();
      else if (e.key === 'MediaTrackPrevious') player.prev();
    };

    window.addEventListener('keydown', handleKeyDown);

    // Async Tauri event listeners (dynamic import keeps this code out of the
    // web bundle when the @tauri-apps/api package isn't installed).
    const unsubs: Array<() => void> = [];

    (async () => {
      try {
        // Dynamic import via string variable so TypeScript doesn't require the
        // @tauri-apps/api package at build-time. Only resolves in Tauri runtime.
        const tauriEventModule = '@tauri-apps/api/event';
        const mod = (await import(/* @vite-ignore */ tauriEventModule)) as TauriEventModule;

        // ---- Media keys (global shortcut from Rust) ----
        unsubs.push(
          await mod.listen('media-key', (evt) => {
            const key = (evt as unknown as MediaKeyEvent).payload;
            if (key.includes('PlayPause')) usePlayerStore.getState().togglePlay();
            else if (key.includes('Next')) usePlayerStore.getState().next();
            else if (key.includes('Previous')) usePlayerStore.getState().prev();
          }),
        );

        // ---- Tray menu actions ----
        unsubs.push(
          await mod.listen('tray-action', (evt) => {
            const action = (evt as unknown as TrayActionEvent).payload;
            if (action === 'play') usePlayerStore.getState().togglePlay();
            else if (action === 'next') usePlayerStore.getState().next();
            else if (action === 'prev') usePlayerStore.getState().prev();
          }),
        );

        // ---- Playback menu events ----
        unsubs.push(
          await mod.listen('playback:toggle', () => usePlayerStore.getState().togglePlay()),
        );
        unsubs.push(await mod.listen('playback:next', () => usePlayerStore.getState().next()));
        unsubs.push(await mod.listen('playback:previous', () => usePlayerStore.getState().prev()));
        unsubs.push(
          await mod.listen('playback:volume-up', () => {
            const vol = Math.min(1, usePlayerStore.getState().volume + 0.05);
            usePlayerStore.getState().setVolume(vol);
          }),
        );
        unsubs.push(
          await mod.listen('playback:volume-down', () => {
            const vol = Math.max(0, usePlayerStore.getState().volume - 0.05);
            usePlayerStore.getState().setVolume(vol);
          }),
        );
        // Shuffle / Repeat — fire custom DOM events so the player UI can pick them up
        unsubs.push(
          await mod.listen('playback:shuffle', () => {
            window.dispatchEvent(new CustomEvent('halftone:toggle-shuffle'));
          }),
        );
        unsubs.push(
          await mod.listen('playback:repeat', () => {
            window.dispatchEvent(new CustomEvent('halftone:toggle-repeat'));
          }),
        );

        // ---- View menu events ----
        unsubs.push(
          await mod.listen('view:toggle-sidebar', () =>
            useUIStore.setState((s) => ({ sidebarOpen: !s.sidebarOpen })),
          ),
        );
        unsubs.push(
          await mod.listen('view:toggle-mini-player', () => useUIStore.getState().toggleMiniMode()),
        );
        unsubs.push(
          await mod.listen('view:full-bleed-now-playing', () => {
            useUIStore.getState().setNowPlayingExpanded(true);
          }),
        );

        // ---- App / menu utility events ----
        unsubs.push(
          await mod.listen('menu:open-settings', () => {
            useUIStore.getState().openPanel('settings');
          }),
        );
        unsubs.push(
          await mod.listen('menu:keyboard-shortcuts', () => {
            useUIStore.getState().setShowHelp(true);
          }),
        );
        unsubs.push(
          await mod.listen('menu:new-mix', () => {
            window.dispatchEvent(new CustomEvent('halftone:new-mix'));
          }),
        );
        unsubs.push(
          await mod.listen('menu:acknowledgements', () => {
            window.dispatchEvent(new CustomEvent('halftone:open-acknowledgements'));
          }),
        );

        // ---- Auto-update check triggered from menu or launch ----
        unsubs.push(
          await mod.listen('app:check-for-updates', () => {
            window.dispatchEvent(new CustomEvent('halftone:check-updates'));
          }),
        );

        // ---- Library: drag-drop scan progress ----
        unsubs.push(
          await mod.listen('library:scan-progress', (evt) => {
            const data = evt.payload as { scanned: number; total: number; done: boolean };
            if (data.done) {
              useUIStore.getState().pushToast({
                message: `Scan complete — ${data.scanned} tracks added`,
                tone: 'success',
              });
            } else {
              window.dispatchEvent(new CustomEvent('halftone:scan-progress', { detail: data }));
            }
          }),
        );

        // ---- Drag-and-drop file-drop (raw paths forwarded from Rust) ----
        unsubs.push(
          await mod.listen('file-drop', (evt) => {
            const paths = evt.payload as string[];
            if (paths.length > 0) {
              window.dispatchEvent(new CustomEvent('halftone:file-drop', { detail: { paths } }));
            }
          }),
        );

        // Keep a reference to ui so the lint rule is satisfied (used above via closure).
        void ui;
      } catch (err) {
        console.info(
          '[useTauriIntegration] @tauri-apps/api unavailable; falling back to DOM media keys',
          err,
        );
      }
    })();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      for (const unsub of unsubs) unsub();
    };
  }, []);
}
