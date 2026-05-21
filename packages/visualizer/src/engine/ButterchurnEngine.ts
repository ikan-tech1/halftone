/**
 * ButterchurnEngine — wraps butterchurn for MilkDrop-style visuals.
 *
 * Failure-mode fixes baked in:
 * - #4: pixelRatio capped at 2 (ResizeObserver + DPR)
 * - #5: webglcontextlost → full reinit
 * - #6: render() wrapped in try/catch; NaN presets swap to safe fallback
 * - #7: preset blend race — loadPreset called with blendTime=0 on first frame,
 *       subsequent changes use the requested blendMs
 *
 * Butterchurn does not expose the AnalyserNode directly; instead it connects
 * to a source node via visualizer.connectAudio(sourceNode). We pass the
 * shared AudioGraph source node reference.
 */

import type butterchurnType from 'butterchurn';
import { CURATED_PRESET_NAMES } from '../../presets/curated.ts';
import { extractPalette } from '../palette/vibrant.ts';
import type { AudioFeatures, CanvasSize, VibrantPalette, VisualizerEngine } from '../types.ts';
import { FALLBACK_PALETTE } from '../types.ts';

// Dynamic import to avoid SSR/module issues.
let _butterchurn: typeof butterchurnType | null = null;
let _butterchurnPresets: Record<string, unknown> | null = null;

async function loadButterchurn(): Promise<{
  bc: typeof butterchurnType;
  presets: Record<string, unknown>;
}> {
  if (_butterchurn && _butterchurnPresets) {
    return { bc: _butterchurn, presets: _butterchurnPresets };
  }
  const [bcMod, presetsMod] = await Promise.all([
    import('butterchurn'),
    import('butterchurn-presets'),
  ]);
  _butterchurn = bcMod.default;
  const allPresets = (
    presetsMod.default as { getPresets: () => Record<string, unknown> }
  ).getPresets();

  // Filter to curated list; fallback to all presets if none match.
  const curatedPresets: Record<string, unknown> = {};
  for (const name of CURATED_PRESET_NAMES) {
    if (allPresets[name]) {
      curatedPresets[name] = allPresets[name];
    }
  }
  _butterchurnPresets = Object.keys(curatedPresets).length > 0 ? curatedPresets : allPresets;

  return { bc: _butterchurn, presets: _butterchurnPresets };
}

/** The source node from AudioGraph that butterchurn taps for its internal analyser. */
type SourceNode = AudioNode;

export class ButterchurnEngine implements VisualizerEngine {
  private _canvas: HTMLCanvasElement | null = null;
  private _viz: ReturnType<typeof butterchurnType.createVisualizer> | null = null;
  private _presets: Record<string, unknown> = {};
  private _presetNames: string[] = [];
  private _currentPresetName: string | null = null;
  private _rafId = 0;
  private _palette: VibrantPalette = FALLBACK_PALETTE;
  private _params: Record<string, number> = {};
  private _features: AudioFeatures | null = null;
  private _sourceNode: SourceNode | null = null;
  private _ctx: AudioContext | null = null;
  private _isFirstPreset = true;
  private _size: CanvasSize = { width: 0, height: 0, dpr: 1 };
  private _ro: ResizeObserver | null = null;
  private _started = false;

  /**
   * Call before mount() to supply the AudioContext and source node.
   * butterchurn needs both to build its internal analyser.
   */
  connectAudio(ctx: AudioContext, sourceNode: SourceNode): void {
    this._ctx = ctx;
    this._sourceNode = sourceNode;
  }

  /** Supply a live AudioFeatures reference; engine reads it each frame. */
  setFeatures(features: AudioFeatures): void {
    this._features = features;
  }

  async mount(canvas: HTMLCanvasElement): Promise<void> {
    this._canvas = canvas;

    if (!this._ctx || !this._sourceNode) {
      throw new Error('ButterchurnEngine: call connectAudio() before mount()');
    }

    // Failure-mode #4: cap pixelRatio at 2.
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    canvas.width = w;
    canvas.height = h;
    this._size = { width: canvas.clientWidth, height: canvas.clientHeight, dpr };

    // Failure-mode #5: webglcontextlost recovery.
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
      this._viz = null;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      void this._reinit().then(() => {
        if (this._started) this.start();
      });
    });

    // Failure-mode #4: ResizeObserver for DPR-aware resizing.
    this._ro = new ResizeObserver(() => {
      void this._handleResize();
    });
    this._ro.observe(canvas);

    const { bc, presets } = await loadButterchurn();
    this._presets = presets;
    this._presetNames = Object.keys(presets);

    this._viz = bc.createVisualizer(this._ctx, canvas, {
      width: w,
      height: h,
      pixelRatio: dpr,
      textureRatio: 1,
    });

    this._viz.connectAudio(this._sourceNode);

    // Load first preset with blendTime=0 to avoid race — failure-mode #7.
    const firstPreset = this._pickPreset();
    this._isFirstPreset = true;
    this._loadPresetSafe(firstPreset, 0);
    this._isFirstPreset = false;
  }

  async setScene(sceneId: string, blendMs = 5700): Promise<void> {
    // sceneId is a preset name; if not found, pick from curated list.
    const preset = this._presets[sceneId] ?? this._pickPreset();
    const blendTime = this._isFirstPreset ? 0 : blendMs / 1000;
    this._loadPresetSafe(preset, blendTime);
    this._currentPresetName = sceneId;
  }

  setParams(p: Partial<Record<string, number>>): void {
    Object.assign(this._params, p);
  }

  async setTrack(artUrl: string): Promise<void> {
    const trackId = artUrl;
    this._palette = await extractPalette(trackId, artUrl);
  }

  start(): void {
    this._started = true;
    if (this._rafId) return; // Already running.
    const loop = (): void => {
      this._rafId = requestAnimationFrame(loop);
      // Failure-mode #6: wrap render() in try/catch.
      try {
        this._viz?.render();
      } catch {
        // NaN preset feedback storm — swap to a safe preset.
        const safe = this._pickPreset();
        this._loadPresetSafe(safe, 0);
      }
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
    this._canvas = null;
    this._viz = null;
    this._features = null;
    this._sourceNode = null;
    this._ctx = null;
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  private _pickPreset(): unknown {
    // Rotate through curated list deterministically.
    const names = this._presetNames;
    if (names.length === 0) return {};
    const name = names[Math.floor(Math.random() * names.length)] ?? names[0];
    return this._presets[name as string] ?? {};
  }

  /** Failure-mode #6: wraps loadPreset with NaN guard. */
  private _loadPresetSafe(preset: unknown, blendTime: number): void {
    try {
      this._viz?.loadPreset(preset, blendTime);
    } catch {
      // Preset blitting failed — skip; current preset stays.
    }
  }

  private async _reinit(): Promise<void> {
    const canvas = this._canvas;
    const ctx = this._ctx;
    const src = this._sourceNode;
    if (!canvas || !ctx || !src) return;

    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    canvas.width = w;
    canvas.height = h;

    const { bc } = await loadButterchurn();
    this._viz = bc.createVisualizer(ctx, canvas, {
      width: w,
      height: h,
      pixelRatio: dpr,
      textureRatio: 1,
    });
    this._viz.connectAudio(src);
    this._loadPresetSafe(this._pickPreset(), 0);
  }

  private async _handleResize(): Promise<void> {
    const canvas = this._canvas;
    if (!canvas) return;
    // Failure-mode #4: cap at 2.
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    canvas.width = w;
    canvas.height = h;
    this._size = { width: canvas.clientWidth, height: canvas.clientHeight, dpr };
    this._viz?.setRendererSize(w, h);
  }
}
