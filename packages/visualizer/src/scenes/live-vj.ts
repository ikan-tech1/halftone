/**
 * Scene 8: Live VJ — user-tweakable params (hue, intensity, motion).
 *
 * Layered Canvas2D: lissajous curves driven by bass/mid/treb, colour mapped
 * by user params. Exposes: hue (0..1), intensity (0..1), motion (0..1),
 * segments (0..1 → 3..12), zoom (0..1).
 */

import type { Scene, VisualizerContext } from '../types.ts';

export class LiveVjScene implements Scene {
  readonly id = 'live-vj';
  readonly name = 'Live VJ';

  private _ctx2d: CanvasRenderingContext2D | null = null;
  private _t = 0;

  async init(ctx: VisualizerContext): Promise<void> {
    this._ctx2d = ctx.canvas.getContext('2d');
    this._t = 0;
  }

  render(ctx: VisualizerContext): void {
    const c = this._ctx2d;
    if (!c) return;

    const { width, height, dpr } = ctx.size;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);

    // User params with defaults.
    const hue = (ctx.params['hue'] ?? 0.5) * 360;
    const intensity = ctx.params['intensity'] ?? 0.7;
    const motion = ctx.params['motion'] ?? 0.5;
    const segments = Math.round(3 + (ctx.params['segments'] ?? 0.5) * 9);
    const zoom = 0.3 + (ctx.params['zoom'] ?? 0.5) * 0.7;

    this._t += ctx.time.dt * motion * 2;

    // Fade background.
    const alpha = 0.05 + (1 - intensity) * 0.1;
    c.fillStyle = `rgba(0,0,0,${alpha.toFixed(3)})`;
    c.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.45 * zoom;

    // Lissajous curve per segment.
    for (let seg = 0; seg < segments; seg++) {
      const segAngle = (seg / segments) * Math.PI * 2;
      const freqX = 2 + Math.floor(seg / 2);
      const freqY = 3 + (seg % 3);

      const phaseX = this._t + segAngle + ctx.audio.bass * 0.5;
      const phaseY = this._t * 0.7 + segAngle + ctx.audio.mid * 0.3;

      const points = 128;
      c.beginPath();

      for (let i = 0; i <= points; i++) {
        const t = (i / points) * Math.PI * 2;
        const x = cx + Math.sin(freqX * t + phaseX) * radius;
        const y = cy + Math.sin(freqY * t + phaseY) * radius;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }

      const segHue = (hue + seg * (360 / segments)) % 360;
      const lightness = 40 + ctx.audio.treb * 30;
      const lineWidth = (1 + ctx.audio.loudness * 3) * intensity;

      c.strokeStyle = `hsla(${segHue.toFixed(0)}, 90%, ${lightness.toFixed(0)}%, 0.8)`;
      c.lineWidth = lineWidth;
      c.stroke();
    }

    // Beat flash.
    if (ctx.audio.beat) {
      c.fillStyle = `rgba(255,255,255,${(intensity * 0.08).toFixed(3)})`;
      c.fillRect(0, 0, w, h);
    }
  }

  resize(_ctx: VisualizerContext): void {
    // Canvas2D — no extra work needed; engine handles canvas size.
  }

  dispose(): void {
    this._ctx2d = null;
  }
}
