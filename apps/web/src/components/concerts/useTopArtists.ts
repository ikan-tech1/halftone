/**
 * useTopArtists — derives the user's top artists from the existing library
 * state. No store mutations.
 *
 * Signal order:
 *   1. Recently-played history (HistoryEntry.stationName is "Title · Artist").
 *   2. Library tracksCache (Track.artist).
 *
 * We weight history by recency (newest = full weight, decay 0.92 per slot)
 * and add a small constant per saved-track appearance. Returns up to
 * `limit` distinct artist names, lowercased-keyed but cased to the most
 * recent observed form.
 */

import { useMemo } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';

interface TopArtist {
  name: string;
  /** Soft weight 0..1. Used only to order. */
  weight: number;
}

function splitTitleArtist(stationName: string): string | null {
  // Format minted by playerStore.playTrack: "Title · Artist"
  const parts = stationName.split(' · ');
  if (parts.length < 2) return null;
  const artist = parts[parts.length - 1]?.trim();
  return artist && artist.length > 0 ? artist : null;
}

export function useTopArtists(limit = 8): TopArtist[] {
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  return useMemo(() => {
    const weighted = new Map<string, { display: string; weight: number }>();

    // Pass 1: recently-played, decayed by position
    recentlyPlayed.forEach((entry, idx) => {
      const artist = splitTitleArtist(entry.stationName);
      if (!artist) return;
      const key = artist.toLowerCase();
      const decay = 0.92 ** idx; // index 0 = 1.0, index 20 ≈ 0.19
      const cur = weighted.get(key);
      if (cur) {
        cur.weight += decay;
      } else {
        weighted.set(key, { display: artist, weight: decay });
      }
    });

    // Pass 2: saved-library tracks — small constant bump per appearance.
    for (const track of tracksCache.values()) {
      if (!track.artist) continue;
      const key = track.artist.toLowerCase();
      const cur = weighted.get(key);
      if (cur) {
        cur.weight += 0.3;
      } else {
        weighted.set(key, { display: track.artist, weight: 0.3 });
      }
    }

    const max = Math.max(...Array.from(weighted.values()).map((v) => v.weight), 1);
    const sorted = Array.from(weighted.values())
      .sort((a, b) => b.weight - a.weight)
      .slice(0, limit)
      .map((v) => ({ name: v.display, weight: Math.min(1, v.weight / max) }));

    return sorted;
  }, [recentlyPlayed, tracksCache, limit]);
}
