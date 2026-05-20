import type { Station } from '@halftone/state';
import { motion } from 'framer-motion';
import { Clock, Compass, Flame, Heart, MoonStar, Play, Shuffle, Star, Target } from 'lucide-react';
import { useMemo } from 'react';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { cn } from '../../utils/cn';

interface SmartPlaylist {
  id: string;
  name: string;
  description: string;
  icon: typeof Clock;
  color: string;
  stations: Station[];
}

function shuffle<T>(arr: T[]): T[] {
  const next = [...arr];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function SmartPlaylists() {
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const stats = useLibraryStore((s) => s.stats);
  const favorites = useLibraryStore((s) => s.favorites);
  const setStation = usePlayerStore((s) => s.setStation);
  const clearQueue = usePlayerStore((s) => s.clearQueue);
  const addToQueue = usePlayerStore((s) => s.addToQueue);

  const playlists = useMemo<SmartPlaylist[]>(() => {
    const stationById = new Map(STATIONS.map((s) => [s.id, s]));

    const recentStations: Station[] = [];
    const seenRecent = new Set<string>();
    for (const entry of recentlyPlayed) {
      if (seenRecent.has(entry.stationId)) continue;
      const station = stationById.get(entry.stationId);
      if (station) {
        recentStations.push(station);
        seenRecent.add(entry.stationId);
      }
      if (recentStations.length >= 10) break;
    }

    const mostPlayedEntries = Object.entries(stats.stationsPlayed)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([id]) => stationById.get(id))
      .filter((s): s is Station => Boolean(s));

    // Late night: stations played between 12am-4am IST
    const lateNightIds = new Set<string>();
    for (const entry of recentlyPlayed) {
      const hour = new Date(entry.timestamp).getHours();
      if (hour >= 0 && hour < 4) lateNightIds.add(entry.stationId);
    }
    const lateNightStations = STATIONS.filter(
      (s) => lateNightIds.has(s.id) || s.moods.includes('sleep') || s.moods.includes('trippy'),
    ).slice(0, 12);

    const focusStations = STATIONS.filter((s) => s.moods.includes('focus'));

    const favoritesStations = shuffle(
      favorites.map((id) => stationById.get(id)).filter((s): s is Station => Boolean(s)),
    );

    // Discovery Mix: stations that have never been played
    const playedIds = new Set([
      ...Object.keys(stats.stationsPlayed),
      ...recentlyPlayed.map((r) => r.stationId),
    ]);
    const discoveryStations = shuffle(STATIONS.filter((s) => !playedIds.has(s.id))).slice(0, 12);

    // Comfort Zone: top 3 stations expanded with similar by tags/moods
    const topThreeIds = Object.entries(stats.stationsPlayed)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([id]) => id);
    const topThree = topThreeIds
      .map((id) => stationById.get(id))
      .filter((s): s is Station => Boolean(s));
    const comfortTags = new Set<string>();
    const comfortMoods = new Set<string>();
    for (const s of topThree) {
      s.tags.forEach((t) => comfortTags.add(t));
      s.moods.forEach((m) => comfortMoods.add(m));
    }
    const comfortZone =
      topThree.length === 0
        ? []
        : Array.from(
            new Set([
              ...topThree,
              ...STATIONS.filter(
                (s) =>
                  !topThreeIds.includes(s.id) &&
                  (s.tags.some((t) => comfortTags.has(t)) ||
                    s.moods.some((m) => comfortMoods.has(m))),
              ).slice(0, 9),
            ]),
          ).slice(0, 12);

    return [
      {
        id: 'recently-played',
        name: 'Recently Played',
        description: 'Your latest journeys.',
        icon: Clock,
        color: '#06b6d4',
        stations: recentStations,
      },
      {
        id: 'most-played',
        name: 'Most Played',
        description: 'The stations that own your ears.',
        icon: Flame,
        color: '#f472b6',
        stations: mostPlayedEntries,
      },
      {
        id: 'comfort-zone',
        name: 'Comfort Zone',
        description: 'Your favourites + nearby vibes.',
        icon: Star,
        color: '#fbbf24',
        stations: comfortZone,
      },
      {
        id: 'discovery-mix',
        name: 'Discovery Mix',
        description: "Stations you haven't tried yet.",
        icon: Compass,
        color: '#a855f7',
        stations: discoveryStations,
      },
      {
        id: 'late-night',
        name: 'Late Night Mix',
        description: '12am to 4am vibes.',
        icon: MoonStar,
        color: '#818cf8',
        stations: lateNightStations,
      },
      {
        id: 'focus-mode',
        name: 'Focus Mode',
        description: 'Deep work fuel.',
        icon: Target,
        color: '#34d399',
        stations: focusStations,
      },
      {
        id: 'favorites-mix',
        name: 'Favorites Mix',
        description: 'Your loved stations, shuffled.',
        icon: Heart,
        color: '#ec4899',
        stations: favoritesStations,
      },
    ];
  }, [recentlyPlayed, stats, favorites]);

  const playAll = (list: Station[], shuffled = false): void => {
    if (list.length === 0) return;
    const queueList = shuffled ? shuffle(list) : list;
    const [first, ...rest] = queueList;
    clearQueue();
    setStation(first);
    rest.forEach((s) => addToQueue(s));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {playlists.map((p, i) => {
        const Icon = p.icon;
        const totalDurationMin = Math.max(1, p.stations.length * 45);
        const empty = p.stations.length === 0;
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            className={cn(
              'group relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)]',
              'bg-[var(--bg-surface)] p-4 hover:border-[var(--border-hover)] transition-colors',
            )}
          >
            <div
              className="absolute -top-12 -right-10 w-40 h-40 rounded-full blur-[60px] opacity-30 group-hover:opacity-50 transition-opacity pointer-events-none"
              style={{ background: p.color }}
              aria-hidden="true"
            />
            <div className="relative z-10">
              <div
                className="w-10 h-10 rounded-[12px] flex items-center justify-center mb-3"
                style={{
                  background: `linear-gradient(135deg, ${p.color}55, ${p.color}22)`,
                  border: `1px solid ${p.color}44`,
                }}
              >
                <Icon size={16} style={{ color: p.color }} aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)] mb-0.5">
                {p.name}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mb-3 leading-snug">
                {p.description}
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-3">
                <span>
                  {p.stations.length} station{p.stations.length === 1 ? '' : 's'}
                </span>
                {!empty && <span>~{totalDurationMin}m</span>}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playAll(p.stations, true)}
                  disabled={empty}
                  aria-label={`Play ${p.name} shuffled`}
                  className={cn(
                    'flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-medium transition-all',
                    empty
                      ? 'border border-[var(--border-strong)] text-[var(--text-tertiary)] cursor-not-allowed'
                      : 'text-white hover:scale-[1.02]',
                  )}
                  style={
                    empty
                      ? undefined
                      : { background: `linear-gradient(135deg, ${p.color}, ${p.color}aa)` }
                  }
                >
                  <Shuffle size={11} />
                  Shuffle
                </button>
                <button
                  type="button"
                  onClick={() => playAll(p.stations, false)}
                  disabled={empty}
                  aria-label={`Play ${p.name} in order`}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all',
                    empty
                      ? 'border-[var(--border-strong)] text-[var(--text-tertiary)] cursor-not-allowed'
                      : 'border-[var(--border-hover)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
                  )}
                >
                  <Play size={10} fill="currentColor" />
                </button>
              </div>
              {p.stations.length > 0 && (
                <div className="flex -space-x-2 mt-3" aria-hidden="true">
                  {p.stations.slice(0, 5).map((s) => (
                    <span
                      key={s.id}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs border border-[var(--bg-surface)]"
                      style={{ background: `linear-gradient(135deg, ${s.color}66, ${s.color}33)` }}
                    >
                      {s.icon}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
