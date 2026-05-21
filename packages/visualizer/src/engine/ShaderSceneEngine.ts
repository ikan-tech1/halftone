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
import { IdleAmbientScene } from '../scenes/idle-ambient.ts';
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
  // Scene 9 — registered last so it does not appear in the scene picker.
  // The engine swaps to it automatically when audio is idle.
  new IdleAmbientScene(),
];

// ─── Idle detection constants ─────────────────────────────────────────────────

/**
 * Energy threshold below which the frame counts as "silent".
 * bass + mid + treb all below this for IDLE_FRAMES_REQUIRED consecutive frames
 * → swap to IdleAmbientScene.
 */
const IDLE_ENERGY_THRESHOLD = 0.05;

/**
 * Consecutive silent frames before we consider audio truly idle.
 * At 60fps this is ~1 second. Prevents flicker on brief pauses.
 */
const IDLE_FRAMES_REQUIRED = 60;

/**
 * Consecutive loud frames before restoring the user's chosen scene.
 * A short burst (one drum hit) should not immediately exit idle.
 */
const ACTIVE_FRAMES_REQUIRED = 6;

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

  // ─── Idle detection ────────────────────────────────────────────────────────
  /** The scene the user last explicitly chose (or 'bars' at startup). */
  private _userScene = 'bars';
  /** Whether we're currently showing the idle scene. */
  private _isIdle = false;
  /** Guard: prevent concurrent _activateScene() calls during reinit. */
  private _reinitPending = false;
  /** Consecutive frames below the idle energy threshold. */
  private _silentFrames = 0;
  /** Consecutive frames above the active threshold (for restoring user scene). */
  private _activeFrames = 0;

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

    // Default scene: idle-ambient. The engine will automatically restore
    // the user's chosen scene when audio energy is detected.
    // Per spec: "make sure the canvas paints SOMETHING from frame 1".
    this._isIdle = true;
    this._userScene = this._reducedMotion ? 'bars' : 'bars';
    await this._activateScene('idle-ambient');
  }

  async setScene(sceneId: string, _blendMs?: number): Promise<void> {
    // In reduced-motion mode, always use bars.
    const targetId = this._reducedMotion ? 'bars' : sceneId;
    // Remember the user's explicit choice so idle detection can restore it.
    if (targetId !== 'idle-ambient') {
      this._userScene = targetId;
    }
    // An explicit setScene() call always switches immediately, even if we are
    // currently in idle mode — this exits idle and shows the requested scene.
    // Idle detection will re-engage if audio remains silent for IDLE_FRAMES_REQUIRED frames.
    if (targetId !== 'idle-ambient') {
      this._isIdle = false;
      this._silentFrames = 0;
    }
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

    // A-5: Check for idle/active transition before rendering.
    this._checkIdleSwitch();

    this._vizCtx = this._buildContext();
    try {
      scene.render(this._vizCtx);
    } catch {
      // Scene render error — switch to bars. Guard against concurrent reinit.
      if (!this._reinitPending) {
        void this._activateScene('bars');
      }
    }
  }

  private async _reinitActive(): Promise<void> {
    if (this._reinitPending) return;
    this._reinitPending = true;
    const id = this._activeScene?.id ?? 'bars';
    this._activeScene = null;
    try {
      await this._activateScene(id);
    } finally {
      this._reinitPending = false;
    }
  }

  /**
   * A-5: Detect audio idle/active transitions and swap scenes accordingly.
   *
   * - If audio energy < IDLE_ENERGY_THRESHOLD for IDLE_FRAMES_REQUIRED frames,
   *   swap to idle-ambient.
   * - If audio energy exceeds threshold for ACTIVE_FRAMES_REQUIRED frames
   *   while we are in idle, restore _userScene with a brief crossfade.
   */
  private _checkIdleSwitch(): void {
    if (this._reinitPending) return;

    const { bass, mid, treb } = this._features;
    const energy = bass + mid + treb;

    if (energy < IDLE_ENERGY_THRESHOLD) {
      this._silentFrames = Math.min(IDLE_FRAMES_REQUIRED + 1, this._silentFrames + 1);
      this._activeFrames = 0;
    } else {
      this._activeFrames = Math.min(ACTIVE_FRAMES_REQUIRED + 1, this._activeFrames + 1);
      this._silentFrames = 0;
    }

    if (!this._isIdle && this._silentFrames >= IDLE_FRAMES_REQUIRED) {
      // Transition → idle.
      this._isIdle = true;
      this._reinitPending = true;
      void this._activateScene('idle-ambient').finally(() => {
        this._reinitPending = false;
      });
    } else if (this._isIdle && this._activeFrames >= ACTIVE_FRAMES_REQUIRED) {
      // Transition → active user scene.
      this._isIdle = false;
      this._silentFrames = 0;
      this._reinitPending = true;
      const target = this._reducedMotion ? 'bars' : this._userScene;
      void this._activateScene(target).finally(() => {
        this._reinitPending = false;
      });
    }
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
