/**
 * GET /api/search?q=...&limit=...&source=...
 * POST /api/search { q, limit, source }
 *
 * Federated live search — Vercel Edge Function
 * Hits 3 free sources in parallel with 6s per-source timeout:
 *   A. Internet Archive (IA) — CC-licensed audio
 *   B. Free Music Archive via IA mirror (collection:freemusicarchive)
 *   C. Internet Archive etree — live concert recordings
 *
 * Merges + deduplicates results, returns SearchHit[]
 * No external API keys required.
 */

import { CORS_HEADERS, errorResponse, jsonResponse, lruGet, lruSet } from './_lib/openrouter';
import { BUDGET_TOTAL_MS, withTimeout } from './_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SearchSource = 'archive' | 'fma' | 'etree' | 'local' | 'radio';

export interface SearchHit {
  id: string;
  source: SearchSource;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  durationMs?: number;
  streamUrl: string;
  artworkUrl?: string;
  license: string;
  score: number;
  cc?: boolean;
  recordingType?: 'studio' | 'live' | 'mix';
}

interface SearchResponse {
  query: string;
  results: SearchHit[];
  sources: Record<SearchSource, number>;
  cached: boolean;
  latencyMs: number;
  timedOut?: SearchSource[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_META = 'https://archive.org/metadata';
const IA_DL = 'https://archive.org/download';
// Per-source timeout. With parallel file fetches the bottleneck is now one round-trip
// to IA (≈2s search + ≈2.5s parallel metadata) — 8s leaves comfortable headroom
// while keeping total budget well under Vercel's 25s edge limit.
const SOURCE_TIMEOUT_MS = 8000;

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

/** Fetch with AbortController timeout — throws on abort. */
async function fetchTimeout(url: string, timeoutMs = SOURCE_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Halftone/1.0 (https://halftone.fm; search@halftone.fm)' },
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

/** Parse "MM:SS" or decimal-seconds length string into milliseconds */
function parseDurationMs(length?: string | number): number {
  if (!length) return 0;
  const s = String(length);
  const colonMatch = s.match(/^(\d+):(\d{2})(?:\.\d+)?$/);
  if (colonMatch) {
    return (parseInt(colonMatch[1]) * 60 + parseInt(colonMatch[2])) * 1000;
  }
  const secs = parseFloat(s);
  if (!isNaN(secs) && secs > 0) return Math.round(secs * 1000);
  return 0;
}

function buildArtworkUrl(identifier: string): string {
  return `https://archive.org/services/img/${identifier}`;
}

function buildStreamUrl(identifier: string, filename: string): string {
  return `${IA_DL}/${encodeURIComponent(identifier)}/${encodeURIComponent(filename)}`;
}

function cleanStr(s: unknown): string {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Deduplicate hits by (title+artist) normalized, preferring highest score. */
function dedupe(hits: SearchHit[]): SearchHit[] {
  const seen = new Map<string, SearchHit>();
  for (const h of hits) {
    const key =
      `${h.title.toLowerCase().replace(/[^a-z0-9]+/g, '')}|${h.artist.toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
    const existing = seen.get(key);
    if (!existing || h.score > existing.score) {
      seen.set(key, h);
    }
  }
  return Array.from(seen.values());
}

// ---------------------------------------------------------------------------
// IA document / file shapes
// ---------------------------------------------------------------------------

interface IADoc {
  identifier?: string;
  title?: string;
  creator?: string | string[];
  date?: string;
  subject?: string | string[];
  licenseurl?: string;
}

interface IAFileEntry {
  name?: string;
  source?: string;
  title?: string;
  length?: string;
  size?: string;
}

/** Fetch file list for one IA identifier and return MP3 entries. */
async function fetchMP3Files(id: string): Promise<IAFileEntry[]> {
  const res = await fetchTimeout(`${IA_META}/${id}/files`, 3000);
  if (!res.ok) return [];
  const data = (await res.json()) as { result?: IAFileEntry[] };
  return (data.result ?? []).filter(
    (f) =>
      f.name?.match(/\.(mp3|MP3)$/) &&
      (f.source === 'original' || f.source === 'derivative') &&
      f.size &&
      parseInt(f.size) > 80_000,
  );
}

/** Search IA and return docs list. */
async function searchIA(params: URLSearchParams): Promise<IADoc[]> {
  const res = await fetchTimeout(`${IA_SEARCH}?${params.toString()}`);
  if (!res.ok) return [];
  const data = (await res.json()) as { response?: { docs?: IADoc[] } };
  return data.response?.docs ?? [];
}

/** Convert IA docs + file listings into SearchHits.
 *
 * File fetches are parallelised across the first N docs (capped by limit)
 * so we don't spend 2-3 s per item sequentially and blow the source timeout.
 */
async function docsToHits(
  docs: IADoc[],
  source: SearchSource,
  maxPerAlbum: number,
  limit: number,
  recordingType: 'studio' | 'live',
): Promise<SearchHit[]> {
  const seenIds = new Set<string>();
  // Only fetch files for the first (limit * 2) unique docs — no point fetching more
  const candidateDocs: IADoc[] = [];
  for (const doc of docs) {
    if (candidateDocs.length >= limit * 2) break;
    if (!doc.identifier || seenIds.has(doc.identifier)) continue;
    seenIds.add(doc.identifier);
    candidateDocs.push(doc);
  }

  // Fetch file lists IN PARALLEL for all candidate docs
  const fileResults = await Promise.all(
    candidateDocs.map(async (doc) => {
      let files: IAFileEntry[] = [];
      try {
        files = await fetchMP3Files(doc.identifier!);
      } catch {
        // absorb per-item errors
      }
      return { doc, files };
    }),
  );

  const hits: SearchHit[] = [];
  for (const { doc, files } of fileResults) {
    if (hits.length >= limit) break;
    if (!files.length) continue;

    const id = doc.identifier!;
    const artist =
      cleanStr(Array.isArray(doc.creator) ? doc.creator[0] : doc.creator) || 'Unknown';
    const albumTitle = cleanStr(doc.title) || id;
    const year = doc.date ? parseInt(doc.date.slice(0, 4)) || undefined : undefined;
    const license = cleanStr(doc.licenseurl) || (source === 'etree' ? 'taper-friendly' : 'cc');

    for (const file of files.slice(0, maxPerAlbum)) {
      if (hits.length >= limit) break;
      const name = file.name;
      if (!name) continue;
      const trackTitle = cleanStr(
        file.title ?? name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' '),
      );
      if (trackTitle.length < 2) continue;

      hits.push({
        id: `${source}:${id}:${name}`,
        source,
        title: trackTitle,
        artist,
        album: albumTitle !== trackTitle ? albumTitle : undefined,
        year,
        durationMs: parseDurationMs(file.length),
        streamUrl: buildStreamUrl(id, name),
        artworkUrl: buildArtworkUrl(id),
        license,
        score: source === 'etree' ? 0.8 : source === 'fma' ? 0.75 : 0.7,
        cc: source !== 'etree',
        recordingType,
      });
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Source A: Internet Archive — general CC audio
// ---------------------------------------------------------------------------

async function searchInternetArchive(q: string, limit: number): Promise<SearchHit[]> {
  const safeQ = q.replace(/['"]/g, ' ').trim();
  const allDocs: IADoc[] = [];

  for (const query of [
    `(title:"${safeQ}" OR creator:"${safeQ}") AND mediatype:audio AND licenseurl:*creativecommons*`,
    `subject:"${safeQ}" AND mediatype:audio AND licenseurl:*creativecommons*`,
  ]) {
    if (allDocs.length >= limit * 3) break;
    try {
      const params = new URLSearchParams({
        q: query,
        'fl[]': 'identifier,title,creator,date,subject,licenseurl',
        rows: String(Math.min(30, limit * 3)),
        sort: 'downloads desc',
        output: 'json',
      });
      const docs = await searchIA(params);
      allDocs.push(...docs);
    } catch {
      /* absorb */
    }
  }

  return docsToHits(allDocs, 'archive', 2, limit, 'studio');
}

// ---------------------------------------------------------------------------
// Source B: Free Music Archive via IA mirror
// ---------------------------------------------------------------------------

async function searchFMA(q: string, limit: number): Promise<SearchHit[]> {
  const safeQ = q.replace(/['"]/g, ' ').trim();
  const params = new URLSearchParams({
    q: `collection:freemusicarchive AND (title:"${safeQ}" OR creator:"${safeQ}" OR subject:"${safeQ}") AND mediatype:audio`,
    'fl[]': 'identifier,title,creator,date,subject,licenseurl',
    rows: String(Math.min(25, limit * 2)),
    sort: 'downloads desc',
    output: 'json',
  });

  try {
    const docs = await searchIA(params);
    return docsToHits(docs, 'fma', 2, limit, 'studio');
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Source C: etree — live concert recordings
// ---------------------------------------------------------------------------

async function searchEtree(q: string, limit: number): Promise<SearchHit[]> {
  const safeQ = q.replace(/['"]/g, ' ').trim();
  const allDocs: IADoc[] = [];

  // NOTE: etree items have mediatype "etree", NOT "audio" — adding mediatype:audio
  // to the query filters out ALL etree results. Run two targeted queries instead
  // (creator: and title: separately to avoid broken IA parenthesised-OR field syntax).
  for (const query of [
    `collection:etree AND creator:"${safeQ}"`,
    `collection:etree AND title:"${safeQ}"`,
  ]) {
    if (allDocs.length >= limit * 2) break;
    try {
      const params = new URLSearchParams({
        q: query,
        'fl[]': 'identifier,title,creator,date',
        rows: String(Math.min(10, limit)),
        sort: 'downloads desc',
        output: 'json',
      });
      const docs = await searchIA(params);
      allDocs.push(...docs);
    } catch {
      /* absorb */
    }
  }

  // Deduplicate by identifier
  const seen = new Set<string>();
  const uniqueDocs = allDocs.filter((d) => d.identifier && !seen.has(d.identifier!) && seen.add(d.identifier!));

  return docsToHits(uniqueDocs, 'etree', 1, limit, 'live');
}

// ---------------------------------------------------------------------------
// Source D: Local seed catalog — fast in-memory search against catalog.json
// ---------------------------------------------------------------------------

interface CatalogTrack {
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
  source?: string;
  recordingType?: 'studio' | 'live' | 'mix';
  cc?: boolean;
}

interface Catalog {
  tracks: CatalogTrack[];
}

// Lazily-loaded catalog (loaded once per edge isolate warm period)
let catalogCache: CatalogTrack[] | null = null;

async function loadCatalog(baseUrl: string): Promise<CatalogTrack[]> {
  if (catalogCache) return catalogCache;
  try {
    // catalog.json is a public static asset at /seed/catalog.json.
    // Edge functions need an absolute URL — derive the origin from the incoming request.
    const catalogUrl = `${baseUrl}/seed/catalog.json`;
    const res = await fetchTimeout(catalogUrl, 4000).catch(() => null);
    if (res && res.ok) {
      const data = (await res.json()) as Catalog;
      catalogCache = data.tracks ?? [];
    }
  } catch {
    catalogCache = [];
  }
  return catalogCache ?? [];
}

function scoreLocalTrack(track: CatalogTrack, terms: string[]): number {
  const haystack = [track.title, track.artist, track.album, track.genre]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (haystack.includes(term)) score += 1;
    if (track.title.toLowerCase().includes(term)) score += 2; // title match weighted higher
    if (track.artist.toLowerCase().includes(term)) score += 1.5;
  }
  return score;
}

async function searchLocal(q: string, limit: number, baseUrl: string): Promise<SearchHit[]> {
  const tracks = await loadCatalog(baseUrl);
  if (!tracks.length) return [];

  const terms = q
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1);
  if (!terms.length) return [];

  const scored = tracks
    .map((t) => ({ track: t, score: scoreLocalTrack(t, terms) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ track, score }) => ({
    id: `local:${track.id}`,
    source: 'local' as SearchSource,
    title: track.title,
    artist: track.artist,
    album: track.album,
    year: track.year,
    durationMs: track.durationMs,
    streamUrl: track.streamUrl,
    artworkUrl: track.artworkUrl,
    license: track.license ?? 'cc',
    score: Math.min(1, 0.6 + score * 0.05), // normalize to 0.6–0.9 range
    cc: track.cc ?? true,
    recordingType: track.recordingType,
  }));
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
  let sourceFilter: string | null = null;

  // Extract base URL for local catalog fetch (edge functions need absolute URLs)
  const reqUrl = new URL(req.url);
  const baseUrl = `${reqUrl.protocol}//${reqUrl.host}`;

  if (req.method === 'GET') {
    q = reqUrl.searchParams.get('q') ?? '';
    limit = Math.min(50, Math.max(1, Number(reqUrl.searchParams.get('limit') ?? '20')));
    sourceFilter = reqUrl.searchParams.get('source');
  } else if (req.method === 'POST') {
    let body: { q?: string; limit?: number; source?: string };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return errorResponse('Invalid JSON body', 400);
    }
    q = body.q ?? '';
    limit = Math.min(50, Math.max(1, Number(body.limit ?? 20)));
    sourceFilter = body.source ?? null;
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
  const cacheKey = `federated:${hashQuery(trimmed)}:${limit}:${sourceFilter ?? 'all'}`;

  const cached = lruGet<SearchResponse>(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true, latencyMs: Date.now() - start });
  }

  // Run all three sources in parallel — each individually bounded to 6s.
  // Promise.allSettled never throws so a slow source can't kill the search.
  const perSource = Math.max(8, Math.ceil(limit / 2));
  const timedOut: SearchSource[] = [];

  const shouldRun = (src: SearchSource) =>
    !sourceFilter || sourceFilter === 'all' || sourceFilter === src;

  const runSource = async (
    src: SearchSource,
    fn: () => Promise<SearchHit[]>,
  ): Promise<SearchHit[]> => {
    if (!shouldRun(src)) return [];
    const result = await withTimeout(fn(), SOURCE_TIMEOUT_MS, [] as SearchHit[]);
    // withTimeout returns [] (fallback) when the timer fires
    return result;
  };

  const [iaResult, fmaResult, etreeResult, localResult] = await Promise.allSettled([
    runSource('archive', () => searchInternetArchive(trimmed, perSource)),
    runSource('fma', () => searchFMA(trimmed, perSource)),
    runSource('etree', () => searchEtree(trimmed, perSource)),
    runSource('local', () => searchLocal(trimmed, perSource, baseUrl)),
  ]);

  const iaHits = iaResult.status === 'fulfilled' ? iaResult.value : [];
  const fmaHits = fmaResult.status === 'fulfilled' ? fmaResult.value : [];
  const etreeHits = etreeResult.status === 'fulfilled' ? etreeResult.value : [];
  const localHits = localResult.status === 'fulfilled' ? localResult.value : [];

  const allHits = dedupe([...iaHits, ...fmaHits, ...etreeHits, ...localHits]).sort(
    (a, b) => b.score - a.score,
  );
  const results = allHits.slice(0, limit);

  const sources: Record<SearchSource, number> = {
    archive: iaHits.length,
    fma: fmaHits.length,
    etree: etreeHits.length,
    local: localHits.length,
    radio: 0,
  };

  const response: SearchResponse = {
    query: trimmed,
    results,
    sources,
    cached: false,
    latencyMs: Date.now() - start,
    timedOut: timedOut.length > 0 ? timedOut : undefined,
  };

  // Hard guard: if somehow over total budget, don't cache a stale response
  if (Date.now() - start < BUDGET_TOTAL_MS) {
    lruSet(cacheKey, response);
  }

  return jsonResponse(response);
}
