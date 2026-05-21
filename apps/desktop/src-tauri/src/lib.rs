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
    let file_new_mix = MenuItem::with_id(app, "file_new_mix", "New Mix", true, Some("CmdOrCtrl+N"))?;
    let file_import = MenuItem::with_id(app, "file_import", "Import File…", true, Some("CmdOrCtrl+O"))?;
    let file_scan_folder = MenuItem::with_id(app, "file_scan_folder", "Scan Folder…", true, Some("CmdOrCtrl+Shift+O"))?;
    let file_settings = MenuItem::with_id(app, "file_settings", "Settings…", true, Some("CmdOrCtrl+,"))?;
    let file_sep1 = PredefinedMenuItem::separator(app)?;
    let file_quit = PredefinedMenuItem::quit(app, Some("Quit Halftone"))?;
    let file_menu = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &file_new_mix,
            &file_import,
            &file_scan_folder,
            &file_settings,
            &file_sep1,
            &file_quit,
        ],
    )?;

    // ---- Edit menu ----
    let edit_cut = PredefinedMenuItem::cut(app, Some("Cut"))?;
    let edit_copy = PredefinedMenuItem::copy(app, Some("Copy"))?;
    let edit_paste = PredefinedMenuItem::paste(app, Some("Paste"))?;
    let edit_select_all = PredefinedMenuItem::select_all(app, Some("Select All"))?;
    let edit_menu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[&edit_cut, &edit_copy, &edit_paste, &edit_select_all],
    )?;

    // ---- View menu ----
    let view_sidebar = MenuItem::with_id(app, "view_sidebar", "Toggle Sidebar", true, Some("CmdOrCtrl+\\"))?;
    let view_mini = MenuItem::with_id(app, "view_mini", "Toggle Mini Player", true, Some("CmdOrCtrl+M"))?;
    let view_fullbleed = MenuItem::with_id(app, "view_fullbleed", "Full-Bleed Now Playing", true, Some("CmdOrCtrl+Shift+F"))?;
    let view_pip = MenuItem::with_id(app, "view_pip", "Pop Out Visualizer", true, Some("CmdOrCtrl+Shift+V"))?;
    let view_menu = Submenu::with_items(
        app,
        "View",
        true,
        &[&view_sidebar, &view_mini, &view_fullbleed, &view_pip],
    )?;

    // ---- Playback menu ----
    // Space is handled by the system/OS when the window has focus; we note it
    // in the menu label but do NOT register it as a global accelerator here —
    // doing so would intercept Space globally (even in text fields).
    let pb_play = MenuItem::with_id(app, "pb_play", "Play / Pause", true, None::<&str>)?;
    let pb_next = MenuItem::with_id(app, "pb_next", "Next", true, Some("CmdOrCtrl+Right"))?;
    let pb_prev = MenuItem::with_id(app, "pb_prev", "Previous", true, Some("CmdOrCtrl+Left"))?;
    let pb_sep1 = PredefinedMenuItem::separator(app)?;
    let pb_shuffle = MenuItem::with_id(app, "pb_shuffle", "Shuffle", true, Some("CmdOrCtrl+S"))?;
    let pb_repeat = MenuItem::with_id(app, "pb_repeat", "Repeat", true, Some("CmdOrCtrl+R"))?;
    let pb_sep2 = PredefinedMenuItem::separator(app)?;
    let pb_vol_up = MenuItem::with_id(app, "pb_vol_up", "Volume Up", true, Some("CmdOrCtrl+Up"))?;
    let pb_vol_down = MenuItem::with_id(app, "pb_vol_down", "Volume Down", true, Some("CmdOrCtrl+Down"))?;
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
        &[&win_minimize, &win_maximize, &win_sep, &win_bring, &win_sep2, &win_pip],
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
    let help_shortcuts = MenuItem::with_id(app, "help_shortcuts", "Keyboard Shortcuts", true, Some("CmdOrCtrl+/"))?;
    let help_report = MenuItem::with_id(app, "help_report", "Report an Issue", true, None::<&str>)?;
    let help_sep2 = PredefinedMenuItem::separator(app)?;
    let help_acknowledgements = MenuItem::with_id(app, "help_acknowledgements", "Acknowledgements", true, None::<&str>)?;
    let help_check_updates = MenuItem::with_id(app, "help_check_updates", "Check for Updates…", true, None::<&str>)?;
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
        // ---- File ----
        "file_new_mix" => {
            let _ = app.emit("menu:new-mix", ());
        }
        "file_import" => {
            let app = app.clone();
            tauri::async_runtime::spawn(async move {
                use tauri_plugin_dialog::DialogExt;
                if let Some(path) = app
                    .dialog()
                    .file()
                    .set_title("Import file into Halftone")
                    .blocking_pick_file()
                {
                    let _ = app.emit("library:import-file", path.to_string());
                }
            });
        }
        "file_scan_folder" => {
            let app = app.clone();
            tauri::async_runtime::spawn(async move {
                let _ = pick_folder(app).await;
            });
        }
        "file_settings" => {
            let _ = app.emit("menu:open-settings", ());
        }

        // ---- View ----
        "view_sidebar" => {
            let _ = app.emit("view:toggle-sidebar", ());
        }
        "view_mini" => {
            let _ = app.emit("view:toggle-mini-player", ());
        }
        "view_fullbleed" => {
            let _ = app.emit("view:full-bleed-now-playing", ());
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
        "win_bring" | "win_pip" => {
            if event.id.as_ref() == "win_pip" {
                let _ = open_pip_window(app.clone());
            } else if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.set_focus();
            }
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
