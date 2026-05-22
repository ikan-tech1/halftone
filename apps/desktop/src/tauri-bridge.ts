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
 *   push_recent_file(path: string): Promise<void>
 *   set_recent_files(paths: string[]): Promise<void>
 *
 * Events emitted by Rust → JS:
 *   media-key             payload: "PlayPause" | "Next" | "Previous" | "Stop"
 *                         (fires for ⇧⌘P / ⇧⌘→ / ⇧⌘← and OS media keys)
 *   tray-action           payload: "play" | "next" | "prev"
 *   file-drop             payload: string[]  (array of dropped paths)
 *
 *   menu:new-playlist             — File ▸ New Playlist (⌘N)
 *   menu:open-settings            — File ▸ Settings (⌘,)
 *   menu:keyboard-shortcuts       — Help ▸ Keyboard Shortcuts
 *   menu:acknowledgements         — Help ▸ Acknowledgements
 *
 *   library:import-file           payload: string  — File ▸ Import Audio (⌘O)
 *   library:scan-folder           payload: string  — File ▸ Scan Folder (⌘⇧O)
 *   library:open-recent           payload: string  — File ▸ Open Recent ▸ <file>
 *   library:recent-cleared        — File ▸ Open Recent ▸ Clear Menu
 *
 *   view:toggle-sidebar           — View ▸ Toggle Sidebar (⌘B)
 *   view:toggle-fullscreen        — View ▸ Toggle Fullscreen (⌃⌘F)
 *   view:toggle-now-playing       — View ▸ Toggle Now Playing (⌘L)
 *   view:toggle-mini-player       — View ▸ Toggle Mini Player (⌘M)
 *   view:pop-out-visualizer       — View ▸ Pop Out Visualizer (⌘⇧V)
 *
 *   playback:toggle | next | previous | shuffle | repeat | volume-up | volume-down
 *
 *   app:check-for-updates         — Help ▸ Check for Updates
 *
 * Events emitted by JS → Rust (via invoke):
 *   update_now_playing — keeps the tray tooltip + tray "now playing" line fresh
 *   push_recent_file   — appends a path to the File ▸ Open Recent submenu
 *   set_recent_files   — replaces the recent-files list (called once on boot)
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

/** All Rust-emitted menu/view/library/playback event names. Strongly typed so
 *  consumers can listen to them with onMenuEvent(name, handler) and let TS
 *  catch typos. */
export type MenuEventName =
  // File menu
  | 'menu:new-playlist'
  | 'menu:open-settings'
  | 'menu:keyboard-shortcuts'
  | 'menu:acknowledgements'
  // Library actions (from File menu)
  | 'library:import-file'
  | 'library:scan-folder'
  | 'library:open-recent'
  | 'library:recent-cleared'
  // View menu
  | 'view:toggle-sidebar'
  | 'view:toggle-fullscreen'
  | 'view:toggle-now-playing'
  | 'view:toggle-mini-player'
  | 'view:pop-out-visualizer'
  // Playback menu (fires when user selects from menu rather than hotkey)
  | 'playback:toggle'
  | 'playback:next'
  | 'playback:previous'
  | 'playback:shuffle'
  | 'playback:repeat'
  | 'playback:volume-up'
  | 'playback:volume-down'
  // App lifecycle
  | 'app:check-for-updates';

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

/** Append a path to the File ▸ Open Recent submenu (max 10, most-recent first). */
export async function pushRecentFile(path: string): Promise<void> {
  if (!isTauriEnv()) return;
  const { invoke } = await getTauriCore();
  await invoke('push_recent_file', { path });
}

/** Replace the File ▸ Open Recent submenu with the given list (max 10).
 *  Called once on app boot after IndexedDB hydrates. */
export async function setRecentFiles(paths: string[]): Promise<void> {
  if (!isTauriEnv()) return;
  const { invoke } = await getTauriCore();
  await invoke('set_recent_files', { paths: paths.slice(0, 10) });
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

/** Subscribe to any of the named menu/view/library/playback events fired by
 *  the native menu, tray, or global hotkey. Returns an unsubscribe fn. */
export async function onMenuEvent<T = unknown>(
  name: MenuEventName,
  handler: (payload: T) => void,
): Promise<UnlistenFn> {
  if (!isTauriEnv()) return () => {};
  const { listen } = await getTauriEvent();
  return listen<T>(name, (event) => handler(event.payload));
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
