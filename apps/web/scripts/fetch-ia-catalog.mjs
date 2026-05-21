#!/usr/bin/env node
/**
 * fetch-ia-catalog.mjs — Internet Archive catalog seeder for Halftone.
 *
 * Queries IA's public search API (no API key needed) for CC-licensed and
 * taper-friendly live recordings spanning jazz, ambient, classical, electronic,
 * folk, live/etree concerts, and FMA-mirrored tracks.
 *
 * Targets 500+ UNIQUE tracks (deduped by title+artist).
 *
 * Run: node apps/web/scripts/fetch-ia-catalog.mjs
 *
 * Requires Node 18+ (native fetch).
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = join(__dirname, '../public/seed/catalog.json');

const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_META = 'https://archive.org/metadata';
const IA_DL = 'https://archive.org/download';

// ---------------------------------------------------------------------------
// Shelf / collection definitions
// Each entry: { shelf, queries, target, source, recordingType }
// ---------------------------------------------------------------------------

const SHELF_DEFS = [
  // ── Live concert recordings via etree ──────────────────────────────────
  {
    shelf: 'Grateful Dead Live',
    source: 'etree',
    recordingType: 'live',
    queries: ['collection:etree AND creator:"grateful dead"'],
    target: 40,
    maxPerAlbum: 3,
  },
  {
    shelf: 'Classic Rock & Psychedelic Live',
    source: 'etree',
    recordingType: 'live',
    queries: [
      'collection:etree AND creator:"The Doors"',
      'collection:etree AND creator:"Jefferson Airplane"',
      'collection:etree AND creator:"Quicksilver Messenger Service"',
      'collection:etree AND creator:"Country Joe"',
      'collection:etree AND creator:"Santana"',
      'collection:etree AND creator:"Neil Young"',
    ],
    target: 35,
    maxPerAlbum: 2,
  },
  {
    shelf: 'Jazz & Blues Live',
    source: 'etree',
    recordingType: 'live',
    queries: [
      'collection:etree AND creator:"Sun Ra"',
      'collection:etree AND creator:"Cecil Taylor"',
      'collection:etree AND subject:jazz AND mediatype:audio',
      'collection:etree AND subject:blues AND mediatype:audio',
    ],
    target: 30,
    maxPerAlbum: 2,
  },
  // ── KEXP live sessions ─────────────────────────────────────────────────
  {
    shelf: 'KEXP Live Sessions',
    source: 'archive',
    recordingType: 'live',
    queries: [
      'creator:KEXP AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:KEXP AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
    target: 30,
    maxPerAlbum: 4,
  },
  // ── Classical / Musopen ────────────────────────────────────────────────
  {
    shelf: 'Classical — Musopen',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'collection:musopen AND mediatype:audio',
      'subject:bach AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:debussy AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:beethoven AND mediatype:audio AND licenseurl:*creativecommons*',
      'creator:"Librivox" AND subject:music AND mediatype:audio',
      'subject:"classical piano" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
    target: 40,
    maxPerAlbum: 3,
  },
  // ── Ambient / Electronic ───────────────────────────────────────────────
  {
    shelf: 'Late-Night Instrumentals',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'collection:opensource_audio subject:ambient mediatype:audio',
      'subject:"ambient instrumental" mediatype:audio licenseurl:*creativecommons*',
      'subject:ambient mediatype:audio licenseurl:*creativecommons* -subject:vocal',
    ],
    target: 40,
    maxPerAlbum: 3,
  },
  {
    shelf: 'Electronic Soundscapes',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'collection:opensource_audio subject:electronic mediatype:audio',
      'subject:electronica mediatype:audio licenseurl:*creativecommons*',
      'subject:"IDM" mediatype:audio licenseurl:*creativecommons*',
      'subject:downtempo mediatype:audio licenseurl:*creativecommons*',
      'subject:"lo-fi" mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 40,
    maxPerAlbum: 3,
  },
  // ── Jazz instrumental ──────────────────────────────────────────────────
  {
    shelf: 'Magazine-Cover Jazz',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'collection:opensource_audio subject:jazz mediatype:audio',
      'subject:jazz mediatype:audio licenseurl:*creativecommons* -subject:vocal',
      'subject:"bossa nova" mediatype:audio licenseurl:*creativecommons*',
      'subject:soul mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 40,
    maxPerAlbum: 3,
  },
  // ── Post-Rock / Experimental ───────────────────────────────────────────
  {
    shelf: 'Post-Rock Cathedrals',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'subject:"post-rock" mediatype:audio licenseurl:*creativecommons*',
      'subject:"post rock" mediatype:audio licenseurl:*creativecommons*',
      'collection:opensource_audio subject:experimental mediatype:audio',
      'subject:shoegaze mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 30,
    maxPerAlbum: 3,
  },
  // ── Folk / Acoustic ────────────────────────────────────────────────────
  {
    shelf: 'Folk Forward',
    source: 'archive',
    recordingType: 'studio',
    queries: [
      'collection:opensource_audio subject:folk mediatype:audio',
      'subject:folk mediatype:audio licenseurl:*creativecommons*',
      'subject:"acoustic guitar" mediatype:audio licenseurl:*creativecommons*',
      'subject:"singer-songwriter" mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 30,
    maxPerAlbum: 3,
  },
  // ── Free Music Archive mirror ──────────────────────────────────────────
  {
    shelf: 'Free Music Archive',
    source: 'fma',
    recordingType: 'studio',
    queries: [
      'collection:freemusicarchive AND subject:ambient AND mediatype:audio',
      'collection:freemusicarchive AND subject:electronic AND mediatype:audio',
      'collection:freemusicarchive AND subject:jazz AND mediatype:audio',
      'collection:freemusicarchive AND subject:folk AND mediatype:audio',
      'collection:freemusicarchive AND subject:experimental AND mediatype:audio',
      'collection:freemusicarchive AND mediatype:audio',
    ],
    target: 60,
    maxPerAlbum: 3,
  },
  // ── NTS Radio / BBC sessions on IA ────────────────────────────────────
  {
    shelf: 'Radio Sessions',
    source: 'archive',
    recordingType: 'live',
    queries: [
      'creator:"NTS Radio" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"BBC Radio" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"Tiny Desk" AND mediatype:audio AND licenseurl:*creativecommons*',
      'subject:"live session" AND mediatype:audio AND licenseurl:*creativecommons*',
      'creator:"Daytrotter" AND mediatype:audio AND licenseurl:*creativecommons*',
    ],
    target: 30,
    maxPerAlbum: 3,
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Simple fetch with User-Agent and 15s timeout */
async function get(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Halftone-Catalog-Bot/2.0 (https://halftone.fm; eashan.g1998@gmail.com)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

/** Search IA and return doc list */
async function searchIA(query, rows = 50) {
  const params = new URLSearchParams({
    q: query,
    'fl[]': 'identifier,title,creator,subject,date,licenseurl',
    rows: String(rows),
    sort: 'downloads desc',
    output: 'json',
  });
  const data = await get(`${IA_SEARCH}?${params}`);
  return data.response?.docs ?? [];
}

/** Get MP3 files for an IA item */
async function getMP3Files(identifier) {
  const data = await get(`${IA_META}/${identifier}/files`);
  return (data.result ?? []).filter(
    (f) =>
      f.name?.match(/\.(mp3|MP3)$/) &&
      (f.source === 'original' || f.source === 'derivative') &&
      f.size &&
      parseInt(f.size) > 80_000,
  );
}

/** Get item metadata */
async function getItemMeta(identifier) {
  const data = await get(`${IA_META}/${identifier}`);
  return data.metadata ?? {};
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
    return (parseInt(colonMatch[1]) * 60 + parseInt(colonMatch[2])) * 1000;
  }
  const secs = parseFloat(s);
  if (!isNaN(secs) && secs > 0) return Math.round(secs * 1000);
  return 0;
}

function normalizeGenre(subject, shelfName) {
  const subjectStr = Array.isArray(subject) ? subject.join(' ') : (subject ?? '');
  const s = subjectStr.toLowerCase();
  if (s.includes('classical') || s.includes('bach') || s.includes('beethoven') || s.includes('debussy')) return 'Classical';
  if (s.includes('jazz') || s.includes('bossa nova')) return 'Jazz · Instrumental';
  if (s.includes('ambient')) return 'Ambient · Electronic';
  if (s.includes('folk') || s.includes('acoustic')) return 'Folk · Acoustic';
  if (s.includes('electronic') || s.includes('electronica') || s.includes('idm') || s.includes('lo-fi')) return 'Electronic · Downtempo';
  if (s.includes('post-rock') || s.includes('post rock') || s.includes('shoegaze') || s.includes('experimental')) return 'Post-Rock · Instrumental';
  if (s.includes('blues')) return 'Blues';
  if (s.includes('soul') || s.includes('r&b')) return 'Soul · R&B';
  // Fall back to shelf name
  if (shelfName.includes('Jazz')) return 'Jazz · Instrumental';
  if (shelfName.includes('Folk')) return 'Folk · Acoustic';
  if (shelfName.includes('Electronic')) return 'Electronic · Downtempo';
  if (shelfName.includes('Post-Rock')) return 'Post-Rock · Instrumental';
  if (shelfName.includes('Classical')) return 'Classical';
  if (shelfName.includes('Live') || shelfName.includes('Radio')) return 'Live Recording';
  if (shelfName.includes('Grateful Dead') || shelfName.includes('Rock')) return 'Rock · Live';
  return 'Ambient · Instrumental';
}

function clean(s) {
  return String(s ?? '').replace(/\s+/g, ' ').trim();
}

/** Deterministic track id */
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

// ---------------------------------------------------------------------------
// Global dedup state
// ---------------------------------------------------------------------------

/** Dedup by "title|artist" normalized key */
const seenTitleArtist = new Set();
const seenTrackIds = new Set();

function isDuplicateTrack(title, artist) {
  const key =
    title.toLowerCase().replace(/[^a-z0-9]+/g, '') +
    '|' +
    artist.toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (seenTitleArtist.has(key)) return true;
  seenTitleArtist.add(key);
  return false;
}

// ---------------------------------------------------------------------------
// Fetch one shelf
// ---------------------------------------------------------------------------

async function fetchShelf(shelfDef) {
  const { shelf, queries, target, maxPerAlbum = 3, source, recordingType } = shelfDef;
  console.log(`\n--- Shelf: ${shelf} (target: ${target}) ---`);

  const tracks = [];
  const seenInShelf = new Set();

  for (const query of queries) {
    if (tracks.length >= target) break;
    console.log(`  Query: ${query.slice(0, 80)}...`);

    let docs;
    try {
      docs = await searchIA(query, 80);
    } catch (err) {
      console.warn(`  Search failed: ${err.message}`);
      continue;
    }

    for (const doc of docs) {
      if (tracks.length >= target) break;
      const id = doc.identifier;
      if (!id || seenInShelf.has(id)) continue;
      seenInShelf.add(id);

      let mp3Files;
      try {
        mp3Files = await getMP3Files(id);
      } catch {
        continue;
      }
      if (!mp3Files.length) continue;

      let itemMeta;
      try {
        itemMeta = await getItemMeta(id);
      } catch {
        itemMeta = {};
      }

      const rawArtist = itemMeta.creator ?? doc.creator ?? 'Unknown Artist';
      const title = clean(itemMeta.title ?? doc.title ?? '');
      const artist = clean(Array.isArray(rawArtist) ? rawArtist[0] : rawArtist);

      if (!title || !artist || artist.length < 2) continue;

      const filesToProcess = mp3Files.slice(0, maxPerAlbum);

      for (const file of filesToProcess) {
        if (tracks.length >= target) break;

        const trackId = makeTrackId(id, file.name);
        if (seenTrackIds.has(trackId)) continue;

        const trackTitle = clean(file.title ?? file.name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' '));
        if (trackTitle.length < 2) continue;

        // Deduplicate by title+artist
        if (isDuplicateTrack(trackTitle, artist)) continue;

        const streamUrl = buildStreamUrl(id, file.name);
        const durationMs = parseDurationMs(file.length ?? file.duration);

        const track = {
          id: trackId,
          iaIdentifier: id,
          title: trackTitle !== title ? trackTitle : title,
          artist,
          album: title,
          genre: normalizeGenre(itemMeta.subject ?? doc.subject, shelf),
          durationMs,
          streamUrl,
          artworkUrl: buildArtworkUrl(id),
          year: itemMeta.date ? parseInt(String(itemMeta.date).slice(0, 4)) : undefined,
          description: clean(itemMeta.description ?? doc.description ?? '').slice(0, 300) || undefined,
          license: clean(itemMeta.licenseurl ?? doc.licenseurl ?? (source === 'etree' ? 'taper-friendly' : 'cc')),
          shelf,
          source,
          recordingType: recordingType ?? 'studio',
          cc: source !== 'etree',
        };

        tracks.push(track);
        seenTrackIds.add(trackId);
        console.log(`    + [${tracks.length}/${target}] ${artist} — ${trackTitle}`);

        await new Promise((r) => setTimeout(r, 80));
      }
    }
  }

  console.log(`  Done: ${tracks.length} tracks`);
  return tracks;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('Halftone IA Catalog Fetcher v2');
  console.log('================================');
  console.log(`Target: 500+ unique tracks across ${SHELF_DEFS.length} shelves`);

  const allTracks = [];
  const shelves = {};

  for (const shelfDef of SHELF_DEFS) {
    let shelfTracks;
    try {
      shelfTracks = await fetchShelf(shelfDef);
    } catch (err) {
      console.error(`Shelf "${shelfDef.shelf}" failed: ${err.message}`);
      shelfTracks = [];
    }
    shelves[shelfDef.shelf] = shelfTracks.map((t) => t.id);
    allTracks.push(...shelfTracks);
    console.log(`Running total: ${allTracks.length} tracks (${seenTitleArtist.size} unique)`);
  }

  // Build "Today's Halftone" — 10 tracks sampled across shelves
  const todayIds = [];
  for (const ids of Object.values(shelves)) {
    if (todayIds.length >= 10) break;
    const sample = ids.slice(0, 2);
    for (const id of sample) {
      if (!todayIds.includes(id)) todayIds.push(id);
    }
  }
  shelves["Today's Halftone"] = todayIds.slice(0, 10);

  // Final catalog
  const catalog = {
    version: 2,
    fetchedAt: new Date().toISOString(),
    totalTracks: allTracks.length,
    uniqueCount: seenTitleArtist.size,
    shelves,
    tracks: allTracks,
  };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2));

  console.log('\n=== Done! ===');
  console.log(`Total tracks: ${allTracks.length}`);
  console.log(`Unique title+artist: ${seenTitleArtist.size}`);
  console.log(`Written to: ${OUT_PATH}`);

  for (const [shelf, ids] of Object.entries(shelves)) {
    console.log(`  ${shelf}: ${ids.length} tracks`);
  }

  if (allTracks.length < 500) {
    console.warn(`\nWARNING: Only got ${allTracks.length} tracks (target: 500+)`);
    console.warn('Some queries may have returned fewer results than expected.');
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
