/**
 * useAudioAnalyzer — reads live audio features from the shared AudioGraph singleton.
 *
 * A-2 / H-2 fix: previously allocated new Uint8Arrays on every `analyser` identity
 * change (causing GC pressure) and read from the store's per-component analyser node.
 * Now:
 *   - Returns the shared `AudioGraph.get().features` reference (the same object
 *     mutated in place each frame by AudioGraph.tick()).
 *   - Exposes a stable `analyser` (the graph's single AnalyserNode) for legacy
 *     consumers that call getByteFrequencyData() / getByteTimeDomainData() directly.
 *   - The returned `frequencyData` / `waveformData` are pre-allocated refs that
 *     point into the same underlying ArrayBuffer as `features.fft` / `features.waveform`.
 *
 * Consumers MUST call `graph.tick()` once per animation frame before reading
 * features (the rAF loop in VisualizerCanvas and VizDemo already do this).
 */

import { AudioGraph } from '@halftone/audio';
import { useRef } from 'react';

export interface AudioAnalyzerHandle {
  /** The shared AnalyserNode for legacy direct-call consumers. */
  analyser: AnalyserNode | null;
  /**
   * Pre-allocated frequency data array. This is the SAME Uint8Array as
   * AudioGraph.get().features.fft — mutated in place each tick(). Never copied.
   * Use this in rAF loops; do not store as state.
   */
  frequencyData: Uint8Array<ArrayBuffer>;
  /**
   * Pre-allocated waveform data array. SAME as AudioGraph.get().features.waveform.
   * Mutated in place each tick(). Never copied.
   */
  waveformData: Uint8Array<ArrayBuffer>;
}

export function useAudioAnalyzer(): AudioAnalyzerHandle {
  // Access the singleton lazily — safe to call outside of render (no hooks-rules issue)
  // because AudioGraph.get() is a plain class static, not a hook.
  const handleRef = useRef<AudioAnalyzerHandle | null>(null);

  if (!handleRef.current) {
    // Try to access AudioGraph; if the Web Audio API is unavailable (SSR / tests
    // without the global mock), fall back to null analyser + empty arrays.
    try {
      const graph = AudioGraph.get();
      handleRef.current = {
        analyser: graph.analyser,
        // features.fft and features.waveform are pre-allocated Uint8Arrays backed
        // by regular ArrayBuffer (created in AudioGraph constructor). Cast is safe.
        frequencyData: graph.features.fft as Uint8Array<ArrayBuffer>,
        waveformData: graph.features.waveform as Uint8Array<ArrayBuffer>,
      };
    } catch {
      // Web Audio API unavailable (SSR, headless without mock).
      handleRef.current = {
        analyser: null,
        frequencyData: new Uint8Array(new ArrayBuffer(512)),
        waveformData: new Uint8Array(new ArrayBuffer(1024)),
      };
    }
  }

  return handleRef.current;
}
