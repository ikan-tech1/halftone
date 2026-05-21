/**
 * ArchiveUnified — Internet Archive search → UnifiedTrack[].
 *
 * Companion to ArchiveProvider (which produces Zod `Track`s for the
 * browser router). This module is the wire-shape version used by
 * /api/search Edge Function and any other server-side fanout.
 *
 * Three IA "collections" are queried:
 *   - general CC audio (mediatype:audio + CC licenseurl)
 *   - Free Music Archive (collection:freemusicarchive)
 *   - etree (live concert recordings — mediatype:etree, NOT audio)
 *
 * Each pulled item returns 1-2 audio files mapped to UnifiedTrack.
 */

import {
  type UnifiedCapabilities,
  type UnifiedTrack,
  buildTrackId,
} from '../model/UnifiedTrack.js';

const IA_API = 'https://archive.org';
const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_DL = 'https://archive.org/download';
const IA_META = 'https://archive.org/metadata';

const PREFERRED_AUDIO_FORMATS = [
  'VBR MP3',
  '128Kbps MP3',
  '64Kbps MP3',
  'MP3',
  'Ogg Vorbis',
  'Opus',
  'FLAC',
];

const ARCHIVE_CAPS: UnifiedCapabilities = {
  canVisualize: true,
  canScrobble: false, // no canonical ISRC on most IA items
  canDownload: true, // public CC content
};

interface IADoc {
  identifier?: string;
  title?: string;
  creator?: string | string[];
  date?: string;
  subject?: string | string[];
  licenseurl?: string;
}

interface IAFile {
  name?: string;
  format?: string;
  size?: string;
  length?: string;
  title?: string;
  source?: 'original' | 'derivative' | 'metadata';
}

function cleanStr(s: unknown): string {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDurationMs(length?: string | number): number {
  if (length === undefined || length === null) return 0;
  const s = String(length);
  const colonMatch = s.match(/^(\d+):(\d{2})(?:\.\d+)?$/);
  if (colonMatch) {
    const min = Number.parseInt(colonMatch[1] ?? '0', 10);
    const sec = Number.parseInt(colonMatch[2] ?? '0', 10);
    return (min * 60 + sec) * 1000;
  }
  const secs = Number.parseFloat(s);
  if (Number.isFinite(secs) && secs > 0) return Math.round(secs * 1000);
  return 0;
}

function shortLicense(url?: string, fallback = 'cc-by'): string {
  if (!url) return fallback;
  const u = url.toLowerCase();
  if (u.includes('by-sa')) return 'cc-by-sa';
  if (u.includes('by-nc-sa')) return 'cc-by-nc-sa';
  if (u.includes('by-nc-nd')) return 'cc-by-nc-nd';
  if (u.includes('by-nc')) return 'cc-by-nc';
  if (u.includes('by-nd')) return 'cc-by-nd';
  if (u.includes('publicdomain') || u.includes('cc0') || u.includes('zero')) return 'cc0';
  if (u.includes('publicdomain')) return 'pd';
  if (u.includes('creativecommons')) return 'cc-by';
  return fallback;
}

async function fetchTimeout(
  url: string,
  signal: AbortSignal | undefined,
  timeoutMs = 4000,
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Halftone/1.0 (https://halftone.fm)',
      },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchIA(params: URLSearchParams, signal?: AbortSignal): Promise<IADoc[]> {
  // IA advancedsearch is the slow link — typically 2-4s warm, up to 10s cold.
  // We allow up to 8s here; the caller's per-source budget (6s in /api/search)
  // is the real ceiling.
  const res = await fetchTimeout(`${IA_SEARCH}?${params.toString()}`, signal, 8000);
  if (!res || !res.ok) return [];
  try {
    const data = (await res.json()) as { response?: { docs?: IADoc[] } };
    return data.response?.docs ?? [];
  } catch {
    return [];
  }
}

async function fetchAudioFiles(identifier: string, signal?: AbortSignal): Promise<IAFile[]> {
  // Per-item metadata fetches are kept short — we'd rather drop slow items
  // than block the whole federation.
  const res = await fetchTimeout(`${IA_META}/${identifier}/files`, signal, 2500);
  if (!res || !res.ok) return [];
  let data: { result?: IAFile[] };
  try {
    data = (await res.json()) as { result?: IAFile[] };
  } catch {
    return [];
  }
  const files = data.result ?? [];
  return files.filter((f) => {
    if (!f.name) return false;
    if (!/\.(mp3|MP3|ogg|OGG|flac|FLAC)$/.test(f.name)) return false;
    if (f.source && f.source !== 'original' && f.source !== 'derivative') return false;
    if (f.size && Number.parseInt(f.size, 10) < 80_000) return false;
    return true;
  });
}

function pickBestFile(files: IAFile[]): IAFile | null {
  for (const fmt of PREFERRED_AUDIO_FORMATS) {
    const m = files.find((f) => f.format === fmt);
    if (m) return m;
  }
  return files[0] ?? null;
}

function docsToTracks(
  docs: IADoc[],
  files: Map<string, IAFile[]>,
  limit: number,
  maxPerItem = 1,
): UnifiedTrack[] {
  const out: UnifiedTrack[] = [];
  for (const doc of docs) {
    if (out.length >= limit) break;
    const id = doc.identifier;
    if (!id) continue;
    const itemFiles = files.get(id);
    if (!itemFiles || itemFiles.length === 0) continue;

    const artist =
      cleanStr(Array.isArray(doc.creator) ? doc.creator[0] : doc.creator) || 'Internet Archive';
    const albumTitle = cleanStr(doc.title) || id;
    const year = doc.date ? Number.parseInt(doc.date.slice(0, 4), 10) || undefined : undefined;
    const license = shortLicense(doc.licenseurl);
    const artworkUrl = `${IA_API}/services/img/${id}`;

    // Take up to maxPerItem files
    const candidates =
      maxPerItem === 1
        ? [pickBestFile(itemFiles)].filter((f): f is IAFile => !!f)
        : itemFiles.slice(0, maxPerItem);

    for (const f of candidates) {
      if (out.length >= limit) break;
      if (!f.name) continue;
      const title = cleanStr(f.title ?? f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      if (title.length < 2) continue;
      const streamUrl = `${IA_DL}/${encodeURIComponent(id)}/${encodeURIComponent(f.name)}`;
      out.push({
        id: buildTrackId('archive', `${id}/${f.name}`),
        title,
        artist,
        album: albumTitle !== title ? albumTitle : undefined,
        year,
        durationMs: parseDurationMs(f.length),
        artworkUrl,
        source: 'archive',
        streamUrl,
        capabilities: ARCHIVE_CAPS,
        license,
        providerMeta: {
          identifier: id,
          filename: f.name,
          format: f.format,
          subject: doc.subject,
        },
      });
    }
  }
  return out;
}

/**
 * Search the general CC audio collection. ONE round-trip to IA's
 * advancedsearch endpoint + parallel metadata fetches for the top N hits.
 */
export async function searchArchiveAudioUnified(
  query: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const safeQ = query.replace(/['"]/g, ' ').trim();
  if (!safeQ) return [];

  const params = new URLSearchParams({
    q: `(title:"${safeQ}" OR creator:"${safeQ}") AND mediatype:audio AND licenseurl:*creativecommons*`,
    'fl[]': 'identifier,title,creator,date,subject,licenseurl',
    rows: String(Math.min(30, limit * 3)),
    sort: 'downloads desc',
    output: 'json',
  });
  // Cap candidate metadata fetches — we'd rather drop a slow item than have
  // the federated edge function blow past its per-source 6s budget.
  const docs = dedupeDocs(await searchIA(params, signal)).slice(0, Math.min(limit * 2, 12));

  // Fetch file lists in parallel
  const fileMap = new Map<string, IAFile[]>();
  await Promise.all(
    docs.map(async (d) => {
      if (!d.identifier) return;
      const files = await fetchAudioFiles(d.identifier, signal);
      if (files.length > 0) fileMap.set(d.identifier, files);
    }),
  );

  return docsToTracks(docs, fileMap, limit, 1);
}

/**
 * Search the Free Music Archive collection within IA.
 */
export async function searchFmaUnified(
  query: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const safeQ = query.replace(/['"]/g, ' ').trim();
  if (!safeQ) return [];
  const params = new URLSearchParams({
    q: `collection:freemusicarchive AND (title:"${safeQ}" OR creator:"${safeQ}" OR subject:"${safeQ}") AND mediatype:audio`,
    'fl[]': 'identifier,title,creator,date,subject,licenseurl',
    rows: String(Math.min(25, limit * 2)),
    sort: 'downloads desc',
    output: 'json',
  });
  // Cap candidate metadata fetches — we'd rather drop a slow item than have
  // the federated edge function blow past its per-source 6s budget.
  const docs = dedupeDocs(await searchIA(params, signal)).slice(0, Math.min(limit * 2, 12));
  const fileMap = new Map<string, IAFile[]>();
  await Promise.all(
    docs.map(async (d) => {
      if (!d.identifier) return;
      const files = await fetchAudioFiles(d.identifier, signal);
      if (files.length > 0) fileMap.set(d.identifier, files);
    }),
  );
  return docsToTracks(docs, fileMap, limit, 1);
}

/**
 * Search the etree live-concert collection within IA.
 *
 * Note: etree items have mediatype "etree", NOT "audio" — adding
 * mediatype:audio filters out ALL etree results.
 */
export async function searchEtreeUnified(
  query: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  const safeQ = query.replace(/['"]/g, ' ').trim();
  if (!safeQ) return [];

  const params = new URLSearchParams({
    q: `collection:etree AND creator:"${safeQ}"`,
    'fl[]': 'identifier,title,creator,date',
    rows: String(Math.min(15, limit * 2)),
    sort: 'downloads desc',
    output: 'json',
  });
  // Cap candidate metadata fetches — we'd rather drop a slow item than have
  // the federated edge function blow past its per-source 6s budget.
  const docs = dedupeDocs(await searchIA(params, signal)).slice(0, Math.min(limit * 2, 12));

  const fileMap = new Map<string, IAFile[]>();
  await Promise.all(
    docs.map(async (d) => {
      if (!d.identifier) return;
      const files = await fetchAudioFiles(d.identifier, signal);
      if (files.length > 0) fileMap.set(d.identifier, files);
    }),
  );
  // etree: tag tracks as live + override license
  return docsToTracks(docs, fileMap, limit, 1).map((t) => ({
    ...t,
    license: 'taper-friendly',
    providerMeta: { ...(t.providerMeta ?? {}), recordingType: 'live' as const },
  }));
}

function dedupeDocs(docs: IADoc[]): IADoc[] {
  const seen = new Set<string>();
  const out: IADoc[] = [];
  for (const d of docs) {
    if (!d.identifier) continue;
    if (seen.has(d.identifier)) continue;
    seen.add(d.identifier);
    out.push(d);
  }
  return out;
}

/**
 * Run all three IA sub-collections in parallel and return one merged
 * UnifiedTrack[] (NOT deduped — call dedupeUnifiedTracks on the result).
 *
 * Each collection is bounded; the slowest still has 5-6s of headroom. The
 * federated /api/search route wraps this entire call in its own 6s budget,
 * so even if one collection times out we still return what arrived.
 */
export async function searchAllArchiveUnified(
  query: string,
  limitPerCollection = 8,
  signal?: AbortSignal,
): Promise<UnifiedTrack[]> {
  // Run audio first — it's the most general collection and likely to have
  // the highest hit rate for arbitrary queries. Etree / FMA are secondary.
  const [audio, fma, etree] = await Promise.allSettled([
    searchArchiveAudioUnified(query, limitPerCollection, signal),
    searchFmaUnified(query, Math.min(limitPerCollection, 6), signal),
    searchEtreeUnified(query, Math.min(limitPerCollection, 6), signal),
  ]);
  const out: UnifiedTrack[] = [];
  if (audio.status === 'fulfilled') out.push(...audio.value);
  if (fma.status === 'fulfilled') out.push(...fma.value);
  if (etree.status === 'fulfilled') out.push(...etree.value);
  return out;
}
