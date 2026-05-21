/**
 * Scene 3: Particles — GPU instanced particle field reacting to bass/mid/treb.
 *
 * Uses THREE.InstancedMesh of 10k square points.
 * Bass = radial explosion force. Mid = swirl. Treb = sparkle brightness.
 */

import * as THREE from 'three';
import type { Scene, VisualizerContext } from '../types.ts';

const PARTICLE_COUNT = 10_000;

const VERT = /* glsl */ `
  attribute float instanceId;
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreb;
  varying float vBrightness;

  // A simple deterministic "random" from float seed.
  float rand(float n) {
    return fract(sin(n * 127.1 + 311.7) * 43758.5453);
  }

  void main() {
    float id = float(gl_InstanceID);
    float r = rand(id) * 2.0 - 1.0;
    float theta = rand(id + 0.5) * 6.28318;
    float phi = rand(id + 1.0) * 3.14159;

    float radius = 0.3 + rand(id + 2.0) * 0.7;
    float speed = 0.5 + rand(id + 3.0) * 0.5;

    float t = uTime * speed;

    // Base orbit.
    float x = radius * sin(phi) * cos(theta + t * 0.5);
    float y = radius * cos(phi);
    float z = radius * sin(phi) * sin(theta + t * 0.5);

    // Bass: radial push.
    float bassForce = uBass * 0.6;
    x += x * bassForce;
    y += y * bassForce;
    z += z * bassForce;

    // Mid: swirl on x/z plane.
    float swirl = uMid * 0.4;
    float nx = x * cos(swirl) - z * sin(swirl);
    float nz = x * sin(swirl) + z * cos(swirl);
    x = nx;
    z = nz;

    // Treb: sparkle brightness.
    vBrightness = 0.3 + uTreb * 0.7 * rand(id + uTime * 0.1);

    vec4 worldPos = instanceMatrix * vec4(x, y, z, 1.0);
    vec4 mvPos = modelViewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.0 + uTreb * 3.0) * (1.0 / -mvPos.z);
  }
`;

const FRAG = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  varying float vBrightness;

  void main() {
    // Soft circle point.
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    gl_FragColor = vec4(uColor * vBrightness, (1.0 - r) * 0.8);
  }
`;

function hexToVec3(hex: string): THREE.Vector3 {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

export class ParticlesScene implements Scene {
  readonly id = 'particles';
  readonly name = 'Particles';

  private _renderer: THREE.WebGLRenderer | null = null;
  private _scene: THREE.Scene | null = null;
  private _camera: THREE.PerspectiveCamera | null = null;
  private _material: THREE.ShaderMaterial | null = null;
  private _mesh: THREE.InstancedMesh | null = null;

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
    this._camera = new THREE.PerspectiveCamera(60, w / h, 0.01, 10);
    this._camera.position.z = 2;

    this._material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uTreb: { value: 0 },
        uColor: { value: hexToVec3(ctx.palette.vibrant) },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // InstancedMesh with dummy geometry (points driven by vertex shader).
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
    this._mesh = new THREE.InstancedMesh(geo, this._material, PARTICLE_COUNT);
    // Identity transforms — positions are computed in vertex shader.
    const identity = new THREE.Matrix4();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this._mesh.setMatrixAt(i, identity);
    }
    this._mesh.instanceMatrix.needsUpdate = true;
    this._scene.add(this._mesh);
  }

  render(ctx: VisualizerContext): void {
    const r = this._renderer;
    const s = this._scene;
    const cam = this._camera;
    const mat = this._material;
    if (!r || !s || !cam || !mat) return;

    mat.uniforms.uTime.value = ctx.time.t;
    mat.uniforms.uBass.value = ctx.audio.bass;
    mat.uniforms.uMid.value = ctx.audio.mid;
    mat.uniforms.uTreb.value = ctx.audio.treb;
    mat.uniforms.uColor.value = hexToVec3(ctx.palette.vibrant);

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
    this._material?.dispose();
    this._mesh?.geometry.dispose();
    this._renderer?.dispose();
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._material = null;
    this._mesh = null;
  }
}
