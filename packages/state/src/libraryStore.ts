// src/stores/libraryStore.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { HistoryEntry, LibraryState, PlayStats, Recording, SavedSong } from './types/station';
// HALFTONE-TEAM-4: deleteRecordingBlob — wire from apps/web/src/utils/recordingsDb

interface LibraryStore extends LibraryState {
  toggleFavorite: (stationId: string) => void;
  isFavorite: (stationId: string) => boolean;
  addSavedSong: (song: Omit<SavedSong, 'id' | 'savedAt'>) => void;
  removeSavedSong: (id: string) => void;
  clearSavedSongs: () => void;
  addRecentlyPlayed: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  createPlaylist: (name: string) => string;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (playlistId: string, stationId: string) => void;
  removeFromPlaylist: (playlistId: string, stationId: string) => void;
  recordListenTick: (stationId: string, seconds: number) => void;
  finishListenSession: (seconds: number) => void;
  exportSavedSongs: () => string;
  addRecording: (recording: Recording) => void;
  removeRecording: (id: string) => void;
}

const DEFAULT_STATS: PlayStats = {
  totalListenSeconds: 0,
  stationsPlayed: {},
  daysListened: [],
  lastListenDate: null,
  streak: 0,
  dailyTotals: {},
  hourlyTotals: new Array(24).fill(0),
  sessionCount: 0,
  sessionSecondsSum: 0,
};

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function diffDays(a: string, b: string): number {
  const da = new Date(a);
  const db = new Date(b);
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24));
}

/** Normalize a PlayStats-like object loaded from older persisted versions. */
function migrateStats(input: unknown): PlayStats {
  const base = { ...DEFAULT_STATS };
  if (!input || typeof input !== 'object') return base;
  const s = input as Partial<PlayStats>;
  return {
    totalListenSeconds: s.totalListenSeconds ?? 0,
    stationsPlayed: s.stationsPlayed ?? {},
    daysListened: s.daysListened ?? [],
    lastListenDate: s.lastListenDate ?? null,
    streak: s.streak ?? 0,
    dailyTotals: s.dailyTotals ?? {},
    hourlyTotals:
      Array.isArray(s.hourlyTotals) && s.hourlyTotals.length === 24
        ? s.hourlyTotals
        : new Array(24).fill(0),
    sessionCount: s.sessionCount ?? 0,
    sessionSecondsSum: s.sessionSecondsSum ?? 0,
  };
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      playlists: [],
      savedSongs: [],
      recentlyPlayed: [],
      stats: DEFAULT_STATS,
      recordings: [],

      toggleFavorite: (stationId) =>
        set((state) => ({
          favorites: state.favorites.includes(stationId)
            ? state.favorites.filter((id) => id !== stationId)
            : [...state.favorites, stationId],
        })),

      isFavorite: (stationId) => get().favorites.includes(stationId),

      addSavedSong: (song) =>
        set((state) => ({
          savedSongs: [
            { ...song, id: crypto.randomUUID(), savedAt: Date.now() },
            ...state.savedSongs,
          ].slice(0, 200),
        })),

      removeSavedSong: (id) =>
        set((state) => ({
          savedSongs: state.savedSongs.filter((s) => s.id !== id),
        })),

      clearSavedSongs: () => set({ savedSongs: [] }),

      addRecentlyPlayed: (entry) =>
        set((state) => ({
          recentlyPlayed: [entry, ...state.recentlyPlayed].slice(0, 80),
        })),

      clearHistory: () => set({ recentlyPlayed: [] }),

      createPlaylist: (name) => {
        const id = crypto.randomUUID();
        set((state) => ({
          playlists: [
            ...state.playlists,
            { id, name, stationIds: [], createdAt: Date.now(), updatedAt: Date.now() },
          ],
        }));
        return id;
      },

      renamePlaylist: (id, name) =>
        set((state) => ({
          playlists: state.playlists.map((p) =>
            p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
          ),
        })),

      deletePlaylist: (id) =>
        set((state) => ({
          playlists: state.playlists.filter((p) => p.id !== id),
        })),

      addToPlaylist: (playlistId, stationId) =>
        set((state) => ({
          playlists: state.playlists.map((p) =>
            p.id === playlistId
              ? p.stationIds.includes(stationId)
                ? p
                : { ...p, stationIds: [...p.stationIds, stationId], updatedAt: Date.now() }
              : p,
          ),
        })),

      removeFromPlaylist: (playlistId, stationId) =>
        set((state) => ({
          playlists: state.playlists.map((p) =>
            p.id === playlistId
              ? {
                  ...p,
                  stationIds: p.stationIds.filter((id) => id !== stationId),
                  updatedAt: Date.now(),
                }
              : p,
          ),
        })),

      recordListenTick: (stationId, seconds) =>
        set((state) => {
          const today = todayKey();
          const lastDate = state.stats.lastListenDate;
          let streak = state.stats.streak;
          let daysListened = state.stats.daysListened;
          if (lastDate !== today) {
            if (lastDate) {
              const delta = diffDays(lastDate, today);
              streak = delta === 1 ? streak + 1 : 1;
            } else {
              streak = 1;
            }
            if (!daysListened.includes(today)) {
              daysListened = [...daysListened, today].slice(-365);
            }
          }
          const hour = new Date().getHours();
          const hourly = [...state.stats.hourlyTotals];
          hourly[hour] = (hourly[hour] ?? 0) + seconds;
          const dailyTotals = {
            ...state.stats.dailyTotals,
            [today]: (state.stats.dailyTotals[today] ?? 0) + seconds,
          };
          return {
            stats: {
              ...state.stats,
              totalListenSeconds: state.stats.totalListenSeconds + seconds,
              stationsPlayed: {
                ...state.stats.stationsPlayed,
                [stationId]: (state.stats.stationsPlayed[stationId] ?? 0) + seconds,
              },
              daysListened,
              lastListenDate: today,
              streak,
              dailyTotals,
              hourlyTotals: hourly,
            },
          };
        }),

      finishListenSession: (seconds) =>
        set((state) => {
          if (seconds < 30) return state; // ignore trivial blips
          return {
            stats: {
              ...state.stats,
              sessionCount: state.stats.sessionCount + 1,
              sessionSecondsSum: state.stats.sessionSecondsSum + seconds,
            },
          };
        }),

      addRecording: (recording) =>
        set((state) => ({
          recordings: [recording, ...state.recordings].slice(0, 50),
        })),

      removeRecording: (id) => {
        // HALFTONE-TEAM-4: wire deleteRecordingBlob from apps/web/src/utils/recordingsDb
        void Promise.resolve(id)
          .then(() => undefined)
          .catch(() => undefined);
        set((state) => ({
          recordings: state.recordings.filter((r) => r.id !== id),
        }));
      },

      exportSavedSongs: () => {
        const items = get().savedSongs;
        const lines = items.map(
          (s) => `${new Date(s.savedAt).toISOString()}\t${s.stationName}\t${s.genre}`,
        );
        return [
          '# Halftone — Saved Songs',
          `# Exported ${new Date().toISOString()}`,
          ...lines,
        ].join('\n');
      },
    }),
    {
      name: 'halftone-library',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        favorites: state.favorites,
        playlists: state.playlists,
        savedSongs: state.savedSongs,
        recentlyPlayed: state.recentlyPlayed,
        stats: state.stats,
        recordings: state.recordings,
      }),
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Partial<LibraryState>;
        return {
          favorites: p.favorites ?? [],
          playlists: p.playlists ?? [],
          savedSongs: p.savedSongs ?? [],
          recentlyPlayed: p.recentlyPlayed ?? [],
          stats: migrateStats(p.stats),
          recordings: p.recordings ?? [],
        } as Partial<LibraryStore>;
      },
    },
  ),
);
