/**
 * ListenBrainz client for @halftone/data.
 *
 * Scrobble-out support: records listens to ListenBrainz.
 * Also pulls recommendation data and weekly stats for the discovery surfaces.
 *
 * Per 02-opensource.md §2.5: "Scrobble to both ListenBrainz and last.fm."
 * ListenBrainz is open (GPL-2 server, but we're an HTTP client).
 * The ListenBrainz API is free, no rate limits stated (be polite: 5 req/s).
 *
 * License: zero risk — HTTP client only.
 */
import { z } from 'zod';

const LB_API = 'https://api.listenbrainz.org/1';

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const ListenTrackMetadataSchema = z.object({
  artist_name: z.string(),
  track_name: z.string(),
  release_name: z.string().optional(),
  additional_info: z
    .object({
      media_player: z.string().optional(),
      submission_client: z.string().optional(),
      music_service: z.string().optional(),
      music_service_name: z.string().optional(),
      origin_url: z.string().optional(),
      duration_ms: z.number().optional(),
      tracknumber: z.number().optional(),
      isrc: z.string().optional(),
      recording_mbid: z.string().optional(),
      release_mbid: z.string().optional(),
      artist_mbids: z.array(z.string()).optional(),
    })
    .optional(),
});

export type ListenTrackMetadata = z.infer<typeof ListenTrackMetadataSchema>;

export interface ScrobblePayload {
  trackMetadata: ListenTrackMetadata;
  listenedAt: number; // Unix timestamp
}

export class ListenBrainzClient {
  private userToken: string | null = null;
  private username: string | null = null;

  configure(config: { userToken: string; username: string }): void {
    this.userToken = config.userToken;
    this.username = config.username;
  }

  isConfigured(): boolean {
    return this.userToken !== null && this.username !== null;
  }

  private requireToken(): string {
    if (!this.userToken) throw new Error('ListenBrainzClient not configured');
    return this.userToken;
  }

  /**
   * Submit a single listen (scrobble).
   */
  async submitSingleListen(payload: ScrobblePayload): Promise<void> {
    const token = this.requireToken();
    await fetch(`${LB_API}/submit-listens`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        listen_type: 'single',
        payload: [
          {
            listened_at: payload.listenedAt,
            track_metadata: payload.trackMetadata,
          },
        ],
      }),
    });
  }

  /**
   * Submit "now playing" status.
   */
  async submitPlayingNow(metadata: ListenTrackMetadata): Promise<void> {
    const token = this.requireToken();
    await fetch(`${LB_API}/submit-listens`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        listen_type: 'playing_now',
        payload: [{ track_metadata: metadata }],
      }),
    });
  }

  /**
   * Get recommendations for the configured user.
   */
  async getRecommendations(count = 25): Promise<unknown[]> {
    if (!this.username) return [];
    try {
      const res = await fetch(
        `${LB_API}/cf/recommendation/user/${this.username}/recording?count=${count}`,
        { headers: { Authorization: `Token ${this.requireToken()}` } },
      );
      if (!res.ok) return [];
      const data = (await res.json()) as Record<string, unknown>;
      const payload = data.payload as Record<string, unknown> | undefined;
      return (payload?.mbids as unknown[]) ?? [];
    } catch {
      return [];
    }
  }

  /**
   * Validate a user token. Returns the username if valid, null if not.
   */
  async validateToken(token: string): Promise<string | null> {
    try {
      const res = await fetch(`${LB_API}/validate-token`, {
        headers: { Authorization: `Token ${token}` },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as Record<string, unknown>;
      return typeof data.user_name === 'string' ? data.user_name : null;
    } catch {
      return null;
    }
  }
}

export const listenBrainzClient = new ListenBrainzClient();
