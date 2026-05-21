import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
// CSS load order matters for Tailwind v4:
//   1. `animations.css` does `@import "tailwindcss"` so the engine is wired
//      and the project can use utility classes anywhere.
//   2. `@halftone/ui/tailwind/theme.css` then extends Tailwind's @theme with
//      the eight house colors, role tokens, motion, and type scale.
// Local additions (keyframes, helpers) live in animations.css alongside the
// Tailwind import — no token overrides allowed there.
import './styles/animations.css';
import '@halftone/ui/tailwind/theme.css';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { router } from './router';

// Boot the app on the Newsprint canvas by default. Other canvases (Press
// Black, Bruise, Adaptive) are set by user preference or per-track palette.
if (typeof document !== 'undefined') {
  const html = document.documentElement;
  if (!html.dataset.canvas) html.dataset.canvas = 'newsprint';
}

// Patch the global Audio constructor so every <audio> element Howler creates
// has crossOrigin set BEFORE its src is assigned. This is required for the
// Web Audio API AnalyserNode to receive real frequency data instead of zeroes
// from a CORS-tainted element. A `window.__corsAudio` flag lets the player
// fall back to non-CORS mode when a stream rejects the preflight.
interface CorsToggle {
  __corsAudio?: boolean;
  __audioPatched?: boolean;
}
const flag = window as unknown as CorsToggle;
if (!flag.__audioPatched) {
  flag.__corsAudio = true;
  const OriginalAudio = window.Audio;
  const PatchedAudio = ((src?: string) => {
    const audio = new OriginalAudio(src);
    if (flag.__corsAudio) {
      try {
        audio.crossOrigin = 'anonymous';
      } catch {
        // ignore
      }
    }
    return audio;
  }) as unknown as typeof window.Audio;
  PatchedAudio.prototype = OriginalAudio.prototype;
  Object.setPrototypeOf(PatchedAudio, OriginalAudio);
  window.Audio = PatchedAudio;
  flag.__audioPatched = true;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
);
