/**
 * GET  /api/search?q=...&limit=...&sources=youtube,archive,jamendo,local
 * POST /api/search { q, limit, sources }
 *
 * Federated unified search — Vercel Edge Function. Implements
 * HALFTONE_SPEC §A1 (Universal Catalog) and Wave A1's deliverable.
 *
 * Sources dispatched in parallel (Promise.allSettled, 6 s per-source timeout):
 *   - youtube  (via /api/youtube/search edge function)
 *   - archive  (Internet Archive — audio + Free Music Archive + etree)
 *   - jamendo  (Jamendo public API)
 *   - local    (apps/web/public/seed/catalog.json — instant in-memory match)
 *
 * Returns a SearchResult envelope per the spec:
 *   {
 *     query: string,
 *     bySource: Record<TrackSource, UnifiedTrack[]>,
 *     merged: UnifiedTrack[],   // deduped + ranked across all sources
 *     cached: boolean,
 *     latencyMs: number,
 *     timedOut?: TrackSource[]
 *   }
 *
 * Backwards-compatible shim: the legacy `results` array is still emitted for
 * the existing `use-federated-search` consumer, and the legacy `sources`
 * numeric-count map is still present. UI surfaces should migrate to
 * `bySource` + `merged`.
 *
 * NO external API keys required for the four sources above.
 */

import {
  dedupeUnifiedTracks,
  rankUnifiedTracks,
  searchAllArchiveUnified,
  searchJamendoTracks,
  searchYouTubeUnified,
  type TrackSource,
  type UnifiedTrack,
} from '@halftone/catalog';
import { CORS_HEADERS, errorResponse, jsonResponse, lruGet, lruSet } from './_lib/openrouter';
import { BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SearchResponse {
  query: string;
  bySource: Record<TrackSource, UnifiedTrack[]>;
  merged: UnifiedTrack[];
  cached: boolean;
  latencyMs: number;
  timedOut?: TrackSource[];

  // ---- Back-compat shim — keep so legacy clients keep working --------------
  /** Legacy: same content as `merged`, capped to limit. Prefer `merged`. */
  results: UnifiedTrack[];
  /** Legacy: hit count per source. Prefer Object.keys(bySource[s]).length. */
  sources: Record<string, number>;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Per-source wall-clock cap — keeps total fanout under the route budget. */
const SOURCE_TIMEOUT_MS = 6_000;

const ALL_SOURCES: readonly TrackSource[] = [
  'youtube',
  'archive',
  'jamendo',
  'local',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashQuery(query: string): string {
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    hash = (hash << 5) - hash + query.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function emptyBySource(): Record<TrackSource, UnifiedTrack[]> {
  return {
    youtube: [],
    archive: [],
    jamendo: [],
    local: [],
    apple: [],
    'spotify-readonly': [],
    radio: [],
  };
}

// ---------------------------------------------------------------------------
// Local catalog source (apps/web/public/seed/catalog.json)
// ---------------------------------------------------------------------------

interface CatalogTrackJson {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  durationMs?: number;
  streamUrl: string;
  artworkUrl?: string;
  year?: number;
  license?: string;
}

interface CatalogJson {
  tracks: CatalogTrackJson[];
}

let _catalogCache: CatalogTrackJson[] | null = null;

async function loadLocalCatalog(baseUrl: string, signal?: AbortSignal): Promise<CatalogTrackJson[]> {
  if (_catalogCache) return _catalogCache;
  try {
    const res = await fetch(`${baseUrl}/seed/catalog.json`, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      _catalogCache = [];
      return _catalogCache;
    }
    const data = (await res.json()) as CatalogJson | CatalogTrackJson[];
    _catalogCache = Array.isArray(data) ? data : (data.tracks ?? []);
    return _catalogCache;
  } catch {
    _catalogCache = [];
    return _catalogCache;
  }
}

function catalogToUnified(t: CatalogTrackJson): UnifiedTrack {
  return {
    id: `local:${t.id}`,
    title: t.title,
    artist: t.artist,
    album: t.album,
    year: t.year,
    durationMs: t.durationMs ?? 0,
    artworkUrl: t.artworkUrl,
    source: 'local',
    streamUrl: t.streamUrl,
    capabilities: { canVisualize: true, canScrobble: true, canDownload: true },
    license: t.license,
    providerMeta: { genre: t.genre },
  };
}

function scoreLocal(track: CatalogTrackJson, terms: string[]): number {
  const haystack = [track.title, track.artist, track.album, track.genre]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (haystack.includes(term)) score += 1;
    if (track.title.toLowerCase().includes(term)) score += 2;
    if (track.artist.toLowerCase().includes(term)) score += 1.5;
  }
  return score;
}

async function searchLocal(
  query: string,
  limit: number,
  baseUrl: string,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const tracks = await loadLocalCatalog(baseUrl, signal);
  if (tracks.length === 0) return [];

  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1);
  if (terms.length === 0) return [];

  const scored = tracks
    .map((t) => ({ track: t, score: scoreLocal(t, terms) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ track }) => catalogToUnified(track));
}

// ---------------------------------------------------------------------------
// Per-source wrapper — bounded timeout + always-succeed semantics
// ---------------------------------------------------------------------------

interface PerSourceResult {
  source: TrackSource;
  tracks: UnifiedTrack[];
  durationMs: number;
  timedOut: boolean;
  error?: string;
}

async function runSource(
  source: TrackSource,
  fn: () => Promise<UnifiedTrack[]>,
): Promise<PerSourceResult> {
  const start = Date.now();
  try {
    const tracks = await withTimeout(fn(), SOURCE_TIMEOUT_MS, [] as UnifiedTrack[]);
    const durationMs = Date.now() - start;
    // withTimeout returns [] on timeout — distinguish actual empty vs timeout
    // by re-checking elapsed time. If we hit the cap exactly, treat as timeout.
    const timedOut = durationMs >= SOURCE_TIMEOUT_MS - 50 && tracks.length === 0;
    return { source, tracks, durationMs, timedOut };
  } catch (err) {
    return {
      source,
      tracks: [],
      durationMs: Date.now() - start,
      timedOut: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const start = Date.now();
  let q: string;
  let limit: number;
  let sourcesParam: string | null = null;

  const reqUrl = new URL(req.url);
  const baseUrl = `${reqUrl.protocol}//${reqUrl.host}`;

  if (req.method === 'GET') {
    q = reqUrl.searchParams.get('q') ?? '';
    limit = Math.min(50, Math.max(1, Number(reqUrl.searchParams.get('limit') ?? '30')));
    // Accept either `sources=youtube,archive` or legacy `source=archive`.
    sourcesParam =
      reqUrl.searchParams.get('sources') ?? reqUrl.searchParams.get('source');
  } else if (req.method === 'POST') {
    let body: { q?: string; limit?: number; sources?: string[] | string; source?: string };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return errorResponse('Invalid JSON body', 400);
    }
    q = body.q ?? '';
    limit = Math.min(50, Math.max(1, Number(body.limit ?? 30)));
    sourcesParam = Array.isArray(body.sources)
      ? body.sources.join(',')
      : (body.sources ?? body.source ?? null);
  } else {
    return errorResponse('Method not allowed', 405);
  }

  if (!q || q.trim().length === 0) {
    return errorResponse('q is required', 400);
  }
  if (q.length > 500) {
    return errorResponse('q must be 500 chars or less', 400);
  }
  const trimmed = q.trim();

  // Parse the sources filter — empty / "all" / null means all sources
  const requestedSources = parseSourcesParam(sourcesParam);

  const cacheKey = `unified:${hashQuery(trimmed)}:${limit}:${requestedSources.join(',')}`;
  const cached = lruGet<SearchResponse>(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true, latencyMs: Date.now() - start });
  }

  const perSource = Math.max(8, Math.ceil(limit / 2));

  // ─────────────────────────────────────────────────────────────────────────
  // Dispatch each requested source in parallel
  // ─────────────────────────────────────────────────────────────────────────
  const tasks: Array<Promise<PerSourceResult>> = [];

  if (requestedSources.includes('youtube')) {
    tasks.push(runSource('youtube', () => searchYouTubeUnified(baseUrl, trimmed, perSource)));
  }
  if (requestedSources.includes('archive')) {
    tasks.push(
      runSource('archive', () => searchAllArchiveUnified(trimmed, Math.ceil(perSource / 3))),
    );
  }
  if (requestedSources.includes('jamendo')) {
    const jamendoClientId = process.env.JAMENDO_CLIENT_ID;
    tasks.push(
      runSource('jamendo', () =>
        searchJamendoTracks(trimmed, perSource, jamendoClientId || undefined),
      ),
    );
  }
  if (requestedSources.includes('local')) {
    tasks.push(runSource('local', () => searchLocal(trimmed, perSource, baseUrl)));
  }

  const settled = await Promise.allSettled(tasks);

  // ─────────────────────────────────────────────────────────────────────────
  // Collect per-source results
  // ─────────────────────────────────────────────────────────────────────────
  const bySource = emptyBySource();
  const timedOut: TrackSource[] = [];

  for (const s of settled) {
    if (s.status !== 'fulfilled') continue;
    const r = s.value;
    bySource[r.source] = r.tracks;
    if (r.timedOut) timedOut.push(r.source);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Dedupe + rank across sources (spec §A1 dedupe rules)
  // ─────────────────────────────────────────────────────────────────────────
  const flat: UnifiedTrack[] = [];
  for (const src of ALL_SOURCES) {
    flat.push(...bySource[src]);
  }
  const merged = rankUnifiedTracks(dedupeUnifiedTracks(flat)).slice(0, limit);

  // ─────────────────────────────────────────────────────────────────────────
  // Legacy back-compat fields
  // ─────────────────────────────────────────────────────────────────────────
  const legacySources: Record<string, number> = {};
  for (const src of ALL_SOURCES) {
    legacySources[src] = bySource[src].length;
  }

  const response: SearchResponse = {
    query: trimmed,
    bySource,
    merged,
    results: merged, // legacy alias
    sources: legacySources, // legacy hit-count map
    cached: false,
    latencyMs: Date.now() - start,
    timedOut: timedOut.length > 0 ? timedOut : undefined,
  };

  if (Date.now() - start < BUDGET_TOTAL_MS) {
    lruSet(cacheKey, response);
  }

  return jsonResponse(response);
}

// ---------------------------------------------------------------------------
// Parser for the `sources` query parameter
// ---------------------------------------------------------------------------

function parseSourcesParam(raw: string | null): TrackSource[] {
  if (!raw || raw === 'all') {
    // Default: everything wired into the federated /api/search edge function
    return ['youtube', 'archive', 'jamendo', 'local'];
  }
  const wanted = raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // Map legacy single-source names ('fma', 'etree') onto 'archive' — they
  // are all served by searchAllArchiveUnified now.
  const mapped: TrackSource[] = [];
  for (const w of wanted) {
    if (w === 'fma' || w === 'etree' || w === 'archive') {
      if (!mapped.includes('archive')) mapped.push('archive');
    } else if (
      w === 'youtube' ||
      w === 'jamendo' ||
      w === 'local' ||
      w === 'apple' ||
      w === 'spotify-readonly' ||
      w === 'radio'
    ) {
      mapped.push(w as TrackSource);
    }
  }
  return mapped.length > 0 ? mapped : ['youtube', 'archive', 'jamendo', 'local'];
}
