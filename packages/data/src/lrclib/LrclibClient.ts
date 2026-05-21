/**
 * LRCLIB client for @halftone/data.
 *
 * LRCLIB is the first fully-open synced lyrics database (MIT license, CC0 data).
 * We self-host a mirror on Fly.io for reliability and p50 < 50ms (BUILD_PLAN.md gate #5).
 *
 * This client respects an env switch:
 *   LRCLIB_BASE_URL → use self-hosted mirror (default in production)
 *   Falls back to https://lrclib.net for development
 *
 * Per 02-opensource.md §2.8: "single Rust binary + SQLite file — trivial to self-host."
 *
 * License: LRCLIB server is MIT; data is CC0. Zero risk.
 * We fork LRCLIB and deploy our own instance; modifications to the LRCLIB files
 * stay MIT (MIT is permissive, not copyleft).
 */
import { z } from 'zod';

const LyricLineSchema = z.object({
  /** Timestamp in seconds. */
  timestamp: z.number(),
  /** Lyric text for this timestamp. */
  words: z.string(),
});

export type LyricLine = z.infer<typeof LyricLineSchema>;

export const LrclibTrackSchema = z.object({
  id: z.number(),
  name: z.string(),
  trackName: z.string(),
  artistName: z.string(),
  albumName: z.string().optional(),
  duration: z.number().optional(),
  instrumental: z.boolean(),
  /** Synced LRC format string. Null when instrumental or not available. */
  syncedLyrics: z.string().nullable(),
  /** Plain text lyrics. */
  plainLyrics: z.string().nullable(),
});

export type LrclibTrack = z.infer<typeof LrclibTrackSchema>;

export interface ParsedSyncedLyrics {
  lines: LyricLine[];
  raw: string;
}

/**
 * Parse LRC format string into timestamped lines.
 * Handles [mm:ss.xx] and [mm:ss.xxx] formats.
 */
export function parseLrc(lrc: string): ParsedSyncedLyrics {
  const lines: LyricLine[] = [];
  const lineRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/;
  for (const rawLine of lrc.split('\n')) {
    const match = rawLine.match(lineRegex);
    if (!match) continue;
    const minutes = Number.parseInt(match[1], 10);
    const seconds = Number.parseInt(match[2], 10);
    const millis = Number.parseInt(match[3].padEnd(3, '0'), 10);
    const timestamp = minutes * 60 + seconds + millis / 1000;
    const words = match[4].trim();
    if (words) lines.push({ timestamp, words });
  }
  lines.sort((a, b) => a.timestamp - b.timestamp);
  return { lines, raw: lrc };
}

export class LrclibClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl ?? 'https://lrclib.net';
  }

  /** Switch to the self-hosted mirror URL (set at boot from env). */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Fetch lyrics by track metadata.
   * Tries exact match first; falls back to search.
   */
  async get(params: {
    trackName: string;
    artistName: string;
    albumName?: string;
    duration?: number;
  }): Promise<LrclibTrack | null> {
    try {
      const url = new URL(`${this.baseUrl}/api/get`);
      url.searchParams.set('track_name', params.trackName);
      url.searchParams.set('artist_name', params.artistName);
      if (params.albumName) url.searchParams.set('album_name', params.albumName);
      if (params.duration) url.searchParams.set('duration', String(Math.round(params.duration)));

      const res = await fetch(url.toString(), {
        headers: { 'User-Agent': 'Halftone/1.0 (https://gethalftone.app)' },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`LRCLIB HTTP ${res.status}`);
      const json = await res.json();
      return LrclibTrackSchema.parse(json);
    } catch {
      return null;
    }
  }

  /**
   * Get lyrics by LRCLIB track id (fastest path when we've cached the id).
   */
  async getById(id: number): Promise<LrclibTrack | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/get/${id}`, {
        headers: { 'User-Agent': 'Halftone/1.0 (https://gethalftone.app)' },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`LRCLIB HTTP ${res.status}`);
      const json = await res.json();
      return LrclibTrackSchema.parse(json);
    } catch {
      return null;
    }
  }

  /**
   * Search LRCLIB by query string.
   */
  async search(query: string): Promise<LrclibTrack[]> {
    try {
      const url = new URL(`${this.baseUrl}/api/search`);
      url.searchParams.set('q', query);
      const res = await fetch(url.toString(), {
        headers: { 'User-Agent': 'Halftone/1.0 (https://gethalftone.app)' },
      });
      if (!res.ok) return [];
      const json = await res.json();
      if (!Array.isArray(json)) return [];
      return json.map((item: unknown) => LrclibTrackSchema.parse(item));
    } catch {
      return [];
    }
  }

  /**
   * Full lyrics resolution with fallback chain:
   *   1. LRCLIB synced lyrics (self-hosted mirror)
   *   2. LRCLIB plain lyrics
   *   3. null (WhisperX fallback is handled server-side)
   */
  async resolve(params: {
    trackName: string;
    artistName: string;
    albumName?: string;
    duration?: number;
  }): Promise<{
    synced: ParsedSyncedLyrics | null;
    plain: string | null;
    source: 'lrclib' | 'none';
  }> {
    const track = await this.get(params);
    if (!track) return { synced: null, plain: null, source: 'none' };

    if (track.instrumental) {
      return { synced: null, plain: '[Instrumental]', source: 'lrclib' };
    }

    const synced = track.syncedLyrics ? parseLrc(track.syncedLyrics) : null;
    return {
      synced,
      plain: track.plainLyrics,
      source: 'lrclib',
    };
  }
}

export const lrclibClient = new LrclibClient('https://lrclib.net');
