import type { ParticleQuality } from '@halftone/state';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useAudioAnalyzer } from '../../hooks/useAudioAnalyzer';
import { usePlayerStore } from '../../stores/playerStore';

type WebGLMode = 'galaxy' | 'tunnel';

const QUALITY_COUNT: Record<ParticleQuality, number> = {
  low: 12000,
  medium: 50000,
  high: 120000,
};

function hexToVec3(hex: string): THREE.Vector3 {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value;
  const num = Number.parseInt(full, 16);
  return new THREE.Vector3(
    ((num >> 16) & 0xff) / 255,
    ((num >> 8) & 0xff) / 255,
    (num & 0xff) / 255,
  );
}

function makeGalaxy(count: number, color: THREE.Vector3): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const baseColors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  const arms = 5;
  const radius = 7;
  const spin = 1.6;
  const randomness = 0.45;

  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.8) * radius;
    const branchAngle = ((i % arms) / arms) * Math.PI * 2;
    const spinAngle = r * spin;

    const rx = (Math.random() - 0.5) * randomness * r;
    const ry = (Math.random() - 0.5) * randomness * r * 0.35;
    const rz = (Math.random() - 0.5) * randomness * r;

    const idx = i * 3;
    positions[idx] = Math.cos(branchAngle + spinAngle) * r + rx;
    positions[idx + 1] = ry;
    positions[idx + 2] = Math.sin(branchAngle + spinAngle) * r + rz;

    // Mix the station accent with a complementary cooler tone toward the edge
    const mix = r / radius;
    baseColors[idx] = color.x * (1 - mix * 0.5) + 0.08 * mix;
    baseColors[idx + 1] = color.y * (1 - mix * 0.4) + 0.1 * mix;
    baseColors[idx + 2] = color.z * (1 - mix * 0.3) + 0.25 * mix;

    seeds[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(baseColors, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  return geometry;
}

function makeTunnel(count: number, color: THREE.Vector3): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const baseColors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  const tunnelLength = 60;
  const tunnelRadius = 4.5;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const z = Math.random() * tunnelLength - tunnelLength * 0.5;
    const wobble = 0.3 + Math.random() * 0.5;
    const r = tunnelRadius * wobble;

    const idx = i * 3;
    positions[idx] = Math.cos(angle) * r;
    positions[idx + 1] = Math.sin(angle) * r;
    positions[idx + 2] = z;

    const depth = (z + tunnelLength / 2) / tunnelLength;
    baseColors[idx] = color.x * (0.4 + depth * 0.6);
    baseColors[idx + 1] = color.y * (0.4 + depth * 0.6);
    baseColors[idx + 2] = color.z * (0.4 + depth * 0.6);

    seeds[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(baseColors, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  return geometry;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vSeed;
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uIdle;  // 0 = live audio, 1 = procedural
  uniform float uBreathe; // slow breathing scalar [0, 1]
  uniform float uMode; // 0 = galaxy, 1 = tunnel
  uniform float uSize;

  // Pseudo noise (cheap, GPU-friendly) so idle motion feels organic.
  float pNoise(float x, float s) {
    return sin(x * 1.13 + s * 12.9) * 0.5
         + sin(x * 2.37 + s * 41.7) * 0.3
         + sin(x * 4.71 + s * 73.3) * 0.2;
  }

  void main() {
    vec3 pos = position;
    vSeed = aSeed;

    if (uMode < 0.5) {
      // Galaxy: rotate slowly and pulse outward with the bass.
      float swirl = (0.08 + aSeed * 0.18) + uIdle * 0.03 * pNoise(aSeed * 5.0, uTime * 0.4);
      float angle = uTime * swirl;
      float c = cos(angle);
      float s = sin(angle);
      vec3 rotated = vec3(c * pos.x - s * pos.z, pos.y, s * pos.x + c * pos.z);
      float radiusFactor = smoothstep(0.0, 1.0, length(rotated.xz) / 7.0);
      float bassPulse = uBass * 0.55 * radiusFactor;
      float idleBreath = uIdle * uBreathe * 0.18 * radiusFactor;
      float pulse = 1.0 + bassPulse + idleBreath;
      pos = rotated * pulse;
      float vWobble = sin(uTime * 1.2 + aSeed * 6.28) * uMid * 0.6;
      // Idle vertical drift so stars feel like they're floating in 3D.
      float idleY = uIdle * (sin(uTime * 0.4 + aSeed * 9.3) * 0.18
                          + pNoise(aSeed * 3.1, uTime * 0.5) * 0.12);
      pos.y += vWobble + idleY;
    } else {
      // Tunnel: ride forward through the cylinder, jitter with treble.
      // Idle: keep moving forward at a stately pace + breathing radius shift.
      float idleSpeed = uIdle * (3.5 + uBreathe * 1.5);
      float speed = 6.0 + uBass * 14.0 + idleSpeed;
      pos.z = mod(pos.z + uTime * speed + 30.0, 60.0) - 30.0;
      float angle = uTime * 0.4 + aSeed * 6.28;
      float bend = 0.4 * uMid + uIdle * 0.18 * uBreathe;
      pos.x += sin(angle) * bend;
      pos.y += cos(angle) * bend;
      float ringPulse = 1.0 + uTreble * 0.25 + uIdle * 0.12 * uBreathe;
      pos.xy *= ringPulse;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizeMod = (1.0 + uBass * 0.6) + uIdle * (0.25 + uBreathe * 0.35);
    gl_PointSize = uSize * sizeMod * (300.0 / -mvPosition.z);

    vec3 col = aColor;
    col += vec3(uBass, uMid, uTreble) * 0.18;
    // Subtle idle color shimmer so stars pulse between accent and complementary hues.
    float shimmer = uIdle * (sin(uTime * 0.6 + aSeed * 12.0) * 0.5 + 0.5);
    col += vec3(0.05, 0.04, 0.12) * shimmer * uBreathe;
    vColor = col;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vSeed;
  uniform float uOpacity;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;
    float alpha = smoothstep(0.5, 0.0, dist);
    gl_FragColor = vec4(vColor, alpha * uOpacity);
  }
`;

interface VisualizerWebGLProps {
  mode: WebGLMode;
}

export function VisualizerWebGL({ mode }: VisualizerWebGLProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const station = usePlayerStore((s) => s.currentStation);
  const quality = usePlayerStore((s) => s.particleQuality);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const { analyser, frequencyData } = useAudioAnalyzer();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(60, width / Math.max(1, height), 0.1, 200);
    camera.position.set(0, mode === 'galaxy' ? 4 : 0, mode === 'galaxy' ? 14 : 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const color = hexToVec3(station?.color ?? '#a855f7');
    const count = QUALITY_COUNT[quality];

    const geometry = mode === 'galaxy' ? makeGalaxy(count, color) : makeTunnel(count, color);

    const uniforms = {
      uTime: { value: 0 },
      uBass: { value: 0 },
      uMid: { value: 0 },
      uTreble: { value: 0 },
      uIdle: { value: 1 },
      uBreathe: { value: 0 },
      uMode: { value: mode === 'galaxy' ? 0 : 1 },
      uSize: { value: mode === 'galaxy' ? 1.4 : 2.2 },
      uOpacity: { value: 0.85 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let raf = 0;
    const clock = new THREE.Clock();

    const handleResize = (): void => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    let liveStreak = 0;
    let bass = 0;
    let mid = 0;
    let treble = 0;

    const animate = (): void => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      uniforms.uTime.value = t;

      let targetBass = 0;
      let targetMid = 0;
      let targetTreble = 0;
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(frequencyData);
        let lowSum = 0;
        let midSum = 0;
        let topSum = 0;
        const len = frequencyData.length;
        const lowEnd = Math.floor(len * 0.06);
        const midEnd = Math.floor(len * 0.35);
        for (let i = 0; i < lowEnd; i++) lowSum += frequencyData[i];
        for (let i = lowEnd; i < midEnd; i++) midSum += frequencyData[i];
        for (let i = midEnd; i < len; i++) topSum += frequencyData[i];
        targetBass = lowSum / (lowEnd * 255 || 1);
        targetMid = midSum / ((midEnd - lowEnd) * 255 || 1);
        targetTreble = topSum / ((len - midEnd) * 255 || 1);
        if (targetBass + targetMid + targetTreble > 0.05) {
          liveStreak = Math.min(60, liveStreak + 1);
        } else {
          liveStreak = Math.max(0, liveStreak - 2);
        }
      } else {
        liveStreak = 0;
      }

      const isIdle = liveStreak < 4;
      // If no live data, fall back to a procedural pulse so the scene breathes.
      if (isIdle) {
        // Layered oscillators so band energies feel non-periodic.
        targetBass =
          0.18 + Math.abs(Math.sin(t * 0.6)) * 0.14 + Math.abs(Math.sin(t * 0.21 + 1.1)) * 0.07;
        targetMid =
          0.15 +
          Math.abs(Math.sin(t * 0.4 + 1.3)) * 0.1 +
          Math.abs(Math.sin(t * 0.13 + 2.0)) * 0.06;
        targetTreble =
          0.1 +
          Math.abs(Math.sin(t * 0.9 + 2.5)) * 0.09 +
          Math.abs(Math.sin(t * 0.31 + 0.6)) * 0.05;
      }

      bass += (targetBass - bass) * 0.18;
      mid += (targetMid - mid) * 0.12;
      treble += (targetTreble - treble) * 0.16;

      uniforms.uBass.value = bass;
      uniforms.uMid.value = mid;
      uniforms.uTreble.value = treble;
      // Smooth transition between live and idle modes.
      const targetIdle = isIdle ? 1 : 0;
      uniforms.uIdle.value += (targetIdle - uniforms.uIdle.value) * 0.06;
      // Slow breathing envelope used by both galaxy and tunnel shaders.
      const breathe = 0.5 + Math.sin(t * 0.35) * 0.3 + Math.sin(t * 0.11 + 1.3) * 0.12;
      uniforms.uBreathe.value = Math.max(0, Math.min(1, breathe));

      if (mode === 'galaxy') {
        // Idle: slightly faster rotation so the galaxy feels alive without audio.
        const idleAccent = uniforms.uIdle.value * 0.025;
        points.rotation.y = t * (0.04 + idleAccent);
        points.rotation.x = Math.sin(t * 0.15) * 0.04 * uniforms.uIdle.value;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [mode, station?.color, quality, analyser, frequencyData, isPlaying]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
