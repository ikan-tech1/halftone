/**
 * Bandsintown API client for @halftone/data.
 *
 * Used by the Concerts tab (ARCHITECTURE.md §4.5 tool catalog) and the
 * Opus agent for the monthly concert-finder agent.
 *
 * Per ARCHITECTURE.md §4.5: bandsintown_search(artist_ids, lat, lng, radius_mi)
 * is a DJ agent tool. The Concerts tab is a Phase 1 top-level nav surface
 * (VISION.md §wedge #8: "Concerts as a top-level tab").
 *
 * Requires: BANDSINTOWN_APP_ID (your application id from Bandsintown developer portal)
 *
 * License: Bandsintown data is proprietary; API access is free for non-commercial.
 * We use public API endpoints only. No data resale.
 */
import { z } from 'zod';

const BIT_API = 'https://rest.bandsintown.com';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const BandsintownVenueSchema = z.object({
  name: z.string(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  city: z.string(),
  region: z.string().optional(),
  country: z.string(),
});

export type BandsintownVenue = z.infer<typeof BandsintownVenueSchema>;

export const BandsintownEventSchema = z.object({
  id: z.string(),
  artist_id: z.string(),
  url: z.string().optional(),
  on_sale_datetime: z.string().optional(),
  datetime: z.string(),
  description: z.string().optional(),
  venue: BandsintownVenueSchema,
  lineup: z.array(z.string()),
  offers: z.array(z.object({ type: z.string(), url: z.string(), status: z.string() })).optional(),
  title: z.string().optional(),
});

export type BandsintownEvent = z.infer<typeof BandsintownEventSchema>;

export const BandsintownArtistSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
  image_url: z.string().optional(),
  thumb_url: z.string().optional(),
  facebook_page_url: z.string().optional(),
  mbid: z.string().optional(),
  tracker_count: z.number().optional(),
  upcoming_event_count: z.number().optional(),
  support_url: z.string().optional(),
  website: z.string().optional(),
  facebook: z.string().optional(),
  spotify_id: z.string().optional(),
});

export type BandsintownArtist = z.infer<typeof BandsintownArtistSchema>;

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

export interface BandsintownConfig {
  appId: string;
}

export class BandsintownClient {
  private appId: string | null = null;

  configure(config: BandsintownConfig): void {
    this.appId = config.appId;
  }

  isConfigured(): boolean {
    return this.appId !== null;
  }

  private requireAppId(): string {
    if (!this.appId) throw new Error('BandsintownClient not configured — set BANDSINTOWN_APP_ID');
    return this.appId;
  }

  private async call<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const appId = this.requireAppId();
    const url = new URL(`${BIT_API}${path}`);
    url.searchParams.set('app_id', appId);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetch(url.toString(), {
      headers: { 'User-Agent': 'Halftone/1.0 (https://gethalftone.app)' },
    });
    if (res.status === 404) return [] as T;
    if (!res.ok) throw new Error(`Bandsintown HTTP ${res.status}`);
    return res.json() as Promise<T>;
  }

  /**
   * Get upcoming events for an artist.
   * @param artistName - Artist name (URL-encoded by this method)
   */
  async getEvents(
    artistName: string,
    options: { date?: string } = {},
  ): Promise<BandsintownEvent[]> {
    const encoded = encodeURIComponent(artistName);
    const params: Record<string, string> = {};
    if (options.date) params.date = options.date;
    const res = await this.call<unknown[]>(`/artists/${encoded}/events`, params);
    if (!Array.isArray(res)) return [];
    return res.map((e) => BandsintownEventSchema.parse(e));
  }

  /**
   * Get artist info.
   */
  async getArtist(artistName: string): Promise<BandsintownArtist | null> {
    const encoded = encodeURIComponent(artistName);
    try {
      const res = await this.call<unknown>(`/artists/${encoded}`);
      if (!res || Array.isArray(res)) return null;
      return BandsintownArtistSchema.parse(res);
    } catch {
      return null;
    }
  }

  /**
   * Get events for multiple artists near a location.
   * Used by the AI agent tool: bandsintown_search(artist_ids, lat, lng, radius_mi)
   */
  async getEventsNear(
    artistNames: string[],
    lat: number,
    lng: number,
    radiusMi = 50,
    daysAhead = 90,
  ): Promise<{ artist: string; events: BandsintownEvent[] }[]> {
    const now = new Date();
    const future = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    const dateRange = `${now.toISOString().split('T')[0]},${future.toISOString().split('T')[0]}`;

    const results = await Promise.allSettled(
      artistNames.map(async (name) => {
        const events = await this.getEvents(name, { date: dateRange });
        // Filter by radius
        const nearbyEvents = events.filter((ev) => {
          const evLat = Number.parseFloat(ev.venue.latitude ?? '0');
          const evLng = Number.parseFloat(ev.venue.longitude ?? '0');
          if (!evLat && !evLng) return true; // include if no geo (venue lookup failure)
          const dist = haversineDistanceMiles(lat, lng, evLat, evLng);
          return dist <= radiusMi;
        });
        return { artist: name, events: nearbyEvents };
      }),
    );

    return results
      .filter((r) => r.status === 'fulfilled')
      .map(
        (r) => (r as PromiseFulfilledResult<{ artist: string; events: BandsintownEvent[] }>).value,
      );
  }
}

function haversineDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const bandsintownClient = new BandsintownClient();
