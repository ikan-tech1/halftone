/**
 * SpotifyReadOnlyAdapter — Spotify read-only (library import + audio analysis).
 *
 * Per ARCHITECTURE.md §9.3: Spotify Web Playback SDK is BANNED.
 * This adapter does NOT implement resolveStream for audio playback.
 * It only provides audio-analysis data for the metadata-mode visualizer.
 *
 * When the user has connected Spotify (read-only scopes), the QueueManager
 * can call getAudioAnalysis() for any track to synthesize fake AudioFeatures
 * for DRM tracks (Apple Music etc.).
 *
 * Full implementation: Team 6 (@halftone/data/spotify).
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export interface SpotifyAudioAnalysis {
  tempo: number;
  beats: Array<{ start: number; confidence: number }>;
  bars: Array<{ start: number; confidence: number }>;
  sections: Array<{ start: number; loudness: number; tempo: number }>;
}

export class SpotifyReadOnlyAdapter implements ProviderAdapter {
  readonly id = 'spotify-readonly' as const;

  /**
   * resolveStream is intentionally not implemented for audio playback.
   * Calling this throws — only use this adapter for metadata.
   */
  async resolveStream(_track: TrackRef): Promise<StreamHandle> {
    throw new Error(
      'SpotifyReadOnlyAdapter does not support audio playback. ' +
        'Spotify Web Playback SDK is banned per ARCHITECTURE.md §9.3. ' +
        'Use getAudioAnalysis() for metadata-mode visualization only.',
    );
  }

  capabilities(_track: TrackRef): Capabilities {
    return {
      canVisualize: false, // No audio playback = no FFT
      canEq: false,
      canGapless: false,
      canDownload: false,
    };
  }

  /**
   * Fetch Spotify audio-analysis for a track (by Spotify track ID).
   * Used by the metadata-mode synthesizer in QueueManager.
   *
   * Full implementation: Team 6 — calls /v1/audio-analysis/{id}.
   */
  async getAudioAnalysis(
    _spotifyTrackId: string,
    _accessToken: string,
  ): Promise<SpotifyAudioAnalysis | null> {
    // Team 6 implements the actual Spotify API call here.
    // Returns null if not available or token expired.
    return null;
  }
}
