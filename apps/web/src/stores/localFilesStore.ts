/**
 * localFilesStore.ts — Zustand store for locally-imported audio files.
 *
 * Mirrors IDB state in memory for fast synchronous reads.
 * Blob URLs are managed by upload-ingest.ts (getBlobUrl / revokeBlobUrl).
 *
 * Boot hydration: call initLocalFiles() once in the root layout.
 */

import { create } from 'zustand';
import type { IDBUserTrack } from '../db/idb';
import {
  clearUserBlobs,
  clearUserTracks,
  deleteUserBlob,
  deleteUserTrack,
  getAllUserTracks,
} from '../db/idb';
import {
  getBlobUrl,
  loadUserTracksFromIDB,
  revokeBlobUrl,
  userTrackToCatalog,
} from '../lib/upload-ingest';
import type { CatalogTrack } from './playerStore';

interface LocalFilesStore {
  /** All locally-imported track metadata, newest-first. */
  userTracks: IDBUserTrack[];
  /** Whether the initial IDB hydration has completed. */
  hydrated: boolean;

  /** Called on app boot to load track metadata from IDB. */
  initLocalFiles: () => Promise<void>;

  /**
   * Add ingested tracks to the in-memory list.
   * Called live during ingest so the Library tab updates without reload.
   */
  addUserTracks: (tracks: CatalogTrack[]) => void;

  /** Delete a single track (metadata + blob). */
  deleteUserTrack: (id: string) => Promise<void>;

  /** Delete all local files (metadata + blobs). */
  clearAllLocalFiles: () => Promise<void>;

  /** Delete all blobs but keep metadata (frees space). */
  clearCachedBlobs: () => Promise<void>;

  /**
   * Re-scan a track's metadata from IDB (no-op placeholder — full re-parse
   * would require re-reading the blob which is expensive; kept for UI hook).
   */
  rescanTrack: (id: string) => Promise<void>;

  /** Return a playable CatalogTrack for a given user track id. */
  getPlayableCatalogTrack: (id: string) => Promise<CatalogTrack | null>;
}

export const useLocalFilesStore = create<LocalFilesStore>()((set, get) => ({
  userTracks: [],
  hydrated: false,

  initLocalFiles: async () => {
    try {
      const tracks = await loadUserTracksFromIDB();
      set({ userTracks: tracks, hydrated: true });
    } catch (err) {
      console.warn('[localFilesStore] initLocalFiles failed:', err);
      set({ hydrated: true });
    }
  },

  addUserTracks: (tracks) => {
    // We receive CatalogTrack from the ingest pipeline; we need IDBUserTrack
    // metadata. The full IDBUserTrack is already in IDB at this point —
    // refresh from IDB so we have the complete shape.
    void getAllUserTracks().then((all) => {
      set({ userTracks: all });
    });
    // Suppress unused variable warning — tracks param used for future extension.
    void tracks;
  },

  deleteUserTrack: async (id) => {
    revokeBlobUrl(id);
    await Promise.all([deleteUserTrack(id), deleteUserBlob(id)]);
    set((state) => ({ userTracks: state.userTracks.filter((t) => t.id !== id) }));
  },

  clearAllLocalFiles: async () => {
    const { userTracks } = get();
    for (const t of userTracks) revokeBlobUrl(t.id);
    await Promise.all([clearUserTracks(), clearUserBlobs()]);
    set({ userTracks: [] });
  },

  clearCachedBlobs: async () => {
    const { userTracks } = get();
    for (const t of userTracks) revokeBlobUrl(t.id);
    await clearUserBlobs();
    // Keep metadata in memory — blobs will be re-imported on next drop.
  },

  rescanTrack: async (id) => {
    // For now: refresh metadata from IDB (a full re-parse would require
    // re-reading the blob, which we leave to a future enhancement).
    const all = await getAllUserTracks();
    const track = all.find((t) => t.id === id);
    if (track) {
      set((state) => ({
        userTracks: state.userTracks.map((t) => (t.id === id ? track : t)),
      }));
    }
  },

  getPlayableCatalogTrack: async (id) => {
    const { userTracks } = get();
    const track = userTracks.find((t) => t.id === id);
    if (!track) return null;
    const url = await getBlobUrl(id);
    if (!url) return null;
    return userTrackToCatalog(track, url);
  },
}));
