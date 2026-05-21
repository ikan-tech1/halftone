/**
 * idb.ts — IndexedDB persistence layer for Halftone.
 *
 * Schema version history:
 *   v1 (2026-05-21) — initial: tracks, library, playlists, history, likes,
 *                     settings, dj_conversations
 *   v2 (2026-05-21) — local file upload: userTracks, userBlobs
 *
 * Storage estimate: ~2 MB per 1000 tracks (metadata only, no blobs).
 * Audio blobs live in recordingsDb.ts (separate store, separate quota).
 *
 * All helpers return Promises. Zustand stores call these fire-and-forget
 * on every mutation but keep in-memory caches for synchronous reads.
 */

import type { Track } from '@halftone/state';
import { type DBSchema, type IDBPDatabase, openDB } from 'idb';

// ── Schema ────────────────────────────────────────────────────────────────────

/** A track cached from the catalog. Keyed by track id. */
export interface IDBTrack extends Track {
  cachedAt: number;
}

/** A track the user has saved to their library. */
export interface IDBLibraryEntry {
  trackId: string;
  savedAt: number;
}

/** A user-created playlist. */
export interface IDBPlaylist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

/** A listening history entry. */
export interface IDBHistoryEntry {
  /** Auto-incremented primary key. */
  pk?: number;
  trackId: string;
  playedAt: number;
  durationListenedMs: number;
}

/** A liked track. */
export interface IDBLike {
  trackId: string;
  likedAt: number;
}

/** A settings key-value pair. */
export interface IDBSetting {
  key: string;
  value: unknown;
}

/** A DJ chat session. */
export interface IDBDjConversation {
  id: string;
  messages: unknown[];
  createdAt: number;
  updatedAt: number;
}

/**
 * A locally-imported audio file's metadata.
 * The blob is stored separately in the `userBlobs` store.
 */
export interface IDBUserTrack {
  /** UUID generated at import time. */
  id: string;
  title: string;
  artist: string;
  album: string;
  year?: number;
  durationMs: number;
  /** SHA-256 hex digest — used for deduplication. */
  hash: string;
  mimeType: string;
  sizeBytes: number;
  importedAt: number;
  /** Small ~200×200 base64 cover thumbnail (data URL). May be empty string. */
  coverThumbnail: string;
}

/** Stores the raw audio blob for a user-imported track. Key = IDBUserTrack.id */
export interface IDBUserBlob {
  id: string;
  blob: Blob;
}

interface HalftoneDB extends DBSchema {
  tracks: {
    key: string;
    value: IDBTrack;
    indexes: { 'by-artist': string };
  };
  library: {
    key: string; // trackId
    value: IDBLibraryEntry;
    indexes: { 'by-savedAt': number };
  };
  playlists: {
    key: string; // id
    value: IDBPlaylist;
    indexes: { 'by-updatedAt': number };
  };
  history: {
    key: number; // auto-increment pk
    value: IDBHistoryEntry;
    indexes: { 'by-playedAt': number; 'by-trackId': string };
  };
  likes: {
    key: string; // trackId
    value: IDBLike;
    indexes: { 'by-likedAt': number };
  };
  settings: {
    key: string; // key
    value: IDBSetting;
  };
  dj_conversations: {
    key: string; // id
    value: IDBDjConversation;
    indexes: { 'by-updatedAt': number };
  };
  userTracks: {
    key: string; // id
    value: IDBUserTrack;
    indexes: { 'by-importedAt': number; 'by-artist': string; 'by-hash': string };
  };
  userBlobs: {
    key: string; // id (matches userTracks.id)
    value: IDBUserBlob;
  };
}

// ── Open / upgrade ────────────────────────────────────────────────────────────

const DB_NAME = 'halftone';
const DB_VERSION = 2;

let _db: IDBPDatabase<HalftoneDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<HalftoneDB>> {
  if (_db) return _db;

  _db = await openDB<HalftoneDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // v1 — initial schema
      if (oldVersion < 1) {
        // tracks
        const tracksStore = db.createObjectStore('tracks', { keyPath: 'id' });
        tracksStore.createIndex('by-artist', 'artist');

        // library
        const libraryStore = db.createObjectStore('library', { keyPath: 'trackId' });
        libraryStore.createIndex('by-savedAt', 'savedAt');

        // playlists
        const playlistsStore = db.createObjectStore('playlists', { keyPath: 'id' });
        playlistsStore.createIndex('by-updatedAt', 'updatedAt');

        // history
        const historyStore = db.createObjectStore('history', {
          keyPath: 'pk',
          autoIncrement: true,
        });
        historyStore.createIndex('by-playedAt', 'playedAt');
        historyStore.createIndex('by-trackId', 'trackId');

        // likes
        const likesStore = db.createObjectStore('likes', { keyPath: 'trackId' });
        likesStore.createIndex('by-likedAt', 'likedAt');

        // settings
        db.createObjectStore('settings', { keyPath: 'key' });

        // dj_conversations
        const djStore = db.createObjectStore('dj_conversations', { keyPath: 'id' });
        djStore.createIndex('by-updatedAt', 'updatedAt');
      }

      // v2 — local file upload stores
      if (oldVersion < 2) {
        const userTracksStore = db.createObjectStore('userTracks', { keyPath: 'id' });
        userTracksStore.createIndex('by-importedAt', 'importedAt');
        userTracksStore.createIndex('by-artist', 'artist');
        userTracksStore.createIndex('by-hash', 'hash');

        db.createObjectStore('userBlobs', { keyPath: 'id' });
      }
    },

    blocked() {
      // Another tab has an older version open. Prompt user to reload.
      console.warn('[idb] Database upgrade blocked — close other Halftone tabs.');
    },

    blocking() {
      // This tab is blocking an upgrade in another tab. Close our connection.
      _db?.close();
      _db = null;
    },

    terminated() {
      _db = null;
    },
  });

  return _db;
}

// ── Tracks ────────────────────────────────────────────────────────────────────

/** Cache a track from the catalog. Upserts by id. */
export async function saveTrack(track: Track): Promise<void> {
  const db = await getDB();
  await db.put('tracks', { ...track, cachedAt: Date.now() });
}

/** Retrieve a cached track. Returns undefined if not found. */
export async function getTrack(id: string): Promise<IDBTrack | undefined> {
  const db = await getDB();
  return db.get('tracks', id);
}

/** Get all tracks in the user's library (saved, not cache). */
export async function getAllSavedTracks(): Promise<IDBTrack[]> {
  const db = await getDB();
  const libraryEntries = await db.getAll('library');
  const tracks: IDBTrack[] = [];
  for (const entry of libraryEntries) {
    const track = await db.get('tracks', entry.trackId);
    if (track) tracks.push(track);
  }
  return tracks;
}

// ── Library ───────────────────────────────────────────────────────────────────

/** Add a track to the user's library. Also caches the track metadata. */
export async function addToLibrary(track: Track): Promise<void> {
  const db = await getDB();
  await db.put('tracks', { ...track, cachedAt: Date.now() });
  await db.put('library', { trackId: track.id, savedAt: Date.now() });
}

/** Remove a track from the user's library. */
export async function removeFromLibrary(trackId: string): Promise<void> {
  const db = await getDB();
  await db.delete('library', trackId);
}

/** Get all library entry records (just the ids + timestamps). */
export async function getAllLibraryEntries(): Promise<IDBLibraryEntry[]> {
  const db = await getDB();
  return db.getAll('library');
}

// ── Playlists ─────────────────────────────────────────────────────────────────

/** Create a new playlist. Returns the new playlist object. */
export async function createPlaylist(opts: {
  name: string;
  description?: string;
  coverUrl?: string;
}): Promise<IDBPlaylist> {
  const db = await getDB();
  const playlist: IDBPlaylist = {
    id: crypto.randomUUID(),
    name: opts.name,
    description: opts.description ?? '',
    coverUrl: opts.coverUrl ?? '',
    trackIds: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await db.put('playlists', playlist);
  return playlist;
}

/** Add a track to a playlist (no-op if already present). */
export async function addToPlaylist(playlistId: string, trackId: string): Promise<void> {
  const db = await getDB();
  const playlist = await db.get('playlists', playlistId);
  if (!playlist) return;
  if (playlist.trackIds.includes(trackId)) return;
  await db.put('playlists', {
    ...playlist,
    trackIds: [...playlist.trackIds, trackId],
    updatedAt: Date.now(),
  });
}

/** Remove a track from a playlist. */
export async function removeFromPlaylist(playlistId: string, trackId: string): Promise<void> {
  const db = await getDB();
  const playlist = await db.get('playlists', playlistId);
  if (!playlist) return;
  await db.put('playlists', {
    ...playlist,
    trackIds: playlist.trackIds.filter((id) => id !== trackId),
    updatedAt: Date.now(),
  });
}

/** Reorder tracks in a playlist (full replacement of trackIds). */
export async function reorderPlaylistTracks(playlistId: string, trackIds: string[]): Promise<void> {
  const db = await getDB();
  const playlist = await db.get('playlists', playlistId);
  if (!playlist) return;
  await db.put('playlists', { ...playlist, trackIds, updatedAt: Date.now() });
}

/** Update a playlist's metadata. */
export async function updatePlaylist(
  playlistId: string,
  updates: Partial<Pick<IDBPlaylist, 'name' | 'description' | 'coverUrl'>>,
): Promise<void> {
  const db = await getDB();
  const playlist = await db.get('playlists', playlistId);
  if (!playlist) return;
  await db.put('playlists', { ...playlist, ...updates, updatedAt: Date.now() });
}

/** Delete a playlist. */
export async function deletePlaylist(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('playlists', id);
}

/** Get a single playlist. */
export async function getPlaylist(id: string): Promise<IDBPlaylist | undefined> {
  const db = await getDB();
  return db.get('playlists', id);
}

/** Get all playlists, newest-updated first. */
export async function getAllPlaylists(): Promise<IDBPlaylist[]> {
  const db = await getDB();
  const all = await db.getAll('playlists');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

// ── History ───────────────────────────────────────────────────────────────────

/** Record a play event. Call after 30s of continuous listening. */
export async function recordPlay(trackId: string, durationMs: number): Promise<void> {
  const db = await getDB();
  await db.add('history', { trackId, playedAt: Date.now(), durationListenedMs: durationMs });
}

export interface HistoryQueryOptions {
  limit?: number;
  since?: number; // timestamp ms
}

/** Get listening history, reverse-chronological. */
export async function getHistory(opts: HistoryQueryOptions = {}): Promise<IDBHistoryEntry[]> {
  const db = await getDB();
  const { limit = 200, since } = opts;

  // Use index for efficient ordering
  const tx = db.transaction('history', 'readonly');
  const index = tx.store.index('by-playedAt');

  const results: IDBHistoryEntry[] = [];
  // openCursor with 'prev' direction gives newest first
  let cursor = await index.openCursor(null, 'prev');

  while (cursor) {
    const entry = cursor.value;
    if (since !== undefined && entry.playedAt < since) break;
    results.push(entry);
    if (results.length >= limit) break;
    cursor = await cursor.continue();
  }

  return results;
}

/** Clear all listening history. */
export async function clearHistory(): Promise<void> {
  const db = await getDB();
  await db.clear('history');
}

// ── Likes ─────────────────────────────────────────────────────────────────────

/** Like a track. */
export async function like(trackId: string): Promise<void> {
  const db = await getDB();
  await db.put('likes', { trackId, likedAt: Date.now() });
}

/** Unlike a track. */
export async function unlike(trackId: string): Promise<void> {
  const db = await getDB();
  await db.delete('likes', trackId);
}

/** Check if a track is liked. */
export async function isLiked(trackId: string): Promise<boolean> {
  const db = await getDB();
  const entry = await db.get('likes', trackId);
  return entry !== undefined;
}

/** Get all liked track ids, newest-liked first. */
export async function getAllLikedIds(): Promise<string[]> {
  const db = await getDB();
  const all = await db.getAll('likes');
  return all.sort((a, b) => b.likedAt - a.likedAt).map((l) => l.trackId);
}

// ── Settings ──────────────────────────────────────────────────────────────────

/** Save a setting value. */
export async function saveSetting(key: string, value: unknown): Promise<void> {
  const db = await getDB();
  await db.put('settings', { key, value });
}

/** Get a setting value. Returns undefined if not set. */
export async function getSetting<T = unknown>(key: string): Promise<T | undefined> {
  const db = await getDB();
  const entry = await db.get('settings', key);
  return entry?.value as T | undefined;
}

// ── DJ Conversations ──────────────────────────────────────────────────────────

/** Save or update a DJ conversation session. */
export async function saveDjConversation(
  id: string,
  messages: unknown[],
): Promise<IDBDjConversation> {
  const db = await getDB();
  const existing = await db.get('dj_conversations', id);
  const convo: IDBDjConversation = {
    id,
    messages,
    createdAt: existing?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
  };
  await db.put('dj_conversations', convo);
  return convo;
}

/** Get a DJ conversation session. */
export async function getDjConversation(id: string): Promise<IDBDjConversation | undefined> {
  const db = await getDB();
  return db.get('dj_conversations', id);
}

/** Get all DJ conversations, newest first. */
export async function getAllDjConversations(): Promise<IDBDjConversation[]> {
  const db = await getDB();
  const all = await db.getAll('dj_conversations');
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Delete a DJ conversation. */
export async function deleteDjConversation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('dj_conversations', id);
}

// ── User Tracks (local file imports) ──────────────────────────────────────────

/** Save or upsert a user-imported track's metadata. */
export async function saveUserTrack(track: IDBUserTrack): Promise<void> {
  const db = await getDB();
  await db.put('userTracks', track);
}

/** Retrieve a user track by id. */
export async function getUserTrack(id: string): Promise<IDBUserTrack | undefined> {
  const db = await getDB();
  return db.get('userTracks', id);
}

/** Find a user track by SHA-256 hash (for deduplication). */
export async function getUserTrackByHash(hash: string): Promise<IDBUserTrack | undefined> {
  const db = await getDB();
  return db.getFromIndex('userTracks', 'by-hash', hash);
}

/** Get all user tracks, newest-imported first. */
export async function getAllUserTracks(): Promise<IDBUserTrack[]> {
  const db = await getDB();
  const all = await db.getAll('userTracks');
  return all.sort((a, b) => b.importedAt - a.importedAt);
}

/** Delete a user track's metadata. */
export async function deleteUserTrack(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('userTracks', id);
}

/** Delete all user track metadata. */
export async function clearUserTracks(): Promise<void> {
  const db = await getDB();
  await db.clear('userTracks');
}

// ── User Blobs ────────────────────────────────────────────────────────────────

/** Store the raw audio blob for a user track. */
export async function saveUserBlob(id: string, blob: Blob): Promise<void> {
  const db = await getDB();
  await db.put('userBlobs', { id, blob });
}

/** Retrieve the raw audio blob for a user track. Returns undefined if not found. */
export async function getUserBlob(id: string): Promise<Blob | undefined> {
  const db = await getDB();
  const entry = await db.get('userBlobs', id);
  return entry?.blob;
}

/** Delete a user track's blob (keeps metadata). */
export async function deleteUserBlob(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('userBlobs', id);
}

/** Delete all user blobs (keeps metadata). */
export async function clearUserBlobs(): Promise<void> {
  const db = await getDB();
  await db.clear('userBlobs');
}

// ── Utility ───────────────────────────────────────────────────────────────────

/**
 * Estimate storage usage in bytes. Uses the StorageManager API where available.
 * Returns null in contexts where the API is unavailable (e.g., some test envs).
 */
export async function estimateStorageUsage(): Promise<{
  usageBytes: number;
  quotaBytes: number;
} | null> {
  if (!navigator?.storage?.estimate) return null;
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { usageBytes: usage, quotaBytes: quota };
}
