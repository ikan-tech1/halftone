/**
 * @halftone/visualizer — butterchurn + Three.js dual-engine visualizer.
 *
 * OWNED BY TEAM 3 — DO NOT EDIT.
 * See BUILD_PLAN.md Team 3 for the full deliverables and acceptance gate.
 *
 * HALFTONE-TEAM-3: Implement VisualizerEngine interface per
 * ARCHITECTURE.md §3 and 03-visualizers.md §6.
 */

export class VisualizerEngine {
  /** HALFTONE-TEAM-3: Implement dual-engine (butterchurn + Three.js) */
  start(_canvas: HTMLCanvasElement): void {
    // Stub — Team 3 implements
  }

  stop(): void {
    // Stub — Team 3 implements
  }

  setScene(_sceneName: string): void {
    // Stub — Team 3 implements
  }
}

export const VISUALIZER_PLACEHOLDER = 'halftone-visualizer-stub-v0';
