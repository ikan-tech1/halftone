import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import './styles/halftone.css';
import './styles/index.css';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { router } from './router';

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
