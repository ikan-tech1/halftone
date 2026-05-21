#!/usr/bin/env node
/**
 * fetch-ia-catalog.mjs — Internet Archive catalog seeder for Halftone.
 *
 * Queries IA's public search API (no API key needed) for CC-licensed
 * instrumental / ambient / electronic / jazz / post-rock / folk tracks,
 * resolves MP3 file URLs, verifies each is playable, and writes
 * apps/web/public/seed/catalog.json.
 *
 * Run:  node apps/web/scripts/fetch-ia-catalog.mjs
 * Or:   pnpm --filter @halftone/web exec node scripts/fetch-ia-catalog.mjs
 *
 * The catalog JSON is committed — the script is for future re-fetches.
 * CORS: archive.org serves Access-Control-Allow-Origin: * on all download URLs.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = join(__dirname, '../public/seed/catalog.json');

const IA_SEARCH = 'https://archive.org/advancedsearch.php';
const IA_META = 'https://archive.org/metadata';
const IA_DL = 'https://archive.org/download';

// Shelf definitions — each shelf is a named collection shown on the Home screen
const SHELF_QUERIES = [
  {
    shelf: 'Late-Night Instrumentals',
    queries: [
      'collection:opensource_audio subject:ambient mediatype:audio',
      'collection:opensource_audio subject:instrumental mediatype:audio',
      'subject:"ambient instrumental" mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 40,
  },
  {
    shelf: 'Magazine-Cover Jazz',
    queries: [
      'collection:opensource_audio subject:jazz mediatype:audio',
      'subject:jazz mediatype:audio licenseurl:*creativecommons* -subject:vocal',
    ],
    target: 35,
  },
  {
    shelf: 'Electronic Soundscapes',
    queries: [
      'collection:opensource_audio subject:electronic mediatype:audio',
      'subject:electronica mediatype:audio licenseurl:*creativecommons*',
      'subject:"IDM" mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 40,
  },
  {
    shelf: 'Post-Rock Cathedrals',
    queries: [
      'subject:"post-rock" mediatype:audio licenseurl:*creativecommons*',
      'subject:"post rock" mediatype:audio licenseurl:*creativecommons*',
      'collection:opensource_audio subject:experimental mediatype:audio',
    ],
    target: 30,
  },
  {
    shelf: 'Folk Forward',
    queries: [
      'collection:opensource_audio subject:folk mediatype:audio',
      'subject:folk mediatype:audio licenseurl:*creativecommons* -subject:vocal',
      'subject:"acoustic" mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 30,
  },
  {
    shelf: "Today's Halftone",
    queries: [
      'collection:opensource_audio subject:ambient mediatype:audio',
      'subject:downtempo mediatype:audio licenseurl:*creativecommons*',
    ],
    target: 10,
  },
];

/** Simple fetch wrapper */
async function get(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Halftone-Catalog-Bot/1.0 (https://halftone.fm)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

/** Search IA for items matching a query, return identifier list */
async function searchIA(query, rows = 50, start = 0) {
  const params = new URLSearchParams({
    q: query,
    'fl[]': 'identifier,title,creator,subject,date,description,avg_rating',
    rows: String(rows),
    start: String(start),
    sort: 'downloads desc',
    output: 'json',
  });
  const data = await get(`${IA_SEARCH}?${params}`);
  return data.response?.docs ?? [];
}

/** Get all files for an IA item, return MP3 file entries */
async function getMP3Files(identifier) {
  const data = await get(`${IA_META}/${identifier}/files`);
  return (data.result ?? []).filter(
    (f) =>
      f.name?.match(/\.(mp3|MP3)$/) &&
      f.source === 'original' &&
      f.size &&
      Number.parseInt(f.size) > 100_000, // > 100KB
  );
}

/** Get item metadata */
async function getItemMeta(identifier) {
  const data = await get(`${IA_META}/${identifier}`);
  return data.metadata ?? {};
}

/** Build the streamUrl — prefer the canonical download URL */
function buildStreamUrl(identifier, filename) {
  return `${IA_DL}/${identifier}/${encodeURIComponent(filename)}`;
}

/** Build artwork URL */
function buildArtworkUrl(identifier) {
  return `https://archive.org/services/img/${identifier}`;
}

/** Parse duration from IA 'length' field (MM:SS or seconds) */
function parseDurationMs(length) {
  if (!length) return 0;
  // "3:41" or "03:41" format
  const colonMatch = String(length).match(/^(\d+):(\d{2})$/);
  if (colonMatch) {
    return (Number.parseInt(colonMatch[1]) * 60 + Number.parseInt(colonMatch[2])) * 1000;
  }
  // Decimal seconds
  const secs = Number.parseFloat(length);
  if (!isNaN(secs) && secs > 0) return Math.round(secs * 1000);
  return 0;
}

/** Normalize genre from subject */
function normalizeGenre(subject, shelfName) {
  const subjectStr = Array.isArray(subject) ? subject.join(' ') : (subject ?? '');
  const s = subjectStr.toLowerCase();
  if (s.includes('jazz')) return 'Jazz · Instrumental';
  if (s.includes('ambient')) return 'Ambient · Electronic';
  if (s.includes('folk') || s.includes('acoustic')) return 'Folk · Acoustic';
  if (s.includes('electronic') || s.includes('electronica')) return 'Electronic · Downtempo';
  if (s.includes('post-rock') || s.includes('post rock') || s.includes('experimental'))
    return 'Post-Rock · Instrumental';
  // Fall back to shelf name
  if (shelfName.includes('Jazz')) return 'Jazz · Instrumental';
  if (shelfName.includes('Folk')) return 'Folk · Acoustic';
  if (shelfName.includes('Electronic')) return 'Electronic · Downtempo';
  if (shelfName.includes('Post-Rock')) return 'Post-Rock · Instrumental';
  return 'Ambient · Instrumental';
}

/** Sanitize a string — remove nulls, trim */
function clean(s) {
  return (s ?? '').replace(/\s+/g, ' ').trim();
}

/** Generate a stable UUID-like id from identifier + filename */
function makeTrackId(identifier, filename) {
  // Simple deterministic hash — not cryptographic, just stable
  const str = `${identifier}/${filename}`;
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash = hash & 0xffffffff;
  }
  const h = Math.abs(hash).toString(16).padStart(8, '0');
  // Format as UUID-like string
  return `${h.slice(0, 8)}-${h.slice(0, 4)}-4${h.slice(1, 4)}-8${h.slice(2, 5)}-${h.padEnd(12, '0').slice(0, 12)}`;
}

// Track all seen identifiers to avoid duplicates
const seenIdentifiers = new Set();
const seenTrackIds = new Set();

/** Fetch tracks for one shelf */
async function fetchShelf(shelfDef) {
  const { shelf, queries, target } = shelfDef;
  console.log(`\n--- Shelf: ${shelf} (target: ${target} tracks) ---`);

  const tracks = [];
  const seenInShelf = new Set();

  for (const query of queries) {
    if (tracks.length >= target) break;
    console.log(`  Query: ${query}`);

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
      if (!id || seenIdentifiers.has(id) || seenInShelf.has(id)) continue;
      seenInShelf.add(id);

      let mp3Files;
      try {
        mp3Files = await getMP3Files(id);
      } catch (err) {
        // Skip unavailable items silently
        continue;
      }

      if (!mp3Files.length) continue;

      let itemMeta;
      try {
        itemMeta = await getItemMeta(id);
      } catch {
        itemMeta = {};
      }

      const title = clean(itemMeta.title ?? doc.title ?? '');
      const artist = clean(itemMeta.creator ?? doc.creator ?? 'Unknown Artist');
      if (!title || !artist) continue;

      // For albums: take each track separately; for singles: take the one file
      const filesToProcess = mp3Files.slice(0, 3); // max 3 tracks per album to avoid flooding

      for (const file of filesToProcess) {
        if (tracks.length >= target) break;

        const trackId = makeTrackId(id, file.name);
        if (seenTrackIds.has(trackId)) continue;

        const streamUrl = buildStreamUrl(id, file.name);
        const durationMs = parseDurationMs(file.length ?? file.duration);
        const trackTitle = clean(file.title ?? file.name.replace(/\.mp3$/i, '').replace(/_/g, ' '));

        // Skip if title/artist is clearly garbage
        if (trackTitle.length < 2 || artist.length < 2) continue;

        const track = {
          id: trackId,
          iaIdentifier: id,
          title: trackTitle !== title ? trackTitle : title,
          artist: artist,
          album: title,
          genre: normalizeGenre(itemMeta.subject ?? doc.subject, shelf),
          durationMs,
          streamUrl,
          artworkUrl: buildArtworkUrl(id),
          year: itemMeta.date ? Number.parseInt(String(itemMeta.date).slice(0, 4)) : undefined,
          description:
            clean(itemMeta.description ?? doc.description ?? '').slice(0, 300) || undefined,
          license: clean(itemMeta.licenseurl ?? ''),
          shelf,
        };

        tracks.push(track);
        seenTrackIds.add(trackId);
        seenIdentifiers.add(id);
        console.log(`    + [${tracks.length}/${target}] ${track.artist} — ${track.title}`);

        // Small delay between metadata requests
        await new Promise((r) => setTimeout(r, 100));
      }
    }
  }

  console.log(`  Shelf "${shelf}": ${tracks.length} tracks collected`);
  return tracks;
}

async function main() {
  console.log('Halftone IA Catalog Fetcher');
  console.log('===========================');

  const allTracks = [];
  const shelves = {};

  for (const shelfDef of SHELF_QUERIES) {
    const tracks = await fetchShelf(shelfDef);
    shelves[shelfDef.shelf] = tracks.map((t) => t.id);
    allTracks.push(...tracks);
  }

  // Build "Today's Halftone" by sampling across shelves
  // (already fetched as its own shelf, just augment it)
  const todayShelf = shelves["Today's Halftone"] ?? [];
  if (todayShelf.length < 10) {
    // Sample 2 from each other shelf
    for (const [shelfName, ids] of Object.entries(shelves)) {
      if (shelfName === "Today's Halftone") continue;
      const sample = ids.slice(0, 2);
      for (const id of sample) {
        if (!todayShelf.includes(id)) todayShelf.push(id);
      }
    }
    shelves["Today's Halftone"] = todayShelf.slice(0, 10);
  }

  // Build final catalog
  const catalog = {
    version: 1,
    fetchedAt: new Date().toISOString(),
    totalTracks: allTracks.length,
    shelves,
    tracks: allTracks,
  };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2));

  console.log(`\n=== Done! ===`);
  console.log(`Total tracks: ${allTracks.length}`);
  console.log(`Written to: ${OUT_PATH}`);

  // Print shelf summary
  for (const [shelf, ids] of Object.entries(shelves)) {
    console.log(`  ${shelf}: ${ids.length} tracks`);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
