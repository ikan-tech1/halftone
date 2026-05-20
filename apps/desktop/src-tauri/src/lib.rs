use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Halftone · welcome, {}.", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts(["MediaPlayPause", "MediaNextTrack", "MediaPreviousTrack"])
                .expect("failed to register media shortcuts")
                .with_handler(|app, shortcut, _event| {
                    // Forward media key events to the front-end via an event
                    let key = format!("{shortcut:?}");
                    let _ = app.emit("media-key", key);
                })
                .build(),
        )
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .setup(|app| {
            let show = MenuItem::with_id(app, "show", "Show Halftone", true, None::<&str>)?;
            let hide = MenuItem::with_id(app, "hide", "Hide window", true, None::<&str>)?;
            let play = MenuItem::with_id(app, "play", "Play / Pause", true, None::<&str>)?;
            let next = MenuItem::with_id(app, "next", "Next track", true, None::<&str>)?;
            let prev = MenuItem::with_id(app, "prev", "Previous track", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Halftone", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&show, &hide, &play, &prev, &next, &quit])?;

            let _ = TrayIconBuilder::with_id("halftone-tray")
                .tooltip("Halftone")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "show" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "hide" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.hide();
                            }
                        }
                        "play" => {
                            let _ = app.emit("tray-action", "play");
                        }
                        "next" => {
                            let _ = app.emit("tray-action", "next");
                        }
                        "prev" => {
                            let _ = app.emit("tray-action", "prev");
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            // On macOS keep app in dock (not agent-only) so Cmd+Tab works.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Regular);

            Ok(())
        })
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                // Minimize to tray instead of quitting
                if let Some(w) = window.get_webview_window("main") {
                    let _ = w.hide();
                    api.prevent_close();
                }
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running Halftone");
}
