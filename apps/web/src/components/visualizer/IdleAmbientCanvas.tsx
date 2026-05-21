/**
 * `IdleAmbientCanvas` — mounts the @halftone/visualizer ShaderSceneEngine
 * (which auto-defaults to IdleAmbientScene) into a full-bleed canvas
 * suitable for the Now Playing route.
 *
 * Per DESIGN_MANIFESTO §6, the canvas must paint *something* from frame 1
 * even when there's no audio source connected. The engine guarantees this:
 * `engine.mount()` activates `idle-ambient` before any audio attaches, and
 * `engine.start()` begins the render loop immediately.
 *
 * Once the AudioGraph reports energy above the idle threshold, the engine
 * crossfades to the user's chosen scene (defaults to bars). When audio
 * energy drops back to zero, the engine swaps back to idle-ambient.
 *
 * For the Now Playing surface we wire the AudioGraph features automatically
 * — when audio plays via the existing player chain, the engine reacts. When
 * paused (the common case), the idle ambient field continues to drift.
 *
 * Resize handling is internal to the engine via ResizeObserver. DPR is
 * capped at 2 to prevent runaway GPU cost on retina displays.
 */

import { AudioGraph } from '@halftone/audio';
import { ShaderSceneEngine } from '@halftone/visualizer';
import { useEffect, useRef } from 'react';

export interface IdleAmbientCanvasProps {
  /** Optional album-art URL — palette is extracted from it for the field. */
  artworkUrl?: string;
  /** Class for the wrapper element (typically `absolute inset-0`). */
  className?: string;
}

export function IdleAmbientCanvas({ artworkUrl, className }: IdleAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ShaderSceneEngine | null>(null);

  // Mount the engine once. The engine starts in idle-ambient mode and
  // paints from frame 1 — no audio source required.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ShaderSceneEngine();
    engineRef.current = engine;

    let cancelled = false;
    void engine.mount(canvas).then(() => {
      if (cancelled) return;
      engine.start();
    });

    return () => {
      cancelled = true;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Connect the singleton AudioGraph features. The engine reads from the
  // live AudioFeatures reference; bass+mid+treb above threshold flips it
  // out of idle into the active scene, and back when energy drops.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const graph = AudioGraph.get();
    engine.setFeatures(graph.features);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      graph.tick();
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  // Re-extract palette whenever the album art changes.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !artworkUrl) return;
    void engine.setTrack(artworkUrl);
  }, [artworkUrl]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-testid="idle-ambient-canvas"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
