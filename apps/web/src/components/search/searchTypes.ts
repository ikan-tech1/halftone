/**
 * Shared types + source metadata for the Search surface.
 *
 * HALFTONE_SPEC §4.4 — sources are colour-coded riso chips:
 *   ARCHIVE=orange  YOUTUBE=coral  JAMENDO=cobalt
 *   LOCAL=lime      LIBRARY=paper  LYRICS=ochre
 */

import type { UnifiedTrack } from '@halftone/catalog';

/** UI-level source filter, which collapses internal source ids into tabs. */
export type SourceFilter = 'all' | 'youtube' | 'library' | 'local' | 'archive' | 'lyrics';

export interface SourceMeta {
  label: string;
  badge: string;
  /** CSS variable or literal hex used for the chip ink + dot. */
  color: string;
  tooltip: string;
}

export const SOURCE_META: Record<Exclude<SourceFilter, 'all'>, SourceMeta> = {
  youtube: {
    label: 'YouTube',
    badge: 'YT',
    color: 'var(--ht-hot-coral)',
    tooltip: 'Every song on YouTube — audio-only via embed.',
  },
  library: {
    label: 'Library',
    badge: 'LIBRARY',
    color: 'var(--ht-paper)',
    tooltip: 'Tracks already in your Halftone library.',
  },
  local: {
    label: 'Local',
    badge: 'LOCAL',
    color: 'var(--ht-acid-lime)',
    tooltip: 'Files you uploaded — full Web Audio access.',
  },
  archive: {
    label: 'Internet Archive',
    badge: 'ARCHIVE',
    color: 'var(--ht-risograph-orange)',
    tooltip: 'CC-licensed long tail from archive.org.',
  },
  lyrics: {
    label: 'Lyrics',
    badge: 'LYRICS',
    color: 'var(--ht-ochre)',
    tooltip: 'Reverse-lookup by a lyric snippet.',
  },
};

/** Which UI tab does a given unified source belong to? Never 'all'. */
export function tabForUnifiedSource(s: UnifiedTrack['source']): Exclude<SourceFilter, 'all'> {
  switch (s) {
    case 'youtube':
      return 'youtube';
    case 'local':
      return 'local';
    case 'archive':
    case 'jamendo':
      return 'archive';
    default:
      return 'archive';
  }
}

/** Format milliseconds to "m:ss". Empty string for <1 sec. */
export function formatDuration(ms?: number): string {
  if (!ms || ms < 1000) return '';
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

/** Color helpers for source badges keyed by UnifiedTrack source id. */
export function colorForUnifiedSource(s: UnifiedTrack['source']): string {
  switch (s) {
    case 'youtube':
      return 'var(--ht-hot-coral)';
    case 'jamendo':
      return 'var(--ht-cobalt)';
    case 'local':
      return 'var(--ht-acid-lime)';
    case 'apple':
      return 'var(--ht-text)';
    case 'spotify-readonly':
      return 'var(--ht-ochre)';
    case 'radio':
      return 'var(--ht-bruise)';
    default:
      return 'var(--ht-risograph-orange)';
  }
}

/** Stable, uppercase badge for a unified source id. */
export function badgeForUnifiedSource(s: UnifiedTrack['source']): string {
  switch (s) {
    case 'youtube':
      return 'YT';
    case 'jamendo':
      return 'JAMENDO';
    case 'local':
      return 'LOCAL';
    case 'apple':
      return 'APPLE';
    case 'spotify-readonly':
      return 'SPOTIFY';
    case 'radio':
      return 'RADIO';
    default:
      return 'ARCHIVE';
  }
}

/** Levenshtein distance — used for "did you mean" suggestion ranking. */
export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev: number[] = new Array(n + 1);
  const curr: number[] = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}
