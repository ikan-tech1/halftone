/**
 * Track — the unified track model for @halftone/catalog.
 *
 * This is the critical cross-team contract published ASAP per BUILD_PLAN.md.
 * Teams 3/4/5/8 all consume this type.
 *
 * Minimal stable interface per the charter:
 *   id, title, artist, album, durationMs, artworkUrl?, isrc?, mbid?,
 *   audioFeatures?, sources, capabilities
 *
 * Full Zod schema + derived TypeScript type here.
 */
import { z } from 'zod';
import { AudioFeaturesSchema } from './AudioFeatures.js';
import { CapabilitiesSchema, ProviderRefSchema } from './ProviderRef.js';

// ---------------------------------------------------------------------------
// Track
// ---------------------------------------------------------------------------

export const TrackSchema = z.object({
  /**
   * Halftone-internal stable UUID. Generated at ingest time; never changes.
   * Correlates with the `track.id` column in Postgres.
   */
  id: z.string().uuid(),

  title: z.string().min(1),
  artist: z.string().min(1),
  album: z.string(),
  durationMs: z.number().int().min(0),

  /** 1024+ px preferred; we never display below 64 px (VISION.md §design #1). */
  artworkUrl: z.string().url().optional(),

  /**
   * International Standard Recording Code.
   * Primary cross-provider dedup key when present.
   */
  isrc: z
    .string()
    .regex(/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/)
    .optional(),

  /**
   * MusicBrainz Recording ID (UUID).
   * Secondary dedup key; always lower-priority than ISRC for dedup.
   */
  mbid: z.string().uuid().optional(),

  /**
   * Per-track audio descriptors: BPM, key, danceability, etc.
   * Null until the ingest pipeline has run.
   */
  audioFeatures: AudioFeaturesSchema.nullable().optional(),

  /**
   * Ordered list of provider sources. QueueManager picks the first
   * source whose capabilities satisfy the current context (device + user prefs).
   * Order: Apple (if subscriber) > Subsonic > Archive > CC > Local > AI > Podcast.
   * SpotifyReadOnly never appears in sources (no streaming).
   */
  sources: z.array(ProviderRefSchema).min(1),

  /**
   * Union of capabilities across all sources — the highest capability level
   * achievable for this track on any connected provider.
   *
   * canVisualize is the most important field: Team 3 checks it per-track.
   * If false, the visualizer switches to metadata-mode.
   */
  capabilities: CapabilitiesSchema,

  // --- Optional enrichment fields ---

  /** Track number on the album, 1-indexed. */
  trackNumber: z.number().int().min(1).optional(),
  /** Disc number, 1-indexed. */
  discNumber: z.number().int().min(1).optional(),
  /** Release year. */
  year: z.number().int().min(1800).max(2100).optional(),
  /** Genre string, e.g. "Indie Folk · Acoustic". */
  genre: z.string().optional(),
  /** Vibrant-derived accent color hex, cached after first play. */
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  /** When this track was added to the halftone catalog (ISO datetime). */
  createdAt: z.string().datetime().optional(),
});

export type Track = z.infer<typeof TrackSchema>;

// ---------------------------------------------------------------------------
// Re-exports for cross-team convenience (so `import { Track, Capabilities } from '@halftone/catalog'` works)
// ---------------------------------------------------------------------------

export type { Capabilities, ProviderRef, ProviderId } from './ProviderRef.js';
export type { AudioFeatures } from './AudioFeatures.js';
