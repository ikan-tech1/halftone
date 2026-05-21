/**
 * SubsonicAdapter — contract stub for OpenSubsonic protocol.
 * Full implementation: Team 6 (@halftone/catalog).
 *
 * canVisualize=true: Subsonic servers return CORS-clean audio URLs.
 * The URL must include crossOrigin='anonymous' on the <audio> element,
 * which AudioGraph.attach() handles automatically.
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class SubsonicAdapter implements ProviderAdapter {
  readonly id = 'subsonic' as const;

  private _baseUrl: string;
  private _auth: { u: string; t: string; s: string; v: string; c: string };

  constructor(baseUrl: string, auth: { u: string; t: string; s: string; v: string; c: string }) {
    this._baseUrl = baseUrl.replace(/\/$/, '');
    this._auth = auth;
  }

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    // Full implementation: Team 6 — call /rest/stream endpoint.
    const params = new URLSearchParams({
      id: track.id,
      ...this._auth,
      format: 'raw',
      estimateContentLength: 'true',
    });
    const url = `${this._baseUrl}/rest/stream?${params.toString()}`;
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
