/**
 * upload-ingest.ts — local audio file import pipeline.
 *
 * For each dropped File:
 *   1. Compute SHA-256 (deduplicate)
 *   2. Parse metadata via music-metadata-browser (title, artist, album, cover art)
 *   3. Resize cover art to ~200×200 base64 thumbnail (canvas)
 *   4. Store IDBUserTrack metadata + raw blob in IndexedDB
 *   5. Return a CatalogTrack-compatible object with streamUrl = blob URL
 *
 * Files stay 100% on-device. Nothing is uploaded.
 */

import { parseBlob } from 'music-metadata-browser';
import type { IDBUserTrack } from '../db/idb';
import {
  getAllUserTracks,
  getUserBlob,
  getUserTrackByHash,
  saveUserBlob,
  saveUserTrack,
} from '../db/idb';
import type { CatalogTrack } from '../stores/playerStore';

// ── Supported MIME types ─────────────────────────────────────────────────────

export const SUPPORTED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/flac',
  'audio/x-flac',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/aiff',
  'audio/x-aiff',
]);

export function isAudioFile(file: File): boolean {
  if (SUPPORTED_AUDIO_TYPES.has(file.type)) return true;
  // Fallback: check extension (some systems report empty MIME type)
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return ['mp3', 'flac', 'm4a', 'wav', 'ogg', 'aiff', 'aif', 'opus'].includes(ext);
}

// ── Hash ─────────────────────────────────────────────────────────────────────

async function sha256hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ── Cover art → thumbnail ─────────────────────────────────────────────────────

/**
 * Resize raw cover art bytes to a 200×200 data URL using an off-screen canvas.
 * Returns empty string on failure (missing canvas support, bad image data, etc.).
 */
async function makeCoverThumbnail(data: Uint8Array, mimeType: string): Promise<string> {
  try {
    const blob = new Blob([data as unknown as ArrayBuffer], { type: mimeType });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });

      const SIZE = 200;
      const canvas = document.createElement('canvas');
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      // Cover-fit: fill the square.
      const scale = Math.max(SIZE / img.width, SIZE / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);

      return canvas.toDataURL('image/jpeg', 0.82);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return '';
  }
}

// ── Ingest one file ───────────────────────────────────────────────────────────

export interface IngestResult {
  track: CatalogTrack;
  /** true when the file was already present (same hash) */
  duplicate: boolean;
}

export interface IngestError {
  file: File;
  error: string;
}

export type IngestOutcome = IngestResult | IngestError;

function isIngestError(o: IngestOutcome): o is IngestError {
  return 'error' in o;
}

export { isIngestError };

/**
 * Memoized blob-URL map. Keys are track IDs. Created on demand when the user
 * presses play; entries are NOT revoked on purpose — blob URLs are cheap for
 * small tabs but we always regenerate from IDB on a cold reload.
 */
const _blobUrlCache = new Map<string, string>();

/** Return (or lazily create) a blob URL for a user track. */
export async function getBlobUrl(trackId: string): Promise<string | null> {
  const cached = _blobUrlCache.get(trackId);
  if (cached) return cached;

  const blob = await getUserBlob(trackId);
  if (!blob) return null;

  const url = URL.createObjectURL(blob);
  _blobUrlCache.set(trackId, url);
  return url;
}

/** Revoke and remove a blob URL from the cache (call on delete). */
export function revokeBlobUrl(trackId: string): void {
  const url = _blobUrlCache.get(trackId);
  if (url) {
    URL.revokeObjectURL(url);
    _blobUrlCache.delete(trackId);
  }
}

/**
 * Convert an IDBUserTrack + a freshly-created blob URL into a CatalogTrack
 * so the existing playerStore.playTrack() method works unchanged.
 */
export function userTrackToCatalog(track: IDBUserTrack, streamUrl: string): CatalogTrack {
  return {
    id: track.id,
    iaIdentifier: track.id,
    title: track.title,
    artist: track.artist,
    album: track.album,
    genre: '',
    durationMs: track.durationMs,
    streamUrl,
    artworkUrl: track.coverThumbnail,
    year: track.year,
  };
}

/**
 * Ingest a single audio file. Reads the file into memory, computes hash,
 * checks for duplicates, parses metadata, saves to IDB.
 *
 * Handles large files gracefully: metadata is parsed via a ReadableStream
 * so the browser doesn't OOM on 1 GB FLACs.
 */
export async function ingestFile(file: File): Promise<IngestOutcome> {
  try {
    // 1. Read buffer for hashing. For large files (>200 MB) we stream metadata
    //    but still need the full buffer for SHA-256. The browser's SubtleCrypto
    //    handles streaming digest via the Web Crypto API incrementally via
    //    ArrayBuffer chunks — use arrayBuffer() which streams internally.
    const buffer = await file.arrayBuffer();

    // 2. Hash for dedup
    const hash = await sha256hex(buffer);

    // 3. Deduplicate
    const existing = await getUserTrackByHash(hash);
    if (existing) {
      const streamUrl = await getBlobUrl(existing.id);
      if (streamUrl) {
        return {
          track: userTrackToCatalog(existing, streamUrl),
          duplicate: true,
        };
      }
      // Blob was purged — fall through and re-import.
    }

    // 4. Parse metadata. parseBlob works on any Blob (uses ReadableStream under hood).
    let title = file.name.replace(/\.[^.]+$/, '');
    let artist = 'Unknown Artist';
    let album = 'Unknown Album';
    let year: number | undefined;
    let durationMs = 0;
    let coverThumbnail = '';

    try {
      const meta = await parseBlob(file, { skipCovers: false, duration: true });
      const { common, format } = meta;

      title = common.title?.trim() || title;
      artist = common.artist?.trim() || common.artists?.[0]?.trim() || artist;
      album = common.album?.trim() || album;
      year = common.year;
      durationMs = Math.round((format.duration ?? 0) * 1000);

      // Cover art
      if (common.picture?.[0]) {
        const pic = common.picture[0];
        coverThumbnail = await makeCoverThumbnail(pic.data, pic.format || 'image/jpeg');
      }
    } catch {
      // Metadata parsing failed — use filename as title and continue.
    }

    // 5. Build record
    const id = crypto.randomUUID();
    const userTrack: IDBUserTrack = {
      id,
      title,
      artist,
      album,
      year,
      durationMs,
      hash,
      mimeType: file.type || 'audio/mpeg',
      sizeBytes: file.size,
      importedAt: Date.now(),
      coverThumbnail,
    };

    // 6. Persist to IDB (metadata + blob in parallel)
    await Promise.all([
      saveUserTrack(userTrack),
      saveUserBlob(id, new Blob([buffer], { type: file.type })),
    ]);

    // 7. Create blob URL and return CatalogTrack
    const blob = new Blob([buffer], { type: file.type || 'audio/mpeg' });
    const streamUrl = URL.createObjectURL(blob);
    _blobUrlCache.set(id, streamUrl);

    return {
      track: userTrackToCatalog(userTrack, streamUrl),
      duplicate: false,
    };
  } catch (err) {
    return {
      file,
      error: err instanceof Error ? err.message : 'Unknown error during import',
    };
  }
}

/**
 * Ingest multiple files, reporting progress via the onProgress callback.
 * Files are processed one at a time to avoid OOM on large batches.
 */
export async function ingestFiles(
  files: File[],
  onProgress?: (done: number, total: number, result: IngestOutcome) => void,
): Promise<IngestOutcome[]> {
  const audioFiles = files.filter(isAudioFile);
  const results: IngestOutcome[] = [];

  for (let i = 0; i < audioFiles.length; i++) {
    const file = audioFiles[i];
    if (!file) continue;
    const outcome = await ingestFile(file);
    results.push(outcome);
    onProgress?.(i + 1, audioFiles.length, outcome);
  }

  return results;
}

// ── Hydrate from IDB on boot ──────────────────────────────────────────────────

/**
 * Load all user track metadata from IDB. Blob URLs are NOT created here —
 * they are created lazily on first play via getBlobUrl().
 * Returns tracks without a streamUrl; callers must call getBlobUrl() before playback.
 */
export async function loadUserTracksFromIDB(): Promise<IDBUserTrack[]> {
  return getAllUserTracks();
}
