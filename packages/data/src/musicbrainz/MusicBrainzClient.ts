/**
 * MusicBrainz API client for @halftone/data.
 *
 * Rate limit: 1 req/sec per IP (MusicBrainz policy).
 * This client enforces the rate limit via a simple token-bucket queue.
 *
 * In production, we mirror the MusicBrainz database dumps to our Postgres
 * weekly (BUILD_PLAN.md deliverable). This client is used for live lookups
 * on new tracks that aren't in the local mirror yet.
 *
 * Per 02-opensource.md §2.5: "Mirror MusicBrainz dumps to S3/Postgres weekly."
 * Per ARCHITECTURE.md §5.1: MusicBrainz data lives in the `track.mbid` column.
 *
 * License: MusicBrainz data is CC0. Client code is ours (no fork).
 * User-Agent string is REQUIRED per MusicBrainz ToS.
 */
import { z } from 'zod';

const MB_API = 'https://musicbrainz.org/ws/2';
const RATE_LIMIT_MS = 1100; // slightly over 1s to be safe

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const MBRecordingSchema = z.object({
  id: z.string(), // MBID
  title: z.string(),
  length: z.number().nullable().optional(), // ms
  'artist-credit': z
    .array(
      z.object({
        name: z.string().optional(),
        artist: z.object({ id: z.string(), name: z.string() }),
      }),
    )
    .optional(),
  releases: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        date: z.string().optional(),
        'artist-credit': z
          .array(
            z.object({
              name: z.string().optional(),
              artist: z.object({ id: z.string(), name: z.string() }),
            }),
          )
          .optional(),
        'cover-art-archive': z
          .object({ front: z.boolean(), back: z.boolean(), count: z.number() })
          .optional(),
      }),
    )
    .optional(),
  isrcs: z.array(z.string()).optional(),
  tags: z.array(z.object({ count: z.number(), name: z.string() })).optional(),
});

export type MBRecording = z.infer<typeof MBRecordingSchema>;

export const MBArtistSchema = z.object({
  id: z.string(),
  name: z.string(),
  'sort-name': z.string().optional(),
  type: z.string().optional(),
  country: z.string().optional(),
  disambiguation: z.string().optional(),
  'life-span': z
    .object({
      begin: z.string().nullable().optional(),
      end: z.string().nullable().optional(),
      ended: z.boolean().optional(),
    })
    .optional(),
  tags: z.array(z.object({ count: z.number(), name: z.string() })).optional(),
});

export type MBArtist = z.infer<typeof MBArtistSchema>;

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

export interface MusicBrainzClientConfig {
  /** REQUIRED by MusicBrainz ToS: "AppName/AppVersion (contact-url-or-email)" */
  userAgent: string;
}

export class MusicBrainzClient {
  private userAgent: string;
  private lastRequest = 0;

  constructor(config?: MusicBrainzClientConfig) {
    this.userAgent =
      config?.userAgent ?? 'Halftone/1.0 (https://gethalftone.app; team6@halftone.fm)';
  }

  configure(config: MusicBrainzClientConfig): void {
    this.userAgent = config.userAgent;
  }

  /** Enforce 1 req/sec rate limit. */
  private async rateLimit(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequest;
    if (elapsed < RATE_LIMIT_MS) {
      await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_MS - elapsed));
    }
    this.lastRequest = Date.now();
  }

  private async call<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    await this.rateLimit();
    const url = new URL(`${MB_API}/${path}`);
    url.searchParams.set('fmt', 'json');
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url.toString(), {
      headers: {
        'User-Agent': this.userAgent,
        Accept: 'application/json',
      },
    });
    if (res.status === 404) return null as T;
    if (res.status === 503) {
      // Rate limited — wait and retry once
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return this.call<T>(path, params);
    }
    if (!res.ok) throw new Error(`MusicBrainz HTTP ${res.status}`);
    return res.json() as Promise<T>;
  }

  /**
   * Look up a recording by MBID.
   */
  async lookupRecording(mbid: string): Promise<MBRecording | null> {
    const res = await this.call<Record<string, unknown>>(`recording/${mbid}`, {
      inc: 'artists+releases+isrcs+tags',
    });
    if (!res) return null;
    return MBRecordingSchema.parse(res);
  }

  /**
   * Search recordings by ISRC — the fastest path for cross-provider dedup.
   */
  async searchByIsrc(isrc: string): Promise<MBRecording[]> {
    const res = await this.call<{ recordings: unknown[] }>('recording', {
      query: `isrc:${isrc}`,
      limit: '5',
    });
    return (res?.recordings ?? []).map((r) => MBRecordingSchema.parse(r));
  }

  /**
   * Search recordings by title + artist.
   */
  async searchRecordings(title: string, artist?: string, limit = 10): Promise<MBRecording[]> {
    let query = `recording:"${title.replace(/"/g, '\\"')}"`;
    if (artist) query += ` AND artist:"${artist.replace(/"/g, '\\"')}"`;
    const res = await this.call<{ recordings: unknown[] }>('recording', {
      query,
      limit: String(limit),
      inc: 'artists+releases+isrcs',
    });
    return (res?.recordings ?? []).map((r) => MBRecordingSchema.parse(r));
  }

  /**
   * Look up an artist by MBID.
   */
  async lookupArtist(mbid: string): Promise<MBArtist | null> {
    const res = await this.call<Record<string, unknown>>(`artist/${mbid}`, {
      inc: 'tags',
    });
    if (!res) return null;
    return MBArtistSchema.parse(res);
  }

  /**
   * Search artists by name.
   */
  async searchArtists(name: string, limit = 10): Promise<MBArtist[]> {
    const res = await this.call<{ artists: unknown[] }>('artist', {
      query: `artist:"${name.replace(/"/g, '\\"')}"`,
      limit: String(limit),
    });
    return (res?.artists ?? []).map((a) => MBArtistSchema.parse(a));
  }
}

export const musicBrainzClient = new MusicBrainzClient();
