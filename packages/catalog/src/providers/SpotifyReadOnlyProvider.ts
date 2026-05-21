import type { AudioFeatures } from '../model/AudioFeatures.js';
import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * SpotifyReadOnlyProvider — read-only Spotify integration.
 *
 * STREAMING IS BANNED. SPOTIFY WEB PLAYBACK SDK IS BANNED.
 * Per ARCHITECTURE.md §9.3 and 02-opensource.md §2.2:
 *   "Extended access reserved for apps aligned with Spotify's platform strategy."
 *
 * This provider does THREE things only:
 *   1. Import a user's Spotify library / playlists into Halftone
 *   2. Pull /v1/audio-analysis for the metadata-mode visualizer
 *   3. Resolve imported tracks to their ISRC for cross-provider matching
 *
 * resolveStream() ALWAYS throws — there is no streaming path.
 * The provider does NOT appear in track.sources[].providerId === 'spotify-readonly'.
 * Spotify tracks are resolved to Apple/Archive/CC sources via ISRC dedup.
 */
import type { Track } from '../model/Track.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

export interface SpotifyConfig {
  accessToken: string;
  /** Token expiry as epoch ms. */
  expiresAt: number;
}

const SPOTIFY_API = 'https://api.spotify.com/v1';

const SPOTIFY_RO_CAPABILITIES: Capabilities = {
  canVisualize: false, // No streaming
  canSeparate: false,
  canScrobble: false,
  canSeek: false,
  isCorsClean: false,
  isLossless: false,
  isDrm: true, // Treat as DRM since we can't stream it
  maxBitrateKbps: null,
};

export interface SpotifyAudioAnalysis {
  beats: Array<{ start: number; confidence: number }>;
  bars: Array<{ start: number; confidence: number }>;
  sections: Array<{ start: number; duration: number; loudness: number; tempo: number }>;
  segments: Array<{ start: number; duration: number; loudness_max: number }>;
  track: {
    tempo: number;
    key: number;
    mode: number;
    time_signature: number;
    duration: number;
    loudness: number;
  };
}

async function spotifyFetch<T>(config: SpotifyConfig, path: string): Promise<T> {
  if (Date.now() > config.expiresAt) {
    throw new Error('Spotify token expired — refresh required');
  }
  const res = await fetch(`${SPOTIFY_API}${path}`, {
    headers: { Authorization: `Bearer ${config.accessToken}` },
  });
  if (res.status === 401) throw new Error('Spotify token invalid');
  if (!res.ok) throw new Error(`Spotify API error ${res.status}`);
  return res.json() as Promise<T>;
}

function spotifyKeyToString(key: number, mode: number): string | null {
  const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  if (key < 0 || key > 11) return null;
  return `${keys[key]}${mode === 1 ? '' : 'm'}`;
}

export class SpotifyReadOnlyProvider implements Provider {
  readonly id: ProviderId = 'spotify-readonly';
  private config: SpotifyConfig | null = null;

  configure(config: SpotifyConfig): void {
    this.config = config;
  }

  isAvailable(): boolean {
    if (!this.config) return false;
    return Date.now() < this.config.expiresAt;
  }

  /**
   * Search Spotify catalog for ISRC cross-reference purposes only.
   * Returns stubs — these must be resolved to real providers via dedup.
   */
  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    if (!this.config) return [];
    try {
      const params = new URLSearchParams({
        q: query,
        type: 'track',
        limit: String(opts.limit ?? 25),
        offset: String(opts.offset ?? 0),
      });
      const res = await spotifyFetch<{ tracks: { items: unknown[] } }>(
        this.config,
        `/search?${params.toString()}`,
      );
      return (res.tracks.items as Record<string, unknown>[]).map((item) => mapSpotifyTrack(item));
    } catch {
      return [];
    }
  }

  /**
   * NOT IMPLEMENTED — Spotify streaming is banned.
   * This method always throws.
   */
  async resolveStream(_track: Track): Promise<StreamHandle> {
    throw new Error(
      'SpotifyReadOnlyProvider: streaming is explicitly banned. ' +
        'Use AppleProvider, ArchiveProvider, or CcProvider for playback. ' +
        'Spotify is used only for library import and audio-analysis.',
    );
  }

  capabilities(_track: Track): Capabilities {
    return SPOTIFY_RO_CAPABILITIES;
  }

  // ---------------------------------------------------------------------------
  // Library import
  // ---------------------------------------------------------------------------

  /** Import a user's saved tracks. Returns Halftone stubs with ISRC for dedup. */
  async importSavedTracks(limit = 50, offset = 0): Promise<Track[]> {
    if (!this.config) throw new Error('SpotifyReadOnlyProvider not configured');
    const res = await spotifyFetch<{ items: Array<{ track: unknown }> }>(
      this.config,
      `/me/tracks?limit=${limit}&offset=${offset}`,
    );
    return res.items.map((item) => mapSpotifyTrack(item.track as Record<string, unknown>));
  }

  /** Import a specific Spotify playlist. Returns Halftone stubs with ISRC. */
  async importPlaylist(playlistId: string): Promise<Track[]> {
    if (!this.config) throw new Error('SpotifyReadOnlyProvider not configured');
    const tracks: Track[] = [];
    let url = `/playlists/${playlistId}/tracks?limit=100`;
    while (url) {
      const res = await spotifyFetch<{ items: Array<{ track: unknown }>; next: string | null }>(
        this.config,
        url,
      );
      for (const item of res.items) {
        if (item.track) tracks.push(mapSpotifyTrack(item.track as Record<string, unknown>));
      }
      // next is a full URL; extract the path+query
      url = res.next ? res.next.replace(SPOTIFY_API, '') : '';
    }
    return tracks;
  }

  // ---------------------------------------------------------------------------
  // Audio analysis (metadata-mode visualizer)
  // ---------------------------------------------------------------------------

  /**
   * Fetch Spotify's audio analysis for a track.
   * Used by the visualizer metadata-mode when canVisualize = false (Apple tracks).
   * Per ARCHITECTURE.md §3.5.
   */
  async getAudioAnalysis(spotifyTrackId: string): Promise<SpotifyAudioAnalysis | null> {
    if (!this.config) return null;
    try {
      return await spotifyFetch<SpotifyAudioAnalysis>(
        this.config,
        `/audio-analysis/${spotifyTrackId}`,
      );
    } catch {
      return null;
    }
  }

  /**
   * Convert Spotify audio analysis to our AudioFeatures model.
   * Used to synthesize visualizer features for DRM tracks.
   */
  static analysisToFeatures(analysis: SpotifyAudioAnalysis): AudioFeatures {
    const t = analysis.track;
    return {
      bpm: t.tempo,
      key: spotifyKeyToString(t.key, t.mode),
      mode: t.mode === 1 ? 'major' : 'minor',
      danceability: null,
      energy: null,
      loudnessLufs: t.loudness,
      instrumentalness: null,
      valence: null,
      acousticness: null,
      speechiness: null,
      moodTags: [],
      source: 'spotify-analysis',
      computedAt: new Date().toISOString(),
      spotifyBeats: analysis.beats,
      spotifyBars: analysis.bars,
    };
  }

  /**
   * Fetch AudioFeatures for a Spotify track id (the lighter /audio-features endpoint).
   */
  async getAudioFeatures(spotifyTrackId: string): Promise<Partial<AudioFeatures> | null> {
    if (!this.config) return null;
    try {
      const f = await spotifyFetch<Record<string, unknown>>(
        this.config,
        `/audio-features/${spotifyTrackId}`,
      );
      return {
        bpm: typeof f.tempo === 'number' ? f.tempo : null,
        key:
          typeof f.key === 'number' && typeof f.mode === 'number'
            ? spotifyKeyToString(f.key, f.mode)
            : null,
        mode: f.mode === 1 ? 'major' : 'minor',
        danceability: typeof f.danceability === 'number' ? f.danceability : null,
        energy: typeof f.energy === 'number' ? f.energy : null,
        loudnessLufs: typeof f.loudness === 'number' ? f.loudness : null,
        instrumentalness: typeof f.instrumentalness === 'number' ? f.instrumentalness : null,
        valence: typeof f.valence === 'number' ? f.valence : null,
        acousticness: typeof f.acousticness === 'number' ? f.acousticness : null,
        speechiness: typeof f.speechiness === 'number' ? f.speechiness : null,
        moodTags: [],
        source: 'spotify-analysis',
        computedAt: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
}

function mapSpotifyTrack(item: Record<string, unknown>): Track {
  const artists = (item.artists as Array<{ name: string }> | undefined) ?? [];
  const album = (item.album as Record<string, unknown> | undefined) ?? {};
  const images = (album.images as Array<{ url: string; width: number }> | undefined) ?? [];
  const bestImage = images.find((img) => img.width >= 640) ?? images[0];

  const caps = SPOTIFY_RO_CAPABILITIES;
  const externalAlbum = item.external_ids as Record<string, unknown> | undefined;
  const isrc = typeof externalAlbum?.isrc === 'string' ? externalAlbum.isrc : undefined;

  return {
    id: randomUUID(),
    title: String(item.name ?? 'Unknown'),
    artist: artists.map((a) => a.name).join(', ') || 'Unknown',
    album: String(album.name ?? ''),
    durationMs: typeof item.duration_ms === 'number' ? item.duration_ms : 0,
    artworkUrl: bestImage?.url,
    isrc,
    sources: [
      {
        providerId: 'spotify-readonly',
        externalId: String(item.id ?? ''),
        streamUrl: null,
        capabilities: caps,
        priority: 999, // Spotify-readonly is never used for playback
      },
    ],
    capabilities: caps,
  };
}
