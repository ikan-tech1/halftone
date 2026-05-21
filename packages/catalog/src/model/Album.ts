/**
 * Album — the unified album model.
 */
import { z } from 'zod';
import { ProviderIdSchema } from './ProviderRef.js';

export const AlbumSchema = z.object({
  /** Halftone-internal stable UUID. */
  id: z.string().uuid(),
  title: z.string().min(1),
  /** Primary artist name (display string). */
  artistName: z.string().min(1),
  /** Halftone artist id for the primary artist. */
  artistId: z.string().uuid().optional(),
  /** Release year. */
  year: z.number().int().min(1800).max(2100).optional(),
  /** 1024+ px preferred. */
  artworkUrl: z.string().url().optional(),
  /** Total track count. */
  trackCount: z.number().int().min(1).optional(),
  /** Disc count. */
  discCount: z.number().int().min(1).optional(),
  /** Genre string. */
  genre: z.string().optional(),
  /** MusicBrainz Release Group ID. */
  mbid: z.string().uuid().optional(),
  /** UPC barcode. */
  upc: z.string().optional(),
  /** Whether the album is a single, EP, album, compilation, etc. */
  albumType: z
    .enum(['album', 'single', 'ep', 'compilation', 'live', 'soundtrack', 'other'])
    .optional(),
  /** Provider-specific identifiers for this album (for deep-link or browse). */
  providerIds: z.record(ProviderIdSchema, z.string()).optional(),
  /** Vibrant-derived accent color, cached per track. */
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  createdAt: z.string().datetime().optional(),
});

export type Album = z.infer<typeof AlbumSchema>;
