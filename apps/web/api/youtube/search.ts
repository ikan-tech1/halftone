/**
 * GET /api/youtube/search?q=...&limit=...
 *
 * YouTube search via public scraping of ytInitialData.
 * Falls back to Invidious JSON API when YouTube markup cannot be parsed.
 *
 * Returns up to 20 video results:
 *   { videoId, title, channel, durationSec, thumbnailUrl, viewCount }
 *
 * Licensing note: we use the official YouTube IFrame Player API for playback
 * (YouTube's ToS-blessed embed path). Scraping here is equivalent to what a
 * browser does when the user visits youtube.com/results. No audio is extracted.
 */

import { type UnifiedTrack, youtubeHitToUnifiedTrack } from '@halftone/catalog';
import { CORS_HEADERS, errorResponse, jsonResponse, lruGet, lruSet } from '../_lib/openrouter';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface YouTubeHit {
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnailUrl: string;
  viewCount: string;
}

interface SearchResponse {
  query: string;
  /** Legacy raw hits — kept for backwards compatibility with existing UI hooks. */
  hits: YouTubeHit[];
  /**
   * Unified Track[] shape (HALFTONE_SPEC §A1). Prefer this for new callers.
   * `source: 'youtube'`, `videoId` set, `streamUrl` undefined.
   */
  tracks: UnifiedTrack[];
  source: 'youtube' | 'invidious';
  cached: boolean;
  latencyMs: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashQuery(q: string): string {
  let h = 0;
  for (let i = 0; i < q.length; i++) {
    h = (h << 5) - h + q.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(36);
}

/** Parse ISO 8601 duration (PT4M33S) to seconds. */
function parseDuration(iso: string): number {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/** Parse compact view count string like "1.2M views" → "1.2M". */
function compactViews(text: string): string {
  const m = text.match(/([\d,.]+[KMB]?)/i);
  return m ? m[1] : (text.split(' ')[0] ?? '');
}

// ---------------------------------------------------------------------------
// YouTube scraper
// ---------------------------------------------------------------------------

async function searchYouTube(q: string, limit: number): Promise<YouTubeHit[] | null> {
  // sp=EgIQAQ== filters to videos only
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAQ%253D%253D`;

  let html: string;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      // Edge runtime fetch supports no-cache
      cache: 'no-store',
    });
    if (!res.ok) return null;
    html = await res.text();
  } catch {
    return null;
  }

  // Extract ytInitialData JSON from the script tag
  const match = html.match(/var ytInitialData\s*=\s*(\{.+?\});\s*(?:var |<\/script>)/s);
  if (!match?.[1]) return null;

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(match[1]) as Record<string, unknown>;
  } catch {
    return null;
  }

  // Navigate the deeply nested YT data structure
  try {
    const contents = (
      (
        (data?.contents as Record<string, unknown>)?.twoColumnSearchResultsRenderer as Record<
          string,
          unknown
        >
      )?.primaryContents as Record<string, unknown>
    )?.sectionListRenderer?.contents as Array<Record<string, unknown>> | undefined;

    if (!contents) return null;

    const hits: YouTubeHit[] = [];

    for (const section of contents) {
      const items =
        ((section?.itemSectionRenderer as Record<string, unknown>)?.contents as Array<
          Record<string, unknown>
        >) ?? [];

      for (const item of items) {
        if (hits.length >= limit) break;
        const vr = item?.videoRenderer as Record<string, unknown> | undefined;
        if (!vr) continue;

        const videoId = vr.videoId as string | undefined;
        if (!videoId) continue;

        // Title
        const titleRuns =
          ((vr.title as Record<string, unknown>)?.runs as Array<{ text: string }>) ?? [];
        const title = titleRuns.map((r) => r.text).join('') || (vr.title as string) || '';

        // Channel name
        const channelRuns =
          ((vr.longBylineText as Record<string, unknown>)?.runs as Array<{ text: string }>) ?? [];
        const channel = channelRuns[0]?.text ?? '';

        // Duration text → seconds
        const durationText =
          ((vr.lengthText as Record<string, unknown>)?.simpleText as string) ?? '';
        let durationSec = 0;
        if (durationText) {
          const parts = durationText.split(':').map(Number);
          if (parts.length === 2) durationSec = (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
          else if (parts.length === 3)
            durationSec = (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
        }

        // Thumbnail
        const thumbs =
          ((vr.thumbnail as Record<string, unknown>)?.thumbnails as Array<{ url: string }>) ?? [];
        const thumbnailUrl = thumbs[thumbs.length - 1]?.url ?? '';

        // View count
        const viewText =
          ((vr.viewCountText as Record<string, unknown>)?.simpleText as string) ??
          ((vr.viewCountText as Record<string, unknown>)?.runs as Array<{ text: string }>)
            ?.map((r) => r.text)
            .join('') ??
          '';
        const viewCount = compactViews(viewText);

        if (title && videoId) {
          hits.push({ videoId, title, channel, durationSec, thumbnailUrl, viewCount });
        }
      }
      if (hits.length >= limit) break;
    }

    return hits.length > 0 ? hits : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Invidious fallback
// ---------------------------------------------------------------------------

/** Canonical Invidious instances (public, no auth required). */
const INVIDIOUS_INSTANCES = [
  'https://invidious.io.lol',
  'https://invidious.fdn.fr',
  'https://vid.puffyan.us',
  'https://y.com.sb',
  'https://invidious.nerdvpn.de',
];

interface InvidiousResult {
  videoId?: string;
  title?: string;
  author?: string;
  lengthSeconds?: number;
  viewCount?: number;
  videoThumbnails?: Array<{ url?: string; quality?: string }>;
}

async function searchInvidious(q: string, limit: number): Promise<YouTubeHit[] | null> {
  // Try instances in order, return first success
  for (const base of INVIDIOUS_INSTANCES) {
    try {
      const url = `${base}/api/v1/search?q=${encodeURIComponent(q)}&type=video&page=1`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        // 5-second timeout per instance
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as InvidiousResult[];
      if (!Array.isArray(data) || data.length === 0) continue;

      const hits: YouTubeHit[] = data.slice(0, limit).map((r) => {
        const thumbs = r.videoThumbnails ?? [];
        // Prefer medium quality
        const thumb =
          thumbs.find((t) => t.quality === 'medium') ??
          thumbs.find((t) => t.quality === 'default') ??
          thumbs[0];
        return {
          videoId: r.videoId ?? '',
          title: r.title ?? '',
          channel: r.author ?? '',
          durationSec: r.lengthSeconds ?? 0,
          thumbnailUrl: thumb?.url ?? '',
          viewCount: r.viewCount ? compactViews(String(r.viewCount)) : '',
        };
      });

      return hits.filter((h) => h.videoId && h.title);
    } catch {
      // try next instance
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== 'GET') {
    return errorResponse('Method not allowed', 405);
  }

  const start = Date.now();
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').trim();
  const limit = Math.min(20, Math.max(1, Number(url.searchParams.get('limit') ?? '20')));

  if (!q) return errorResponse('q is required', 400);
  if (q.length > 300) return errorResponse('q too long', 400);

  const cacheKey = `yt:${hashQuery(q)}:${limit}`;
  const cached = lruGet<SearchResponse>(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true, latencyMs: Date.now() - start });
  }

  // Try YouTube first, fall back to Invidious
  let hits = await searchYouTube(q, limit);
  let source: 'youtube' | 'invidious' = 'youtube';

  if (!hits || hits.length === 0) {
    hits = await searchInvidious(q, limit);
    source = 'invidious';
  }

  if (!hits || hits.length === 0) {
    return jsonResponse<SearchResponse>({
      query: q,
      hits: [],
      tracks: [],
      source: 'youtube',
      cached: false,
      latencyMs: Date.now() - start,
    });
  }

  const capped = hits.slice(0, limit);
  const response: SearchResponse = {
    query: q,
    hits: capped,
    tracks: capped.map(youtubeHitToUnifiedTrack),
    source,
    cached: false,
    latencyMs: Date.now() - start,
  };

  lruSet(cacheKey, response);
  return jsonResponse(response);
}
