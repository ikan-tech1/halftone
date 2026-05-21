/**
 * Scene 9: Idle Ambient — the designed idle state (DESIGN_MANIFESTO §6).
 *
 * Displayed when there is no audio energy (bass + mid + treb < IDLE_THRESHOLD
 * for IDLE_FRAMES_REQUIRED consecutive frames). The engine detects this condition
 * and swaps to this scene via ShaderSceneEngine._checkIdleSwitch().
 *
 * Design brief (DESIGN_MANIFESTO §6):
 *   "Idle is not empty. Idle is the state in which the listener spends
 *    the most time. We treat it as a designed surface."
 *
 * Visual:
 *   - Slow Perlin-ish noise field (time-driven; 0.02–0.08 Hz drift)
 *   - Currently-playing track's Vibrant palette OR time-of-day palette
 *   - Halftone-dot stipple texture overlay (riso pattern)
 *   - 30fps cap (not 60 — battery + Manifesto: slow evolution)
 *   - prefers-reduced-motion: still gradient + slow hue drift, no movement,
 *     no flashing
 *
 * Accepts:
 *   - ctx.palette — the Vibrant palette from the current track
 *   - ctx.time.t  — monotonic seconds since scene init
 *   - ctx.reducedMotion — honour system-level motion preference
 */

import type { Scene, VisualizerContext } from '../types.ts';

// ─── Constants ────────────────────────────────────────────────────────────────

/** 30 fps cap — Manifesto §6 demands slow evolution, not 60fps screensaver. */
const TARGET_FPS = 30;
const FRAME_MIN_MS = 1000 / TARGET_FPS;

/** Number of halftone dot columns in the stipple grid. */
const DOT_COLS = 48;

/** Noise speed in cycles-per-second for the drifting field. */
const NOISE_SPEED = 0.025;

/** How many layered sine octaves to use for the noise approximation. */
const NOISE_OCTAVES = 4;

/** Opacity of the halftone dot overlay layer. */
const STIPPLE_ALPHA = 0.22;

// ─── Scene ───────────────────────────────────────────────────────────────────

export class IdleAmbientScene implements Scene {
  readonly id = 'idle-ambient';
  readonly name = 'Idle';

  private _ctx2d: CanvasRenderingContext2D | null = null;
  private _lastFrameMs = 0;
  private _frameCount = 0;

  async init(ctx: VisualizerContext): Promise<void> {
    this._ctx2d = ctx.canvas.getContext('2d');
    this._lastFrameMs = performance.now();
    this._frameCount = 0;
  }

  render(ctx: VisualizerContext): void {
    const c = this._ctx2d;
    if (!c) return;

    // 30fps cap — skip if not enough time has elapsed.
    const now = performance.now();
    const elapsed = now - this._lastFrameMs;
    if (elapsed < FRAME_MIN_MS) return;
    this._lastFrameMs = now;
    this._frameCount += 1;

    const { width, height, dpr } = ctx.size;
    const w = width * dpr;
    const h = height * dpr;
    const t = ctx.time.t;
    const { palette, reducedMotion } = ctx;

    // ─ 1. Base noise field ──────────────────────────────────────────────────
    // Draw the noise field as a grid of vertical stripes, each coloured by
    // a layered-sine field approximating smooth Perlin noise.

    const stripes = Math.ceil(w / 4) + 1;
    for (let xi = 0; xi < stripes; xi++) {
      const px = xi * (w / stripes);
      const nx = px / w; // 0..1

      // Layered sine approximation of smooth 2D noise — same pattern used in
      // VisualizerCanvas.tsx pseudoNoise() but extended to 2D with octaves.
      let noiseVal = 0;
      let amplitude = 0.5;
      let frequency = 1.0;
      for (let o = 0; o < NOISE_OCTAVES; o++) {
        noiseVal += amplitude * noiseAt(nx * frequency, 0, t * NOISE_SPEED * frequency);
        amplitude *= 0.5;
        frequency *= 2.0;
      }
      // Remap [-1..1] → [0..1].
      const n = (noiseVal + 1) * 0.5;

      // Map noise → hue offset within the current palette.
      // Blend between palette.vibrant and palette.muted hues.
      const hue = paletteHue(palette.vibrant, n, palette.muted);
      const sat = reducedMotion ? 35 : 45 + n * 20;
      const lig = reducedMotion ? 22 : 15 + n * 25;

      c.fillStyle = `hsl(${hue.toFixed(1)},${sat.toFixed(0)}%,${lig.toFixed(0)}%)`;
      c.fillRect(px, 0, w / stripes + 1, h);
    }

    // ─ 2. Noise field smoothing pass — vertical gradient overlay ────────────
    // Compositing a vertical gradient from palette.dark → transparent → palette.dark
    // gives the field a framed, printed look and smooths stripe edges.
    const frameGrad = c.createLinearGradient(0, 0, 0, h);
    frameGrad.addColorStop(0, withAlpha(palette.dark, 0.55));
    frameGrad.addColorStop(0.2, withAlpha(palette.dark, 0.0));
    frameGrad.addColorStop(0.8, withAlpha(palette.dark, 0.0));
    frameGrad.addColorStop(1, withAlpha(palette.dark, 0.55));
    c.fillStyle = frameGrad;
    c.fillRect(0, 0, w, h);

    // ─ 3. Riso halftone dot stipple overlay ─────────────────────────────────
    // A grid of dots whose radius oscillates with slow noise. Two-color:
    // primary (vibrant) and secondary (muted), mis-registered by a pixel in
    // one axis — riso-print imperfection per DESIGN_MANIFESTO §2.
    if (!reducedMotion) {
      drawHalftoneStipple(c, w, h, t, palette, STIPPLE_ALPHA);
    }

    // ─ 4. Slow hue drift gradient (reduced-motion only) ─────────────────────
    // When prefers-reduced-motion is on: no movement, just a slow colour
    // vignette that drifts in hue at 0.5× speed.
    if (reducedMotion) {
      const drift = Math.sin(t * 0.15) * 0.5 + 0.5;
      const driftHue = paletteHue(palette.vibrant, drift, palette.muted);
      const radGrad = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      radGrad.addColorStop(0, withAlpha(`hsl(${driftHue},50%,25%)`, 0.35));
      radGrad.addColorStop(1, withAlpha(palette.dark, 0.0));
      c.fillStyle = radGrad;
      c.fillRect(0, 0, w, h);
    }

    // ─ 5. "Listening…" mono caption ─────────────────────────────────────────
    // A small PP Fraktion Mono–style caption that slowly fades in after 2s
    // of idle, matching the "paused still-life" voice from DESIGN_MANIFESTO §7.
    const fadeIn = Math.min(1, (this._frameCount - TARGET_FPS * 2) / (TARGET_FPS * 1));
    if (fadeIn > 0) {
      const textAlpha = fadeIn * 0.35;
      c.save();
      c.font = `${Math.max(10, Math.round(h * 0.014))}px ui-monospace, "PP Fraktion Mono", monospace`;
      c.fillStyle = withAlpha(palette.light, textAlpha);
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillText('Waiting for music.', w / 2, h - h * 0.05);
      c.restore();
    }
  }

  resize(_ctx: VisualizerContext): void {
    // Canvas already resized by engine; nothing extra for Canvas2D.
  }

  dispose(): void {
    this._ctx2d = null;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Layered-sine noise approximating smooth 2D Perlin noise.
 * Returns a value in the range [-1, 1].
 */
function noiseAt(x: number, y: number, t: number): number {
  return (
    Math.sin(x * 3.71 + y * 1.23 + t * 12.9) * 0.5 +
    Math.sin(x * 1.89 + y * 3.47 + t * 7.31) * 0.3 +
    Math.sin(x * 6.13 + y * 2.11 + t * 4.17) * 0.15 +
    Math.sin(x * 0.97 + y * 5.59 + t * 19.7) * 0.05
  );
}

/**
 * Interpolate between two CSS hex-colour hues by factor t ∈ [0,1].
 * Returns a hue value in degrees.
 */
function paletteHue(colorA: string, t: number, colorB: string): number {
  const hueA = hexToHue(colorA);
  const hueB = hexToHue(colorB);
  // Shortest path on the hue circle.
  const diff = ((hueB - hueA + 540) % 360) - 180;
  return (hueA + diff * t + 360) % 360;
}

/** Extract the approximate hue angle of a hex colour string. */
function hexToHue(hex: string): number {
  const cleaned = hex.replace('#', '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = Number.parseInt(full, 16);
  const r = ((num >> 16) & 0xff) / 255;
  const g = ((num >> 8) & 0xff) / 255;
  const b = (num & 0xff) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h = 0;
  if (max === r) h = ((g - b) / d + 6) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return h * 60;
}

/** Compose a CSS colour string with an alpha value. */
function withAlpha(color: string, alpha: number): string {
  const cleaned = color.replace('#', '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = Number.parseInt(full, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

/**
 * Draw the riso halftone dot stipple grid.
 *
 * Two passes — primary (vibrant) and secondary (muted) — with a 1px mis-register
 * in the x axis to simulate riso two-colour misalignment (DESIGN_MANIFESTO §2).
 */
function drawHalftoneStipple(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: { vibrant: string; muted: string },
  alpha: number,
): void {
  const cols = DOT_COLS;
  const cellW = w / cols;
  const rows = Math.ceil(h / cellW) + 1;
  const maxR = cellW * 0.45;

  // Primary layer (vibrant) — no offset.
  c.save();
  c.globalAlpha = alpha;

  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const cx = (col + 0.5) * cellW;
      const cy = (row + 0.5) * cellW;

      // Radius driven by slow noise.
      const nx = col / cols;
      const ny = row / rows;
      const n = noiseAt(nx * 2.1, ny * 2.1, t * NOISE_SPEED);
      const radius = Math.max(0.5, maxR * ((n + 1) * 0.5) * 0.8);

      c.beginPath();
      c.arc(cx, cy, radius, 0, Math.PI * 2);
      c.fillStyle = palette.vibrant;
      c.fill();
    }
  }

  // Secondary layer (muted) — 1px x mis-register (riso imprinting offset).
  const misRegister = Math.max(1, cellW * 0.08);
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const cx = (col + 0.5) * cellW + misRegister;
      const cy = (row + 0.5) * cellW;

      const nx = col / cols;
      const ny = row / rows;
      // Slightly different time phase for the secondary layer.
      const n = noiseAt(nx * 2.3, ny * 1.9, t * NOISE_SPEED * 0.9 + 1.3);
      const radius = Math.max(0.3, maxR * ((n + 1) * 0.5) * 0.45);

      c.beginPath();
      c.arc(cx, cy, radius, 0, Math.PI * 2);
      c.fillStyle = palette.muted;
      c.fill();
    }
  }

  c.restore();
}
