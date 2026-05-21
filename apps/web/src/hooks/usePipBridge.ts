/**
 * usePipBridge — forwards player state and audio features to the PiP window
 * via Tauri events at ~60fps.
 *
 * Only active when running inside Tauri AND a PiP window is open.
 * In the browser/PWA build this hook is a no-op.
 *
 * Events emitted to the PiP window:
 *   pip-player-state  — throttled to ~10fps (state changes are rare)
 *   pip-audio-features — at requestAnimationFrame rate (~60fps)
 */
import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../stores/playerStore';

function isTauriEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.__TAURI__ || w.__TAURI_INTERNALS__);
}

export function usePipBridge(): void {
  const currentStation = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const analyser = usePlayerStore((s) => s.analyser);

  // Typed arrays for FFT / waveform reads — allocated once
  const fftRef = useRef<Uint8Array>(new Uint8Array(256));
  const waveRef = useRef<Uint8Array>(new Uint8Array(256));
  const animRef = useRef<number | null>(null);
  const emitRef = useRef<((channel: string, payload: unknown) => Promise<void>) | null>(null);

  // Lazy-load the Tauri event emitter once
  useEffect(() => {
    if (!isTauriEnv()) return;
    import('@tauri-apps/api/event').then(({ emit }) => {
      emitRef.current = emit;
    });
  }, []);

  // Emit player state whenever it changes (rare — no rAF needed)
  useEffect(() => {
    if (!isTauriEnv() || !emitRef.current) return;
    const payload = {
      title: currentStation?.name ?? '',
      artist: currentStation?.genre ?? '',
      artworkUrl: currentStation?.icon ?? '',
      isPlaying,
      visualizerMode,
      color: currentStation?.color ?? '#FF4D2E',
    };
    emitRef.current('pip-player-state', payload).catch(() => {});
  }, [currentStation, isPlaying, visualizerMode]);

  // Emit audio features at rAF rate (~60fps) only when playing
  useEffect(() => {
    if (!isTauriEnv()) return;
    if (!analyser || !isPlaying) return;

    const fftBuf = fftRef.current;
    const waveBuf = waveRef.current;

    if (fftBuf.length !== analyser.frequencyBinCount) {
      fftRef.current = new Uint8Array(analyser.frequencyBinCount);
      waveRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    let frameCount = 0;

    const loop = () => {
      animRef.current = requestAnimationFrame(loop);
      frameCount++;

      if (!emitRef.current) return;
      analyser.getByteFrequencyData(fftRef.current as Uint8Array<ArrayBuffer>);
      analyser.getByteTimeDomainData(waveRef.current as Uint8Array<ArrayBuffer>);

      // Compute 3-band RMS
      const bins = fftRef.current;
      const total = bins.length;
      const bassEnd = Math.floor(total * 0.08);
      const midEnd = Math.floor(total * 0.4);

      let bassSum = 0;
      let midSum = 0;
      let trebSum = 0;
      for (let i = 0; i < bassEnd; i++) bassSum += bins[i] / 255;
      for (let i = bassEnd; i < midEnd; i++) midSum += bins[i] / 255;
      for (let i = midEnd; i < total; i++) trebSum += bins[i] / 255;
      const bass = bassSum / bassEnd;
      const mid = midSum / (midEnd - bassEnd);
      const treb = trebSum / (total - midEnd);
      const loudness = bass * 0.5 + mid * 0.3 + treb * 0.2;

      // Throttle: send audio features every 2nd frame (~30fps) to keep
      // the IPC channel lean; the PiP rAF runs at its own 60fps anyway.
      if (frameCount % 2 === 0) {
        emitRef
          .current('pip-audio-features', {
            fft: Array.from(fftRef.current as Uint8Array),
            waveform: Array.from(waveRef.current as Uint8Array),
            bass,
            mid,
            treb,
            loudness,
          })
          .catch(() => {});
      }
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [analyser, isPlaying]);
}
