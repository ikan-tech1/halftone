import { useEffect, useRef } from 'react';
import { useAudioAnalyzer } from '../../hooks/useAudioAnalyzer';
import { usePlayerStore } from '../../stores/playerStore';

type Mode = 'waveform' | 'spectrum';

interface MiniVisualizerProps {
  width?: number;
  height?: number;
  color?: string;
  mode?: Mode | 'auto';
  className?: string;
}

export function MiniVisualizer({
  width = 60,
  height = 20,
  color = 'var(--accent-purple)',
  mode = 'auto',
  className,
}: MiniVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { analyser, frequencyData, waveformData } = useAudioAnalyzer();
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  // Auto-pick: when the global viz is spectrum-y, use bars; otherwise waveform.
  const resolvedMode: Mode =
    mode !== 'auto'
      ? mode
      : visualizerMode === 'spectrum' ||
          visualizerMode === 'circular' ||
          visualizerMode === 'particles'
        ? 'spectrum'
        : 'waveform';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resolve CSS variable colors to a concrete value at draw time.
    const resolveColor = (c: string): string => {
      if (!c.startsWith('var(')) return c;
      const name = c.slice(4, -1).trim();
      const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return value || '#a855f7';
    };
    const stroke = resolveColor(color);

    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let phase = 0;

    const draw = (): void => {
      ctx.clearRect(0, 0, width, height);

      if (resolvedMode === 'waveform') {
        let data: Uint8Array | null = null;
        if (analyser && isPlaying) {
          analyser.getByteTimeDomainData(waveformData);
          data = waveformData;
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const step = data ? data.length / width : 1;
        for (let x = 0; x < width; x++) {
          let y: number;
          if (data) {
            const v = data[Math.floor(x * step)] / 128 - 1;
            y = height / 2 + v * (height / 2 - 1);
          } else {
            // Procedural sine when no live data.
            const t = (x / width) * Math.PI * 4 + phase;
            const amp = isPlaying ? 0.55 : 0.25;
            y = height / 2 + Math.sin(t) * (height / 2 - 1) * amp;
          }
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Spectrum bars
        const barCount = Math.floor(width / 3);
        const barWidth = 2;
        const gap = 1;
        let bins: number[] = [];
        if (analyser && isPlaying) {
          analyser.getByteFrequencyData(frequencyData);
          const binSize = Math.floor(frequencyData.length / barCount);
          bins = Array.from({ length: barCount }, (_, i) => {
            let sum = 0;
            for (let j = 0; j < binSize; j++) sum += frequencyData[i * binSize + j];
            return sum / binSize / 255;
          });
        } else {
          bins = Array.from({ length: barCount }, (_, i) => {
            const amp = isPlaying ? 0.45 : 0.18;
            return Math.abs(Math.sin(phase + i * 0.4)) * amp;
          });
        }
        ctx.fillStyle = stroke;
        for (let i = 0; i < barCount; i++) {
          const h = Math.max(1, bins[i] * height);
          const x = i * (barWidth + gap);
          const y = height - h;
          ctx.fillRect(x, y, barWidth, h);
        }
      }

      phase += isPlaying ? 0.06 : 0.02;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [analyser, frequencyData, waveformData, isPlaying, resolvedMode, width, height, color]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
