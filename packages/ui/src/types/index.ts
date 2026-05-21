/**
 * Cross-cutting types shared between primitives, components, and RN variants.
 *
 * The full `Track` / `Album` / `Artist` Zod schemas live in `@halftone/catalog`
 * (Team 6). These are the minimal shapes the UI components need so we don't
 * cross the layering boundary in either direction.
 */

export interface TrackSummary {
  id: string;
  title: string;
  artistName: string;
  albumName?: string;
  /** ISO 8601 duration like "PT3M45S" or seconds — UI passes seconds. */
  durationSec?: number;
  /** Album art URL — passed through to <img>; consumers handle the 1024px+ rule. */
  coverUrl?: string;
  /** Quality tag for the LosslessBadge. */
  quality?: 'hi-res' | 'lossless' | 'lossy';
  /** ReplayGain-adjusted? Renders a small RG chip. */
  replayGain?: boolean;
  /** BPM for breathing pulses. */
  bpm?: number;
  /** Music key (e.g. "F# minor"). */
  musicalKey?: string;
  /** Year of release. */
  year?: number;
}

export interface AlbumSummary {
  id: string;
  title: string;
  artistName: string;
  coverUrl?: string;
  year?: number;
  /** Track count for "12 songs" caption. */
  trackCount?: number;
}

export interface ArtistSummary {
  id: string;
  name: string;
  imageUrl?: string;
  /** Optional one-line bio caption. */
  caption?: string;
}

export interface PlaylistSummary {
  id: string;
  name: string;
  /** A line of mono caption — "32 tracks · 2h 14m". */
  caption?: string;
  /** Up to 4 cover URLs for a quilt thumbnail. */
  coverUrls?: string[];
  /** If true, the playlist was DJ-generated. */
  dj?: boolean;
}
