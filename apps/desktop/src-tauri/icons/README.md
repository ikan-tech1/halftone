# Tauri icons

This directory needs icon assets for the desktop bundle:

- `32x32.png`
- `128x128.png`
- `128x128@2x.png`
- `icon.icns` (macOS)
- `icon.ico` (Windows)
- `icon.png` (Linux tray)

Generate them from a 1024x1024 source PNG with:

```bash
cargo install tauri-cli
cargo tauri icon path/to/halftone-logo.png
```

HALFTONE-TEAM-2: Supply the Halftone mark as a 1024x1024 PNG for icon generation.
