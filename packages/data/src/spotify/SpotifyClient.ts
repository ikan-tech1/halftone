/**
 * Spotify API client for @halftone/data — READ-ONLY.
 *
 * STREAMING IS BANNED. SPOTIFY WEB PLAYBACK SDK IS BANNED.
 *
 * This client implements ONLY:
 *   - OAuth2 Authorization Code + PKCE flow (via services/api proxy)
 *   - Library read (saved tracks, playlists)
 *   - /v1/audio-analysis (for metadata-mode visualizer)
 *   - /v1/audio-features (BPM/key for dedup enrichment)
 *
 * Scopes requested: user-read-private user-read-email user-library-read
 *                   playlist-read-private user-top-read
 * NO streaming scopes. NO Web Playback SDK. (ARCHITECTURE.md §9.3)
 *
 * Token exchange happens server-side in services/api/src/handlers/auth/spotify.ts.
 * This client uses a bearer token provided by the API.
 *
 * Per 02-opensource.md §2.2: "Do not architect around Spotify."
 * Per BUILD_PLAN.md gate #6: import + 80% resolution across Apple+Archive.
 */

export interface SpotifyToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // epoch ms
  scope: string;
}

export interface SpotifyClientConfig {
  /** Spotify OAuth access token. Always comes from services/api; never from the SDK. */
  token: SpotifyToken;
}

const SP_API = 'https://api.spotify.com/v1';

export interface SpotifyTrackObject {
  id: string;
  name: string;
  duration_ms: number;
  artists: Array<{ id: string; name: string }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string; width: number; height: number }>;
    release_date?: string;
  };
  external_ids?: { isrc?: string };
  explicit: boolean;
  popularity: number;
  preview_url?: string;
  is_local: boolean;
  type: string;
}

export interface SpotifyAudioFeatures {
  id: string;
  acousticness: number;
  danceability: number;
  duration_ms: number;
  energy: number;
  instrumentalness: number;
  key: number;
  liveness: number;
  loudness: number;
  mode: number;
  speechiness: number;
  tempo: number;
  time_signature: number;
  valence: number;
}

export interface SpotifyAudioAnalysis {
  beats: Array<{ start: number; duration: number; confidence: number }>;
  bars: Array<{ start: number; duration: number; confidence: number }>;
  sections: Array<{
    start: number;
    duration: number;
    confidence: number;
    loudness: number;
    tempo: number;
    key: number;
    mode: number;
  }>;
  segments: Array<{
    start: number;
    duration: number;
    confidence: number;
    loudness_start: number;
    loudness_max: number;
    pitches: number[];
    timbre: number[];
  }>;
  track: {
    duration: number;
    sample_md5: string;
    offset_seconds: number;
    window_seconds: number;
    analysis_sample_rate: number;
    analysis_channels: number;
    end_of_fade_in: number;
    start_of_fade_out: number;
    loudness: number;
    tempo: number;
    tempo_confidence: number;
    time_signature: number;
    time_signature_confidence: number;
    key: number;
    key_confidence: number;
    mode: number;
    mode_confidence: number;
    codestring: string;
    code_version: number;
    echoprintstring: string;
    echoprint_version: number;
    synchstring: string;
    synch_version: number;
    rhythmstring: string;
    rhythm_version: number;
  };
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description?: string;
  public: boolean;
  collaborative: boolean;
  owner: { id: string; display_name?: string };
  images: Array<{ url: string; width: number | null; height: number | null }>;
  tracks: { total: number; href: string };
}

export class SpotifyClient {
  private token: SpotifyToken | null = null;

  configure(config: SpotifyClientConfig): void {
    this.token = config.token;
  }

  setToken(token: SpotifyToken): void {
    this.token = token;
  }

  isConfigured(): boolean {
    return this.token !== null;
  }

  isTokenValid(): boolean {
    return this.token !== null && Date.now() < this.token.expiresAt;
  }

  private requireToken(): SpotifyToken {
    if (!this.token) throw new Error('SpotifyClient not configured');
    if (Date.now() > this.token.expiresAt)
      throw new Error('Spotify token expired — refresh via services/api');
    return this.token;
  }

  private async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const token = this.requireToken();
    const url = new URL(`${SP_API}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    }
    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        Accept: 'application/json',
      },
    });
    if (res.status === 401) throw new Error('Spotify 401 — token expired or revoked');
    if (res.status === 403) throw new Error('Spotify 403 — scope missing or quota exceeded');
    if (res.status === 429) throw new Error('Spotify rate limited');
    if (!res.ok) throw new Error(`Spotify HTTP ${res.status}`);
    return res.json() as Promise<T>;
  }

  // ---------------------------------------------------------------------------
  // Library read
  // ---------------------------------------------------------------------------

  async getSavedTracks(
    limit = 50,
    offset = 0,
  ): Promise<{ items: Array<{ added_at: string; track: SpotifyTrackObject }>; total: number }> {
    return this.get('/me/tracks', { limit: String(limit), offset: String(offset) });
  }

  async getUserPlaylists(
    limit = 50,
    offset = 0,
  ): Promise<{ items: SpotifyPlaylist[]; total: number }> {
    return this.get('/me/playlists', { limit: String(limit), offset: String(offset) });
  }

  async getPlaylist(playlistId: string): Promise<SpotifyPlaylist> {
    return this.get(`/playlists/${playlistId}`);
  }

  async getPlaylistTracks(
    playlistId: string,
    limit = 100,
    offset = 0,
  ): Promise<{ items: Array<{ track: SpotifyTrackObject | null }>; next: string | null }> {
    return this.get(`/playlists/${playlistId}/tracks`, {
      limit: String(limit),
      offset: String(offset),
    });
  }

  async getUserTopTracks(
    timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term',
    limit = 50,
  ): Promise<{ items: SpotifyTrackObject[] }> {
    return this.get('/me/top/tracks', { time_range: timeRange, limit: String(limit) });
  }

  // ---------------------------------------------------------------------------
  // Audio analysis (for metadata-mode visualizer)
  // ---------------------------------------------------------------------------

  async getAudioAnalysis(trackId: string): Promise<SpotifyAudioAnalysis> {
    return this.get(`/audio-analysis/${trackId}`);
  }

  async getAudioFeatures(trackId: string): Promise<SpotifyAudioFeatures> {
    return this.get(`/audio-features/${trackId}`);
  }

  async getAudioFeaturesBatch(trackIds: string[]): Promise<SpotifyAudioFeatures[]> {
    if (trackIds.length === 0) return [];
    // Spotify allows up to 100 per request
    const batches: SpotifyAudioFeatures[] = [];
    for (let i = 0; i < trackIds.length; i += 100) {
      const batch = trackIds.slice(i, i + 100);
      const res = await this.get<{ audio_features: SpotifyAudioFeatures[] }>('/audio-features', {
        ids: batch.join(','),
      });
      batches.push(...(res.audio_features ?? []));
    }
    return batches;
  }

  // ---------------------------------------------------------------------------
  // Search (read-only, for ISRC cross-reference)
  // ---------------------------------------------------------------------------

  async search(
    query: string,
    types: string[] = ['track'],
    limit = 20,
  ): Promise<Record<string, unknown>> {
    return this.get('/search', {
      q: query,
      type: types.join(','),
      limit: String(limit),
    });
  }

  async getTrack(trackId: string): Promise<SpotifyTrackObject> {
    return this.get(`/tracks/${trackId}`);
  }
}

export const spotifyClient = new SpotifyClient();
