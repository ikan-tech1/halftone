/**
 * Halftone seed catalog builder.
 *
 * Queries Internet Archive for CC-licensed audio, fetches metadata for each
 * item, picks the best MP3 file per item, and writes
 * apps/web/public/seed/catalog.json with ~200 entries.
 *
 * Usage:
 *   node tools/seed-catalog/build.mjs
 *
 * Delay between metadata requests is intentional — IA rate-limits at ~20 req/s.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'apps/web/public/seed/catalog.json');

const IA_API = 'https://archive.org';
const IA_SEARCH = 'https://archive.org/advancedsearch.php';

const DELAY_MS = 300; // delay between item metadata fetches

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(16).slice(0, 8);
}

function parseDurationSeconds(lengthStr) {
  if (!lengthStr) return null;
  const n = parseFloat(lengthStr);
  if (!isNaN(n) && isFinite(n)) return n;
  // HH:MM:SS or MM:SS
  const parts = String(lengthStr).split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

const GENRE_KEYWORDS = {
  ambient: ['ambient', 'drone', 'space', 'atmosphere', 'meditation', 'sleep', 'new age'],
  electronic: ['electronic', 'idm', 'techno', 'house', 'synth', 'electro', 'beat', 'lofi', 'lo-fi', 'hip-hop', 'hip hop', 'downtempo', 'breakbeat'],
  jazz: ['jazz', 'bebop', 'swing', 'bossa', 'blues', 'soul', 'funk', 'motown', 'rnb', 'r&b'],
  folk: ['folk', 'acoustic', 'country', 'bluegrass', 'singer-songwriter', 'indie', 'celtic'],
  rock: ['rock', 'psych', 'prog', 'metal', 'punk', 'alternative', 'grunge', 'shoegaze', 'post-rock'],
  classical: ['classical', 'symphony', 'orchestra', 'piano', 'chamber', 'baroque', 'opera', 'cello', 'violin'],
};

const MOOD_KEYWORDS = {
  ambient: ['drone', 'ambient', 'sleep', 'chill', 'meditation', 'space', 'new age'],
  focus: ['focus', 'study', 'work', 'concentration', 'productivity', 'instrumental'],
  'late-night': ['late', 'night', 'dark', 'minimal', 'quiet', 'insomnia', '2am', 'nocturnal'],
  energetic: ['energy', 'dance', 'party', 'festival', 'loud', 'intense', 'upbeat'],
  melancholy: ['sad', 'melancholy', 'longing', 'bittersweet', 'emotional', 'blue'],
};

function categorizeByText(text) {
  const lower = (text ?? '').toLowerCase();
  let genre = 'folk';
  for (const [g, keys] of Object.entries(GENRE_KEYWORDS)) {
    if (keys.some((k) => lower.includes(k))) {
      genre = g;
      break;
    }
  }
  const moods = [];
  for (const [m, keys] of Object.entries(MOOD_KEYWORDS)) {
    if (keys.some((k) => lower.includes(k))) moods.push(m);
  }
  if (moods.length === 0) moods.push('ambient');
  return { genre, mood: moods.slice(0, 3) };
}

const PREFERRED_FORMATS = ['MP3', 'VBR MP3', '128Kbps MP3', '192Kbps MP3', '64Kbps MP3', 'Ogg Vorbis'];

function pickBestAudioFile(files) {
  // Must be audio format that browsers can play
  const audioFiles = files.filter((f) => {
    const fmt = (f.format ?? '').toLowerCase();
    const name = (f.name ?? '').toLowerCase();
    return (
      fmt.includes('mp3') ||
      fmt.includes('ogg') ||
      fmt.includes('vorbis') ||
      name.endsWith('.mp3') ||
      name.endsWith('.ogg') ||
      PREFERRED_FORMATS.some((pf) => f.format === pf)
    );
  });

  // Prefer MP3 originals (not derivatives)
  const mp3s = audioFiles.filter((f) => {
    const fmt = (f.format ?? '').toLowerCase();
    return fmt.includes('mp3') || f.format?.includes('MP3');
  });
  if (mp3s.length > 0) return mp3s[0];
  return audioFiles[0] ?? null;
}

async function fetchMetadata(identifier) {
  const url = `${IA_API}/metadata/${identifier}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  return res.json();
}

async function fetchSearchPage(query, rows, start) {
  const params = [
    `q=${encodeURIComponent(query)}`,
    'fl[]=identifier',
    'fl[]=title',
    'fl[]=creator',
    'fl[]=date',
    'fl[]=subject',
    'fl[]=description',
    `rows=${rows}`,
    `start=${start}`,
    'output=json',
    'sort[]=downloads+desc',
  ].join('&');

  const res = await fetch(`${IA_SEARCH}?${params}`, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) return [];
  const json = await res.json();
  return json.response?.docs ?? [];
}

function makeTrackEntries(identifier, files, docMeta, itemMeta) {
  const m = itemMeta?.metadata ?? {};
  const albumArtist = Array.isArray(m.creator)
    ? m.creator[0]
    : (m.creator ?? docMeta?.creator ?? null);
  const album =
    String(m.title ?? docMeta?.title ?? identifier).replace(/\s+/g, ' ').trim() || identifier;

  const artworkUrl = `${IA_API}/services/img/${identifier}`;
  const year = m.date ? new Date(m.date).getFullYear() || null : null;

  const descBlob = [
    m.description ?? '',
    Array.isArray(m.subject) ? m.subject.join(' ') : (m.subject ?? ''),
    m.title ?? '',
  ].join(' ');

  const results = [];

  for (const file of files) {
    const durSec = parseDurationSeconds(file.length);
    // Skip tracks longer than 12 minutes
    if (durSec && durSec > 720) continue;

    const fileArtist = file.artist ?? file.creator ?? albumArtist;
    if (!fileArtist) continue;

    const fileTitle = file.title
      ? String(file.title).trim()
      : String(file.name ?? '')
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]/g, ' ')
          .trim();

    if (!fileTitle) continue;

    const streamUrl = `${IA_API}/download/${identifier}/${encodeURIComponent(file.name)}`;

    const textForCat = [descBlob, file.genre ?? '', fileTitle].join(' ');
    const { genre, mood } = categorizeByText(textForCat);

    results.push({
      id: `ia-${identifier}-${hashStr(file.name)}`,
      title: fileTitle,
      artist: String(fileArtist).trim(),
      album: String(album).trim(),
      year: Number.isFinite(year) ? year : null,
      durationMs: durSec ? Math.round(durSec * 1000) : 0,
      genre,
      mood,
      artworkUrl,
      streamUrl,
      releaseDate: m.date ?? null,
      source: 'archive',
      iaItem: identifier,
    });
  }

  return results;
}

async function processItem(doc, maxTracksPerItem = 5) {
  const identifier = doc.identifier;
  await sleep(DELAY_MS);
  let meta;
  try {
    meta = await fetchMetadata(identifier);
  } catch (e) {
    console.warn(`  [skip] ${identifier} — metadata fetch failed: ${e.message}`);
    return [];
  }
  if (!meta) return [];

  const files = meta.files ?? [];
  const audioFiles = files.filter((f) => {
    const fmt = (f.format ?? '').toLowerCase();
    const name = (f.name ?? '').toLowerCase();
    return (
      fmt.includes('mp3') ||
      fmt.includes('ogg') ||
      fmt.includes('vorbis') ||
      name.endsWith('.mp3') ||
      name.endsWith('.ogg') ||
      PREFERRED_FORMATS.some((pf) => f.format === pf)
    );
  });

  if (audioFiles.length === 0) return [];

  // For items with many tracks, pick the best MP3s up to maxTracksPerItem
  const mp3s = audioFiles.filter((f) => {
    const fmt = (f.format ?? '').toLowerCase();
    return fmt.includes('mp3') || f.format?.includes('MP3');
  });
  const chosen = (mp3s.length > 0 ? mp3s : audioFiles).slice(0, maxTracksPerItem);

  const entries = makeTrackEntries(identifier, chosen, doc, meta);
  return entries;
}

// Cluster targets: want roughly 40 tracks per genre
const SEARCH_QUERIES = [
  // Ambient / meditation
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:ambient', genre: 'ambient', limit: 40 },
  // Electronic / lofi / hip-hop
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:electronic', genre: 'electronic', limit: 40 },
  // Jazz / blues
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:jazz', genre: 'jazz', limit: 40 },
  // Folk / acoustic
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:folk', genre: 'folk', limit: 40 },
  // Classical
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:classical', genre: 'classical', limit: 35 },
  // Rock / psychedelic
  { q: 'mediatype:audio AND licenseurl:(*creativecommons*) AND subject:rock', genre: 'rock', limit: 30 },
];

async function main() {
  console.log('[build-catalog] Starting catalog build…');
  await fs.mkdir(path.dirname(OUT), { recursive: true });

  const seen = new Set();
  const allEntries = [];
  const genreCounts = {};

  for (const { q, genre, limit } of SEARCH_QUERIES) {
    console.log(`\n[search] genre=${genre} limit=${limit}`);
    console.log(`  Query: ${q.slice(0, 80)}`);

    let docs;
    try {
      docs = await fetchSearchPage(q, 60, 0);
    } catch (e) {
      console.warn(`  [search-error] ${e.message}`);
      continue;
    }

    console.log(`  Found ${docs.length} docs`);
    let genreAdded = 0;

    for (const doc of docs) {
      if (genreAdded >= limit) break;
      if (seen.has(doc.identifier)) continue;
      seen.add(doc.identifier);

      const tracks = await processItem(doc, 3);
      for (const t of tracks) {
        if (genreAdded >= limit) break;
        allEntries.push(t);
        genreAdded++;
        genreCounts[genre] = (genreCounts[genre] ?? 0) + 1;
        console.log(`  [+] ${allEntries.length}. ${t.artist} — ${t.title} (${t.genre})`);
      }
    }
  }

  console.log(`\n[build-catalog] ${allEntries.length} entries collected`);

  // --- Normalize to CatalogTrack format (remove legacy fields) ---
  const tracks = allEntries.map((t) => ({
    id: t.id,
    iaIdentifier: t.iaItem ?? t.id.replace(/^ia-/, '').replace(/-[0-9a-f]+$/, ''),
    title: t.title,
    artist: t.artist,
    album: t.album,
    genre: t.genre,
    durationMs: t.durationMs,
    streamUrl: t.streamUrl,
    artworkUrl: t.artworkUrl,
    year: t.year ?? null,
    description: undefined,
    license: 'cc',
  }));

  // --- Build shelves ---
  const GENRE_TO_SHELF = {
    ambient: 'Late-Night Instrumentals',
    electronic: 'Electronic Soundscapes',
    jazz: 'Magazine-Cover Jazz',
    folk: 'Folk Forward',
    classical: 'Post-Rock Cathedrals',
    rock: 'Electric Underground',
  };

  const shelves = {};
  for (const t of tracks) {
    const shelfName = GENRE_TO_SHELF[t.genre] ?? "Today's Halftone";
    if (!shelves[shelfName]) shelves[shelfName] = [];
    shelves[shelfName].push(t.id);
  }

  // "Today's Halftone" — pick up to 2 from each shelf
  const todayIds = [];
  for (const ids of Object.values(shelves)) {
    if (todayIds.length >= 12) break;
    const picks = ids.slice(0, 2).filter((id) => !todayIds.includes(id));
    todayIds.push(...picks);
  }
  shelves["Today's Halftone"] = todayIds.slice(0, 12);

  const catalogFile = {
    version: 2,
    fetchedAt: new Date().toISOString(),
    totalTracks: tracks.length,
    shelves,
    tracks,
  };

  const json = JSON.stringify(catalogFile, null, 2);
  await fs.writeFile(OUT, json, 'utf8');

  const bytes = Buffer.byteLength(json, 'utf8');
  console.log(`[build-catalog] Written to ${OUT} (${(bytes / 1024).toFixed(1)} KB)`);

  console.log('\nGenre breakdown:');
  for (const [g, n] of Object.entries(genreCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${g}: ${n}`);
  }
  console.log('\nShelves:');
  for (const [name, ids] of Object.entries(shelves)) {
    console.log(`  "${name}": ${ids.length} tracks`);
  }
}

main().catch((e) => {
  console.error('[build-catalog] Fatal error:', e);
  process.exit(1);
});
