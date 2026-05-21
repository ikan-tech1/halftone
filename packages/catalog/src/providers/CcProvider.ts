import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * CcProvider — Halftone's own CC/royalty-free seed catalog.
 *
 * Tracks are stored in Cloudflare R2 (halftone-catalog/) and served
 * via signed URLs from the API worker. Full FFT / canVisualize = true.
 *
 * The catalog index is fetched from the API's /catalog/cc endpoint.
 * In development, falls back to a local seed file.
 */
import type { Track } from '../model/Track.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

const CC_CAPABILITIES: Capabilities = {
  canVisualize: true,
  canSeparate: true, // We precompute Demucs stems for our own catalog
  canScrobble: true,
  canSeek: true,
  isCorsClean: true,
  isLossless: true, // We serve FLAC from R2
  isDrm: false,
  maxBitrateKbps: null,
};

export interface CcProviderConfig {
  /** Base URL for the catalog API endpoint, e.g. https://api.halftone.fm */
  apiBaseUrl: string;
  /** Bearer token for authenticating requests to the catalog API. */
  authToken?: string;
}

export class CcProvider implements Provider {
  readonly id: ProviderId = 'cc';
  private config: CcProviderConfig | null = null;
  private catalogCache: Track[] | null = null;

  configure(config: CcProviderConfig): void {
    this.config = config;
    this.catalogCache = null;
  }

  isAvailable(): boolean {
    return this.config !== null;
  }

  private async fetchCatalog(): Promise<Track[]> {
    if (this.catalogCache) return this.catalogCache;
    if (!this.config) return [];
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (this.config.authToken) headers.Authorization = `Bearer ${this.config.authToken}`;
      const res = await fetch(`${this.config.apiBaseUrl}/catalog/cc`, { headers });
      if (!res.ok) return [];
      const data = (await res.json()) as { tracks: Track[] };
      this.catalogCache = data.tracks ?? [];
      return this.catalogCache;
    } catch {
      return [];
    }
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    const catalog = await this.fetchCatalog();
    const q = query.toLowerCase();
    const results = catalog.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q),
    );
    const start = opts.offset ?? 0;
    return results.slice(start, start + (opts.limit ?? 25));
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    if (!this.config) throw new Error('CcProvider not configured');
    const ref = track.sources.find((s) => s.providerId === 'cc');
    if (!ref) throw new Error('No CC source on this track');

    if (ref.streamUrl) {
      return { kind: 'mediaElement', url: ref.streamUrl, crossOriginAnonymous: true };
    }

    // Request a signed URL from the API
    const headers: Record<string, string> = {};
    if (this.config.authToken) headers.Authorization = `Bearer ${this.config.authToken}`;
    const res = await fetch(
      `${this.config.apiBaseUrl}/catalog/cc/${encodeURIComponent(ref.externalId)}/stream`,
      { headers },
    );
    if (!res.ok) throw new Error(`CcProvider: stream URL request failed (${res.status})`);
    const { url } = (await res.json()) as { url: string };
    return { kind: 'mediaElement', url, crossOriginAnonymous: true };
  }

  capabilities(_track: Track): Capabilities {
    return CC_CAPABILITIES;
  }
}
