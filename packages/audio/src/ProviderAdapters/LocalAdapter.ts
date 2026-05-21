/**
 * LocalAdapter — local files on Tauri desktop (failure-mode #8 fix).
 *
 * Failure-mode #8: Tauri + file:// URLs are treated as cross-origin opaque responses.
 * Fix: use Tauri v2 asset:// protocol via convertFileSrc() from @tauri-apps/api/core.
 * This produces a CORS-clean URL that Web Audio can tap without taint.
 *
 * Full implementation: Team 6 + Team 7.
 * Requires tauri.conf.json:
 *   { "app": { "security": { "assetProtocol": { "enable": true, "scope": ["**"] } } } }
 */

import type { Capabilities, ProviderAdapter, StreamHandle, TrackRef } from './types.ts';

export class LocalAdapter implements ProviderAdapter {
  readonly id = 'local' as const;

  /**
   * Convert a local file path to a CORS-clean asset:// URL via Tauri.
   * Falls back to the raw path if not in a Tauri context.
   */
  private async _toAssetUrl(absolutePath: string): Promise<string> {
    try {
      // Dynamically import so the web bundle doesn't break in non-Tauri contexts.
      const { convertFileSrc } = await import('@tauri-apps/api/core');
      return convertFileSrc(absolutePath);
    } catch {
      // Not in Tauri; fall back (web demo / test).
      return absolutePath;
    }
  }

  async resolveStream(track: TrackRef): Promise<StreamHandle> {
    // track.id for LocalAdapter is the absolute file path.
    const url = await this._toAssetUrl(track.id);
    return { kind: 'mediaElement', url };
  }

  capabilities(_track: TrackRef): Capabilities {
    return {
      canVisualize: true, // asset:// is CORS-clean
      canEq: true,
      canGapless: true,
      canDownload: false, // already on disk
    };
  }
}
