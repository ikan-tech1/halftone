/**
 * Concerts surface types (HALFTONE_SPEC.md §4.9).
 *
 * `Concert` is the canonical UI shape used by the route + cards + hero +
 * saved shelf. It's intentionally Bandsintown-shaped so we can swap the
 * fixture renderer for a real /api/concerts feed without touching the UI.
 *
 * `LiveRecording` covers the fallback path: when no Bandsintown key is
 * configured, we surface user-saved-artist live recordings via the
 * existing federated search (/api/search?live=true).
 */

export interface Concert {
  /** Stable id: `${artist-slug}::${isoDate}` so refetches dedupe. */
  id: string;
  artist: string;
  /** Square 1:1 artist photo (Bandsintown thumb_url style). */
  artistPhotoUrl?: string;
  venue: string;
  city: string;
  /** Yyyy-mm-dd. Always present. */
  date: string;
  /** Doors time as HH:MM 24h. Optional. */
  doors?: string;
  /** External Bandsintown URL (or fallback search URL). Always present. */
  ticketsUrl: string;
  /** Editorial accent (Vibrant if available, falls back to named hue rotation). */
  accent: string;
  /** Bandsintown-style genre slugs for taste matching. */
  genres?: string[];
  /** Distance in miles from user (when geolocated). Undefined = unknown. */
  distanceMi?: number;
  /** Confidence the show matches user's taste (0..1). Undefined = no signal. */
  matchScore?: number;
}

export interface LiveRecording {
  id: string;
  title: string;
  artist: string;
  /** Year of show if known. */
  year?: number;
  /** Internet Archive identifier. */
  iaIdentifier: string;
  /** Open in archive.org. */
  externalUrl: string;
  accent: string;
}

/** Time-window filter chip set. */
export type TimeFilter = 'week' | 'month' | 'quarter' | 'any';
/** Distance filter chip set (mi); 'any' = no distance constraint. */
export type DistanceFilter = 10 | 25 | 50 | 100 | 'any';
/** Taste filter chip — matches against user's top artists/genres. */
export type MatchFilter = 'all' | 'matching';
