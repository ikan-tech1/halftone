pub mod local_scanner;

use std::sync::Mutex;
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::TrayIconBuilder,
    DragDropEvent, Emitter, Manager, Runtime, WebviewWindowBuilder,
};
use tauri_plugin_global_shortcut::ShortcutState;

// ---------------------------------------------------------------------------
// State: current Now Playing metadata (for tray tooltip updates)
// ---------------------------------------------------------------------------

#[derive(Debug, Default, Clone, serde::Serialize, serde::Deserialize)]
pub struct NowPlayingMeta {
    pub title: String,
    pub artist: String,
    pub album: String,
    pub artwork_url: String,
    pub is_playing: bool,
    pub duration_ms: u64,
    pub position_ms: u64,
}

pub struct AppState {
    pub now_playing: Mutex<NowPlayingMeta>,
    /// Recent files for the File → Open Recent submenu. Persisted on the JS
    /// side via IndexedDB; the Rust side just owns the in-process cache used
    /// to rebuild the menu without round-tripping through the front-end.
    pub recent_files: Mutex<Vec<String>>,
}

// ---------------------------------------------------------------------------
// Tauri commands exposed to the web front-end
// ---------------------------------------------------------------------------

/// Update the system-tray tooltip + tray menu with current Now Playing metadata.
/// Rebuilds the tray menu so the "now playing" header line and the
/// Play/Pause label reflect the latest state. Called from the front-end on
/// every track change and on every play/pause toggle.
#[tauri::command]
fn update_now_playing(
    state: tauri::State<'_, AppState>,
    app: tauri::AppHandle,
    meta: NowPlayingMeta,
) -> Result<(), String> {
    let mut guard = state.now_playing.lock().map_err(|e| e.to_string())?;
    let tooltip = if meta.title.is_empty() {
        "Halftone".to_string()
    } else {
        format!(
            "{} — {}\n{}",
            meta.title,
            meta.artist,
            if meta.is_playing { "▶ Playing" } else { "⏸ Paused" }
        )
    };
    *guard = meta.clone();
    drop(guard);

    // Update the tray icon tooltip + rebuild menu so the now-playing line and
    // the Play/Pause label reflect the new state. Tray icons can't easily
    // show metadata visually on macOS without bundling custom assets, so we
    // rely on the tooltip + menu header line.
    if let Some(tray) = app.tray_by_id("halftone-tray") {
        let _ = tray.set_tooltip(Some(&tooltip));
        if let Ok(menu) = build_tray_menu(&app, &meta) {
            let _ = tray.set_menu(Some(menu));
        }
    }

    Ok(())
}

/// Add a path to the recent-files cache (max 10), then rebuild the native
/// menu so the File → Open Recent submenu reflects the new state.
#[tauri::command]
fn push_recent_file(
    state: tauri::State<'_, AppState>,
    app: tauri::AppHandle,
    path: String,
) -> Result<(), String> {
    let mut guard = state.recent_files.lock().map_err(|e| e.to_string())?;
    guard.retain(|p| p != &path);
    guard.insert(0, path);
    guard.truncate(10);
    let snapshot = guard.clone();
    drop(guard);

    if let Ok(menu) = build_native_menu(&app, &snapshot) {
        let _ = app.set_menu(menu);
    }
    Ok(())
}

/// Replace the cached recent-files list (called once on app boot from JS,
/// after the front-end reads its IndexedDB persistence).
#[tauri::command]
fn set_recent_files(
    state: tauri::State<'_, AppState>,
    app: tauri::AppHandle,
    paths: Vec<String>,
) -> Result<(), String> {
    let mut guard = state.recent_files.lock().map_err(|e| e.to_string())?;
    *guard = paths.clone();
    drop(guard);

    if let Ok(menu) = build_native_menu(&app, &paths) {
        let _ = app.set_menu(menu);
    }
    Ok(())
}

/// Open a folder-picker dialog; returns the selected path or null.
#[tauri::command]
async fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    let path = app
        .dialog()
        .file()
        .set_title("Add folder to Halftone library")
        .blocking_pick_folder();
    Ok(path.map(|p| p.to_string()))
}

/// Open the Picture-in-Picture visualizer window (borderless, always-on-top).
/// Calling it a second time focuses the existing window instead of creating a new one.
#[tauri::command]
fn open_pip_window(app: tauri::AppHandle) -> Result<(), String> {
    const PIP_LABEL: &str = "pip";

    if let Some(existing) = app.get_webview_window(PIP_LABEL) {
        let _ = existing.show();
        let _ = existing.set_focus();
        return Ok(());
    }

    WebviewWindowBuilder::new(&app, PIP_LABEL, tauri::WebviewUrl::App("pip.html".into()))
        .title("Halftone Visualizer")
        .inner_size(480.0, 320.0)
        .min_inner_size(240.0, 160.0)
        .resizable(true)
        .fullscreen(false)
        .decorations(false)
        .always_on_top(true)
        .shadow(false)
        .skip_taskbar(false)
        .build()
        .map_err(|e| e.to_string())?;

    Ok(())
}

/// Close the PiP visualizer window.
#[tauri::command]
fn close_pip_window(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("pip") {
        win.close().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Get the current app version (for the "About Halftone" dialog).
#[tauri::command]
fn get_app_version(app: tauri::AppHandle) -> String {
    app.package_info().version.to_string()
}

// ---------------------------------------------------------------------------
// Native menu builder
// ---------------------------------------------------------------------------

fn build_native_menu<R: Runtime>(
    app: &tauri::AppHandle<R>,
    recent_files: &[String],
) -> tauri::Result<Menu<R>> {
    // ---- File menu ----
    // Matches HALFTONE_SPEC §7 (Wave D1): New Playlist (⌘N), Import Audio (⌘O),
    // Scan Folder (⌘⇧O), Open Recent submenu, Settings, Quit.
    let file_new_playlist = MenuItem::with_id(
        app,
        "file_new_playlist",
        "New Playlist",
        true,
        Some("CmdOrCtrl+N"),
    )?;
    let file_import = MenuItem::with_id(
        app,
        "file_import",
        "Import Audio…",
        true,
        Some("CmdOrCtrl+O"),
    )?;
    let file_scan_folder = MenuItem::with_id(
        app,
        "file_scan_folder",
        "Scan Folder…",
        true,
        Some("CmdOrCtrl+Shift+O"),
    )?;

    // Build Open Recent submenu from cached paths. Disabled when empty so the
    // user sees "Open Recent ▸ (No recent files)" rather than an empty submenu.
    let recent_submenu = build_recent_submenu(app, recent_files)?;

    let file_sep1 = PredefinedMenuItem::separator(app)?;
    let file_settings = MenuItem::with_id(
        app,
        "file_settings",
        "Settings…",
        true,
        Some("CmdOrCtrl+,"),
    )?;
    let file_sep2 = PredefinedMenuItem::separator(app)?;
    let file_quit = PredefinedMenuItem::quit(app, Some("Quit Halftone"))?;
    let file_menu = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &file_new_playlist,
            &file_import,
            &file_scan_folder,
            &recent_submenu,
            &file_sep1,
            &file_settings,
            &file_sep2,
            &file_quit,
        ],
    )?;

    // ---- Edit menu ----
    let edit_undo = PredefinedMenuItem::undo(app, Some("Undo"))?;
    let edit_redo = PredefinedMenuItem::redo(app, Some("Redo"))?;
    let edit_sep = PredefinedMenuItem::separator(app)?;
    let edit_cut = PredefinedMenuItem::cut(app, Some("Cut"))?;
    let edit_copy = PredefinedMenuItem::copy(app, Some("Copy"))?;
    let edit_paste = PredefinedMenuItem::paste(app, Some("Paste"))?;
    let edit_select_all = PredefinedMenuItem::select_all(app, Some("Select All"))?;
    let edit_menu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &edit_undo,
            &edit_redo,
            &edit_sep,
            &edit_cut,
            &edit_copy,
            &edit_paste,
            &edit_select_all,
        ],
    )?;

    // ---- View menu ----
    // Matches HALFTONE_SPEC §7 (Wave D1):
    //   ⌘B  Toggle Sidebar
    //   ⌃⌘F Toggle Fullscreen
    //   ⌘L  Toggle Now Playing
    let view_sidebar = MenuItem::with_id(
        app,
        "view_sidebar",
        "Toggle Sidebar",
        true,
        Some("CmdOrCtrl+B"),
    )?;
    let view_fullscreen = MenuItem::with_id(
        app,
        "view_fullscreen",
        "Toggle Fullscreen",
        true,
        Some("Ctrl+Cmd+F"),
    )?;
    let view_now_playing = MenuItem::with_id(
        app,
        "view_now_playing",
        "Toggle Now Playing",
        true,
        Some("CmdOrCtrl+L"),
    )?;
    let view_sep1 = PredefinedMenuItem::separator(app)?;
    let view_mini = MenuItem::with_id(
        app,
        "view_mini",
        "Toggle Mini Player",
        true,
        Some("CmdOrCtrl+M"),
    )?;
    let view_pip = MenuItem::with_id(
        app,
        "view_pip",
        "Pop Out Visualizer",
        true,
        Some("CmdOrCtrl+Shift+V"),
    )?;
    let view_menu = Submenu::with_items(
        app,
        "View",
        true,
        &[
            &view_sidebar,
            &view_fullscreen,
            &view_now_playing,
            &view_sep1,
            &view_mini,
            &view_pip,
        ],
    )?;

    // ---- Playback menu ----
    // Global hotkeys for play/pause/next/prev live in the global-shortcut
    // plugin (⇧⌘P, ⇧⌘→, ⇧⌘←). Menu accelerators here mirror them so
    // the labels render the shortcut in the menu bar UI.
    let pb_play = MenuItem::with_id(
        app,
        "pb_play",
        "Play / Pause",
        true,
        Some("Shift+CmdOrCtrl+P"),
    )?;
    let pb_next = MenuItem::with_id(
        app,
        "pb_next",
        "Next",
        true,
        Some("Shift+CmdOrCtrl+Right"),
    )?;
    let pb_prev = MenuItem::with_id(
        app,
        "pb_prev",
        "Previous",
        true,
        Some("Shift+CmdOrCtrl+Left"),
    )?;
    let pb_sep1 = PredefinedMenuItem::separator(app)?;
    let pb_shuffle = MenuItem::with_id(app, "pb_shuffle", "Shuffle", true, Some("CmdOrCtrl+S"))?;
    let pb_repeat = MenuItem::with_id(app, "pb_repeat", "Repeat", true, Some("CmdOrCtrl+R"))?;
    let pb_sep2 = PredefinedMenuItem::separator(app)?;
    let pb_vol_up = MenuItem::with_id(app, "pb_vol_up", "Volume Up", true, Some("CmdOrCtrl+Up"))?;
    let pb_vol_down = MenuItem::with_id(
        app,
        "pb_vol_down",
        "Volume Down",
        true,
        Some("CmdOrCtrl+Down"),
    )?;
    let playback_menu = Submenu::with_items(
        app,
        "Playback",
        true,
        &[
            &pb_play,
            &pb_next,
            &pb_prev,
            &pb_sep1,
            &pb_shuffle,
            &pb_repeat,
            &pb_sep2,
            &pb_vol_up,
            &pb_vol_down,
        ],
    )?;

    // ---- Window menu ----
    let win_minimize = PredefinedMenuItem::minimize(app, Some("Minimize"))?;
    let win_maximize = PredefinedMenuItem::maximize(app, Some("Zoom"))?;
    let win_sep = PredefinedMenuItem::separator(app)?;
    let win_bring = MenuItem::with_id(app, "win_bring", "Bring All to Front", true, None::<&str>)?;
    let win_sep2 = PredefinedMenuItem::separator(app)?;
    let win_pip = MenuItem::with_id(app, "win_pip", "PiP Window", true, None::<&str>)?;
    let window_menu = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &win_minimize,
            &win_maximize,
            &win_sep,
            &win_bring,
            &win_sep2,
            &win_pip,
        ],
    )?;

    // ---- Help menu ----
    let help_about = PredefinedMenuItem::about(
        app,
        Some("About Halftone"),
        Some(tauri::menu::AboutMetadata {
            name: Some("Halftone".into()),
            version: Some(app.package_info().version.to_string()),
            copyright: Some("© 2026 Halftone".into()),
            ..Default::default()
        }),
    )?;
    let help_sep1 = PredefinedMenuItem::separator(app)?;
    let help_docs = MenuItem::with_id(app, "help_docs", "Halftone Docs", true, None::<&str>)?;
    let help_shortcuts = MenuItem::with_id(
        app,
        "help_shortcuts",
        "Keyboard Shortcuts",
        true,
        Some("CmdOrCtrl+/"),
    )?;
    let help_report = MenuItem::with_id(app, "help_report", "Report an Issue", true, None::<&str>)?;
    let help_sep2 = PredefinedMenuItem::separator(app)?;
    let help_acknowledgements = MenuItem::with_id(
        app,
        "help_acknowledgements",
        "Acknowledgements",
        true,
        None::<&str>,
    )?;
    let help_check_updates = MenuItem::with_id(
        app,
        "help_check_updates",
        "Check for Updates…",
        true,
        None::<&str>,
    )?;
    let help_menu = Submenu::with_items(
        app,
        "Help",
        true,
        &[
            &help_about,
            &help_sep1,
            &help_docs,
            &help_shortcuts,
            &help_report,
            &help_sep2,
            &help_acknowledgements,
            &help_check_updates,
        ],
    )?;

    let menu = Menu::with_items(
        app,
        &[
            &file_menu,
            &edit_menu,
            &view_menu,
            &playback_menu,
            &window_menu,
            &help_menu,
        ],
    )?;

    Ok(menu)
}

/// Build the File → Open Recent submenu from a list of paths. Always renders
/// a "Clear Menu" item at the bottom; greys out the list when there are no
/// recents yet.
fn build_recent_submenu<R: Runtime>(
    app: &tauri::AppHandle<R>,
    recent_files: &[String],
) -> tauri::Result<Submenu<R>> {
    let mut items: Vec<Box<dyn tauri::menu::IsMenuItem<R>>> = Vec::new();

    if recent_files.is_empty() {
        let empty = MenuItem::with_id(app, "recent_empty", "(No recent files)", false, None::<&str>)?;
        items.push(Box::new(empty));
    } else {
        for (idx, path) in recent_files.iter().enumerate().take(10) {
            // Display only the file name; the menu event handler resolves the
            // full path from the recent_files state by index.
            let label = std::path::Path::new(path)
                .file_name()
                .map(|s| s.to_string_lossy().to_string())
                .unwrap_or_else(|| path.clone());
            let id = format!("recent_open_{idx}");
            let item = MenuItem::with_id(app, &id, &label, true, None::<&str>)?;
            items.push(Box::new(item));
        }
        let sep = PredefinedMenuItem::separator(app)?;
        items.push(Box::new(sep));
        let clear = MenuItem::with_id(app, "recent_clear", "Clear Menu", true, None::<&str>)?;
        items.push(Box::new(clear));
    }

    let refs: Vec<&dyn tauri::menu::IsMenuItem<R>> = items.iter().map(|b| b.as_ref()).collect();
    Submenu::with_id_and_items(app, "file_recent", "Open Recent", true, &refs)
}

// ---------------------------------------------------------------------------
// System-tray builder
// ---------------------------------------------------------------------------

fn build_tray_menu<R: Runtime>(
    app: &tauri::AppHandle<R>,
    meta: &NowPlayingMeta,
) -> tauri::Result<Menu<R>> {
    // Now-playing header (disabled). Shows the current track title + artist
    // when something is playing; falls back to a friendly idle line otherwise.
    let header_label = if meta.title.is_empty() {
        "Halftone — Nothing playing".to_string()
    } else if meta.artist.is_empty() {
        meta.title.clone()
    } else {
        format!("{} — {}", meta.title, meta.artist)
    };
    let header = MenuItem::with_id(app, "tray_header", &header_label, false, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;

    let play_label = if meta.is_playing { "Pause" } else { "Play" };
    let play = MenuItem::with_id(app, "tray_play", play_label, true, None::<&str>)?;
    let prev = MenuItem::with_id(app, "tray_prev", "Previous", true, None::<&str>)?;
    let next = MenuItem::with_id(app, "tray_next", "Next", true, None::<&str>)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let show = MenuItem::with_id(app, "tray_show", "Open Halftone", true, None::<&str>)?;
    let sep3 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "tray_quit", "Quit Halftone", true, None::<&str>)?;

    Menu::with_items(
        app,
        &[&header, &sep1, &play, &prev, &next, &sep2, &show, &sep3, &quit],
    )
}

fn build_tray<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<()> {
    let menu = build_tray_menu(app, &NowPlayingMeta::default())?;

    TrayIconBuilder::with_id("halftone-tray")
        .tooltip("Halftone")
        // Icon is loaded from the bundled icon set; menuOnLeftClick is off
        // so left-click brings the window forward instead of opening the menu.
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| {
            match event.id.as_ref() {
                "tray_show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "tray_play" => {
                    let _ = app.emit("tray-action", "play");
                }
                "tray_next" => {
                    let _ = app.emit("tray-action", "next");
                }
                "tray_prev" => {
                    let _ = app.emit("tray-action", "prev");
                }
                "tray_quit" => {
                    app.exit(0);
                }
                _ => {}
            }
        })
        .on_tray_icon_event(|tray, event| {
            use tauri::tray::{MouseButton, MouseButtonState, TrayIconEvent};
            // Left-click (mouse up) brings the window forward (macOS menu-bar
            // UX). Right-click is reserved for the OS to open the menu since
            // show_menu_on_left_click is false. Double-click also focuses
            // for Windows users who prefer that pattern.
            match event {
                TrayIconEvent::Click {
                    button: MouseButton::Left,
                    button_state: MouseButtonState::Up,
                    ..
                }
                | TrayIconEvent::DoubleClick { .. } => {
                    if let Some(window) = tray.app_handle().get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                _ => {}
            }
        })
        .build(app)?;

    Ok(())
}

// ---------------------------------------------------------------------------
// Menu event handler
// ---------------------------------------------------------------------------

fn handle_menu_event(app: &tauri::AppHandle, event: tauri::menu::MenuEvent) {
    let id = event.id.as_ref();
    match id {
        // ---- File ----
        "file_new_playlist" => {
            let _ = app.emit("menu:new-playlist", ());
        }
        "file_import" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                use tauri_plugin_dialog::DialogExt;
                if let Some(path) = app_clone
                    .dialog()
                    .file()
                    .add_filter(
                        "Audio",
                        &["mp3", "flac", "wav", "m4a", "aac", "ogg", "opus", "aiff", "wma"],
                    )
                    .set_title("Import audio into Halftone")
                    .blocking_pick_file()
                {
                    let path_str = path.to_string();
                    let _ = app_clone.emit("library:import-file", &path_str);
                    // Auto-record into recent files so the submenu picks it up.
                    if let Some(state) = app_clone.try_state::<AppState>() {
                        if let Ok(mut guard) = state.recent_files.lock() {
                            guard.retain(|p| p != &path_str);
                            guard.insert(0, path_str.clone());
                            guard.truncate(10);
                            let snapshot = guard.clone();
                            drop(guard);
                            if let Ok(menu) = build_native_menu(&app_clone, &snapshot) {
                                let _ = app_clone.set_menu(menu);
                            }
                        }
                    }
                }
            });
        }
        "file_scan_folder" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                use tauri_plugin_dialog::DialogExt;
                if let Some(path) = app_clone
                    .dialog()
                    .file()
                    .set_title("Scan folder into Halftone library")
                    .blocking_pick_folder()
                {
                    let _ = app_clone.emit("library:scan-folder", path.to_string());
                }
            });
        }
        "file_settings" => {
            let _ = app.emit("menu:open-settings", ());
        }
        "recent_clear" => {
            if let Some(state) = app.try_state::<AppState>() {
                if let Ok(mut guard) = state.recent_files.lock() {
                    guard.clear();
                }
            }
            if let Ok(menu) = build_native_menu(app, &[]) {
                let _ = app.set_menu(menu);
            }
            let _ = app.emit("library:recent-cleared", ());
        }

        // ---- View ----
        "view_sidebar" => {
            let _ = app.emit("view:toggle-sidebar", ());
        }
        "view_now_playing" => {
            let _ = app.emit("view:toggle-now-playing", ());
        }
        "view_fullscreen" => {
            // Native fullscreen toggle for the main window. Web app also
            // listens for the event in case it wants to layout-shift.
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.set_fullscreen(!win.is_fullscreen().unwrap_or(false));
            }
            let _ = app.emit("view:toggle-fullscreen", ());
        }
        "view_mini" => {
            let _ = app.emit("view:toggle-mini-player", ());
        }
        "view_pip" => {
            let _ = open_pip_window(app.clone());
            let _ = app.emit("view:pop-out-visualizer", ());
        }

        // ---- Playback ----
        "pb_play" => {
            let _ = app.emit("playback:toggle", ());
        }
        "pb_next" => {
            let _ = app.emit("playback:next", ());
        }
        "pb_prev" => {
            let _ = app.emit("playback:previous", ());
        }
        "pb_shuffle" => {
            let _ = app.emit("playback:shuffle", ());
        }
        "pb_repeat" => {
            let _ = app.emit("playback:repeat", ());
        }
        "pb_vol_up" => {
            let _ = app.emit("playback:volume-up", ());
        }
        "pb_vol_down" => {
            let _ = app.emit("playback:volume-down", ());
        }

        // ---- Window ----
        "win_bring" => {
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.set_focus();
            }
        }
        "win_pip" => {
            let _ = open_pip_window(app.clone());
        }

        // ---- Help ----
        "help_docs" => {
            let _ = tauri_plugin_opener::OpenerExt::opener(app)
                .open_url("https://halftone.fm/docs", None::<&str>);
        }
        "help_shortcuts" => {
            let _ = app.emit("menu:keyboard-shortcuts", ());
        }
        "help_report" => {
            let _ = tauri_plugin_opener::OpenerExt::opener(app)
                .open_url("https://github.com/halftoneapp/halftone/issues/new", None::<&str>);
        }
        "help_acknowledgements" => {
            let _ = app.emit("menu:acknowledgements", ());
        }
        "help_check_updates" => {
            let _ = app.emit("app:check-for-updates", ());
        }

        // ---- Recent files (dynamic IDs: recent_open_0 .. recent_open_9) ----
        other if other.starts_with("recent_open_") => {
            if let Some(idx_str) = other.strip_prefix("recent_open_") {
                if let Ok(idx) = idx_str.parse::<usize>() {
                    if let Some(state) = app.try_state::<AppState>() {
                        if let Ok(guard) = state.recent_files.lock() {
                            if let Some(path) = guard.get(idx).cloned() {
                                let _ = app.emit("library:open-recent", path);
                            }
                        }
                    }
                }
            }
        }

        _ => {}
    }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // ---- Plugins ----
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts([
                    // OS media keys — forwarded from the kernel; work without app focus.
                    "MediaPlayPause",
                    "MediaNextTrack",
                    "MediaPreviousTrack",
                    "MediaStop",
                    // Spec D1 — global hotkeys, work from any app:
                    //   ⇧⌘P  Play / Pause
                    //   ⇧⌘→  Next
                    //   ⇧⌘←  Previous
                    "Shift+CmdOrCtrl+P",
                    "Shift+CmdOrCtrl+Right",
                    "Shift+CmdOrCtrl+Left",
                ])
                .expect("failed to parse shortcuts")
                .with_handler(|app, shortcut, event| {
                    use tauri_plugin_global_shortcut::Code;
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    // Match on the parsed Code field — much safer than string
                    // matching Debug output, which can change between releases.
                    match shortcut.key {
                        Code::MediaPlayPause | Code::KeyP => {
                            let _ = app.emit("media-key", "PlayPause");
                        }
                        Code::MediaTrackNext | Code::ArrowRight => {
                            let _ = app.emit("media-key", "Next");
                        }
                        Code::MediaTrackPrevious | Code::ArrowLeft => {
                            let _ = app.emit("media-key", "Previous");
                        }
                        Code::MediaStop => {
                            let _ = app.emit("media-key", "Stop");
                        }
                        _ => {}
                    }
                })
                .build(),
        )
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        // ---- Managed state ----
        .manage(AppState {
            now_playing: Mutex::new(NowPlayingMeta::default()),
            recent_files: Mutex::new(Vec::new()),
        })
        // ---- Setup ----
        .setup(|app| {
            // Build system tray.
            build_tray(&app.handle())?;

            // Build native menu bar. The front-end will call `set_recent_files`
            // once IndexedDB is hydrated to populate Open Recent.
            let menu = build_native_menu(&app.handle(), &[])?;
            app.set_menu(menu)?;

            // On macOS keep app in dock so Cmd+Tab works.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Regular);

            Ok(())
        })
        // ---- Menu event routing ----
        .on_menu_event(handle_menu_event)
        // ---- Window event handling ----
        .on_window_event(|window, event| {
            match event {
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    // Closing the main window hides it to tray; the PiP window actually closes.
                    if window.label() == "main" {
                        if let Some(w) = window.get_webview_window("main") {
                            let _ = w.hide();
                        }
                        api.prevent_close();
                    }
                }
                tauri::WindowEvent::DragDrop(DragDropEvent::Drop { paths, position: _ }) => {
                    // Forward dropped folder/file paths to the front-end for library scanning.
                    let paths_str: Vec<String> = paths
                        .iter()
                        .map(|p| p.to_string_lossy().to_string())
                        .collect();
                    let _ = window.emit("file-drop", paths_str);
                }
                _ => {}
            }
        })
        // ---- Commands ----
        .invoke_handler(tauri::generate_handler![
            update_now_playing,
            pick_folder,
            open_pip_window,
            close_pip_window,
            get_app_version,
            push_recent_file,
            set_recent_files,
            local_scanner::scan_directory,
            local_scanner::fingerprint_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Halftone");
}
