/**
 * Halftone — Picture-in-Picture Visualizer window entry point.
 *
 * This is a standalone Tauri window (label: "pip") that renders the visualizer
 * full-bleed over a transparent background. The window is borderless and
 * always-on-top; the user can drag it to any display.
 *
 * Architecture:
 *   - Mounts independently of the main window.
 *   - Listens for `pip-state` Tauri events from the main window, which carry
 *     the current player state and audio features (FFT data) at ~60fps.
 *   - Renders using the same VisualizerCanvas component wired to a local
 *     AudioFeatures ref (no AudioContext in this window — FFT data is
 *     forwarded from the main window over the Tauri event bridge).
 *
 * HALFTONE-TEAM-3: When @halftone/visualizer ships, swap the VisualizerCanvas
 * import for the real engine, feeding it the forwarded FFT bytes via
 * setAudioFeatures(). The current impl uses the existing Canvas2D visualizer.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/animations.css';
import '@halftone/ui/tailwind/theme.css';
import { PipApp } from './components/pip/PipApp';

const rootEl = document.getElementById('pip-root');
if (!rootEl) throw new Error('[pip] #pip-root element not found');

createRoot(rootEl).render(
  <StrictMode>
    <PipApp />
  </StrictMode>,
);
