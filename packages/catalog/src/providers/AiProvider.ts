import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * AiProvider — Halftone's own generative audio catalog.
 *
 * Tracks are generated via MusicGen (Modal backend) and served as Opus
 * files from Cloudflare R2. All generative audio is:
 * - Watermarked (ElevenLabs-style inaudible watermark)
 * - Labeled "AI-generated" in the track card (ARCHITECTURE.md §9.4)
 * - canVisualize = true (CORS-clean R2 URLs)
 * - canSeparate = false (no stem precompute for AI tracks in Phase 1)
 *
 * Generation is triggered via services/api; this provider only fetches
 * already-generated tracks and resolves signed playback URLs.
 *
 * MusicGen model weights are CC-BY-NC — we use them on our own servers
 * to generate; we do not distribute the weights (ARCHITECTURE.md §4.2).
 */
import type { Track } from '../model/Track.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

const AI_CAPABILITIES: Capabilities = {
  canVisualize: true,
  canSeparate: false,
  canScrobble: false,
  canSeek: true,
  isCorsClean: true,
  isLossless: false, // served as Opus 256k
  isDrm: false,
  maxBitrateKbps: 256,
};

export interface AiProviderConfig {
  apiBaseUrl: string;
  authToken?: string;
}

export class AiProvider implements Provider {
  readonly id: ProviderId = 'ai';
  private config: AiProviderConfig | null = null;
  private generatedCache: Map<string, Track> = new Map();

  configure(config: AiProviderConfig): void {
    this.config = config;
  }

  isAvailable(): boolean {
    return this.config !== null;
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    if (!this.config) return [];
    try {
      const headers: Record<string, string> = {};
      if (this.config.authToken) headers.Authorization = `Bearer ${this.config.authToken}`;
      const params = new URLSearchParams({ q: query, limit: String(opts.limit ?? 10) });
      const res = await fetch(`${this.config.apiBaseUrl}/catalog/ai/search?${params.toString()}`, {
        headers,
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { tracks: Track[] };
      return data.tracks ?? [];
    } catch {
      return [];
    }
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    if (!this.config) throw new Error('AiProvider not configured');
    const ref = track.sources.find((s) => s.providerId === 'ai');
    if (!ref) throw new Error('No AI source on this track');

    if (ref.streamUrl) {
      return { kind: 'mediaElement', url: ref.streamUrl, crossOriginAnonymous: true };
    }

    // Request a signed R2 URL
    const headers: Record<string, string> = {};
    if (this.config.authToken) headers.Authorization = `Bearer ${this.config.authToken}`;
    const res = await fetch(
      `${this.config.apiBaseUrl}/catalog/ai/${encodeURIComponent(ref.externalId)}/stream`,
      { headers },
    );
    if (!res.ok) throw new Error(`AiProvider: stream URL request failed (${res.status})`);
    const { url } = (await res.json()) as { url: string };
    return { kind: 'mediaElement', url, crossOriginAnonymous: true };
  }

  capabilities(_track: Track): Capabilities {
    return AI_CAPABILITIES;
  }

  /**
   * Request generation of a new AI track via the Modal/MusicGen backend.
   * Returns the generated Track once it's ready (may take 10–60s).
   */
  async generate(prompt: string, durationSeconds = 30): Promise<Track> {
    if (!this.config) throw new Error('AiProvider not configured');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.config.authToken) headers.Authorization = `Bearer ${this.config.authToken}`;
    const res = await fetch(`${this.config.apiBaseUrl}/catalog/ai/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt, duration_seconds: durationSeconds }),
    });
    if (!res.ok) throw new Error(`AiProvider: generate request failed (${res.status})`);
    const track = (await res.json()) as Track;
    this.generatedCache.set(track.id, track);
    return track;
  }
}
