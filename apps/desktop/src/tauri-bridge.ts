/**
 * Halftone Desktop — Tauri bridge
 *
 * All Tauri-specific JS lives here. The web bundle uses dynamic imports guarded
 * by `isTauriEnv()` so this never lands in the browser/PWA bundle.
 *
 * Commands exposed from Rust:
 *   update_now_playing(meta: NowPlayingMeta): Promise<void>
 *   pick_folder(): Promise<string | null>
 *   open_pip_window(): Promise<void>
 *   close_pip_window(): Promise<void>
 *   get_app_version(): Promise<string>
 *
 * Events emitted by Rust → JS:
 *   media-key    payload: "PlayPause" | "Next" | "Previous" | "Stop"
 *   tray-action  payload: "play" | "next" | "prev"
 *   menu-action  payload: "volume-up" | "volume-down" | "mute" | "shuffle" | "repeat" | "zoom-in" | "zoom-out" | "zoom-reset"
 *   file-drop    payload: string[]  (array of dropped paths)
 *
 * Events emitted by JS → Rust (via invoke):
 *   update_now_playing — to keep the tray tooltip fresh
 */

export interface NowPlayingMeta {
  title: string;
  artist: string;
  album: string;
  artwork_url: string;
  is_playing: boolean;
  duration_ms: number;
  position_ms: number;
}

export type MediaKey = 'PlayPause' | 'Next' | 'Previous' | 'Stop';
export type TrayAction = 'play' | 'next' | 'prev';
export type MenuAction =
  | 'volume-up'
  | 'volume-down'
  | 'mute'
  | 'shuffle'
  | 'repeat'
  | 'zoom-in'
  | 'zoom-out'
  | 'zoom-reset';

/** True when running inside Tauri 2 (not a browser or PWA). */
export function isTauriEnv(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ ||
      (window as unknown as Record<string, unknown>).__TAURI__,
  );
}

// ---------------------------------------------------------------------------
// Lazy Tauri API loader
// ---------------------------------------------------------------------------

async function getTauriCore() {
  const { invoke } = await import('@tauri-apps/api/core');
  return { invoke };
}

async function getTauriEvent() {
  const { listen, emit } = await import('@tauri-apps/api/event');
  return { listen, emit };
}

// ---------------------------------------------------------------------------
// Commands (JS → Rust)
// ---------------------------------------------------------------------------

export async function updateNowPlaying(meta: NowPlayingMeta): Promise<void> {
  if (!isTauriEnv()) return;
  const { invoke } = await getTauriCore();
  await invoke('update_now_playing', { meta });
}

export async function pickFolder(): Promise<string | null> {
  if (!isTauriEnv()) return null;
  const { invoke } = await getTauriCore();
  return invoke<string | null>('pick_folder');
}

export async function openPipWindow(): Promise<void> {
  if (!isTauriEnv()) return;
  const { invoke } = await getTauriCore();
  await invoke('open_pip_window');
}

export async function closePipWindow(): Promise<void> {
  if (!isTauriEnv()) return;
  const { invoke } = await getTauriCore();
  await invoke('close_pip_window');
}

export async function getAppVersion(): Promise<string> {
  if (!isTauriEnv()) return '0.0.0';
  const { invoke } = await getTauriCore();
  return invoke<string>('get_app_version');
}

// ---------------------------------------------------------------------------
// Event subscriptions (Rust → JS)
// ---------------------------------------------------------------------------

export type UnlistenFn = () => void;

export async function onMediaKey(handler: (key: MediaKey) => void): Promise<UnlistenFn> {
  if (!isTauriEnv()) return () => {};
  const { listen } = await getTauriEvent();
  return listen<MediaKey>('media-key', (event) => handler(event.payload));
}

export async function onTrayAction(handler: (action: TrayAction) => void): Promise<UnlistenFn> {
  if (!isTauriEnv()) return () => {};
  const { listen } = await getTauriEvent();
  return listen<TrayAction>('tray-action', (event) => handler(event.payload));
}

export async function onMenuAction(handler: (action: MenuAction) => void): Promise<UnlistenFn> {
  if (!isTauriEnv()) return () => {};
  const { listen } = await getTauriEvent();
  return listen<MenuAction>('menu-action', (event) => handler(event.payload));
}

export async function onFileDrop(handler: (paths: string[]) => void): Promise<UnlistenFn> {
  if (!isTauriEnv()) return () => {};
  const { listen } = await getTauriEvent();
  return listen<string[]>('file-drop', (event) => handler(event.payload));
}

// ---------------------------------------------------------------------------
// Auto-updater helpers
// ---------------------------------------------------------------------------

export async function checkForUpdate(): Promise<void> {
  if (!isTauriEnv()) return;
  try {
    const { check } = await import('@tauri-apps/plugin-updater');
    const update = await check();
    if (update?.available) {
      // Tauri's dialog:true config shows the native update dialog automatically.
      await update.downloadAndInstall();
    }
  } catch (err) {
    console.warn('[halftone-updater] update check failed:', err);
  }
}
