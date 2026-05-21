/**
 * AudioFeatures — per-track acoustic descriptors.
 *
 * Computed server-side via librosa (ISC) or pulled from Spotify's
 * /v1/audio-analysis (for metadata-mode visualizer when the user has connected
 * Spotify read-only).
 *
 * Stored in the `audio_features` Postgres table (ARCHITECTURE.md §5.1).
 */
import { z } from 'zod';

export const AudioFeaturesSchema = z.object({
  /** Beats per minute — null until computed. */
  bpm: z.number().nullable(),
  /** Camelot-wheel key: '1A'..'12B' notation, or null. */
  key: z.string().nullable(),
  /** Major or minor. */
  mode: z.enum(['major', 'minor']).nullable(),
  /** Danceability 0..1 (1 = most danceable). */
  danceability: z.number().min(0).max(1).nullable(),
  /** Energy 0..1 (1 = most energetic). */
  energy: z.number().min(0).max(1).nullable(),
  /** Integrated loudness in LUFS (typically −60..0). */
  loudnessLufs: z.number().nullable(),
  /** Instrumentalness 0..1 (1 = no vocals). */
  instrumentalness: z.number().min(0).max(1).nullable(),
  /** Valence (positivity) 0..1. */
  valence: z.number().min(0).max(1).nullable(),
  /** Acousticness 0..1. */
  acousticness: z.number().min(0).max(1).nullable(),
  /** Speechiness 0..1 (1 = spoken word). */
  speechiness: z.number().min(0).max(1).nullable(),
  /** Tags from librosa / Essentia classifiers, e.g. ['indie', 'melancholic']. */
  moodTags: z.array(z.string()),
  /** Source of features: 'librosa' | 'essentia' | 'spotify-analysis' | 'simulated'. */
  source: z.enum(['librosa', 'essentia', 'spotify-analysis', 'simulated']),
  /** ISO timestamp of last compute. */
  computedAt: z.string().datetime().nullable(),
  /**
   * Spotify's beats array (start times in seconds) — present when source is
   * 'spotify-analysis'; used to feed the metadata-mode visualizer.
   */
  spotifyBeats: z.array(z.object({ start: z.number(), confidence: z.number() })).optional(),
  /** Spotify's bars array — same use-case as spotifyBeats. */
  spotifyBars: z.array(z.object({ start: z.number(), confidence: z.number() })).optional(),
});

export type AudioFeatures = z.infer<typeof AudioFeaturesSchema>;
