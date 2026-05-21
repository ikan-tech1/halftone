/**
 * AppleAdapter — contract stub for Apple MusicKit JS.
 * Full implementation: Team 6 (@halftone/catalog).
 *
 * canVisualize=false: DRM blocks Web Audio access for Apple Music tracks.
 * The AudioGraph synthesizes features from Spotify audio-analysis (if connected)
 * or BPM-locked LFO when this provider is active.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class AppleAdapter implements ProviderAdapter {
  readonly id = 'apple' as const;

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    // Full implementation: Team 6 — call MusicKit JS setQueue + play.
    // Returns musickit kind so QueueManager drives MusicKit directly.
    void track;
    return { kind: 'musickit' };
  }

  capabilities(_track: TrackRef): Capabilities {
    return {
      canVisualize: false, // DRM — Web Audio cannot tap MusicKit's EME pipeline
      canEq: false,
      canGapless: true, // MusicKit handles its own gapless
      canDownload: false,
    };
  }
}
