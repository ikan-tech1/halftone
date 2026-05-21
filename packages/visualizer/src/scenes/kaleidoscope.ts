/**
 * Scene 2: Kaleidoscope — Three.js shader, FFT-driven.
 *
 * Full-screen fragment shader with kaleidoscope symmetry.
 * FFT data uploaded as a DataTexture (1024-wide R8) each frame.
 * Colour palette from Vibrant.
 */

import * as THREE from 'three';
import type { Scene, VisualizerContext } from '../types.ts';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreb;
  uniform sampler2D uFft;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uSegments;
  varying vec2 vUv;

  vec3 hexToRgb(vec3 c) { return c; }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float len = length(p);
    float angle = atan(p.y, p.x);

    // Kaleidoscope fold.
    float seg = 6.28318530718 / uSegments;
    angle = mod(angle, seg);
    if (angle > seg * 0.5) angle = seg - angle;

    // Fold coordinates.
    vec2 kp = vec2(cos(angle), sin(angle)) * len;

    // Animate with time + bass.
    float rot = uTime * 0.3 + uBass * 0.5;
    float c = cos(rot), s = sin(rot);
    kp = vec2(kp.x * c - kp.y * s, kp.x * s + kp.y * c);

    // Sample FFT at radius for intensity.
    float fftVal = texture2D(uFft, vec2(len, 0.0)).r;

    // Pattern.
    float pattern = sin(kp.x * 8.0 + uTime) * sin(kp.y * 8.0 + uTime * 0.7);
    pattern = pattern * 0.5 + 0.5;
    pattern = pattern + fftVal * 0.4;

    // Colour mix.
    vec3 col = mix(uColor1, uColor2, pattern);
    col += vec3(uTreb * 0.2, uMid * 0.15, uBass * 0.25);
    col = clamp(col, 0.0, 1.0);

    // Vignette.
    col *= 1.0 - len * 0.4;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function hexToVec3(hex: string): THREE.Vector3 {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

export class KaleidoscopeScene implements Scene {
  readonly id = 'kaleidoscope';
  readonly name = 'Kaleidoscope';

  private _renderer: THREE.WebGLRenderer | null = null;
  private _scene: THREE.Scene | null = null;
  private _camera: THREE.OrthographicCamera | null = null;
  private _material: THREE.ShaderMaterial | null = null;
  private _fftTexture: THREE.DataTexture | null = null;
  private _fftData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(1024));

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
    this._camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // 1024-wide FFT texture (R8 format).
    this._fftTexture = new THREE.DataTexture(
      this._fftData,
      1024,
      1,
      THREE.RedFormat,
      THREE.UnsignedByteType,
    );
    this._fftTexture.needsUpdate = true;

    this._material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uTreb: { value: 0 },
        uFft: { value: this._fftTexture },
        uColor1: { value: hexToVec3(ctx.palette.vibrant) },
        uColor2: { value: hexToVec3(ctx.palette.dark) },
        uSegments: { value: ctx.params.segments ?? 8 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const geo = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geo, this._material);
    this._scene.add(mesh);
  }

  render(ctx: VisualizerContext): void {
    const r = this._renderer;
    const s = this._scene;
    const cam = this._camera;
    const mat = this._material;
    const tex = this._fftTexture;
    if (!r || !s || !cam || !mat || !tex) return;

    // Upload FFT data to texture (mutation in place — zero allocation).
    const fft = ctx.audio.fft;
    const len = Math.min(fft.length, 1024);
    for (let i = 0; i < len; i++) {
      this._fftData[i] = fft[i] ?? 0;
    }
    tex.needsUpdate = true;

    mat.uniforms.uTime.value = ctx.time.t;
    mat.uniforms.uBass.value = ctx.audio.bass;
    mat.uniforms.uMid.value = ctx.audio.mid;
    mat.uniforms.uTreb.value = ctx.audio.treb;
    mat.uniforms.uColor1.value = hexToVec3(ctx.palette.vibrant);
    mat.uniforms.uColor2.value = hexToVec3(ctx.palette.dark);
    mat.uniforms.uSegments.value = ctx.params.segments ?? 8;

    r.render(s, cam);
  }

  resize(ctx: VisualizerContext): void {
    const { width, height, dpr } = ctx.size;
    this._renderer?.setSize(Math.floor(width * dpr), Math.floor(height * dpr), false);
  }

  dispose(): void {
    this._fftTexture?.dispose();
    this._material?.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._material = null;
    this._fftTexture = null;
  }
}
