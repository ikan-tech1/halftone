/**
 * ShaderSceneEngine — Three.js scene driver for branded/custom visuals.
 *
 * Owns a single render loop and a pluggable Scene registry.
 * FFT is uploaded to a 1024-wide DataTexture once per frame; all active
 * scene ShaderMaterials read it.
 *
 * Failure-mode fixes:
 * - #4: pixelRatio capped at 2 via ResizeObserver
 * - #5: webglcontextlost forces reinit of active scene
 */

import { extractPalette } from '../palette/vibrant.ts';
import { BarsScene } from '../scenes/bars.ts';
import { GenerativeFluidScene } from '../scenes/generative-fluid.ts';
import { KaleidoscopeScene } from '../scenes/kaleidoscope.ts';
import { KineticLyricTypeScene } from '../scenes/kinetic-lyric-type.ts';
import { LiveVjScene } from '../scenes/live-vj.ts';
import { ParticlesScene } from '../scenes/particles.ts';
import { RaymarchedBlobScene } from '../scenes/raymarched-blob.ts';
import { WaveformTunnelScene } from '../scenes/waveform-tunnel.ts';
import type {
  AudioFeatures,
  CanvasSize,
  FrameTime,
  Scene,
  VibrantPalette,
  VisualizerContext,
  VisualizerEngine,
} from '../types.ts';
import { FALLBACK_PALETTE } from '../types.ts';

const ALL_SCENES: Scene[] = [
  new BarsScene(),
  new KaleidoscopeScene(),
  new ParticlesScene(),
  new WaveformTunnelScene(),
  new RaymarchedBlobScene(),
  new GenerativeFluidScene(),
  new KineticLyricTypeScene(),
  new LiveVjScene(),
];

/** Null/silence features used before audio attach */
const SILENCE_FEATURES: AudioFeatures = {
  fft: new Uint8Array(1024),
  waveform: new Uint8Array(2048).fill(128),
  bass: 0,
  mid: 0,
  treb: 0,
  loudness: 0,
  beat: false,
  bpm: null,
};

export class ShaderSceneEngine implements VisualizerEngine {
  private _canvas: HTMLCanvasElement | null = null;
  private _scenes: Map<string, Scene> = new Map();
  private _activeScene: Scene | null = null;
  private _features: AudioFeatures = SILENCE_FEATURES;
  private _palette: VibrantPalette = FALLBACK_PALETTE;
  private _params: Record<string, number> = {};
  private _rafId = 0;
  private _started = false;
  private _size: CanvasSize = { width: 0, height: 0, dpr: 1 };
  private _time: FrameTime = { t: 0, dt: 0, frame: 0 };
  private _lastTs = 0;
  private _reducedMotion = false;
  private _ro: ResizeObserver | null = null;
  private _vizCtx: VisualizerContext | null = null;

  constructor() {
    for (const s of ALL_SCENES) {
      this._scenes.set(s.id, s);
    }
    this._reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  /** Supply a live AudioFeatures reference from AudioGraph. */
  setFeatures(features: AudioFeatures): void {
    this._features = features;
  }

  async mount(canvas: HTMLCanvasElement): Promise<void> {
    this._canvas = canvas;

    // Failure-mode #4: cap DPR at 2.
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    this._size = { width: w, height: h, dpr };

    // Failure-mode #5: webglcontextlost.
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      // Reinit active scene.
      void this._reinitActive().then(() => {
        if (this._started) this.start();
      });
    });

    // Failure-mode #4: ResizeObserver.
    this._ro = new ResizeObserver(() => this._handleResize());
    this._ro.observe(canvas);

    // Default scene: bars (also the reduced-motion safe scene).
    await this._activateScene('bars');
  }

  async setScene(sceneId: string, _blendMs?: number): Promise<void> {
    // In reduced-motion mode, always use bars.
    const targetId = this._reducedMotion ? 'bars' : sceneId;
    await this._activateScene(targetId);
  }

  setParams(p: Partial<Record<string, number>>): void {
    Object.assign(this._params, p);
  }

  async setTrack(artUrl: string): Promise<void> {
    this._palette = await extractPalette(artUrl, artUrl);
  }

  start(): void {
    this._started = true;
    if (this._rafId) return;
    this._lastTs = performance.now();

    const loop = (ts: number): void => {
      this._rafId = requestAnimationFrame(loop);

      const dt = Math.min((ts - this._lastTs) / 1000, 0.1);
      this._lastTs = ts;
      this._time = {
        t: this._time.t + dt,
        dt,
        frame: this._time.frame + 1,
      };

      this._tick();
    };

    this._rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this._started = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
  }

  dispose(): void {
    this.stop();
    this._ro?.disconnect();
    this._ro = null;
    for (const scene of this._scenes.values()) {
      try {
        scene.dispose();
      } catch {
        /* ok */
      }
    }
    this._activeScene = null;
    this._canvas = null;
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  private _buildContext(): VisualizerContext {
    return {
      canvas: this._canvas!,
      audio: this._features,
      palette: this._palette,
      size: this._size,
      time: this._time,
      params: this._params,
      reducedMotion: this._reducedMotion,
    };
  }

  private async _activateScene(id: string): Promise<void> {
    const scene = this._scenes.get(id);
    if (!scene || !this._canvas) return;

    // Dispose previous scene.
    if (this._activeScene && this._activeScene !== scene) {
      try {
        this._activeScene.dispose();
      } catch {
        /* ok */
      }
    }

    this._activeScene = scene;
    this._vizCtx = this._buildContext();

    try {
      await scene.init(this._vizCtx);
    } catch {
      // Scene init failed; fall back to bars if not already.
      if (id !== 'bars') {
        await this._activateScene('bars');
      }
    }
  }

  private _tick(): void {
    const scene = this._activeScene;
    if (!scene || !this._canvas) return;

    this._vizCtx = this._buildContext();
    try {
      scene.render(this._vizCtx);
    } catch {
      // Scene render error — switch to bars.
      void this._activateScene('bars');
    }
  }

  private async _reinitActive(): Promise<void> {
    const id = this._activeScene?.id ?? 'bars';
    this._activeScene = null;
    await this._activateScene(id);
  }

  private _handleResize(): void {
    const canvas = this._canvas;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    this._size = { width: w, height: h, dpr };

    if (this._activeScene && this._vizCtx) {
      const ctx = this._buildContext();
      try {
        this._activeScene.resize(ctx);
      } catch {
        /* ok */
      }
    }
  }
}
