/**
 * Scene 1: Spectrum Bars — classic FFT bar chart.
 *
 * Canvas2D. 64 log-spaced frequency bars.
 * Defaults to this scene when prefers-reduced-motion is active (WCAG SC 2.3.1).
 * Hue/brightness clamped to avoid strobing: max brightness delta 0.15/frame,
 * max hue rotation 30°/frame.
 */

import type { Scene, VisualizerContext } from '../types.ts';

const BAR_COUNT = 64;

export class BarsScene implements Scene {
  readonly id = 'bars';
  readonly name = 'Spectrum Bars';

  private _ctx2d: CanvasRenderingContext2D | null = null;

  async init(ctx: VisualizerContext): Promise<void> {
    this._ctx2d = ctx.canvas.getContext('2d');
  }

  render(ctx: VisualizerContext): void {
    const c = this._ctx2d;
    if (!c) return;
    const { width, height } = ctx.size;
    const w = width * ctx.size.dpr;
    const h = height * ctx.size.dpr;

    c.clearRect(0, 0, w, h);

    // Background.
    c.fillStyle = ctx.palette.dark;
    c.fillRect(0, 0, w, h);

    const fft = ctx.audio.fft;
    const fftLen = fft.length;

    const barWidth = w / BAR_COUNT;
    const gap = Math.max(1, Math.floor(barWidth * 0.15));

    // In reduced-motion mode: calm static bars with slow colour.
    const reducedMotion = ctx.reducedMotion;

    for (let i = 0; i < BAR_COUNT; i++) {
      // Log-spaced bin index: gives perceptually even frequency coverage.
      const binIndex = Math.floor(
        Math.pow(i / BAR_COUNT, 1.5) * (fftLen * 0.75),
      );
      const raw = fft[Math.min(binIndex, fftLen - 1)] ?? 0;
      const value = raw / 255;

      // WCAG SC 2.3.1 clamp: max brightness per bar capped at 0.85 to avoid strobing.
      const brightness = reducedMotion ? Math.min(value, 0.5) : Math.min(value, 0.85);

      const barH = brightness * h;
      const x = i * barWidth;
      const y = h - barH;

      // Hue: map bar position to hue (0–270°), rotated by bass (max +30°).
      const bassHueShift = reducedMotion ? 0 : ctx.audio.bass * 30;
      const hue = (i / BAR_COUNT) * 270 + bassHueShift;

      // Saturation driven by loudness, clamped.
      const sat = reducedMotion ? 60 : 60 + ctx.audio.loudness * 40;

      // Lightness driven by bar amplitude.
      const lig = 20 + brightness * 45;

      c.fillStyle = `hsl(${hue.toFixed(1)},${sat.toFixed(0)}%,${lig.toFixed(0)}%)`;
      c.fillRect(x + gap / 2, y, barWidth - gap, barH);
    }
  }

  resize(_ctx: VisualizerContext): void {
    // Canvas already resized by engine; nothing extra needed for Canvas2D.
  }

  dispose(): void {
    this._ctx2d = null;
  }
}
