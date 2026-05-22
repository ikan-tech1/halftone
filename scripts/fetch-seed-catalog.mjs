#!/usr/bin/env node
/**
 * fetch-seed-catalog.mjs — Catalog Scale P0 seeder.
 *
 * Replacement for `apps/web/scripts/fetch-ia-catalog.mjs` that targets
 * 2000+ unique tracks across ~20 genres so the offline Browse experience
 * never bottoms out in a 5-result dead end (HALFTONE_SPEC §A1, §6.5).
 *
 *   Run:  node scripts/fetch-seed-catalog.mjs
 *
 * Strategy:
 *   - 20 genre buckets, ~140 target per bucket
 *   - 5 concurrent IA item-metadata fetches (politeness vs throughput)
 *   - 3 s per-item timeout — slow items are dropped, not retried
 *   - Promise.allSettled at every fanout — one bad item never tanks a shelf
 *   - Dedup by (titleKey, artistKey) lowercase across the whole run
 *   - Writes to apps/web/public/seed/catalog.json (the file useCatalog reads)
 *
 * Requires Node 18+ (native fetch + AbortSignal.timeout).
 *
 * NOTE: Internet Archive's metadata endpoint is the rate-limiting bottleneck.
 * Expect 8-15 minutes for a full 2000-track run. The script is idempotent —
 * re-running overwrites catalog.json with a fresh deterministic snapshot.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const OUT_PATH = join(REPO_ROOT, 'apps/web/public/seed/catalog.json');

const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_META = 'https://archive.org/metadata';
const IA_DL = 'https://archive.org/download';

const USER_AGENT =
  'Halftone-Catalog-Bot/3.0 (https://halftone.fm; eashan.g1998@gmail.com)';

// Per-fetch timeouts. IA's metadata endpoint is often slow (3-8 s tail);
// 3 s drops too many items. 8 s gives most a fair shot while still bailing
// on truly stuck requests.
const SEARCH_TIMEOUT_MS = 25_000;
const ITEM_TIMEOUT_MS = 8_000;

// How many IA item-metadata fetches to run in parallel. 8 is the sweet spot
// before IA starts returning 503s.
const CONCURRENCY = 8;

// ---------------------------------------------------------------------------
// Genre buckets — each contributes ~140 tracks toward the 2000 target.
// shelfLabel is what useCatalog uses to bin tracks into the magazine shelves.
// queries are tried in order until target is hit.
// ---------------------------------------------------------------------------

const GENRES = [
  {
    id: 'ambient',
    shelfLabel: 'Late-Night Instrumentals',
    genreLabel: 'Ambient · Electronic',
    target: 140,
    maxPerAlbum: 3,
    queries: [
      'subject:ambient AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"ambient instrumental" AND mediatype:audio',
      'collection:opensource_audio AND subject:ambient AND mediatype:audio',
    ],
  },
  {
    id: 'jazz',
    shelfLabel: 'Magazine-Cover Jazz',
    genreLabel: 'Jazz · Instrumental',
    target: 140,
    maxPerAlbum: 3,
    queries: [
      'subject:jazz AND mediatype:audio AND licenseurl:*creativecommons*',
      'collection:opensource_audio AND subject:jazz AND mediatype:audio',
      'subject:"smooth jazz" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'blues',
    shelfLabel: 'Blues Cellar',
    genreLabel: 'Blues',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:blues AND mediatype:audio AND licenseurl:*creativecommons*',
      'collection:78rpm AND subject:blues AND mediatype:audio',
      'subject:"delta blues" AND mediatype:audio',
    ],
  },
  {
    id: 'folk',
    shelfLabel: 'Folk Forward',
    genreLabel: 'Folk · Acoustic',
    target: 140,
    maxPerAlbum: 3,
    queries: [
      'subject:folk AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"acoustic guitar" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"singer-songwriter" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'electronic',
    shelfLabel: 'Electronic Soundscapes',
    genreLabel: 'Electronic · Downtempo',
    target: 140,
    maxPerAlbum: 3,
    queries: [
      'subject:electronic AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:electronica AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:idm AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'hiphop',
    shelfLabel: 'Hip-Hop Cuts',
    genreLabel: 'Hip-Hop',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:"hip hop" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"hip-hop" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:rap AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'classical',
    shelfLabel: 'Classical — Musopen',
    genreLabel: 'Classical',
    target: 140,
    maxPerAlbum: 3,
    queries: [
      'collection:musopen AND mediatype:audio',
      'subject:bach AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:beethoven AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:debussy AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"classical piano" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'experimental',
    shelfLabel: 'Outer Limits',
    genreLabel: 'Experimental',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:experimental AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"avant garde" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:noise AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'lofi',
    shelfLabel: 'Lo-fi Static',
    genreLabel: 'Lo-fi · Downtempo',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:"lo-fi" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:lofi AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:chillhop AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'soul',
    shelfLabel: 'Soul · Slow Burn',
    genreLabel: 'Soul · R&B',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:soul AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"r&b" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"neo-soul" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'funk',
    shelfLabel: 'Funk',
    genreLabel: 'Funk',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:funk AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:groove AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'world',
    shelfLabel: 'World · Global',
    genreLabel: 'World',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:"world music" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"global music" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:traditional AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'dub',
    shelfLabel: 'Dub · Echo Chamber',
    genreLabel: 'Dub · Reggae',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:dub AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:reggae AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:ska AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'drone',
    shelfLabel: 'Drone',
    genreLabel: 'Drone · Ambient',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:drone AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"drone music" AND mediatype:audio',
    ],
  },
  {
    id: 'psych',
    shelfLabel: 'Psychedelic',
    genreLabel: 'Psychedelic',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:psychedelic AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"psych rock" AND mediatype:audio AND licenseurl:*creativecommons*',
      'collection:etree AND subject:psychedelic AND mediatype:audio',
    ],
  },
  {
    id: 'chamber',
    shelfLabel: 'Chamber',
    genreLabel: 'Chamber · Classical',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:"chamber music" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"string quartet" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'shoegaze',
    shelfLabel: 'Shoegaze',
    genreLabel: 'Shoegaze',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:shoegaze AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"dream pop" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
  {
    id: 'soft-rock',
    shelfLabel: 'Soft Rock · 70s AM',
    genreLabel: 'Soft Rock',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:"soft rock" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"yacht rock" AND mediatype:audio',
      'subject:"singer-songwriter" AND date:[1970-01-01 TO 1979-12-31] AND mediatype:audio',
    ],
  },
  {
    id: 'glitch',
    shelfLabel: 'Glitch',
    genreLabel: 'Glitch · Electronic',
    target: 80,
    maxPerAlbum: 3,
    queries: [
      'subject:glitch AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"glitch hop" AND mediatype:audio',
    ],
  },
  {
    id: 'post-rock',
    shelfLabel: 'Post-Rock Cathedrals',
    genreLabel: 'Post-Rock · Instrumental',
    target: 100,
    maxPerAlbum: 3,
    queries: [
      'subject:"post-rock" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"post rock" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:math-rock AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
  },
];

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

async function getJson(url, timeoutMs) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function searchIA(query, rows = 100) {
  const params = new URLSearchParams({
    q: query,
    'fl[]': 'identifier,title,creator,subject,date,licenseurl',
    rows: String(rows),
    sort: 'downloads desc',
    output: 'json',
  });
  const data = await getJson(`${IA_SEARCH}?${params}`, SEARCH_TIMEOUT_MS);
  return data.response?.docs ?? [];
}

async function getMP3Files(identifier) {
  const data = await getJson(`${IA_META}/${identifier}/files`, ITEM_TIMEOUT_MS);
  return (data.result ?? []).filter(
    (f) =>
      f.name?.match(/\.mp3$/i) &&
      (f.source === 'original' || f.source === 'derivative') &&
      f.size &&
      Number.parseInt(f.size, 10) > 80_000,
  );
}

async function getItemMeta(identifier) {
  const data = await getJson(`${IA_META}/${identifier}`, ITEM_TIMEOUT_MS);
  return data.metadata ?? {};
}

// ---------------------------------------------------------------------------
// Track building
// ---------------------------------------------------------------------------

function clean(s) {
  return String(s ?? '').replace(/\s+/g, ' ').trim();
}

function buildStreamUrl(identifier, filename) {
  return `${IA_DL}/${encodeURIComponent(identifier)}/${encodeURIComponent(filename)}`;
}

function buildArtworkUrl(identifier) {
  return `https://archive.org/services/img/${identifier}`;
}

function parseDurationMs(length) {
  if (!length) return 0;
  const s = String(length);
  const colonMatch = s.match(/^(\d+):(\d{2})(?:\.\d+)?$/);
  if (colonMatch) {
    return (Number.parseInt(colonMatch[1], 10) * 60 + Number.parseInt(colonMatch[2], 10)) * 1000;
  }
  const secs = Number.parseFloat(s);
  if (!Number.isNaN(secs) && secs > 0) return Math.round(secs * 1000);
  return 0;
}

// Deterministic UUIDv4-shape id derived from (identifier, filename) so re-runs
// produce stable track ids — important for liked/playlist references.
function makeTrackId(identifier, filename) {
  const str = `${identifier}/${filename}`;
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash = hash & 0xffffffff;
  }
  const h = Math.abs(hash).toString(16).padStart(8, '0');
  return `${h.slice(0, 8)}-${h.slice(0, 4)}-4${h.slice(1, 4)}-8${h.slice(2, 5)}-${h.padEnd(12, '0').slice(0, 12)}`;
}

// Global dedup state — survives across genre buckets so the same track on
// multiple subject tags only lands once.
const seenTitleArtist = new Set();
const seenTrackIds = new Set();

function dedupKey(title, artist) {
  return (
    title.toLowerCase().replace(/[^a-z0-9]+/g, '') +
    '|' +
    artist.toLowerCase().replace(/[^a-z0-9]+/g, '')
  );
}

// ---------------------------------------------------------------------------
// One item → 0..maxPerAlbum tracks. Returns array (may be empty).
// Wrapped so every call resolves; failures become empty arrays.
// ---------------------------------------------------------------------------

async function buildTracksForItem(doc, genre) {
  const id = doc.identifier;
  if (!id) return [];

  let mp3Files;
  try {
    mp3Files = await getMP3Files(id);
  } catch {
    return [];
  }
  if (!mp3Files.length) return [];

  let itemMeta = {};
  try {
    itemMeta = await getItemMeta(id);
  } catch {
    // Use doc-level metadata as a fallback so we don't lose the item.
    itemMeta = {};
  }

  const rawArtist = itemMeta.creator ?? doc.creator ?? 'Unknown Artist';
  const albumTitle = clean(itemMeta.title ?? doc.title ?? '');
  const artist = clean(Array.isArray(rawArtist) ? rawArtist[0] : rawArtist);
  if (!albumTitle || !artist || artist.length < 2) return [];

  const out = [];
  for (const file of mp3Files.slice(0, genre.maxPerAlbum)) {
    const trackId = makeTrackId(id, file.name);
    if (seenTrackIds.has(trackId)) continue;

    const trackTitle = clean(
      file.title ?? file.name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' '),
    );
    if (trackTitle.length < 2) continue;

    const key = dedupKey(trackTitle, artist);
    if (seenTitleArtist.has(key)) continue;
    seenTitleArtist.add(key);
    seenTrackIds.add(trackId);

    out.push({
      id: trackId,
      iaIdentifier: id,
      title: trackTitle !== albumTitle ? trackTitle : albumTitle,
      artist,
      album: albumTitle,
      genre: genre.genreLabel,
      durationMs: parseDurationMs(file.length ?? file.duration),
      streamUrl: buildStreamUrl(id, file.name),
      artworkUrl: buildArtworkUrl(id),
      year: itemMeta.date
        ? Number.parseInt(String(itemMeta.date).slice(0, 4), 10) || undefined
        : undefined,
      description:
        clean(itemMeta.description ?? doc.description ?? '').slice(0, 300) || undefined,
      license: clean(itemMeta.licenseurl ?? doc.licenseurl ?? 'cc'),
      shelf: genre.shelfLabel,
      source: 'archive',
      cc: true,
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Concurrency-bounded pool — drains `items` with at most `concurrency`
// workers, calling worker(item) on each.
// ---------------------------------------------------------------------------

async function pool(items, concurrency, worker) {
  const out = [];
  let cursor = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (true) {
      const i = cursor++;
      if (i >= items.length) return;
      const settled = await Promise.allSettled([worker(items[i])]);
      const r = settled[0];
      if (r.status === 'fulfilled') out.push(...r.value);
      // rejected -> swallow; the worker is wrapped to always succeed anyway
    }
  });
  await Promise.all(workers);
  return out;
}

// ---------------------------------------------------------------------------
// Fetch one genre bucket
// ---------------------------------------------------------------------------

async function fetchGenre(genre) {
  console.log(`\n== ${genre.shelfLabel}  (target ${genre.target}) ==`);
  const collected = [];

  for (const query of genre.queries) {
    if (collected.length >= genre.target) break;
    console.log(`  query: ${query.slice(0, 80)}`);

    let docs;
    try {
      docs = await searchIA(query, 120);
    } catch (err) {
      console.warn(`  search failed: ${err.message}`);
      continue;
    }
    console.log(`    ${docs.length} candidate items`);

    // Track how close we are; stop submitting once we've roughly hit target.
    const slice = docs.slice(0, Math.max(0, genre.target - collected.length) * 2);
    const tracks = await pool(slice, CONCURRENCY, (doc) => buildTracksForItem(doc, genre));
    collected.push(...tracks);
    if (collected.length >= genre.target) {
      collected.length = genre.target;
      break;
    }
  }

  console.log(`  -> ${collected.length} tracks for ${genre.shelfLabel}`);
  return collected;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('Halftone Catalog Seeder v3 — 2000+ track target');
  console.log('================================================');
  console.log(`Output: ${OUT_PATH}`);
  console.log(`Genres: ${GENRES.length}, concurrency: ${CONCURRENCY}, item timeout: ${ITEM_TIMEOUT_MS}ms`);

  const startedAt = Date.now();
  const allTracks = [];
  const shelves = {};
  const perGenre = {};

  for (const genre of GENRES) {
    let bucket;
    try {
      bucket = await fetchGenre(genre);
    } catch (err) {
      console.error(`  FATAL for ${genre.shelfLabel}: ${err.message}`);
      bucket = [];
    }
    perGenre[genre.shelfLabel] = bucket.length;
    shelves[genre.shelfLabel] = bucket.map((t) => t.id);
    allTracks.push(...bucket);
    console.log(`  running total: ${allTracks.length} (${seenTitleArtist.size} unique title+artist)`);

    // Checkpoint after every shelf so an interrupted run still leaves the
    // app with a richer-than-before catalog. The schema matches the final
    // form so useCatalog hydrates correctly either way.
    try {
      mkdirSync(dirname(OUT_PATH), { recursive: true });
      writeFileSync(
        OUT_PATH,
        JSON.stringify(
          {
            version: 3,
            fetchedAt: new Date().toISOString(),
            totalTracks: allTracks.length,
            uniqueCount: seenTitleArtist.size,
            shelves,
            tracks: allTracks,
            partial: true,
          },
          null,
          2,
        ),
      );
    } catch (err) {
      console.warn(`  checkpoint write failed: ${err.message}`);
    }
  }

  // "Today's Halftone" — sample 2 from each shelf, cap at 12.
  const todayIds = [];
  for (const ids of Object.values(shelves)) {
    if (todayIds.length >= 12) break;
    for (const id of ids.slice(0, 2)) {
      if (!todayIds.includes(id)) todayIds.push(id);
      if (todayIds.length >= 12) break;
    }
  }
  shelves["Today's Halftone"] = todayIds;

  const catalog = {
    version: 3,
    fetchedAt: new Date().toISOString(),
    totalTracks: allTracks.length,
    uniqueCount: seenTitleArtist.size,
    shelves,
    tracks: allTracks,
  };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2));

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(0);
  console.log('\n=== Done ===');
  console.log(`Total tracks   : ${allTracks.length}`);
  console.log(`Unique (t|a)   : ${seenTitleArtist.size}`);
  console.log(`Elapsed        : ${elapsed}s`);
  console.log(`Written to     : ${OUT_PATH}`);
  console.log('\nPer-genre:');
  for (const [shelf, n] of Object.entries(perGenre)) console.log(`  ${shelf.padEnd(30)} ${n}`);

  if (allTracks.length < 2000) {
    console.warn(`\nWARN: only ${allTracks.length} tracks — under 2000 target.`);
    console.warn('IA may have rate-limited or returned fewer items. Re-run to top up.');
  }
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
