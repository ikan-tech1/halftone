import { useEffect, useRef } from 'react';
import { useAudioAnalyzer } from '../../hooks/useAudioAnalyzer';
import { usePlayerStore } from '../../stores/playerStore';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value;
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 0xff,
    g: (num >> 8) & 0xff,
    b: num & 0xff,
  };
}

// Cheap Perlin-ish 1D noise built from layered sines. Returns ~[-1, 1].
function pseudoNoise(x: number, seed: number): number {
  return (
    Math.sin(x * 1.13 + seed * 12.9) * 0.5 +
    Math.sin(x * 2.37 + seed * 41.7) * 0.3 +
    Math.sin(x * 4.71 + seed * 73.3) * 0.2
  );
}

// Procedural amplitude in [0, 1] for bin `i` at time `t`. Layered sines plus
// drifting envelope so each bar moves with a different character.
function proceduralBin(i: number, t: number, total: number): number {
  const pos = i / Math.max(1, total - 1);
  const a = Math.sin(t * 1.2 + i * 0.18) * 0.5 + 0.5;
  const b = Math.sin(t * 0.7 + i * 0.06 + pseudoNoise(t * 0.3, i) * 2.4) * 0.5 + 0.5;
  const c = Math.abs(Math.sin(t * 2.4 + i * 0.41));
  // Bass-heavy envelope: front bins get more energy.
  const envelope = (1 - pos) ** 1.2 * 0.55 + 0.35;
  // Breathing pulse modulates overall intensity.
  const breathe = 0.6 + Math.sin(t * 0.35) * 0.25 + Math.sin(t * 0.13) * 0.12;
  const mix = a * 0.5 + b * 0.35 + c * 0.15;
  return Math.min(1, mix * envelope * breathe);
}

export function VisualizerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const { analyser, frequencyData, waveformData } = useAudioAnalyzer();

  useEffect(() => {
    if (visualizerMode === 'off') {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      animRef.current = null;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const color = station?.color ?? '#a855f7';
    const { r, g, b } = hexToRgb(color);

    const resize = (): void => {
      // Cap DPR at 2 to prevent runaway GPU cost on 3x/4x retina displays.
      // Matches the cap in packages/visualizer/src/engine/ShaderSceneEngine.ts.
      // Ref: qa/code-review/REPORT.md M-5.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    let phase = 0;
    // Track whether the analyser is actually producing data. CORS-tainted
    // streams give us a valid AnalyserNode that only emits zeros — when that
    // happens we fall back to the procedural animation that runs without an
    // analyser at all.
    let liveStreak = 0;

    const draw = (): void => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      phase += 0.012;
      // Time used by procedural generators. Slower phase = subtler motion.
      const t = phase;

      let hasLiveData = false;
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(frequencyData);
        analyser.getByteTimeDomainData(waveformData);

        // The analyser returns 128-centered byte values for the waveform when
        // there is silence (or when the source is CORS-tainted). Treat the
        // frame as "live" if any frequency bin has energy.
        let total = 0;
        for (let i = 0; i < Math.min(32, frequencyData.length); i++) {
          total += frequencyData[i];
        }
        if (total > 8) {
          liveStreak = Math.min(60, liveStreak + 1);
        } else {
          liveStreak = Math.max(0, liveStreak - 4);
        }
        hasLiveData = liveStreak > 6;
      } else {
        liveStreak = 0;
      }

      // Subtle "breathing" envelope applied to the overall intensity when
      // running on procedural data — makes idle visualizers feel alive.
      const breathing = 0.7 + Math.sin(t * 0.35) * 0.18 + Math.sin(t * 0.11) * 0.08;

      switch (visualizerMode) {
        case 'waveform': {
          // Two stacked sine layers + soft noise. Mirrored for symmetry.
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.6)`;
          ctx.shadowBlur = 24;
          const len = hasLiveData ? waveformData.length : 320;
          const slice = w / len;

          // Primary waveform.
          ctx.beginPath();
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.75)`;
          for (let i = 0; i < len; i++) {
            const v = hasLiveData
              ? (waveformData[i] - 128) / 128
              : (Math.sin(t * 2.1 + i * 0.06) * 0.16 +
                  Math.sin(t * 0.9 + i * 0.022) * 0.1 +
                  pseudoNoise(i * 0.03, t * 0.5) * 0.05) *
                breathing;
            const y = h / 2 + v * (h / 3);
            const x = i * slice;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          if (!hasLiveData) {
            // Echo layer slightly offset for depth.
            ctx.beginPath();
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.28)`;
            for (let i = 0; i < len; i++) {
              const v =
                (Math.sin(t * 1.7 + i * 0.05 + 1.3) * 0.18 + Math.sin(t * 0.6 + i * 0.018) * 0.08) *
                breathing;
              const y = h / 2 + v * (h / 2.5);
              const x = i * slice;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.shadowBlur = 0;
          break;
        }
        case 'spectrum': {
          const bars = hasLiveData ? Math.min(frequencyData.length, 96) : 72;
          const barWidth = (w / bars) * 0.85;
          const gap = (w / bars) * 0.15;
          for (let i = 0; i < bars; i++) {
            const norm = hasLiveData ? frequencyData[i] / 255 : proceduralBin(i, t * 2.2, bars);
            const barHeight = norm * h * 0.7;
            const x = i * (barWidth + gap);
            const y = h - barHeight - h * 0.1;
            const gradient = ctx.createLinearGradient(x, y, x, h - h * 0.1);
            gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
            gradient.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.5)`);
            gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.05)`);
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);

            if (!hasLiveData) {
              // Small "cap" dot on top of each bar — feels like a real EQ.
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
              ctx.fillRect(x, y - 2, barWidth, 2);
            }
          }
          break;
        }
        case 'circular': {
          const cx = w / 2;
          const cy = h / 2;
          const baseRadius = Math.min(w, h) * 0.22;
          const radius = baseRadius * (hasLiveData ? 1 : 0.92 + breathing * 0.15);
          const bars = hasLiveData ? Math.min(frequencyData.length, 128) : 144;

          // Glowing center disc
          if (!hasLiveData) {
            const innerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.95);
            innerGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.35 * breathing})`);
            innerGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
            ctx.fillStyle = innerGrad;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 0.95, 0, Math.PI * 2);
            ctx.fill();
          }

          for (let i = 0; i < bars; i++) {
            const angle = (i / bars) * Math.PI * 2 - Math.PI / 2 + t * 0.05;
            const norm = hasLiveData
              ? frequencyData[i] / 255
              : (Math.abs(Math.sin(t * 1.6 + i * 0.28)) * 0.55 +
                  Math.abs(Math.sin(t * 0.7 + i * 0.11)) * 0.25 +
                  pseudoNoise(i * 0.07, t * 0.6) * 0.2) *
                breathing;
            const len = norm * baseRadius * 1.5;
            const x1 = cx + Math.cos(angle) * radius;
            const y1 = cy + Math.sin(angle) * radius;
            const x2 = cx + Math.cos(angle) * (radius + len);
            const y2 = cy + Math.sin(angle) * (radius + len);
            const alpha = 0.3 + norm * 0.65;
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }

          // Outer ring
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.12 + breathing * 0.1})`;
          ctx.lineWidth = 1;
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();

          // Secondary counter-rotating ring of dots — orbit feel.
          if (!hasLiveData) {
            const orbitDots = 36;
            for (let i = 0; i < orbitDots; i++) {
              const a = (i / orbitDots) * Math.PI * 2 - t * 0.18;
              const orbitR = baseRadius * (1.55 + Math.sin(t * 0.4 + i * 0.3) * 0.1);
              const x = cx + Math.cos(a) * orbitR;
              const y = cy + Math.sin(a) * orbitR;
              const dotAlpha = 0.15 + (Math.sin(t * 1.2 + i * 0.5) * 0.5 + 0.5) * 0.35;
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${dotAlpha})`;
              ctx.beginPath();
              ctx.arc(x, y, 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }
        case 'particles': {
          const particles = 110;
          for (let i = 0; i < particles; i++) {
            const seed = (i * 12.9898) % 1;
            const angle = phase * (0.3 + seed * 0.7) + i;
            const orbitDrift = pseudoNoise(i * 0.4, phase * 0.35);
            const dist =
              (0.18 + Math.abs(Math.sin(phase * 0.5 + i)) * 0.5 + orbitDrift * 0.08) *
              Math.min(w, h) *
              0.5;
            const x = w / 2 + Math.cos(angle) * dist;
            const y = h / 2 + Math.sin(angle) * dist;
            const energy = hasLiveData
              ? frequencyData[i % frequencyData.length] / 255
              : (0.3 +
                  Math.abs(Math.sin(phase * 2 + i * 0.3)) * 0.35 +
                  pseudoNoise(i * 0.21, phase * 0.7) * 0.2) *
                breathing;
            const size = 1 + energy * 5.5;
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.22 + energy * 0.55})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();

            // Soft trail for high-energy particles
            if (energy > 0.55) {
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.15 * energy})`;
              ctx.beginPath();
              ctx.arc(x, y, size * 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }
        case 'minimal': {
          let bass: number;
          if (hasLiveData) {
            let sum = 0;
            const bins = Math.min(8, frequencyData.length);
            for (let i = 0; i < bins; i++) sum += frequencyData[i];
            bass = sum / (bins * 255);
          } else {
            // Multi-layered breathing: two slow oscillators + a small noise term.
            bass =
              0.2 +
              Math.abs(Math.sin(phase * 1.1)) * 0.16 +
              Math.abs(Math.sin(phase * 0.43 + 1.7)) * 0.08 +
              pseudoNoise(0, phase * 0.6) * 0.03;
          }
          const cx = w / 2;
          const cy = h / 2;
          const radius = Math.min(w, h) * (0.18 + bass * 0.22);
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.22 + bass * 0.28})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();

          // Faint outer ripple
          if (!hasLiveData) {
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.08 + bass * 0.1})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 1.6, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        default:
          break;
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [visualizerMode, analyser, frequencyData, waveformData, station?.color, isPlaying]);

  if (visualizerMode === 'off') return null;

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}
