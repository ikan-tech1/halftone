/**
 * JamendoProvider — Jamendo public catalog adapter.
 *
 * Jamendo serves a free, CC-licensed indie catalog over a documented JSON
 * API at https://api.jamendo.com/v3.0. It requires a `client_id`; the
 * public demo client `db2ad29a` works for low-volume querying and is
 * documented in the public Jamendo developer docs.
 *
 * Two entry points:
 *   - `searchJamendoTracks(query, limit, clientId?)` — flat function that
 *     returns UnifiedTrack[]; used by the federated edge function.
 *   - `JamendoProvider` class — implements the existing `Provider` interface
 *     so the unified search router can fan out from the browser too.
 *
 * Capability map for Jamendo:
 *   canVisualize : true  (audio CDN is CORS-clean per Jamendo docs)
 *   canScrobble  : true  (we know artist + title canonically)
 *   canDownload  : true  (CC licenses explicitly permit it)
 */

import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
import type { Track } from '../model/Track.js';
import {
  type UnifiedCapabilities,
  type UnifiedTrack,
  buildTrackId,
} from '../model/UnifiedTrack.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

const JAMENDO_API = 'https://api.jamendo.com/v3.0';
const DEFAULT_CLIENT_ID = 'db2ad29a';

/** Jamendo's track JSON shape (only fields we use). */
interface JamendoTrackJson {
  id: string;
  name: string;
  duration: number; // seconds
  artist_id?: string;
  artist_name?: string;
  album_id?: string;
  album_name?: string;
  album_image?: string;
  image?: string;
  audio: string; // mp3 stream URL
  audiodownload?: string;
  audiodownload_allowed?: boolean;
  releasedate?: string;
  license_ccurl?: string;
  musicinfo?: {
    tags?: { genres?: string[] };
    acousticness?: number;
    instrumentalness?: number;
  };
  shorturl?: string;
}

interface JamendoSearchResponse {
  headers?: { status?: string; results_count?: number };
  results?: JamendoTrackJson[];
}

const UNIFIED_CAPS: UnifiedCapabilities = {
  canVisualize: true,
  canScrobble: true,
  canDownload: true,
};

const ZOD_CAPS: Capabilities = {
  canVisualize: true,
  canSeparate: false,
  canScrobble: true,
  canSeek: true,
  isCorsClean: true,
  isLossless: false,
  isDrm: false,
  maxBitrateKbps: 192, // Jamendo audio CDN serves 192k MP3 by default
};

/**
 * License URL → short string per UnifiedTrack.license conventions.
 * Falls back to 'cc-by' (Jamendo's lowest common denominator) when unknown.
 */
function shortLicense(licenseUrl?: string): string {
  if (!licenseUrl) return 'cc-by';
  const u = licenseUrl.toLowerCase();
  if (u.includes('by-sa')) return 'cc-by-sa';
  if (u.includes('by-nc-sa')) return 'cc-by-nc-sa';
  if (u.includes('by-nc')) return 'cc-by-nc';
  if (u.includes('by-nd')) return 'cc-by-nd';
  if (u.includes('publicdomain') || u.includes('cc0') || u.includes('zero')) return 'cc0';
  return 'cc-by';
}

function yearFromReleaseDate(s?: string): number | undefined {
  if (!s) return undefined;
  const m = s.match(/^(\d{4})/);
  if (!m) return undefined;
  const y = Number.parseInt(m[1] ?? '', 10);
  return Number.isFinite(y) ? y : undefined;
}

/**
 * Map a Jamendo API row to a UnifiedTrack.
 */
export function jamendoToUnifiedTrack(row: JamendoTrackJson): UnifiedTrack {
  return {
    id: buildTrackId('jamendo', String(row.id)),
    title: row.name,
    artist: row.artist_name ?? 'Unknown',
    album: row.album_name,
    year: yearFromReleaseDate(row.releasedate),
    durationMs: Math.round((row.duration ?? 0) * 1000),
    artworkUrl: row.album_image ?? row.image,
    source: 'jamendo',
    streamUrl: row.audio,
    capabilities: UNIFIED_CAPS,
    license: shortLicense(row.license_ccurl),
    providerMeta: {
      artistId: row.artist_id,
      albumId: row.album_id,
      shorturl: row.shorturl,
      audiodownload: row.audiodownload,
      tags: row.musicinfo?.tags?.genres,
    },
  };
}

/**
 * Fetch search results from Jamendo as UnifiedTrack[].
 *
 * Returns `[]` on any error — federated search treats sources as best-effort.
 * Callers should pass an AbortSignal if the parent has its own deadline.
 */
export async function searchJamendoTracks(
  query: string,
  limit = 20,
  clientId: string = DEFAULT_CLIENT_ID,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const params = new URLSearchParams({
    client_id: clientId,
    format: 'json',
    limit: String(Math.max(1, Math.min(200, limit))),
    namesearch: query,
    include: 'musicinfo+licenses',
    audioformat: 'mp32',
    order: 'popularity_total',
  });
  let res: Response;
  try {
    res = await fetch(`${JAMENDO_API}/tracks?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch {
    return [];
  }
  if (!res.ok) return [];
  let json: JamendoSearchResponse;
  try {
    json = (await res.json()) as JamendoSearchResponse;
  } catch {
    return [];
  }
  const results = json.results ?? [];
  return results.filter((row) => row?.id && row.audio && row.name).map(jamendoToUnifiedTrack);
}

// ---------------------------------------------------------------------------
// Provider class — for the browser-side router (returns full Zod Tracks)
// ---------------------------------------------------------------------------

/**
 * Convert a UnifiedTrack from Jamendo into the full Zod Track shape, so the
 * existing in-browser `unifiedSearch()` router can ingest Jamendo results
 * alongside Archive, Subsonic, Apple, etc.
 */
function unifiedToZodTrack(t: UnifiedTrack): Track {
  return {
    id: randomUUID(),
    title: t.title,
    artist: t.artist,
    album: t.album ?? '',
    durationMs: t.durationMs,
    artworkUrl: t.artworkUrl,
    year: t.year,
    isrc: t.isrc,
    mbid: t.mbid,
    sources: [
      {
        providerId: 'cc', // Jamendo content is CC; map onto the existing 'cc' provider id
        externalId: String(t.providerMeta?.artistId ?? t.id),
        streamUrl: t.streamUrl ?? null,
        capabilities: ZOD_CAPS,
        priority: 15,
      },
    ],
    capabilities: ZOD_CAPS,
  };
}

export interface JamendoConfig {
  clientId?: string;
}

export class JamendoProvider implements Provider {
  /**
   * Jamendo content shares the same capability shape as our `cc` provider,
   * so we reuse the 'cc' ProviderId — this lets existing dedupe and routing
   * code treat Jamendo as a CC source.
   */
  readonly id: ProviderId = 'cc';
  private clientId: string = DEFAULT_CLIENT_ID;

  configure(config: JamendoConfig): void {
    if (config.clientId) this.clientId = config.clientId;
  }

  isAvailable(): boolean {
    return true; // public client_id works without auth
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    const unified = await searchJamendoTracks(query, opts.limit ?? 25, this.clientId);
    return unified.map(unifiedToZodTrack);
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    const ref = track.sources.find((s) => s.providerId === 'cc');
    if (!ref?.streamUrl) throw new Error('No Jamendo stream URL on this track');
    return { kind: 'mediaElement', url: ref.streamUrl, crossOriginAnonymous: true };
  }

  capabilities(_track: Track): Capabilities {
    return ZOD_CAPS;
  }
}
