/**
 * libraryStore.ts — IDB-backed library state.
 *
 * Architecture:
 *   - In-memory cache for synchronous reads (Zustand state).
 *   - Every mutation fires an async IDB write (fire-and-forget, never blocks UI).
 *   - `initLibrary()` must be called once on app boot to hydrate from IDB.
 *
 * Replaces the old localStorage-backed persist() approach.
 * Keeps backward-compat with old HistoryEntry / SavedSong / Playlist shapes
 * used by existing components during the migration.
 */

import type { HistoryEntry, LibraryState, PlayStats, Recording, SavedSong } from '@halftone/state';
import type { Track } from '@halftone/state';
import { create } from 'zustand';
import {
  getAllLibraryEntries,
  getAllLikedIds,
  getAllPlaylists,
  getAllSavedTracks,
  getHistory,
  addToLibrary as idbAddToLibrary,
  addToPlaylist as idbAddToPlaylist,
  clearHistory as idbClearHistory,
  createPlaylist as idbCreatePlaylist,
  deletePlaylist as idbDeletePlaylist,
  like as idbLike,
  recordPlay as idbRecordPlay,
  removeFromLibrary as idbRemoveFromLibrary,
  removeFromPlaylist as idbRemoveFromPlaylist,
  unlike as idbUnlike,
  reorderPlaylistTracks,
  updatePlaylist,
} from '../db/idb';
import { deleteRecordingBlob } from '../utils/recordingsDb';

// ── Types ─────────────────────────────────────────────────────────────────────

/** Extended Playlist shape used by UI (superset of legacy Playlist). */
export interface HalftonePlaylist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  /** Legacy alias kept for old components */
  stationIds: string[];
}

interface LibraryStore extends LibraryState {
  // Liked track ids set (fast O(1) lookup)
  likedIds: Set<string>;
  // New-shape playlists
  htPlaylists: HalftonePlaylist[];
  // Tracks cache (id → Track)
  tracksCache: Map<string, Track>;

  /** Hydrate from IDB. Call once on app boot. */
  initLibrary: () => Promise<void>;

  // ── Legacy API (keeps old component interfaces working) ──────────────────
  toggleFavorite: (stationId: string) => void;
  isFavorite: (stationId: string) => boolean;
  addSavedSong: (song: Omit<SavedSong, 'id' | 'savedAt'>) => void;
  removeSavedSong: (id: string) => void;
  clearSavedSongs: () => void;
  addRecentlyPlayed: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  createPlaylist: (name: string, description?: string) => Promise<string>;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (playlistId: string, trackIdOrStationId: string) => void;
  removeFromPlaylist: (playlistId: string, trackIdOrStationId: string) => void;
  reorderPlaylist: (playlistId: string, trackIds: string[]) => void;
  recordListenTick: (stationId: string, seconds: number) => void;
  finishListenSession: (seconds: number) => void;
  exportSavedSongs: () => string;
  addRecording: (recording: Recording) => void;
  removeRecording: (id: string) => void;

  // ── New API (IDB-backed) ──────────────────────────────────────────────────
  /** Save a track to the user's library. */
  addTrackToLibrary: (track: Track) => void;
  /** Remove a track from library. */
  removeTrackFromLibrary: (trackId: string) => void;
  /** Like a track. */
  likeTrack: (trackId: string) => void;
  /** Unlike a track. */
  unlikeTrack: (trackId: string) => void;
  /** Check if liked (synchronous, reads in-memory set). */
  isLiked: (trackId: string) => boolean;
  /** Record a play session (called after 30s of listening). */
  recordPlay: (trackId: string, durationMs: number) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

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

function idbPlaylistToHalftone(p: {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}): HalftonePlaylist {
  return { ...p, stationIds: p.trackIds };
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useLibraryStore = create<LibraryStore>()((set, get) => ({
  // ── LibraryState (legacy) ──────────────────────────────────────────────────
  favorites: [],
  playlists: [], // legacy shape kept for compatibility
  savedSongs: [],
  recentlyPlayed: [],
  stats: DEFAULT_STATS,
  recordings: [],

  // ── New state ──────────────────────────────────────────────────────────────
  likedIds: new Set<string>(),
  htPlaylists: [],
  tracksCache: new Map<string, Track>(),

  // ── Boot hydration ─────────────────────────────────────────────────────────

  initLibrary: async () => {
    try {
      const [likedIds, idbPlaylists, libraryEntries, historyEntries, savedTracks] =
        await Promise.all([
          getAllLikedIds(),
          getAllPlaylists(),
          getAllLibraryEntries(),
          getHistory({ limit: 80 }),
          getAllSavedTracks(),
        ]);

      const tracksCache = new Map<string, Track>();
      for (const track of savedTracks) {
        tracksCache.set(track.id, track);
      }

      const htPlaylists = idbPlaylists.map(idbPlaylistToHalftone);

      // Convert IDB history to legacy HistoryEntry shape for old components
      const recentlyPlayed: HistoryEntry[] = historyEntries.map((h) => {
        const track = tracksCache.get(h.trackId);
        return {
          stationId: h.trackId,
          stationName: track?.title ?? h.trackId,
          timestamp: h.playedAt,
          icon: '🎵',
          color: track?.accentColor ?? '#1E3FFF',
          duration: Math.round(h.durationListenedMs / 1000),
        };
      });

      set({
        likedIds: new Set(likedIds),
        htPlaylists,
        tracksCache,
        recentlyPlayed,
        // Keep legacy playlists in sync for old components
        playlists: htPlaylists.map((p) => ({
          id: p.id,
          name: p.name,
          stationIds: p.trackIds,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
      });
    } catch (err) {
      console.error('[libraryStore] initLibrary failed:', err);
    }
  },

  // ── Legacy API ─────────────────────────────────────────────────────────────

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

  clearHistory: () => {
    void idbClearHistory().catch(console.error);
    set({ recentlyPlayed: [] });
  },

  createPlaylist: async (name: string, description = '') => {
    const playlist = await idbCreatePlaylist({ name, description });
    const ht = idbPlaylistToHalftone(playlist);
    set((state) => ({
      htPlaylists: [ht, ...state.htPlaylists],
      playlists: [
        {
          id: ht.id,
          name: ht.name,
          stationIds: [],
          createdAt: ht.createdAt,
          updatedAt: ht.updatedAt,
        },
        ...state.playlists,
      ],
    }));
    return playlist.id;
  },

  renamePlaylist: (id, name) => {
    void updatePlaylist(id, { name }).catch(console.error);
    set((state) => ({
      htPlaylists: state.htPlaylists.map((p) =>
        p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
      ),
      playlists: state.playlists.map((p) =>
        p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
      ),
    }));
  },

  deletePlaylist: (id) => {
    void idbDeletePlaylist(id).catch(console.error);
    set((state) => ({
      htPlaylists: state.htPlaylists.filter((p) => p.id !== id),
      playlists: state.playlists.filter((p) => p.id !== id),
    }));
  },

  addToPlaylist: (playlistId, trackIdOrStationId) => {
    void idbAddToPlaylist(playlistId, trackIdOrStationId).catch(console.error);
    set((state) => ({
      htPlaylists: state.htPlaylists.map((p) =>
        p.id === playlistId
          ? p.trackIds.includes(trackIdOrStationId)
            ? p
            : {
                ...p,
                trackIds: [...p.trackIds, trackIdOrStationId],
                stationIds: [...p.stationIds, trackIdOrStationId],
                updatedAt: Date.now(),
              }
          : p,
      ),
      playlists: state.playlists.map((p) =>
        p.id === playlistId
          ? p.stationIds.includes(trackIdOrStationId)
            ? p
            : { ...p, stationIds: [...p.stationIds, trackIdOrStationId], updatedAt: Date.now() }
          : p,
      ),
    }));
  },

  removeFromPlaylist: (playlistId, trackIdOrStationId) => {
    void idbRemoveFromPlaylist(playlistId, trackIdOrStationId).catch(console.error);
    set((state) => ({
      htPlaylists: state.htPlaylists.map((p) =>
        p.id === playlistId
          ? {
              ...p,
              trackIds: p.trackIds.filter((id) => id !== trackIdOrStationId),
              stationIds: p.stationIds.filter((id) => id !== trackIdOrStationId),
              updatedAt: Date.now(),
            }
          : p,
      ),
      playlists: state.playlists.map((p) =>
        p.id === playlistId
          ? {
              ...p,
              stationIds: p.stationIds.filter((id) => id !== trackIdOrStationId),
              updatedAt: Date.now(),
            }
          : p,
      ),
    }));
  },

  reorderPlaylist: (playlistId, trackIds) => {
    void reorderPlaylistTracks(playlistId, trackIds).catch(console.error);
    set((state) => ({
      htPlaylists: state.htPlaylists.map((p) =>
        p.id === playlistId ? { ...p, trackIds, stationIds: trackIds, updatedAt: Date.now() } : p,
      ),
    }));
  },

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
      if (seconds < 30) return state;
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
    void deleteRecordingBlob(id).catch(() => undefined);
    set((state) => ({
      recordings: state.recordings.filter((r) => r.id !== id),
    }));
  },

  exportSavedSongs: () => {
    const items = get().savedSongs;
    const lines = items.map(
      (s) => `${new Date(s.savedAt).toISOString()}\t${s.stationName}\t${s.genre}`,
    );
    return ['# Halftone — Saved Songs', `# Exported ${new Date().toISOString()}`, ...lines].join(
      '\n',
    );
  },

  // ── New IDB-backed API ────────────────────────────────────────────────────

  addTrackToLibrary: (track) => {
    void idbAddToLibrary(track).catch(console.error);
    set((state) => {
      const next = new Map(state.tracksCache);
      next.set(track.id, track);
      return { tracksCache: next };
    });
  },

  removeTrackFromLibrary: (trackId) => {
    void idbRemoveFromLibrary(trackId).catch(console.error);
    set((state) => {
      const next = new Map(state.tracksCache);
      next.delete(trackId);
      return { tracksCache: next };
    });
  },

  likeTrack: (trackId) => {
    void idbLike(trackId).catch(console.error);
    set((state) => {
      const next = new Set(state.likedIds);
      next.add(trackId);
      return { likedIds: next };
    });
  },

  unlikeTrack: (trackId) => {
    void idbUnlike(trackId).catch(console.error);
    set((state) => {
      const next = new Set(state.likedIds);
      next.delete(trackId);
      return { likedIds: next };
    });
  },

  isLiked: (trackId) => get().likedIds.has(trackId),

  recordPlay: (trackId, durationMs) => {
    void idbRecordPlay(trackId, durationMs).catch(console.error);
  },
}));
