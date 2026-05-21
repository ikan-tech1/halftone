import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * PodcastProvider — podcastindex.org RSS catalog adapter.
 *
 * Fetches episode metadata from the Podcast Index API and resolves enclosure URLs.
 * Most podcast CDNs serve CORS headers, so canVisualize = true for most episodes.
 *
 * Note per VISION.md §not-building: podcasts are NOT the primary product.
 * The Home tab is music; DJ does not recommend podcasts. This provider exists
 * so the app can play podcasts when the user explicitly navigates to them.
 *
 * License risk: zero — we are an HTTP client to the Podcast Index API.
 * No GPL code imported; Podcast Index API is free for non-commercial use.
 */
import type { Track } from '../model/Track.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

const PI_API = 'https://api.podcastindex.org/api/1.0';

export interface PodcastIndexConfig {
  apiKey: string;
  apiSecret: string;
}

/** Podcast Index API requires HMAC-SHA1 auth headers. */
async function buildPIHeaders(config: PodcastIndexConfig): Promise<Record<string, string>> {
  const epoch = Math.floor(Date.now() / 1000);
  const authString = `${config.apiKey}${config.apiSecret}${epoch}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(authString);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return {
    'X-Auth-Key': config.apiKey,
    'X-Auth-Date': String(epoch),
    Authorization: hashHex,
    'User-Agent': 'Halftone/1.0 (https://gethalftone.app)',
  };
}

interface PIEpisode {
  id: number;
  title: string;
  description?: string;
  enclosureUrl: string;
  enclosureLength?: number;
  duration?: number;
  datePublished?: number;
  feedTitle?: string;
  feedImage?: string;
  image?: string;
  explicit?: number;
}

function mapPIEpisodeToTrack(ep: PIEpisode, feedTitle: string, feedImage?: string): Track {
  const caps: Capabilities = {
    canVisualize: true, // most podcast CDNs have CORS headers
    canSeparate: false,
    canScrobble: false,
    canSeek: true,
    isCorsClean: true, // optimistic; Audio will CORS-error gracefully
    isLossless: false,
    isDrm: false,
    maxBitrateKbps: 128,
  };

  return {
    id: randomUUID(),
    title: ep.title,
    artist: feedTitle,
    album: feedTitle,
    durationMs: ep.duration ? ep.duration * 1000 : 0,
    artworkUrl: ep.image ?? feedImage,
    year: ep.datePublished ? new Date(ep.datePublished * 1000).getFullYear() : undefined,
    sources: [
      {
        providerId: 'podcast',
        externalId: String(ep.id),
        streamUrl: ep.enclosureUrl,
        capabilities: caps,
        priority: 50,
      },
    ],
    capabilities: caps,
  };
}

export class PodcastProvider implements Provider {
  readonly id: ProviderId = 'podcast';
  private config: PodcastIndexConfig | null = null;

  configure(config: PodcastIndexConfig): void {
    this.config = config;
  }

  isAvailable(): boolean {
    return this.config !== null;
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    if (!this.config) return [];
    try {
      const headers = await buildPIHeaders(this.config);
      const params = new URLSearchParams({ q: query, max: String(opts.limit ?? 20) });
      const res = await fetch(`${PI_API}/search/byterm?${params.toString()}`, { headers });
      if (!res.ok) return [];
      const data = (await res.json()) as {
        feeds?: Array<{ id: number; title: string; image?: string }>;
      };
      const feeds = data.feeds ?? [];
      const tracks: Track[] = [];
      for (const feed of feeds.slice(0, 3)) {
        const episodes = await this.fetchFeedEpisodes(feed.id, 5);
        tracks.push(...episodes.map((ep) => mapPIEpisodeToTrack(ep, feed.title, feed.image)));
      }
      return tracks.slice(0, opts.limit ?? 20);
    } catch {
      return [];
    }
  }

  async fetchFeedEpisodes(feedId: number, max = 20): Promise<PIEpisode[]> {
    if (!this.config) return [];
    try {
      const headers = await buildPIHeaders(this.config);
      const params = new URLSearchParams({ id: String(feedId), max: String(max) });
      const res = await fetch(`${PI_API}/episodes/byfeedid?${params.toString()}`, { headers });
      if (!res.ok) return [];
      const data = (await res.json()) as { items?: PIEpisode[] };
      return data.items ?? [];
    } catch {
      return [];
    }
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    const ref = track.sources.find((s) => s.providerId === 'podcast');
    if (!ref?.streamUrl) throw new Error('No podcast stream URL on this track');
    return { kind: 'mediaElement', url: ref.streamUrl, crossOriginAnonymous: true };
  }

  capabilities(_track: Track): Capabilities {
    return {
      canVisualize: true,
      canSeparate: false,
      canScrobble: false,
      canSeek: true,
      isCorsClean: true,
      isLossless: false,
      isDrm: false,
      maxBitrateKbps: 128,
    };
  }
}
