/**
 * @halftone/visualizer — butterchurn + Three.js dual-engine visualizer.
 *
 * Team 3 deliverable per ARCHITECTURE.md §3 and 03-visualizers.md §6.
 *
 * Two concrete engines:
 * - ButterchurnEngine: MilkDrop-style presets via butterchurn
 * - ShaderSceneEngine: 8 branded Three.js / Canvas2D scenes
 *
 * Both implement VisualizerEngine. Both consume AudioFeatures from the shared
 * AudioGraph singleton (never copy bytes; mutate in place).
 */

// Types.
export type {
  AudioFeatures,
  VibrantPalette,
  CanvasSize,
  FrameTime,
  VisualizerContext,
  Scene,
  VisualizerEngine,
} from './types.ts';
export { FALLBACK_PALETTE } from './types.ts';

// Engines.
export { ButterchurnEngine } from './engine/ButterchurnEngine.ts';
export { ShaderSceneEngine } from './engine/ShaderSceneEngine.ts';

// Scenes (for scene picker UI).
export { BarsScene } from './scenes/bars.ts';
export { KaleidoscopeScene } from './scenes/kaleidoscope.ts';
export { ParticlesScene } from './scenes/particles.ts';
export { WaveformTunnelScene } from './scenes/waveform-tunnel.ts';
export { RaymarchedBlobScene } from './scenes/raymarched-blob.ts';
export { GenerativeFluidScene } from './scenes/generative-fluid.ts';
export { KineticLyricTypeScene } from './scenes/kinetic-lyric-type.ts';
export { LiveVjScene } from './scenes/live-vj.ts';
// Scene 9 — not in the scene picker; auto-activated by idle detection.
export { IdleAmbientScene } from './scenes/idle-ambient.ts';

// Palette.
export { extractPalette } from './palette/vibrant.ts';

/** All scene IDs in order, matching the scene picker index. */
export const SCENE_IDS = [
  'bars',
  'kaleidoscope',
  'particles',
  'waveform-tunnel',
  'raymarched-blob',
  'generative-fluid',
  'kinetic-lyric-type',
  'live-vj',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

/** Scene display names for the scene picker UI. */
export const SCENE_NAMES: Record<SceneId, string> = {
  bars: 'Spectrum Bars',
  kaleidoscope: 'Kaleidoscope',
  particles: 'Particles',
  'waveform-tunnel': 'Waveform Tunnel',
  'raymarched-blob': 'Blob',
  'generative-fluid': 'Fluid',
  'kinetic-lyric-type': 'Kinetic Type',
  'live-vj': 'Live VJ',
};
