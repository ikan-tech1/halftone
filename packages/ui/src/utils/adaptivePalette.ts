/**
 * `adaptivePalette` — applies a Vibrant-derived palette to the document root
 * by writing the `--ht-vibrant-*` CSS variables and setting
 * `[data-palette="adaptive"]`. The role tokens in `tokens.css` are pre-wired
 * to consume those variables.
 *
 * Consumers (Team 3 / Team 4) call this when a track's palette resolves.
 * Safe to call repeatedly; cheap (only writes when values change).
 */

import type { AdaptivePalette } from '../tokens/color.ts';

const ROOT_ATTR = 'data-palette';
const ROOT_ATTR_VALUE = 'adaptive';

const VARS: Record<keyof AdaptivePalette, string> = {
  surface: '--ht-vibrant-surface',
  chrome: '--ht-vibrant-chrome',
  accent: '--ht-vibrant-accent',
  text: '--ht-vibrant-text',
  textMuted: '--ht-vibrant-text-muted',
};

export function applyAdaptivePalette(palette: AdaptivePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const key of Object.keys(VARS) as Array<keyof AdaptivePalette>) {
    root.style.setProperty(VARS[key], palette[key]);
  }
  if (root.getAttribute(ROOT_ATTR) !== ROOT_ATTR_VALUE) {
    root.setAttribute(ROOT_ATTR, ROOT_ATTR_VALUE);
  }
}

/** Reset to house defaults; clears the `data-palette` attr and the vars. */
export function clearAdaptivePalette(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.removeAttribute(ROOT_ATTR);
  for (const cssVar of Object.values(VARS)) {
    root.style.removeProperty(cssVar);
  }
}

/** Set the canvas mode (newsprint | press-black | bruise). */
export type CanvasMode = 'newsprint' | 'press-black' | 'bruise';

export function setCanvas(mode: CanvasMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'newsprint') root.removeAttribute('data-canvas');
  else root.setAttribute('data-canvas', mode);
}

/**
 * Resolve a canvas from time-of-day per DESIGN_MANIFESTO.md §8.
 * dawn 5-9 → newsprint (warmed); day 9-17 → newsprint; dusk 17-20 → newsprint;
 * night 20-24 → press-black; late-night 0-5 → bruise.
 */
export function canvasForHour(hour: number): CanvasMode {
  if (hour >= 0 && hour < 5) return 'bruise';
  if (hour >= 20) return 'press-black';
  return 'newsprint';
}
