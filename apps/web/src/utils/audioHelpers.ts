import type { Station } from '@halftone/state';

export function pickRandomStation(stations: Station[], excludeId?: string | null): Station | null {
  if (stations.length === 0) return null;
  const pool = excludeId ? stations.filter((s) => s.id !== excludeId) : stations;
  if (pool.length === 0) return stations[0] ?? null;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? null;
}

export function clampVolume(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function neighbourStation(
  stations: Station[],
  currentId: string | null,
  direction: 1 | -1,
): Station | null {
  if (stations.length === 0) return null;
  if (!currentId) return stations[0] ?? null;
  const idx = stations.findIndex((s) => s.id === currentId);
  if (idx === -1) return stations[0] ?? null;
  const nextIdx = (idx + direction + stations.length) % stations.length;
  return stations[nextIdx] ?? null;
}
