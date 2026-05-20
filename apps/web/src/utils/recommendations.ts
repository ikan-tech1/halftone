import type { Station } from '@halftone/state';
import { STATIONS } from '../data/stations';
import { useLibraryStore } from '../stores/libraryStore';

interface Scored {
  station: Station;
  score: number;
}

/**
 * Score how similar two stations are using overlap in moods, tags, and genre tokens.
 * Returns a positive number; 0 means no overlap.
 */
function similarityScore(a: Station, b: Station): number {
  if (a.id === b.id) return 0;
  let score = 0;
  // Moods are coarse but heavy signal.
  const moodOverlap = a.moods.filter((m) => b.moods.includes(m)).length;
  score += moodOverlap * 4;
  // Tag overlap is finer.
  const tagOverlap = a.tags.filter((t) => b.tags.includes(t)).length;
  score += tagOverlap * 3;
  // Genre token overlap captures human-readable matches like "ambient" or "downtempo".
  const aTokens = a.genre
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  const bTokens = b.genre
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  const genreOverlap = aTokens.filter((t) => bTokens.includes(t)).length;
  score += genreOverlap * 2;
  // Same source nudge.
  if (a.source === b.source) score += 1;
  return score;
}

export function getSimilarStations(stationId: string, count = 5): Station[] {
  const base = STATIONS.find((s) => s.id === stationId);
  if (!base) return [];
  return STATIONS.map((s) => ({ station: s, score: similarityScore(base, s) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((s) => s.station);
}

/**
 * Build a mood-weighted recommendation list from listening history.
 * Favors moods/tags the user plays most. Excludes stations already in heavy rotation.
 */
export function getRecommendedForYou(count = 6): Station[] {
  const stats = useLibraryStore.getState().stats;
  const moodWeights = new Map<string, number>();
  const tagWeights = new Map<string, number>();
  let totalSeconds = 0;

  Object.entries(stats.stationsPlayed).forEach(([id, seconds]) => {
    const station = STATIONS.find((s) => s.id === id);
    if (!station) return;
    totalSeconds += seconds;
    station.moods.forEach((m) => moodWeights.set(m, (moodWeights.get(m) ?? 0) + seconds));
    station.tags.forEach((t) => tagWeights.set(t, (tagWeights.get(t) ?? 0) + seconds));
  });

  if (totalSeconds === 0) {
    // Cold start: return a varied sampling sorted by name diversity.
    return STATIONS.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
  }

  const topPlayed = new Set(
    Object.entries(stats.stationsPlayed)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id),
  );

  const scored: Scored[] = STATIONS.map((station) => {
    let score = 0;
    station.moods.forEach((m) => (score += (moodWeights.get(m) ?? 0) * 2));
    station.tags.forEach((t) => (score += tagWeights.get(t) ?? 0));
    // Light penalty for heavy-rotation stations so recs are fresher.
    if (topPlayed.has(station.id)) score *= 0.4;
    return { station, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((s) => s.station);
}

export function getDiscoveryStations(count = 6): Station[] {
  const stats = useLibraryStore.getState().stats;
  const played = new Set(Object.keys(stats.stationsPlayed));
  const unplayed = STATIONS.filter((s) => !played.has(s.id));

  // If everything is played, fall back to least-played stations.
  if (unplayed.length === 0) {
    return STATIONS.slice()
      .sort((a, b) => (stats.stationsPlayed[a.id] ?? 0) - (stats.stationsPlayed[b.id] ?? 0))
      .slice(0, count);
  }

  // Rank unplayed by mood affinity to the user's existing taste.
  const moodWeights = new Map<string, number>();
  Object.entries(stats.stationsPlayed).forEach(([id, seconds]) => {
    const station = STATIONS.find((s) => s.id === id);
    if (!station) return;
    station.moods.forEach((m) => moodWeights.set(m, (moodWeights.get(m) ?? 0) + seconds));
  });

  if (moodWeights.size === 0) {
    return unplayed.slice(0, count);
  }

  return unplayed
    .map((s) => ({
      station: s,
      score: s.moods.reduce((sum, m) => sum + (moodWeights.get(m) ?? 0), 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.station);
}

export interface BecauseYouLiked {
  basedOn: Station;
  recommendations: Station[];
}

export function getBecauseYouLiked(stationId: string, count = 5): BecauseYouLiked | null {
  const basedOn = STATIONS.find((s) => s.id === stationId);
  if (!basedOn) return null;
  return {
    basedOn,
    recommendations: getSimilarStations(stationId, count),
  };
}
