/**
 * Scene 7: Kinetic Typography — animated track title / lyrics.
 *
 * Uses Canvas2D. Bounces scale by current loudness.
 * Falls back to track title when lyrics package is not available.
 * HALFTONE-TEAM-4: wire to lyrics package when Team 4 ships @halftone/lyrics.
 */

import type { Scene, VisualizerContext } from '../types.ts';

const FONT_FAMILY = '"Playfair Display", "Georgia", serif';

interface Word {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  hue: number;
}

export class KineticLyricTypeScene implements Scene {
  readonly id = 'kinetic-lyric-type';
  readonly name = 'Kinetic Type';

  private _ctx2d: CanvasRenderingContext2D | null = null;
  private _words: Word[] = [];
  private _trackTitle = 'Halftone';
  private _lastBeat = false;

  async init(ctx: VisualizerContext): Promise<void> {
    this._ctx2d = ctx.canvas.getContext('2d');
    this._spawnWords(ctx);
  }

  private _spawnWords(ctx: VisualizerContext): void {
    const { width, height } = ctx.size;
    const w = width * ctx.size.dpr;
    const h = height * ctx.size.dpr;

    const words = this._trackTitle.split(/\s+/).filter(Boolean);
    this._words = words.map((text, i) => ({
      text,
      x: w * (0.15 + (i / words.length) * 0.7),
      y: h * 0.4 + (i % 2 === 0 ? -h * 0.1 : h * 0.1),
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.3,
      scale: 1,
      hue: (i / words.length) * 360,
    }));
  }

  setTrackTitle(title: string, ctx: VisualizerContext): void {
    this._trackTitle = title;
    this._spawnWords(ctx);
  }

  render(ctx: VisualizerContext): void {
    const c = this._ctx2d;
    if (!c) return;

    const { width, height, dpr } = ctx.size;
    const w = Math.floor(width * dpr);
    const h = Math.floor(height * dpr);

    // Fade trail.
    c.fillStyle = 'rgba(0,0,0,0.12)';
    c.fillRect(0, 0, w, h);

    const loudness = ctx.audio.loudness;
    const bass = ctx.audio.bass;
    const beat = ctx.audio.beat;

    // Beat pulse: scale jump.
    if (beat && !this._lastBeat) {
      for (const word of this._words) {
        word.scale = 1.4 + bass * 0.6;
        word.vx += (Math.random() - 0.5) * 2;
        word.vy += (Math.random() - 0.5) * 1;
      }
    }
    this._lastBeat = beat;

    const fontSize = Math.floor(h * 0.08);

    for (const word of this._words) {
      // Physics.
      word.x += word.vx;
      word.y += word.vy;
      word.vx *= 0.98;
      word.vy *= 0.98;
      word.scale = word.scale * 0.95 + (1 + loudness * 0.3) * 0.05;
      word.hue = (word.hue + ctx.audio.treb * 0.5) % 360;

      // Wrap at edges.
      if (word.x < -200) word.x = w + 100;
      if (word.x > w + 200) word.x = -100;
      if (word.y < 0) {
        word.y = 0;
        word.vy = Math.abs(word.vy);
      }
      if (word.y > h) {
        word.y = h;
        word.vy = -Math.abs(word.vy);
      }

      // Render.
      c.save();
      c.translate(word.x, word.y);
      c.scale(word.scale, word.scale);
      c.font = `bold ${fontSize}px ${FONT_FAMILY}`;
      c.fillStyle = `hsl(${word.hue.toFixed(0)}, 85%, 65%)`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(word.text, 0, 0);
      c.restore();
    }
  }

  resize(_ctx: VisualizerContext): void {
    // Respawn words at new canvas size.
    if (this._ctx2d) this._spawnWords(_ctx);
  }

  dispose(): void {
    this._ctx2d = null;
    this._words = [];
  }
}
