/**
 * Podcast Index client for @halftone/data.
 *
 * podcastindex.org provides free, open podcast metadata.
 * Requires: PODCASTINDEX_API_KEY + PODCASTINDEX_API_SECRET
 *
 * Used by the PodcastProvider in @halftone/catalog.
 * Per VISION.md: podcasts are NOT primary; this is a supplementary provider.
 *
 * License: Podcast Index API is free / open. No GPL risk.
 */
import { z } from 'zod';

const PI_API = 'https://api.podcastindex.org/api/1.0';

export const PIFeedSchema = z.object({
  id: z.number(),
  podcastGuid: z.string().optional(),
  title: z.string(),
  url: z.string(),
  link: z.string().optional(),
  description: z.string().optional(),
  author: z.string().optional(),
  image: z.string().optional(),
  artwork: z.string().optional(),
  lastUpdateTime: z.number().optional(),
  categories: z.record(z.string(), z.string()).optional(),
  language: z.string().optional(),
  locked: z.number().optional(),
  episodeCount: z.number().optional(),
  crawlErrors: z.number().optional(),
  parseErrors: z.number().optional(),
  explicit: z.boolean().optional(),
});

export type PIFeed = z.infer<typeof PIFeedSchema>;

export const PIEpisodeSchema = z.object({
  id: z.number(),
  title: z.string(),
  link: z.string().optional(),
  description: z.string().optional(),
  guid: z.string().optional(),
  datePublished: z.number().optional(),
  datePublishedPretty: z.string().optional(),
  dateCrawled: z.number().optional(),
  enclosureUrl: z.string(),
  enclosureType: z.string().optional(),
  enclosureLength: z.number().optional(),
  duration: z.number().optional(),
  explicit: z.number().optional(),
  episode: z.number().optional(),
  season: z.number().optional(),
  image: z.string().optional(),
  feedImage: z.string().optional(),
  feedId: z.number().optional(),
  feedTitle: z.string().optional(),
  transcriptUrl: z.string().optional(),
  chaptersUrl: z.string().optional(),
});

export type PIEpisode = z.infer<typeof PIEpisodeSchema>;

export interface PodcastIndexConfig {
  apiKey: string;
  apiSecret: string;
}

async function buildAuthHeaders(config: PodcastIndexConfig): Promise<Record<string, string>> {
  const epoch = Math.floor(Date.now() / 1000);
  const authString = `${config.apiKey}${config.apiSecret}${epoch}`;
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-1', encoder.encode(authString));
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return {
    'X-Auth-Key': config.apiKey,
    'X-Auth-Date': String(epoch),
    Authorization: hashHex,
    'User-Agent': 'Halftone/1.0 (https://gethalftone.app)',
  };
}

export class PodcastIndexClient {
  private config: PodcastIndexConfig | null = null;

  configure(config: PodcastIndexConfig): void {
    this.config = config;
  }

  isConfigured(): boolean {
    return this.config !== null;
  }

  private requireConfig(): PodcastIndexConfig {
    if (!this.config) throw new Error('PodcastIndexClient not configured');
    return this.config;
  }

  private async call<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const config = this.requireConfig();
    const headers = await buildAuthHeaders(config);
    const url = new URL(`${PI_API}${path}`);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`PodcastIndex HTTP ${res.status}`);
    return res.json() as Promise<T>;
  }

  async searchByTerm(query: string, max = 20): Promise<PIFeed[]> {
    const res = await this.call<{ feeds: unknown[] }>('/search/byterm', {
      q: query,
      max: String(max),
    });
    return (res.feeds ?? []).map((f) => PIFeedSchema.parse(f));
  }

  async getFeedById(feedId: number): Promise<PIFeed | null> {
    try {
      const res = await this.call<{ feed: unknown }>('/podcasts/byfeedid', { id: String(feedId) });
      return PIFeedSchema.parse(res.feed);
    } catch {
      return null;
    }
  }

  async getEpisodesByFeedId(feedId: number, max = 20, since?: number): Promise<PIEpisode[]> {
    const params: Record<string, string> = { id: String(feedId), max: String(max) };
    if (since) params.since = String(since);
    const res = await this.call<{ items: unknown[] }>('/episodes/byfeedid', params);
    return (res.items ?? []).map((e) => PIEpisodeSchema.parse(e));
  }

  async getEpisodesByPodcastGuid(podcastGuid: string, max = 20): Promise<PIEpisode[]> {
    const res = await this.call<{ items: unknown[] }>('/episodes/bypodcastguid', {
      guid: podcastGuid,
      max: String(max),
    });
    return (res.items ?? []).map((e) => PIEpisodeSchema.parse(e));
  }

  async getTrendingPodcasts(max = 20, since?: number, lang?: string): Promise<PIFeed[]> {
    const params: Record<string, string> = { max: String(max) };
    if (since) params.since = String(since);
    if (lang) params.lang = lang;
    const res = await this.call<{ feeds: unknown[] }>('/podcasts/trending', params);
    return (res.feeds ?? []).map((f) => PIFeedSchema.parse(f));
  }
}

export const podcastIndexClient = new PodcastIndexClient();
