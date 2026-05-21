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
}

// ---------------------------------------------------------------------------
// Tauri commands exposed to the web front-end
// ---------------------------------------------------------------------------

/// Update the system-tray tooltip with current Now Playing metadata.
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
    *guard = meta;
    drop(guard);

    // Update the tray icon tooltip.
    if let Some(tray) = app.tray_by_id("halftone-tray") {
        let _ = tray.set_tooltip(Some(&tooltip));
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

fn build_native_menu<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<Menu<R>> {
    // ---- File menu ----
    let file_add_folder = MenuItem::with_id(app, "file_add_folder", "Add Folder to Library…", true, Some("CmdOrCtrl+Shift+O"))?;
    let file_separator = PredefinedMenuItem::separator(app)?;
    let file_close = PredefinedMenuItem::close_window(app, Some("Close Window"))?;
    let file_quit = PredefinedMenuItem::quit(app, Some("Quit Halftone"))?;
    let file_menu = Submenu::with_items(
        app,
        "File",
        true,
        &[&file_add_folder, &file_separator, &file_close, &file_quit],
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
    let view_fullscreen = PredefinedMenuItem::fullscreen(app, Some("Toggle Full Screen"))?;
    let view_pip = MenuItem::with_id(app, "view_pip", "Pop Out Visualizer", true, Some("CmdOrCtrl+Shift+V"))?;
    let view_sep = PredefinedMenuItem::separator(app)?;
    let view_zoom_in = MenuItem::with_id(app, "view_zoom_in", "Zoom In", true, Some("CmdOrCtrl+="))?;
    let view_zoom_out = MenuItem::with_id(app, "view_zoom_out", "Zoom Out", true, Some("CmdOrCtrl+-"))?;
    let view_zoom_reset = MenuItem::with_id(app, "view_zoom_reset", "Actual Size", true, Some("CmdOrCtrl+0"))?;
    let view_menu = Submenu::with_items(
        app,
        "View",
        true,
        &[
            &view_fullscreen,
            &view_pip,
            &view_sep,
            &view_zoom_in,
            &view_zoom_out,
            &view_zoom_reset,
        ],
    )?;

    // ---- Playback menu ----
    let pb_play = MenuItem::with_id(app, "pb_play", "Play / Pause", true, Some("Space"))?;
    let pb_next = MenuItem::with_id(app, "pb_next", "Next Track", true, Some("CmdOrCtrl+Right"))?;
    let pb_prev = MenuItem::with_id(app, "pb_prev", "Previous Track", true, Some("CmdOrCtrl+Left"))?;
    let pb_sep = PredefinedMenuItem::separator(app)?;
    let pb_vol_up = MenuItem::with_id(app, "pb_vol_up", "Volume Up", true, Some("CmdOrCtrl+Up"))?;
    let pb_vol_down = MenuItem::with_id(app, "pb_vol_down", "Volume Down", true, Some("CmdOrCtrl+Down"))?;
    let pb_mute = MenuItem::with_id(app, "pb_mute", "Mute", true, Some("CmdOrCtrl+M"))?;
    let pb_sep2 = PredefinedMenuItem::separator(app)?;
    let pb_shuffle = MenuItem::with_id(app, "pb_shuffle", "Shuffle", true, Some("CmdOrCtrl+Shift+S"))?;
    let pb_repeat = MenuItem::with_id(app, "pb_repeat", "Repeat", true, Some("CmdOrCtrl+Shift+R"))?;
    let playback_menu = Submenu::with_items(
        app,
        "Playback",
        true,
        &[
            &pb_play,
            &pb_next,
            &pb_prev,
            &pb_sep,
            &pb_vol_up,
            &pb_vol_down,
            &pb_mute,
            &pb_sep2,
            &pb_shuffle,
            &pb_repeat,
        ],
    )?;

    // ---- Window menu ----
    let win_minimize = PredefinedMenuItem::minimize(app, Some("Minimize"))?;
    let win_maximize = PredefinedMenuItem::maximize(app, Some("Zoom"))?;
    let win_sep = PredefinedMenuItem::separator(app)?;
    let win_bring = MenuItem::with_id(app, "win_bring", "Bring All to Front", true, None::<&str>)?;
    let window_menu = Submenu::with_items(
        app,
        "Window",
        true,
        &[&win_minimize, &win_maximize, &win_sep, &win_bring],
    )?;

    // ---- Help menu ----
    let help_docs = MenuItem::with_id(app, "help_docs", "Halftone Help", true, None::<&str>)?;
    let help_sep = PredefinedMenuItem::separator(app)?;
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
    let help_menu = Submenu::with_items(app, "Help", true, &[&help_docs, &help_sep, &help_about])?;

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

// ---------------------------------------------------------------------------
// System-tray builder
// ---------------------------------------------------------------------------

fn build_tray<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "tray_show", "Show Halftone", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let play = MenuItem::with_id(app, "tray_play", "Play / Pause", true, None::<&str>)?;
    let prev = MenuItem::with_id(app, "tray_prev", "Previous", true, None::<&str>)?;
    let next = MenuItem::with_id(app, "tray_next", "Next", true, None::<&str>)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "tray_quit", "Quit Halftone", true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&show, &sep1, &play, &prev, &next, &sep2, &quit])?;

    TrayIconBuilder::with_id("halftone-tray")
        .tooltip("Halftone")
        // Icon is loaded from the bundled icon set; falls back to the first
        // available icon if icon.png hasn't been generated yet.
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
            // Double-click the tray icon to show the window (Windows/Linux UX).
            if let tauri::tray::TrayIconEvent::DoubleClick { .. } = event {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        })
        .build(app)?;

    Ok(())
}

// ---------------------------------------------------------------------------
// Menu event handler
// ---------------------------------------------------------------------------

fn handle_menu_event(app: &tauri::AppHandle, event: tauri::menu::MenuEvent) {
    match event.id.as_ref() {
        // File
        "file_add_folder" => {
            let app = app.clone();
            tauri::async_runtime::spawn(async move {
                let _ = pick_folder(app).await;
            });
        }

        // View
        "view_pip" => {
            let _ = open_pip_window(app.clone());
        }
        "view_zoom_in" => {
            let _ = app.emit("menu-action", "zoom-in");
        }
        "view_zoom_out" => {
            let _ = app.emit("menu-action", "zoom-out");
        }
        "view_zoom_reset" => {
            let _ = app.emit("menu-action", "zoom-reset");
        }

        // Playback
        "pb_play" => {
            let _ = app.emit("tray-action", "play");
        }
        "pb_next" => {
            let _ = app.emit("tray-action", "next");
        }
        "pb_prev" => {
            let _ = app.emit("tray-action", "prev");
        }
        "pb_vol_up" => {
            let _ = app.emit("menu-action", "volume-up");
        }
        "pb_vol_down" => {
            let _ = app.emit("menu-action", "volume-down");
        }
        "pb_mute" => {
            let _ = app.emit("menu-action", "mute");
        }
        "pb_shuffle" => {
            let _ = app.emit("menu-action", "shuffle");
        }
        "pb_repeat" => {
            let _ = app.emit("menu-action", "repeat");
        }

        // Window
        "win_bring" => {
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.set_focus();
            }
        }

        // Help
        "help_docs" => {
            let _ = tauri_plugin_opener::OpenerExt::opener(app)
                .open_url("https://gethalftone.app/help", None::<&str>);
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
                    // Custom play/pause: Cmd+Opt+Space (macOS) / Ctrl+Alt+Space (Win/Linux)
                    "CmdOrCtrl+Alt+Space",
                ])
                .expect("failed to parse shortcuts")
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    let key = format!("{shortcut:?}");
                    if key.contains("PlayPause") || key.contains("Alt+Space") {
                        let _ = app.emit("media-key", "PlayPause");
                    } else if key.contains("Next") {
                        let _ = app.emit("media-key", "Next");
                    } else if key.contains("Previous") {
                        let _ = app.emit("media-key", "Previous");
                    } else if key.contains("Stop") {
                        let _ = app.emit("media-key", "Stop");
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
        })
        // ---- Setup ----
        .setup(|app| {
            // Build system tray.
            build_tray(&app.handle())?;

            // Build native menu bar.
            let menu = build_native_menu(&app.handle())?;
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
            local_scanner::scan_directory,
            local_scanner::fingerprint_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Halftone");
}
