/**
 * Core Track type for Halftone.
 * This is the unified track model — provider-specific data lives in `sources`.
 * Full schema from ARCHITECTURE.md §2.2.
 *
 * HALFTONE-TEAM-6: Expand this with full Zod validation, ISRC, MBID,
 * AudioFeatures, and full ProviderRef capabilities once catalog package lands.
 */

export type ProviderId =
  | 'apple'
  | 'subsonic'
  | 'local'
  | 'archive'
  | 'cc'
  | 'podcast'
  | 'ai'
  | 'spotify-readonly'
  | 'radio';

export interface TrackSource {
  provider: ProviderId;
  /** External id within that provider (url for radio, track id for others) */
  uri: string;
  /** Whether Web Audio FFT analysis is possible (false for DRM'd Apple tracks) */
  canVisualize: boolean;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  artworkUrl?: string;
  /** Genre string, e.g. "Ambient · Downtempo" */
  genre?: string;
  /** Colour accent derived from artwork or data — used for UI chrome */
  accentColor?: string;
  sources: TrackSource[];
}

/**
 * Minimal Station shape kept for backward compatibility with the radio-source seed data.
 * HALFTONE-TEAM-6: Remove once radioProvider adapter wraps Station → Track.
 */
export interface RadioStation {
  id: string;
  name: string;
  urls: string[];
  genre: string;
  description: string;
  icon: string;
  color: string;
  source: 'somafm' | 'rp' | 'lainon' | 'other';
  bitrate: number;
  moods: string[];
  tags: string[];
}
