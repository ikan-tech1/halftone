/**
 * PodcastAdapter — RSS-based podcast streams.
 * Full implementation: Team 6 (@halftone/catalog).
 *
 * Most podcast CDNs (Buzzsprout, Libsyn, Anchor) serve CORS-friendly headers.
 * canVisualize=true by default (most CDNs are CORS-clean); graceful degradation
 * if a specific feed doesn't have CORS headers.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class PodcastAdapter implements ProviderAdapter {
  readonly id = 'podcast' as const;

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    // track.id for PodcastAdapter is the direct audio URL from the RSS enclosure.
    return { kind: 'mediaElement', url: track.id };
  }

  capabilities(_track: TrackRef): Capabilities {
    return {
      canVisualize: true, // Most podcast CDNs are CORS-clean
      canEq: true,
      canGapless: false, // Podcasts don't crossfade
      canDownload: true,
    };
  }
}
