/**
 * Scene 4: Waveform Tunnel — 3D tunnel through a scrolling waveform.
 *
 * TubeGeometry updated each frame from time-domain waveform data.
 * Camera flies forward through the tube.
 */

import * as THREE from 'three';
import type { Scene, VisualizerContext } from '../types.ts';

const TUBE_SEGMENTS = 128;
const TUBE_RADIUS = 0.35;
const TUBE_LENGTH = 6;

function hexToColor(hex: string): THREE.Color {
  return new THREE.Color(Number.parseInt(hex.slice(1), 16));
}

// Custom Curve built from waveform samples.
class WaveformCurve extends THREE.Curve<THREE.Vector3> {
  private _samples: Float32Array;

  constructor(segments: number) {
    super();
    this._samples = new Float32Array(segments).fill(0);
  }

  updateFromWaveform(waveform: Uint8Array, scroll: number): void {
    const n = this._samples.length;
    for (let i = 0; i < n; i++) {
      // Offset index by scroll to simulate forward motion.
      const idx = Math.floor(((i / n + scroll) % 1) * waveform.length);
      const raw = (waveform[idx] ?? 128) - 128;
      this._samples[i] = (raw / 128) * 0.8;
    }
  }

  getPoint(t: number): THREE.Vector3 {
    const n = this._samples.length;
    const idx = Math.floor(t * (n - 1));
    const y = this._samples[Math.min(idx, n - 1)] ?? 0;
    const z = (t - 0.5) * TUBE_LENGTH;
    return new THREE.Vector3(0, y, z);
  }
}

export class WaveformTunnelScene implements Scene {
  readonly id = 'waveform-tunnel';
  readonly name = 'Waveform Tunnel';

  private _renderer: THREE.WebGLRenderer | null = null;
  private _scene: THREE.Scene | null = null;
  private _camera: THREE.PerspectiveCamera | null = null;
  private _tube: THREE.Mesh | null = null;
  private _curve: WaveformCurve | null = null;
  private _material: THREE.MeshBasicMaterial | null = null;
  private _scroll = 0;

  async init(ctx: VisualizerContext): Promise<void> {
    const { width, height, dpr } = ctx.size;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);

    this._renderer = new THREE.WebGLRenderer({
      canvas: ctx.canvas,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this._renderer.setSize(w, h, false);
    this._renderer.setPixelRatio(dpr);

    this._scene = new THREE.Scene();
    this._scene.background = hexToColor(ctx.palette.dark);

    this._camera = new THREE.PerspectiveCamera(90, w / h, 0.01, 20);
    this._camera.position.set(0, 0, 2.5);
    this._camera.lookAt(0, 0, 0);

    this._curve = new WaveformCurve(TUBE_SEGMENTS);
    const geo = new THREE.TubeGeometry(this._curve, TUBE_SEGMENTS, TUBE_RADIUS, 8, false);

    this._material = new THREE.MeshBasicMaterial({
      color: hexToColor(ctx.palette.vibrant),
      side: THREE.BackSide,
      wireframe: false,
    });

    this._tube = new THREE.Mesh(geo, this._material);
    this._scene.add(this._tube);
  }

  render(ctx: VisualizerContext): void {
    const r = this._renderer;
    const s = this._scene;
    const cam = this._camera;
    const curve = this._curve;
    const tube = this._tube;
    const mat = this._material;
    if (!r || !s || !cam || !curve || !tube || !mat) return;

    // Advance scroll speed proportional to loudness.
    this._scroll = (this._scroll + ctx.time.dt * (0.2 + ctx.audio.loudness * 0.4)) % 1;
    curve.updateFromWaveform(ctx.audio.waveform, this._scroll);

    // Rebuild tube geometry from updated curve (cheap for 128 segments).
    const newGeo = new THREE.TubeGeometry(
      curve,
      TUBE_SEGMENTS,
      TUBE_RADIUS + ctx.audio.bass * 0.1,
      8,
      false,
    );
    tube.geometry.dispose();
    tube.geometry = newGeo;

    mat.color = hexToColor(ctx.palette.vibrant);

    r.render(s, cam);
  }

  resize(ctx: VisualizerContext): void {
    const { width, height, dpr } = ctx.size;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);
    this._renderer?.setSize(w, h, false);
    if (this._camera) {
      this._camera.aspect = w / h;
      this._camera.updateProjectionMatrix();
    }
  }

  dispose(): void {
    this._tube?.geometry.dispose();
    this._material?.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._tube = null;
    this._curve = null;
    this._material = null;
  }
}
