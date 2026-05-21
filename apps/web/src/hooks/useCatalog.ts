/**
 * useCatalog — loads apps/web/public/seed/catalog.json on app boot and
 * exposes a searchable, filterable list of CatalogTrack entries.
 *
 * The JSON written by fetch-ia-catalog.mjs has shape:
 *   { version, fetchedAt, totalTracks, shelves, tracks: CatalogTrack[] }
 *
 * On load it hydrates the catalog store so every route can query it
 * without refetching.
 */
import { useEffect, useRef, useState } from 'react';
import type { CatalogTrack } from '../stores/playerStore';

// Re-export for downstream consumers that imported SeedTrack before.
export type SeedTrack = CatalogTrack;

interface CatalogFile {
  version: number;
  fetchedAt: string;
  totalTracks: number;
  shelves: Record<string, string[]>;
  tracks: CatalogTrack[];
}

/** Raw shape from the pre-existing catalog.json (legacy format with iaItem, mood array) */
interface LegacySeedTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  year?: number;
  durationMs: number;
  genre: string;
  mood?: string[];
  artworkUrl: string;
  streamUrl: string;
  releaseDate?: string | null;
  source?: string;
  iaItem?: string;
  description?: string;
}

/** Normalize a legacy SeedTrack into a CatalogTrack. */
function normalizeLegacyTrack(t: LegacySeedTrack): CatalogTrack {
  return {
    id: t.id,
    iaIdentifier: t.iaItem ?? t.id.replace(/^ia-/, '').replace(/-[0-9a-f]+$/, ''),
    title: t.title,
    artist: t.artist,
    album: t.album,
    genre: t.genre,
    durationMs: t.durationMs,
    streamUrl: t.streamUrl,
    artworkUrl: t.artworkUrl,
    year: t.year,
    description: t.description,
    license: 'cc',
  };
}

interface CatalogState {
  tracks: CatalogTrack[];
  shelves: Record<string, string[]>;
  loading: boolean;
  error: string | null;
}

// Module-level singleton so the catalog is fetched once across renders.
let _catalog: CatalogTrack[] | null = null;
let _shelves: Record<string, string[]> = {};
let _catalogPromise: Promise<CatalogTrack[]> | null = null;
const _listeners: Array<() => void> = [];

function notifyListeners() {
  for (const fn of _listeners) fn();
}

async function loadCatalog(): Promise<CatalogTrack[]> {
  if (_catalog) return _catalog;
  if (!_catalogPromise) {
    _catalogPromise = fetch('/seed/catalog.json')
      .then((r) => {
        if (!r.ok) throw new Error(`catalog.json fetch failed: ${r.status}`);
        return r.json() as Promise<CatalogFile | CatalogTrack[] | LegacySeedTrack[]>;
      })
      .then((data) => {
        let tracks: CatalogTrack[];

        if (Array.isArray(data)) {
          // Legacy flat-array format — may be LegacySeedTrack or CatalogTrack.
          const raw = data as LegacySeedTrack[];
          tracks = raw.map((t) => {
            // Detect legacy format by checking for iaItem field.
            if ('iaItem' in t || 'mood' in t) {
              return normalizeLegacyTrack(t);
            }
            return t as unknown as CatalogTrack;
          });

          // Build synthetic shelves by genre since the legacy format has no shelf info.
          const shelvesByGenre: Record<string, string[]> = {};
          for (const t of tracks) {
            const genre = t.genre ?? 'other';
            if (!shelvesByGenre[genre]) shelvesByGenre[genre] = [];
            shelvesByGenre[genre].push(t.id);
          }

          // Map genre values to shelf names.
          const genreToShelf: Record<string, string> = {
            ambient: 'Late-Night Instrumentals',
            jazz: 'Magazine-Cover Jazz',
            electronic: 'Electronic Soundscapes',
            electronica: 'Electronic Soundscapes',
            experimental: 'Post-Rock Cathedrals',
            folk: 'Folk Forward',
          };

          _shelves = {};
          for (const [genre, ids] of Object.entries(shelvesByGenre)) {
            const shelfName = genreToShelf[genre.toLowerCase()] ?? "Today's Halftone";
            if (!_shelves[shelfName]) _shelves[shelfName] = [];
            _shelves[shelfName].push(...ids);
          }

          // "Today's Halftone" — pick 10 from across shelves.
          const todayIds: string[] = [];
          for (const ids of Object.values(_shelves)) {
            if (todayIds.length >= 10) break;
            const pick = ids.slice(0, 2);
            todayIds.push(...pick.filter((id) => !todayIds.includes(id)));
          }
          _shelves["Today's Halftone"] = todayIds.slice(0, 10);
        } else {
          // New format with { tracks, shelves }.
          const file = data as CatalogFile;
          tracks = file.tracks ?? [];
          _shelves = file.shelves ?? {};
        }

        _catalog = tracks;
        notifyListeners();
        return tracks;
      })
      .catch((err) => {
        _catalogPromise = null; // allow retry
        throw err;
      });
  }
  return _catalogPromise;
}

// Kick off the fetch immediately when this module loads (background preload).
loadCatalog().catch(() => {
  /* handled in hook */
});

export function useCatalog(query?: string): CatalogState {
  const [state, setState] = useState<CatalogState>(() => ({
    tracks: _catalog ?? [],
    shelves: { ..._shelves },
    loading: !_catalog,
    error: null,
  }));
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    // If catalog is already loaded, immediately update.
    if (_catalog) {
      setState({ tracks: _catalog, shelves: _shelves, loading: false, error: null });
      return;
    }

    // Subscribe to catalog load.
    const update = () => {
      if (mounted.current && _catalog) {
        setState({ tracks: _catalog, shelves: _shelves, loading: false, error: null });
      }
    };
    _listeners.push(update);

    loadCatalog().catch((err: Error) => {
      if (mounted.current) {
        setState({ tracks: [], shelves: {}, loading: false, error: err.message });
      }
    });

    return () => {
      const idx = _listeners.indexOf(update);
      if (idx !== -1) _listeners.splice(idx, 1);
    };
  }, []);

  // Client-side search / filter.
  if (!query?.trim()) return state;

  const q = query.trim().toLowerCase();
  const filtered = state.tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      (t.genre ?? '').toLowerCase().includes(q),
  );
  return { ...state, tracks: filtered };
}

/** Return tracks for a named shelf. */
export function useShelf(shelfName: string): CatalogTrack[] {
  const { tracks, shelves } = useCatalog();
  const ids = shelves[shelfName] ?? [];
  if (ids.length === 0) return [];
  const trackMap = new Map(tracks.map((t) => [t.id, t]));
  return ids.map((id) => trackMap.get(id)).filter((t): t is CatalogTrack => t !== undefined);
}

/** Expose the raw catalog (sync, may be null until loaded). */
export function getCatalog(): CatalogTrack[] | null {
  return _catalog;
}

/** Return a track by id. */
export function getTrackById(id: string): CatalogTrack | undefined {
  return _catalog?.find((t) => t.id === id);
}
