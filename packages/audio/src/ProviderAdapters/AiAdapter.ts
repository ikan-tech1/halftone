/**
 * AiAdapter — AI-generated audio served from Halftone's R2 bucket.
 * Full implementation: Team 5 + Team 6.
 *
 * canVisualize=true: always served from our own CORS-clean R2.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class AiAdapter implements ProviderAdapter {
  readonly id = 'ai' as const;

  private _r2BaseUrl: string;

  constructor(r2BaseUrl: string) {
    this._r2BaseUrl = r2BaseUrl.replace(/\/$/, '');
  }

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    const url = `${this._r2BaseUrl}/halftone-ai/${track.id}.opus`;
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
