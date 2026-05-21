/**
 * PiP Visualizer canvas — Canvas2D implementation driving the visualizer in
 * the borderless secondary window.
 *
 * Audio features (FFT / waveform) are forwarded from the main window over
 * Tauri events at ~60fps and stored in `audioFeaturesRef` (mutated in place;
 * no React re-renders per frame).
 *
 * HALFTONE-TEAM-3: Replace the Canvas2D render loop below with a call to the
 * real VisualizerEngine from @halftone/visualizer once that package ships.
 * The audioFeaturesRef.current object matches the AudioFeatures shape from
 * ARCHITECTURE.md §2.1 — drop it straight into engine.setFeatures().
 */
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { PipAudioFeatures, PipPlayerState } from './PipApp';

interface Props {
  playerState: PipPlayerState;
  audioFeaturesRef: RefObject<PipAudioFeatures>;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full, 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

function pseudoNoise(x: number, seed: number): number {
  return (
    Math.sin(x * 1.13 + seed * 12.9) * 0.5 +
    Math.sin(x * 2.37 + seed * 41.7) * 0.3 +
    Math.sin(x * 4.71 + seed * 73.3) * 0.2
  );
}

export function PipVisualizer({ playerState, audioFeaturesRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const { r, g, b } = hexToRgb(playerState.color || '#FF4D2E');

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      phaseRef.current += 0.015;
      const t = phaseRef.current;
      const features = audioFeaturesRef.current;
      const fft = features.fft;
      const waveform = features.waveform;
      const hasData = playerState.isPlaying && fft.length > 0 && features.loudness > 0;
      const breathing = 0.7 + Math.sin(t * 0.38) * 0.18 + Math.sin(t * 0.12) * 0.08;

      switch (playerState.visualizerMode) {
        case 'spectrum':
        case 'webgl-galaxy': {
          // Spectrum bars — 60fps, 72-96 bars, gradient fill
          const bars = hasData ? Math.min(fft.length, 96) : 72;
          const bw = (w / bars) * 0.82;
          const gap = (w / bars) * 0.18;
          for (let i = 0; i < bars; i++) {
            const norm = hasData
              ? fft[i] / 255
              : (Math.abs(Math.sin(t * 2.2 + i * 0.19)) * 0.5 +
                  Math.abs(Math.sin(t * 0.73 + i * 0.06)) * 0.3 +
                  Math.abs(pseudoNoise(i * 0.03, t * 0.5)) * 0.2) *
                breathing;
            const bh = norm * h * 0.72;
            const x = i * (bw + gap);
            const y = h - bh - h * 0.08;
            const grad = ctx.createLinearGradient(x, y, x, h - h * 0.08);
            grad.addColorStop(0, `rgba(${r},${g},${b},0.95)`);
            grad.addColorStop(0.55, `rgba(${r},${g},${b},0.45)`);
            grad.addColorStop(1, `rgba(${r},${g},${b},0.04)`);
            ctx.fillStyle = grad;
            ctx.fillRect(x, y, bw, bh);
            // Cap dot
            ctx.fillStyle = `rgba(${r},${g},${b},0.85)`;
            ctx.fillRect(x, y - 3, bw, 3);
          }
          break;
        }
        case 'waveform':
        case 'webgl-tunnel': {
          // Waveform line
          const len = hasData ? waveform.length : 320;
          const slice = w / len;
          ctx.shadowColor = `rgba(${r},${g},${b},0.5)`;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = `rgba(${r},${g},${b},0.85)`;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 0; i < len; i++) {
            const v = hasData
              ? (waveform[i] - 128) / 128
              : (Math.sin(t * 2.2 + i * 0.065) * 0.18 +
                  Math.sin(t * 0.95 + i * 0.024) * 0.1 +
                  pseudoNoise(i * 0.032, t * 0.5) * 0.055) *
                breathing;
            const y = h / 2 + v * (h / 2.8);
            if (i === 0) ctx.moveTo(0, y);
            else ctx.lineTo(i * slice, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
          break;
        }
        case 'particles': {
          // Particle field — 120 particles orbiting with energy modulation
          const bass = hasData ? features.bass : breathing * 0.6;
          const count = 120;
          for (let i = 0; i < count; i++) {
            const seed = (i * 12.9898) % 1;
            const angle = t * (0.28 + seed * 0.64) + i;
            const dist =
              (0.15 +
                Math.abs(Math.sin(t * 0.48 + i)) * 0.48 +
                pseudoNoise(i * 0.42, t * 0.35) * 0.08) *
              Math.min(w, h) *
              0.5;
            const x = w / 2 + Math.cos(angle) * dist;
            const y = h / 2 + Math.sin(angle) * dist;
            const energy = hasData
              ? fft[i % fft.length] / 255
              : (0.28 +
                  Math.abs(Math.sin(t * 2.0 + i * 0.32)) * 0.32 +
                  pseudoNoise(i * 0.22, t * 0.68) * 0.22) *
                breathing;
            const size = 1.5 + energy * 5 + bass * 2;
            ctx.fillStyle = `rgba(${r},${g},${b},${0.22 + energy * 0.52})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
            if (energy > 0.55) {
              ctx.fillStyle = `rgba(${r},${g},${b},${0.12 * energy})`;
              ctx.beginPath();
              ctx.arc(x, y, size * 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }
        case 'circular': {
          const cx = w / 2;
          const cy = h / 2;
          const baseR = Math.min(w, h) * 0.24;
          const bass = hasData ? features.bass : breathing * 0.55;
          const radius = baseR * (1 + bass * 0.15);
          const bars = hasData ? Math.min(fft.length, 128) : 144;

          // Glowing core
          const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.9);
          coreGrad.addColorStop(0, `rgba(${r},${g},${b},${0.3 * breathing + bass * 0.2})`);
          coreGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2);
          ctx.fill();

          // Bar spikes
          for (let i = 0; i < bars; i++) {
            const angle = (i / bars) * Math.PI * 2 - Math.PI / 2 + t * 0.04;
            const norm = hasData
              ? fft[i] / 255
              : (Math.abs(Math.sin(t * 1.55 + i * 0.28)) * 0.55 +
                  Math.abs(pseudoNoise(i * 0.07, t * 0.65)) * 0.28) *
                breathing;
            const len = norm * baseR * 1.6;
            const alpha = 0.28 + norm * 0.65;
            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
            ctx.lineTo(
              cx + Math.cos(angle) * (radius + len),
              cy + Math.sin(angle) * (radius + len),
            );
            ctx.stroke();
          }
          break;
        }
        default: {
          // Minimal — breathing orb
          const bass = hasData ? features.bass : breathing * 0.55;
          const cx = w / 2;
          const cy = h / 2;
          const rad = Math.min(w, h) * (0.2 + bass * 0.22);
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          grad.addColorStop(0, `rgba(${r},${g},${b},${0.25 + bass * 0.3})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [playerState.visualizerMode, playerState.color, playerState.isPlaying, audioFeaturesRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: 'transparent' }}
    />
  );
}
