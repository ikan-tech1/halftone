import type { AchievementId } from '@halftone/state';
import type { Station } from '@halftone/state';
import { useEffect } from 'react';
import { MOODS } from '../data/moods';
import { STATIONS } from '../data/stations';
import { ACHIEVEMENTS, useAchievementsStore } from '../stores/achievementsStore';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function tryUnlock(id: AchievementId): void {
  const unlocked = useAchievementsStore.getState().unlock(id);
  if (!unlocked) return;
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def) return;
  useUIStore.getState().pushToast({
    message: `${def.icon} Achievement unlocked`,
    description: def.name,
    tone: 'success',
  });
}

/**
 * Watches player + library state and unlocks achievements when their
 * conditions are first met. Designed to run once at the root of the app.
 */
export function useAchievements(): void {
  const currentStation = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const favorites = useLibraryStore((s) => s.favorites);
  const stats = useLibraryStore((s) => s.stats);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);

  // First listen — fires the first time anything plays.
  useEffect(() => {
    if (!currentStation) return;
    tryUnlock('first-listen');
  }, [currentStation]);

  // Night owl — listening between 2am and 5am local time.
  useEffect(() => {
    if (!isPlaying) return;
    const hour = new Date().getHours();
    if (hour >= 2 && hour < 5) tryUnlock('night-owl');
  }, [isPlaying, currentStation]);

  // Explorer — 10 unique stations played (lifetime).
  useEffect(() => {
    const count = Object.keys(stats.stationsPlayed).length;
    if (count >= 10) tryUnlock('explorer');
  }, [stats.stationsPlayed]);

  // Devotee — one station played 10+ times.
  useEffect(() => {
    const counts: Record<string, number> = {};
    for (const entry of recentlyPlayed) {
      counts[entry.stationId] = (counts[entry.stationId] ?? 0) + 1;
    }
    if (Object.values(counts).some((n) => n >= 10)) tryUnlock('devotee');
  }, [recentlyPlayed]);

  // Marathon — 2+ hours in a single day.
  useEffect(() => {
    const today = stats.dailyTotals[todayKey()] ?? 0;
    if (today >= 2 * 60 * 60) tryUnlock('marathon');
  }, [stats.dailyTotals]);

  // Curator — 5 favourites saved.
  useEffect(() => {
    if (favorites.length >= 5) tryUnlock('curator');
  }, [favorites]);

  // Streaks.
  useEffect(() => {
    if (stats.streak >= 7) tryUnlock('streak-7');
    if (stats.streak >= 30) tryUnlock('streak-30');
  }, [stats.streak]);

  // Globe-trotter — at least one play from every source.
  useEffect(() => {
    const playedIds = new Set(Object.keys(stats.stationsPlayed));
    if (playedIds.size === 0) return;
    const sources = new Set<Station['source']>();
    for (const s of STATIONS) {
      if (playedIds.has(s.id)) sources.add(s.source);
    }
    const requiredSources: Station['source'][] = ['somafm', 'rp', 'lainon', 'other'];
    if (requiredSources.every((src) => sources.has(src))) tryUnlock('globe-trotter');
  }, [stats.stationsPlayed]);

  // Mood master — played stations covering every mood.
  useEffect(() => {
    const playedIds = new Set(Object.keys(stats.stationsPlayed));
    if (playedIds.size === 0) return;
    const playedMoods = new Set<string>();
    for (const s of STATIONS) {
      if (playedIds.has(s.id)) s.moods.forEach((m) => playedMoods.add(m));
    }
    if (MOODS.every((m) => playedMoods.has(m.id))) tryUnlock('mood-master');
  }, [stats.stationsPlayed]);
}
