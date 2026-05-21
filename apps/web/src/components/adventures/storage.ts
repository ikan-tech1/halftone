/**
 * Saved adventures — localStorage persistence.
 *
 * Spec §4.8 calls for "Previous adventures" — a horizontal scroll of saved
 * trips. Each saved record is the from/to/knobs + the resolved tracks and
 * narration so the user can reload the trip without re-planning.
 *
 * Stored under `halftone-adventures` as a JSON array (most recent first).
 * Cap at 24 entries — older ones drop off the end.
 */

import type { CatalogTrack } from '../../stores/playerStore';

export type TempoArc = 'steady' | 'build' | 'cool';
export type Familiarity = 'familiar' | 'mixed' | 'weird';

export interface AdventureRecord {
  id: string;
  name: string;
  /** ISO string of when the trip was saved. */
  savedAt: string;
  from: CatalogTrack;
  to: CatalogTrack;
  count: number;
  tempo: TempoArc;
  familiarity: Familiarity;
  tracks: CatalogTrack[];
  /** Narration captions between tracks — length === tracks.length - 1. */
  narration: string[];
}

const STORAGE_KEY = 'halftone-adventures';
const MAX_SAVED = 24;

export function loadSavedAdventures(): AdventureRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isAdventureRecord);
  } catch {
    return [];
  }
}

export function saveAdventure(record: AdventureRecord): AdventureRecord[] {
  const existing = loadSavedAdventures().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_SAVED);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Quota — drop silently; caller still sees the in-memory list.
  }
  return next;
}

export function deleteAdventure(id: string): AdventureRecord[] {
  const next = loadSavedAdventures().filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

function isAdventureRecord(v: unknown): v is AdventureRecord {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    typeof r.savedAt === 'string' &&
    Array.isArray(r.tracks) &&
    Array.isArray(r.narration)
  );
}

/** Generate a default name like "Holocene → Strobe". */
export function defaultAdventureName(from: CatalogTrack, to: CatalogTrack): string {
  return `${from.title} -> ${to.title}`;
}
