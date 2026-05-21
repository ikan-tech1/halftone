/**
 * GET /api/lyrics?artist=...&title=...
 * (also accepts &track_name= for compatibility)
 *
 * Lyrics proxy — Vercel Edge Function
 * Proxies LRCLIB's public API: https://lrclib.net/api/get
 *
 * Returns synced lyric text + timing offsets.
 * No auth required — LRCLIB is a public API.
 */

import { CORS_HEADERS, errorResponse, jsonResponse, lruGet, lruSet } from './_lib/openrouter';

export const config = { runtime: 'edge' };

const LRCLIB_BASE = 'https://lrclib.net';

interface LRCLibResponse {
  id?: number;
  trackName?: string;
  artistName?: string;
  albumName?: string;
  duration?: number;
  instrumental?: boolean;
  plainLyrics?: string;
  syncedLyrics?: string;
}

function hashParams(artist: string, title: string): string {
  const full = `${artist.toLowerCase()}::${title.toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < full.length; i++) {
    hash = (hash << 5) - hash + full.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'GET') {
    return errorResponse('Method not allowed', 405);
  }

  const url = new URL(req.url);
  const artist = url.searchParams.get('artist') ?? '';
  const title = url.searchParams.get('title') ?? url.searchParams.get('track_name') ?? '';

  if (!artist.trim() || !title.trim()) {
    return errorResponse('artist and title query params are required', 400);
  }

  const cacheKey = `lyrics:${hashParams(artist, title)}`;
  const cached = lruGet<LRCLibResponse>(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true });
  }

  // Proxy to LRCLIB
  const lrclibUrl = new URL(`${LRCLIB_BASE}/api/get`);
  lrclibUrl.searchParams.set('artist_name', artist);
  lrclibUrl.searchParams.set('track_name', title);

  try {
    const resp = await fetch(lrclibUrl.toString(), {
      headers: { 'User-Agent': 'Halftone/1.0 (https://halftone.fm)' },
      // 8s timeout budget — LRCLIB is usually <200ms
      signal: AbortSignal.timeout(8000),
    });

    if (resp.status === 404) {
      return jsonResponse({ error: 'Lyrics not found', artist, title }, 404);
    }

    if (!resp.ok) {
      return errorResponse(`LRCLIB returned ${resp.status}`, 502);
    }

    const data = (await resp.json()) as LRCLibResponse;
    lruSet(cacheKey, data);

    return jsonResponse({ ...data, cached: false });
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      return errorResponse('Lyrics service timed out', 504);
    }
    return errorResponse('Failed to fetch lyrics', 502);
  }
}
