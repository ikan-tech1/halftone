/**
 * CcAdapter — Halftone's own Creative Commons / royalty-free seed catalog from R2.
 * Full implementation: Team 6 (@halftone/catalog).
 *
 * canVisualize=true: our own R2 bucket serves with CORS headers.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class CcAdapter implements ProviderAdapter {
  readonly id = 'cc' as const;

  private _r2BaseUrl: string;

  constructor(r2BaseUrl: string) {
    this._r2BaseUrl = r2BaseUrl.replace(/\/$/, '');
  }

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    const url = `${this._r2BaseUrl}/halftone-catalog/${track.id}.opus`;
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
