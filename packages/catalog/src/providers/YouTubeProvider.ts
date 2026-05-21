/**
 * YouTubeProvider — public YouTube search + UnifiedTrack mapping.
 *
 * Two things live here:
 *   1. `youtubeHitToUnifiedTrack` — a pure mapper that converts the legacy
 *      YouTubeHit shape (from /api/youtube/search) into a UnifiedTrack with
 *      `source: 'youtube'`, `videoId` set, and `streamUrl` left undefined.
 *      The QueueManager (Wave A2) routes these to the IFrame Player.
 *   2. `searchYouTubeUnified` — an HTTP wrapper around the existing
 *      /api/youtube/search edge function so the federated /api/search edge
 *      function (this Wave) can call it with a single line.
 *
 * Capability map for YouTube:
 *   canVisualize : false (DRM — no Web Audio tap possible)
 *   canScrobble  : false (no canonical ISRC or MBID from the embed)
 *   canDownload  : false (YouTube TOS — embed-only)
 */

import {
  type UnifiedCapabilities,
  type UnifiedTrack,
  buildTrackId,
} from '../model/UnifiedTrack.js';

/** Shape returned by /api/youtube/search (legacy SearchHit-style). */
export interface YouTubeHit {
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnailUrl: string;
  viewCount: string;
}

const YT_CAPS: UnifiedCapabilities = {
  canVisualize: false,
  canScrobble: false,
  canDownload: false,
};

/**
 * Heuristic split of "Artist - Title (Official Video)" YouTube titles into
 * artist + title. Falls back to channel name when no hyphen is present.
 *
 * Examples handled:
 *   "Bon Iver - Holocene"                      -> artist "Bon Iver", title "Holocene"
 *   "Radiohead — Idioteque (Live)"             -> artist "Radiohead", title "Idioteque (Live)"
 *   "Holocene"                                  -> artist <channel>, title "Holocene"
 */
function splitArtistTitle(rawTitle: string, channel: string): { artist: string; title: string } {
  // The single most reliable signal is a hyphen-bordered separator
  const m = rawTitle.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (m) {
    const artist = m[1]?.trim();
    const title = m[2]?.trim();
    if (artist && title) return { artist, title };
  }
  return { artist: channel || 'YouTube', title: rawTitle };
}

/** Strip "- Topic" suffix that YouTube auto-channels add (e.g. "Bon Iver - Topic"). */
function cleanChannel(channel: string): string {
  return channel.replace(/\s*-\s*Topic\s*$/i, '').trim();
}

/**
 * Convert a /api/youtube/search hit into a UnifiedTrack.
 *
 * The legacy hit shape doesn't include separate artist/title, so we split the
 * YouTube title heuristically. UI surfaces that want the raw title can pull
 * it from `providerMeta.rawTitle`.
 */
export function youtubeHitToUnifiedTrack(hit: YouTubeHit): UnifiedTrack {
  const cleanedChannel = cleanChannel(hit.channel);
  const split = splitArtistTitle(hit.title, cleanedChannel);
  return {
    id: buildTrackId('youtube', hit.videoId),
    title: split.title,
    artist: split.artist,
    durationMs: Math.max(0, Math.round((hit.durationSec ?? 0) * 1000)),
    artworkUrl: hit.thumbnailUrl,
    source: 'youtube',
    videoId: hit.videoId,
    capabilities: YT_CAPS,
    license: 'youtube',
    providerMeta: {
      channel: cleanedChannel,
      rawTitle: hit.title,
      viewCount: hit.viewCount,
    },
  };
}

/**
 * Call the existing /api/youtube/search edge function and return
 * UnifiedTrack[]. Use this from server-side fanout where you want a single
 * call that aligns with all other providers' shape.
 *
 * On any error: returns [].
 */
export async function searchYouTubeUnified(
  baseUrl: string,
  query: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const url = `${baseUrl}/api/youtube/search?q=${encodeURIComponent(query)}&limit=${limit}`;
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch {
    return [];
  }
  if (!res.ok) return [];
  let json: { hits?: YouTubeHit[] };
  try {
    json = (await res.json()) as { hits?: YouTubeHit[] };
  } catch {
    return [];
  }
  const hits = json.hits ?? [];
  return hits.filter((h) => h?.videoId && h.title).map(youtubeHitToUnifiedTrack);
}
