/**
 * @halftone/visualizer — core type contracts.
 *
 * Per 03-visualizers.md §6 and ARCHITECTURE.md §3.
 * The AudioFeatures struct is mutated in place each frame; fields are never
 * reassigned to new objects.
 */

/** Live audio feature data, shared reference from AudioGraph.tick(). */
export interface AudioFeatures {
  /** Frequency domain 0..255, length = fftSize/2. Shared ref; never copied. */
  readonly fft: Uint8Array;
  /** Time-domain waveform 0..255, length = fftSize. Shared ref; never copied. */
  readonly waveform: Uint8Array;
  /** Smoothed bass energy 0..1 (~20–250 Hz) */
  bass: number;
  /** Smoothed mid energy 0..1 (~250–2k Hz) */
  mid: number;
  /** Smoothed treble energy 0..1 (~2k–8k Hz) */
  treb: number;
  /** RMS loudness 0..1 */
  loudness: number;
  /** Edge-triggered beat signal */
  beat: boolean;
  /** Rolling BPM (null until enough data) */
  bpm: number | null;
}

/** Per-track colour palette computed by node-vibrant from album art. */
export interface VibrantPalette {
  vibrant: string;
  muted: string;
  dark: string;
  light: string;
  /** Accent = most saturated swatch (vibrant or muted, whichever is brighter) */
  accent: string;
}

/** Size + DPR info for the active canvas. */
export interface CanvasSize {
  /** CSS width in pixels */
  width: number;
  /** CSS height in pixels */
  height: number;
  /** Device pixel ratio, capped at 2 to limit overdraw — failure-mode #4 */
  dpr: number;
}

/** Per-frame timing state. */
export interface FrameTime {
  /** Absolute time since scene init, in seconds */
  t: number;
  /** Delta since last frame, in seconds */
  dt: number;
  /** Frame counter (integer) */
  frame: number;
}

/**
 * Full context object passed into every Scene.render() / Scene.init() call.
 * Engines build and own this; scenes receive it as a read-only view.
 */
export interface VisualizerContext {
  canvas: HTMLCanvasElement;
  /** Present for WebGL-backed scenes */
  gl?: WebGL2RenderingContext;
  audio: AudioFeatures;
  palette: VibrantPalette;
  size: CanvasSize;
  time: FrameTime;
  /** User-tweakable VJ params, 0..1 keyed by param name */
  params: Record<string, number>;
  /** Whether prefers-reduced-motion is active; scenes must honour this */
  reducedMotion: boolean;
}

/**
 * A Scene is a pluggable visual module.
 * Both ButterchurnEngine and ShaderSceneEngine expose scenes through this
 * interface — each "preset" in butterchurn maps to a Scene, and each Three.js
 * scene graph is also a Scene.
 */
export interface Scene {
  readonly id: string;
  readonly name: string;
  /** Called once before the first render frame. May be async (shader load, etc.). */
  init(ctx: VisualizerContext): Promise<void>;
  /** Called every animation frame. Must be synchronous. */
  render(ctx: VisualizerContext): void;
  /** Called when canvas is resized. */
  resize(ctx: VisualizerContext): void;
  /** Called when the scene is torn down — free GPU resources. */
  dispose(): void;
}

/**
 * VisualizerEngine — the public interface for both Butterchurn and ShaderScene.
 *
 * Mounting binds the engine to a canvas. Only one engine is active at a time
 * (the UI switches via setScene). Both engines share the same AudioFeatures
 * reference — they never copy bytes.
 */
export interface VisualizerEngine {
  /** Bind to a canvas and initialise GL context. */
  mount(canvas: HTMLCanvasElement): Promise<void>;
  /**
   * Switch the active scene/preset.
   * @param sceneId - Scene id string
   * @param blendMs - Crossfade duration in ms (ignored for non-butterchurn)
   */
  setScene(sceneId: string, blendMs?: number): Promise<void>;
  /** Update user-tweakable VJ parameters. */
  setParams(p: Partial<Record<string, number>>): void;
  /** Trigger album-art palette extraction for a new track. */
  setTrack(artUrl: string): Promise<void>;
  /** Start the rAF render loop. */
  start(): void;
  /** Stop the rAF render loop. Does not tear down GL context. */
  stop(): void;
  /** Fully dispose — call on component unmount. */
  dispose(): void;
}

/**
 * Default palette used when album art is unavailable, CORS-tainted, or
 * Vibrant fails to extract enough swatches.
 *
 * House colors only — DESIGN_MANIFESTO §3. The fallback is *Editorial Riso*,
 * never Tailwind indigo on Tailwind grey on Tailwind white. Risograph Orange
 * accent, Press Black ink, Newsprint paper, Mustard Ochre muted.
 */
export const FALLBACK_PALETTE: VibrantPalette = {
  vibrant: '#FF4D2E', // Risograph Orange
  muted: '#E2A93B', // Mustard Ochre
  dark: '#0B0A07', // Press Black
  light: '#F4EFE6', // Newsprint
  accent: '#FF4D2E',
};
