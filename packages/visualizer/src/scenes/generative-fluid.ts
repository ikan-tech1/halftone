/**
 * Scene 6: Generative Fluid — GPU fluid sim with FFT energy injection.
 *
 * Two-pass ping-pong: advection + diffusion in a fragment shader.
 * Beat events inject impulse into the velocity field.
 * Renders the colour field as a full-screen quad.
 */

import * as THREE from 'three';
import type { Scene, VisualizerContext } from '../types.ts';

const SIM_W = 256;
const SIM_H = 256;

const ADVECT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const ADVECT_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uState;
  uniform float uDt;
  uniform float uDissipation;
  uniform vec2 uImpulsePos;
  uniform float uImpulseStrength;
  varying vec2 vUv;

  void main() {
    vec2 vel = texture2D(uState, vUv).rg;
    // Advect: sample from upstream position.
    vec2 pos = vUv - vel * uDt;
    vec4 advected = texture2D(uState, pos) * uDissipation;

    // Impulse: add velocity blob on beat.
    float d = distance(vUv, uImpulsePos);
    float impulse = uImpulseStrength * exp(-d * d * 200.0);
    advected.rg += vec2(impulse, impulse * 0.5);
    advected.ba += vec2(impulse * 0.8, impulse * 0.6);

    gl_FragColor = clamp(advected, 0.0, 1.0);
  }
`;

const DISPLAY_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uState;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  varying vec2 vUv;

  void main() {
    vec4 s = texture2D(uState, vUv);
    float energy = length(s.rg) + s.b * 0.5;
    vec3 col = mix(uColor1, uColor2, clamp(energy, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function hexToVec3(hex: string): THREE.Vector3 {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

export class GenerativeFluidScene implements Scene {
  readonly id = 'generative-fluid';
  readonly name = 'Fluid';

  private _renderer: THREE.WebGLRenderer | null = null;
  private _displayScene: THREE.Scene | null = null;
  private _simScene: THREE.Scene | null = null;
  private _camera: THREE.OrthographicCamera | null = null;
  private _rtA: THREE.WebGLRenderTarget | null = null;
  private _rtB: THREE.WebGLRenderTarget | null = null;
  private _simMaterial: THREE.ShaderMaterial | null = null;
  private _displayMaterial: THREE.ShaderMaterial | null = null;
  private _impulseStrength = 0;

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

    this._camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Ping-pong render targets.
    const rtOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
    };
    this._rtA = new THREE.WebGLRenderTarget(SIM_W, SIM_H, rtOpts);
    this._rtB = new THREE.WebGLRenderTarget(SIM_W, SIM_H, rtOpts);

    const geo = new THREE.PlaneGeometry(2, 2);

    // Simulation pass.
    this._simMaterial = new THREE.ShaderMaterial({
      vertexShader: ADVECT_VERT,
      fragmentShader: ADVECT_FRAG,
      uniforms: {
        uState: { value: this._rtA.texture },
        uDt: { value: 0.016 },
        uDissipation: { value: 0.98 },
        uImpulsePos: { value: new THREE.Vector2(0.5, 0.5) },
        uImpulseStrength: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this._simScene = new THREE.Scene();
    this._simScene.add(new THREE.Mesh(geo, this._simMaterial));

    // Display pass.
    this._displayMaterial = new THREE.ShaderMaterial({
      vertexShader: ADVECT_VERT,
      fragmentShader: DISPLAY_FRAG,
      uniforms: {
        uState: { value: this._rtA.texture },
        uColor1: { value: hexToVec3(ctx.palette.dark) },
        uColor2: { value: hexToVec3(ctx.palette.vibrant) },
      },
      depthTest: false,
      depthWrite: false,
    });

    this._displayScene = new THREE.Scene();
    this._displayScene.add(new THREE.Mesh(geo, this._displayMaterial));
  }

  render(ctx: VisualizerContext): void {
    const r = this._renderer;
    const simScene = this._simScene;
    const displayScene = this._displayScene;
    const cam = this._camera;
    const simMat = this._simMaterial;
    const displayMat = this._displayMaterial;
    const rtA = this._rtA;
    const rtB = this._rtB;
    if (!r || !simScene || !displayScene || !cam || !simMat || !displayMat || !rtA || !rtB) return;

    // Beat impulse.
    if (ctx.audio.beat) {
      this._impulseStrength = 0.5 + ctx.audio.bass * 0.5;
    } else {
      this._impulseStrength *= 0.85;
    }

    simMat.uniforms.uState.value = rtA.texture;
    simMat.uniforms.uDt.value = Math.min(ctx.time.dt, 0.033);
    simMat.uniforms.uImpulseStrength.value = this._impulseStrength;
    simMat.uniforms.uImpulsePos.value.set(0.3 + ctx.audio.bass * 0.4, 0.3 + ctx.audio.mid * 0.4);

    // Sim pass → rtB.
    r.setRenderTarget(rtB);
    r.render(simScene, cam);

    // Display pass → screen.
    displayMat.uniforms.uState.value = rtB.texture;
    displayMat.uniforms.uColor1.value = hexToVec3(ctx.palette.dark);
    displayMat.uniforms.uColor2.value = hexToVec3(ctx.palette.vibrant);
    r.setRenderTarget(null);
    r.render(displayScene, cam);

    // Swap ping-pong.
    [this._rtA, this._rtB] = [rtB, rtA];
  }

  resize(ctx: VisualizerContext): void {
    const { width, height, dpr } = ctx.size;
    this._renderer?.setSize(Math.floor(width * dpr), Math.floor(height * dpr), false);
  }

  dispose(): void {
    this._rtA?.dispose();
    this._rtB?.dispose();
    this._simMaterial?.dispose();
    this._displayMaterial?.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._simScene = null;
    this._displayScene = null;
    this._camera = null;
    this._rtA = null;
    this._rtB = null;
    this._simMaterial = null;
    this._displayMaterial = null;
  }
}
