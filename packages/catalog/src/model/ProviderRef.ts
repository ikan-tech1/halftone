/**
 * ProviderRef — a single provider's claim on a track.
 *
 * Each Track can have N sources ordered by preference.
 * The QueueManager picks the best one at play-time.
 */
import { z } from 'zod';

export const ProviderIdSchema = z.enum([
  'apple',
  'subsonic',
  'archive',
  'cc',
  'local',
  'podcast',
  'ai',
  'spotify-readonly',
]);

export type ProviderId = z.infer<typeof ProviderIdSchema>;

export const CapabilitiesSchema = z.object({
  /**
   * True when we can tap raw PCM via Web Audio's MediaElementAudioSourceNode.
   * False for DRM'd tracks (Apple Music). The visualizer checks this per-track.
   */
  canVisualize: z.boolean(),
  /**
   * True when we can retrieve or generate stem-separated audio (vocals, drums, bass, other).
   * Requires a pre-compute job; our catalog + uploads only.
   */
  canSeparate: z.boolean(),
  /**
   * True when the provider supports scrobble-out (we know the canonical identifier).
   * Requires an ISRC or MBID match.
   */
  canScrobble: z.boolean(),
  /**
   * True when we can seek inside the track (false for radio-stream sources).
   */
  canSeek: z.boolean(),
  /**
   * True when we have a CORS-clean URL suitable for crossOrigin='anonymous'.
   * Required for visualizer. False for opaque streams or MusicKit-owned urls.
   */
  isCorsClean: z.boolean(),
  /**
   * True when the source is lossless (FLAC, ALAC, WAV).
   */
  isLossless: z.boolean(),
  /**
   * True when the source is DRM-protected (Apple MusicKit, Widevine, etc).
   */
  isDrm: z.boolean(),
  /**
   * Max audio bitrate kbps when known; null when stream is adaptive or unknown.
   */
  maxBitrateKbps: z.number().nullable(),
});

export type Capabilities = z.infer<typeof CapabilitiesSchema>;

export const ProviderRefSchema = z.object({
  /**
   * Which provider owns this source reference.
   */
  providerId: ProviderIdSchema,
  /**
   * External identifier within this provider.
   * For Apple: Apple Music catalog id.
   * For Subsonic: Subsonic song id.
   * For Archive: Internet Archive item + file path.
   * For local: absolute file path (Tauri asset:// converted at play-time).
   * For CC/AI: R2 object key.
   * For podcast: episode GUID.
   * For Spotify-readonly: Spotify track id (no streaming).
   */
  externalId: z.string(),
  /**
   * Direct URL for mediaElement playback. Null when the provider manages its
   * own playback (Apple MusicKit) or when a URL must be signed at play-time.
   */
  streamUrl: z.string().url().nullable().optional(),
  /**
   * Capabilities for this specific (track, provider) pairing.
   */
  capabilities: CapabilitiesSchema,
  /**
   * Order preference within the sources array: lower = more preferred.
   * QueueManager picks the first source whose capabilities satisfy current context.
   */
  priority: z.number().int().min(0),
});

export type ProviderRef = z.infer<typeof ProviderRefSchema>;
