/**
 * filterConcerts — applies the three filter rows (time / distance / match)
 * from the /concerts surface (HALFTONE_SPEC.md §4.9) to a Concert list.
 *
 * Pure function, no React. Tests live alongside.
 */

import type { Concert, DistanceFilter, MatchFilter, TimeFilter } from './types';

function parseConcertDate(iso: string): Date | null {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function timeUpperBoundDays(filter: TimeFilter): number | null {
  switch (filter) {
    case 'week':
      return 7;
    case 'month':
      return 31;
    case 'quarter':
      return 92;
    default:
      return null;
  }
}

interface FilterArgs {
  concerts: ReadonlyArray<Concert>;
  time: TimeFilter;
  distance: DistanceFilter;
  match: MatchFilter;
  /** Lowercased artist names for "matching your taste" — empty when no signal. */
  topArtistsLower: ReadonlyArray<string>;
  /** Optional "now" injection for tests. */
  now?: Date;
}

export function filterConcerts({
  concerts,
  time,
  distance,
  match,
  topArtistsLower,
  now = new Date(),
}: FilterArgs): Concert[] {
  const upperDays = timeUpperBoundDays(time);
  const distanceCap = distance === 'any' ? null : distance;
  const requireMatch = match === 'matching' && topArtistsLower.length > 0;
  const tasteSet = new Set(topArtistsLower);

  return concerts.filter((c) => {
    // Time gate
    if (upperDays !== null) {
      const d = parseConcertDate(c.date);
      if (!d) return false;
      const deltaDays = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      // Allow concerts up to today (deltaDays ≥ -0.5) and within the window.
      if (deltaDays < -0.5 || deltaDays > upperDays) return false;
    }

    // Distance gate — only enforced when we actually have a number
    if (distanceCap !== null && typeof c.distanceMi === 'number') {
      if (c.distanceMi > distanceCap) return false;
    }

    // Match gate
    if (requireMatch) {
      const inTaste = tasteSet.has(c.artist.toLowerCase());
      const scoreHigh = typeof c.matchScore === 'number' && c.matchScore >= 0.6;
      if (!inTaste && !scoreHigh) return false;
    }

    return true;
  });
}

/** Sort concerts by date ascending, ties broken by match score then artist. */
export function sortConcerts(concerts: ReadonlyArray<Concert>): Concert[] {
  return [...concerts].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    const am = a.matchScore ?? 0;
    const bm = b.matchScore ?? 0;
    if (am !== bm) return bm - am;
    return a.artist.localeCompare(b.artist);
  });
}
