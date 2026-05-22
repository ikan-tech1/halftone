/**
 * useHomeShelves — assembles the five Home shelves from catalog + library.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — shelves 1–5 with editorial copy.
 *
 * Returns the resolved shelf rows plus the hero pick, today's caption metadata,
 * sample tracks for empty state, and the editor's curator note. No data
 * fetching here — purely a memoized projection over catalog + library state.
 */
import { useMemo } from 'react';
import { useCatalog } from '../../hooks/useCatalog';
import { useLibraryStore } from '../../stores/libraryStore';
import type { CatalogTrack } from '../../stores/playerStore';

export interface HomeShelf {
  id: string;
  kicker: string;
  title: string;
  meta?: string;
  tracks: CatalogTrack[];
  /** Index in the shelf to render as the FeatureCard (double-width). null → none. */
  featureIndex?: number | null;
  /** Optional kicker for the feature card (only when featureIndex is set). */
  featureKicker?: string;
}

export interface HomeShelvesResult {
  hero: CatalogTrack | null;
  heroQueue: CatalogTrack[];
  caption: {
    deck: string;
    date: string;
    trackCount: number;
    totalDurationMs: number;
  };
  shelves: HomeShelf[];
  sampleTracks: CatalogTrack[];
  curatorNote: string;
  issueLine: string;
  loading: boolean;
  error: string | null;
}

const ISSUE_BASE = 142;
const HERO_SHELF_KEYS = ["Today's Halftone", 'Late-Night Instrumentals', 'Magazine-Cover Jazz'];

// Pick deterministically from a list by day-of-year so the hero is stable
// across renders within a day but rotates daily.
function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

function uniqueBy<T>(items: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const k = keyFn(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

/**
 * diversifyByAlbum — take up to `limit` tracks, biasing toward unique
 * (album|artworkUrl) so a shelf never reads as "the same 5 covers in a row".
 * Falls back to duplicates only if we run out of unique items.
 */
function diversifyByAlbum(items: CatalogTrack[], limit: number): CatalogTrack[] {
  const seen = new Set<string>();
  const primary: CatalogTrack[] = [];
  const overflow: CatalogTrack[] = [];
  for (const t of items) {
    const key = (t.album ?? t.artworkUrl ?? t.id).toLowerCase();
    if (seen.has(key)) {
      overflow.push(t);
    } else {
      seen.add(key);
      primary.push(t);
    }
    if (primary.length >= limit) break;
  }
  if (primary.length >= limit) return primary.slice(0, limit);
  return primary.concat(overflow).slice(0, limit);
}

function pickTracksForShelf(
  shelfName: string,
  shelves: Record<string, string[]>,
  trackMap: Map<string, CatalogTrack>,
  limit: number,
  offset = 0,
): CatalogTrack[] {
  const ids = shelves[shelfName] ?? [];
  if (ids.length === 0) return [];
  const resolved = ids
    .map((id) => trackMap.get(id))
    .filter((t): t is CatalogTrack => t !== undefined);
  // rotate by offset to vary cards day-over-day
  const rotated = resolved.slice(offset).concat(resolved.slice(0, offset));
  return diversifyByAlbum(rotated, limit);
}

/** Pick the deck label for a given hour. */
function moodForNow(now: Date): { kicker: string; title: string; meta: string; shelfKey: string } {
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) {
    return {
      kicker: "TONIGHT'S MOOD",
      title: 'Slow morning.',
      meta: 'WAKE UP WITHOUT WAKING UP',
      shelfKey: 'Folk Forward',
    };
  }
  if (hour >= 11 && hour < 17) {
    return {
      kicker: "TONIGHT'S MOOD",
      title: 'Working hours.',
      meta: 'MID-DAY · FOCUS',
      shelfKey: 'Magazine-Cover Jazz',
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      kicker: "TONIGHT'S MOOD",
      title: 'Golden hour.',
      meta: 'EVENING · UNWIND',
      shelfKey: 'Electronic Soundscapes',
    };
  }
  return {
    kicker: "TONIGHT'S MOOD",
    title: 'Past midnight.',
    meta: 'LATE-NIGHT · AMBIENT',
    shelfKey: 'Late-Night Instrumentals',
  };
}

const EDITOR_NOTES = [
  'Listen close — the room changes when the right record plays.',
  'Today we leaned into space. Use volume like a brush.',
  'A magazine you can hear. Same paper. New issue.',
  'Pick a track that feels like a place. Stay there a while.',
  'There is a song you have not heard yet that will rewrite a week.',
  'Loud is the easy part. Try patient.',
];

export function useHomeShelves(): HomeShelvesResult {
  const { tracks, shelves, loading, error } = useCatalog();
  const likedIds = useLibraryStore((s) => s.likedIds);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);

  const result = useMemo<HomeShelvesResult>(() => {
    const now = new Date();
    const trackMap = new Map<string, CatalogTrack>(tracks.map((t) => [t.id, t]));
    const dayIndex = dayOfYear(now);

    // ── Hero pick ────────────────────────────────────────────────────────
    let heroTrack: CatalogTrack | null = null;
    for (const key of HERO_SHELF_KEYS) {
      const candidates = shelves[key] ?? [];
      if (candidates.length === 0) continue;
      const chosenId = candidates[dayIndex % candidates.length];
      if (chosenId) {
        const resolved = trackMap.get(chosenId);
        if (resolved) {
          heroTrack = resolved;
          break;
        }
      }
    }
    if (!heroTrack && tracks.length > 0) {
      heroTrack = tracks[dayIndex % tracks.length] ?? null;
    }

    // ── Hero queue ── follow with the rest of the hero's shelf, then today's mix
    const heroShelfKey = HERO_SHELF_KEYS.find((k) => shelves[k]?.includes(heroTrack?.id ?? ''));
    const heroShelfIds = heroShelfKey ? (shelves[heroShelfKey] ?? []) : [];
    const heroQueueResolved = heroShelfIds
      .filter((id) => id !== heroTrack?.id)
      .map((id) => trackMap.get(id))
      .filter((t): t is CatalogTrack => t !== undefined)
      .slice(0, 12);

    // ── Caption ──────────────────────────────────────────────────────────
    const todayShelfIds = shelves["Today's Halftone"] ?? shelves['Late-Night Instrumentals'] ?? [];
    const todayResolved = todayShelfIds
      .map((id) => trackMap.get(id))
      .filter((t): t is CatalogTrack => t !== undefined);
    const totalDurationMs = todayResolved.reduce((sum, t) => sum + (t.durationMs ?? 0), 0);
    const dateLabel = now
      .toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
      .toUpperCase();

    // ── Shelf 1: For You ────────────────────────────────────────────────
    const forYouSeed = pickTracksForShelf("Today's Halftone", shelves, trackMap, 8, dayIndex);
    const forYou: HomeShelf | null =
      forYouSeed.length > 0
        ? {
            id: 'for-you',
            kicker: 'PERSONAL',
            title: 'For you',
            meta: 'Tuned by what you played and what you saved',
            tracks: forYouSeed,
            featureIndex: 0,
            featureKicker: 'EDITOR’S PICK',
          }
        : null;

    // ── Shelf 2: Recently Played ────────────────────────────────────────
    const recentTracks = uniqueBy(
      recentlyPlayed
        .map((entry) => trackMap.get(entry.stationId))
        .filter((t): t is CatalogTrack => t !== undefined),
      (t) => t.id,
    ).slice(0, 12);
    const recently: HomeShelf | null =
      recentTracks.length > 0
        ? {
            id: 'recently-played',
            kicker: 'YOUR HISTORY',
            title: 'Recently played',
            tracks: recentTracks,
            featureIndex: null,
          }
        : null;

    // ── Shelf 3: New from Artists You Follow ────────────────────────────
    // Without a follow graph we proxy "follow" via liked tracks → same artist.
    const likedArtists = new Set<string>();
    for (const id of likedIds) {
      const t = trackMap.get(id);
      if (t) likedArtists.add(t.artist.toLowerCase());
    }
    const recentByArtist = tracks
      .filter((t) => likedArtists.has(t.artist.toLowerCase()))
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    let newReleases: HomeShelf | null = null;
    if (recentByArtist.length > 0) {
      newReleases = {
        id: 'new-releases',
        kicker: 'FRESH OFF THE PRESS',
        title: 'New from artists you follow',
        meta: 'PULLED FROM LIKED ARTISTS',
        tracks: diversifyByAlbum(recentByArtist, 12),
        featureIndex: null,
      };
    } else {
      // Fallback: newest pressings across the catalog (latest year).
      const newest = [...tracks]
        .filter((t) => typeof t.year === 'number')
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
      const newestDiverse = diversifyByAlbum(newest, 12);
      if (newestDiverse.length > 0) {
        newReleases = {
          id: 'new-releases',
          kicker: 'FRESH OFF THE PRESS',
          title: 'Just in',
          meta: 'NEWEST PRESSINGS IN THE CATALOG',
          tracks: newestDiverse,
          featureIndex: null,
        };
      }
    }

    // ── Shelf 4: Tonight's Mood ─────────────────────────────────────────
    const mood = moodForNow(now);
    const moodTracks = pickTracksForShelf(mood.shelfKey, shelves, trackMap, 12, dayIndex);
    const tonight: HomeShelf | null =
      moodTracks.length > 0
        ? {
            id: 'tonight-mood',
            kicker: mood.kicker,
            title: mood.title,
            meta: mood.meta,
            tracks: moodTracks,
            featureIndex: null,
          }
        : null;

    // ── Shelf 5: Long Lost ──────────────────────────────────────────────
    // Surfaces liked tracks not in the recent history. Falls back to a
    // "Cratedigger" shelf of varied genres so the surface never goes blank.
    const recentIdSet = new Set(recentlyPlayed.map((entry) => entry.stationId));
    const longLostLikedRaw = Array.from(likedIds)
      .map((id) => trackMap.get(id))
      .filter((t): t is CatalogTrack => t !== undefined && !recentIdSet.has(t.id));
    const longLostLiked = diversifyByAlbum(longLostLikedRaw, 12);

    let longLost: HomeShelf | null = null;
    if (longLostLiked.length >= 3) {
      longLost = {
        id: 'long-lost',
        kicker: 'FROM THE BACK SHELF',
        title: 'Long lost',
        meta: 'YOU LIKED THESE · QUIET FOR 3 MONTHS',
        tracks: longLostLiked,
        featureIndex: null,
      };
    } else {
      // Cratedigger fallback — pull from a smaller shelf the user may not know.
      const lostKey = ['Post-Rock Cathedrals', 'Free Music Archive', 'Folk Forward'].find(
        (k) => (shelves[k] ?? []).length > 0,
      );
      if (lostKey) {
        const lostTracks = pickTracksForShelf(lostKey, shelves, trackMap, 12, dayIndex + 7);
        if (lostTracks.length > 0) {
          longLost = {
            id: 'long-lost',
            kicker: 'CRATEDIGGER',
            title: 'Off the beaten shelf',
            meta: 'YOUR LIBRARY WILL THANK US LATER',
            tracks: lostTracks,
            featureIndex: null,
          };
        }
      }
    }

    const assembled: HomeShelf[] = [forYou, recently, newReleases, tonight, longLost].filter(
      (s): s is HomeShelf => s !== null,
    );

    // ── Sample tracks for empty state ────────────────────────────────────
    const sampleTracks = uniqueBy(
      [
        tracks[0],
        tracks[Math.floor(tracks.length / 3)],
        tracks[Math.floor((tracks.length * 2) / 3)],
      ].filter((t): t is CatalogTrack => Boolean(t)),
      (t) => t.id,
    );

    const curatorNote =
      EDITOR_NOTES[dayIndex % EDITOR_NOTES.length] ??
      'A magazine you can hear. Same paper. New issue.';
    const issueLine = `ISSUE ${ISSUE_BASE + dayIndex} · ${dateLabel}`;

    return {
      hero: heroTrack,
      heroQueue: heroQueueResolved,
      caption: {
        deck: "TODAY'S HALFTONE",
        date: dateLabel,
        trackCount: todayResolved.length || heroQueueResolved.length + 1,
        totalDurationMs: totalDurationMs || (heroTrack ? heroTrack.durationMs : 0),
      },
      shelves: assembled,
      sampleTracks,
      curatorNote,
      issueLine,
      loading,
      error,
    };
  }, [tracks, shelves, likedIds, recentlyPlayed, loading, error]);

  return result;
}
