/**
 * Scene 5: Raymarched Blob — fragment-shader SDF blob morphing to bass.
 *
 * Single full-screen quad with a raymarched metaball SDF.
 * Bass modulates metaball radii. Treb drives specular highlights.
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
  uniform vec2 uResolution;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  varying vec2 vUv;

  // Smooth minimum for blending metaballs.
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // Sphere SDF.
  float sphere(vec3 p, float r) {
    return length(p) - r;
  }

  // Scene SDF: 6 metaballs orbiting the origin.
  float scene(vec3 p) {
    float bass = uBass;
    float t = uTime;
    float d = 1e10;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float theta = t * (0.4 + fi * 0.1) + fi * 1.0472;
      float phi   = t * (0.3 + fi * 0.07) + fi * 0.5236;
      float r     = 0.4 + fi * 0.05;
      vec3 center = vec3(
        r * sin(phi) * cos(theta),
        r * cos(phi),
        r * sin(phi) * sin(theta)
      );
      float radius = 0.25 + bass * 0.3 + uMid * 0.1 * sin(fi + t);
      d = smin(d, sphere(p - center, radius), 0.4);
    }
    return d;
  }

  vec3 calcNormal(vec3 p) {
    float e = 0.001;
    return normalize(vec3(
      scene(p + vec3(e,0,0)) - scene(p - vec3(e,0,0)),
      scene(p + vec3(0,e,0)) - scene(p - vec3(0,e,0)),
      scene(p + vec3(0,0,e)) - scene(p - vec3(0,0,e))
    ));
  }

  void main() {
    // Aspect-correct UV.
    vec2 uv = vUv * 2.0 - 1.0;
    uv.x *= uResolution.x / uResolution.y;

    // Camera.
    vec3 ro = vec3(0.0, 0.0, 3.0);
    vec3 rd = normalize(vec3(uv, -1.5));

    // Raymarch.
    float t = 0.0;
    float hit = -1.0;
    for (int i = 0; i < 80; i++) {
      vec3 p = ro + rd * t;
      float d = scene(p);
      if (d < 0.002) { hit = t; break; }
      if (t > 8.0) break;
      t += d;
    }

    vec3 col = vec3(0.0);
    if (hit > 0.0) {
      vec3 p = ro + rd * hit;
      vec3 n = calcNormal(p);
      vec3 light = normalize(vec3(1.0, 2.0, 3.0));
      float diff = max(dot(n, light), 0.0);
      float spec = pow(max(dot(reflect(-light, n), -rd), 0.0), 32.0) * uTreb;

      col = mix(uColor1, uColor2, diff) + vec3(spec);
      col = clamp(col, 0.0, 1.0);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

function hexToVec3(hex: string): THREE.Vector3 {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

export class RaymarchedBlobScene implements Scene {
  readonly id = 'raymarched-blob';
  readonly name = 'Blob';

  private _renderer: THREE.WebGLRenderer | null = null;
  private _scene: THREE.Scene | null = null;
  private _camera: THREE.OrthographicCamera | null = null;
  private _material: THREE.ShaderMaterial | null = null;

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

    this._material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uTreb: { value: 0 },
        uResolution: { value: new THREE.Vector2(w, h) },
        uColor1: { value: hexToVec3(ctx.palette.vibrant) },
        uColor2: { value: hexToVec3(ctx.palette.dark) },
      },
      depthTest: false,
      depthWrite: false,
    });

    const geo = new THREE.PlaneGeometry(2, 2);
    this._scene.add(new THREE.Mesh(geo, this._material));
  }

  render(ctx: VisualizerContext): void {
    const r = this._renderer;
    const s = this._scene;
    const cam = this._camera;
    const mat = this._material;
    if (!r || !s || !cam || !mat) return;

    const { width, height, dpr } = ctx.size;
    mat.uniforms.uTime.value = ctx.time.t;
    mat.uniforms.uBass.value = ctx.audio.bass;
    mat.uniforms.uMid.value = ctx.audio.mid;
    mat.uniforms.uTreb.value = ctx.audio.treb;
    mat.uniforms.uResolution.value.set(Math.floor(width * dpr), Math.floor(height * dpr));
    mat.uniforms.uColor1.value = hexToVec3(ctx.palette.vibrant);
    mat.uniforms.uColor2.value = hexToVec3(ctx.palette.dark);

    r.render(s, cam);
  }

  resize(ctx: VisualizerContext): void {
    const { width, height, dpr } = ctx.size;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);
    this._renderer?.setSize(w, h, false);
    this._material?.uniforms.uResolution.value.set(w, h);
  }

  dispose(): void {
    this._material?.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._material = null;
  }
}
