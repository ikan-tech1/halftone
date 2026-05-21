/**
 * ArchiveAdapter — Internet Archive streams.
 * Full implementation: Team 6 (@halftone/catalog).
 *
 * Archive.org serves audio with CORS headers (Access-Control-Allow-Origin: *).
 * canVisualize=true: streams are CORS-clean.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class ArchiveAdapter implements ProviderAdapter {
  readonly id = 'archive' as const;

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    // Full implementation: Team 6 — resolve Archive.org download URL via metadata API.
    // Archive.org URLs follow the pattern: https://archive.org/download/{identifier}/{filename}
    // The actual URL comes from the catalog lookup; here we pass it through.
    const url = `https://archive.org/download/${track.id}`;
    return { kind: 'mediaElement', url };
  }

  capabilities(_track: TrackRef): Capabilities {
    return {
      canVisualize: true,
      canEq: true,
      canGapless: true,
      canDownload: true,
    };
  }
}
