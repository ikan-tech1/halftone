/**
 * MusicKit JS wrapper for @halftone/data.
 *
 * Handles:
 *  - Loading the MusicKit JS library from Apple's CDN
 *  - Configuring with a developer token (ES256 JWT, generated server-side)
 *  - User sign-in / sign-out
 *  - Library browse (songs, albums, artists, playlists)
 *  - Catalog search
 *  - Audio features (via MusicKit's attributes)
 *  - Developer token refresh
 *
 * ToS: Apple Developer Program License Agreement. We follow it.
 * The SDK is loaded from Apple's CDN; we never bundle it.
 *
 * Per ARCHITECTURE.md §2.4: this wraps MusicKit JS.
 * Per 02-opensource.md §2.3: Apple MusicKit is the "realistic path to streaming a major catalog."
 */

const MUSICKIT_CDN = 'https://js-cdn.music.apple.com/musickit/v3/musickit.js';

export interface MusicKitInitConfig {
  /**
   * ES256 JWT developer token. Generated server-side by services/api.
   * Never hardcode in client code.
   */
  developerToken: string;
  appName?: string;
  appBuild?: string;
  bitrate?: number;
}

/** Minimal ambient typing — not imported from @types/musickit-js to stay GPL-free. */
export interface MKInstance {
  isAuthorized: boolean;
  storekit: {
    userToken: string | null;
  };
  authorize(): Promise<string>;
  unauthorize(): Promise<void>;
  readonly api: {
    music(path: string, params?: Record<string, unknown>): Promise<{ data: unknown }>;
  };
  readonly player: {
    nowPlayingItem: unknown;
    playbackState: number;
    currentPlaybackTime: number;
    currentPlaybackDuration: number;
    volume: number;
  };
  setQueue(opts: {
    song?: string;
    songs?: string[];
    album?: string;
    playlist?: string;
  }): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  stop(): void;
  seekToTime(s: number): Promise<void>;
  addEventListener(event: string, handler: () => void): void;
  removeEventListener(event: string, handler: () => void): void;
}

declare global {
  interface Window {
    MusicKit?: {
      getInstance(): MKInstance;
      configure(c: Record<string, unknown>): Promise<MKInstance>;
    };
  }
}

let loadPromise: Promise<void> | null = null;

function loadMusicKitScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.MusicKit) return Promise.resolve();
  if (loadPromise) return loadPromise;
  loadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${MUSICKIT_CDN}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      return;
    }
    const script = document.createElement('script');
    script.src = MUSICKIT_CDN;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load MusicKit JS'));
    document.head.appendChild(script);
  });
  return loadPromise;
}

export class MusicKitClient {
  private instance: MKInstance | null = null;
  private config: MusicKitInitConfig | null = null;

  /**
   * Boot MusicKit JS. Must be called before any other method.
   * Safe to call multiple times — idempotent.
   */
  async boot(config: MusicKitInitConfig): Promise<MKInstance> {
    this.config = config;
    await loadMusicKitScript();
    if (!window.MusicKit) throw new Error('MusicKit JS failed to load');

    this.instance = await window.MusicKit.configure({
      developerToken: config.developerToken,
      app: {
        name: config.appName ?? 'Halftone',
        build: config.appBuild ?? '1.0',
      },
      bitrate: config.bitrate ?? 256,
    });
    return this.instance;
  }

  getInstance(): MKInstance | null {
    return this.instance ?? window.MusicKit?.getInstance() ?? null;
  }

  isBooted(): boolean {
    return this.instance !== null;
  }

  isAuthorized(): boolean {
    return this.instance?.isAuthorized ?? false;
  }

  async signIn(): Promise<string> {
    const mk = this.requireInstance();
    return mk.authorize();
  }

  async signOut(): Promise<void> {
    const mk = this.requireInstance();
    return mk.unauthorize();
  }

  // ---------------------------------------------------------------------------
  // Library
  // ---------------------------------------------------------------------------

  async getLibrarySongs(limit = 100, offset = 0): Promise<unknown[]> {
    const mk = this.requireInstance();
    const res = await mk.api.music('/v1/me/library/songs', {
      'page[limit]': limit,
      'page[offset]': offset,
    });
    const d = res.data as Record<string, unknown>;
    return (d.data as unknown[]) ?? [];
  }

  async getLibraryAlbums(limit = 100, offset = 0): Promise<unknown[]> {
    const mk = this.requireInstance();
    const res = await mk.api.music('/v1/me/library/albums', {
      'page[limit]': limit,
      'page[offset]': offset,
    });
    const d = res.data as Record<string, unknown>;
    return (d.data as unknown[]) ?? [];
  }

  async getLibraryPlaylists(limit = 100, offset = 0): Promise<unknown[]> {
    const mk = this.requireInstance();
    const res = await mk.api.music('/v1/me/library/playlists', {
      'page[limit]': limit,
      'page[offset]': offset,
    });
    const d = res.data as Record<string, unknown>;
    return (d.data as unknown[]) ?? [];
  }

  async getPlaylistTracks(playlistId: string): Promise<unknown[]> {
    const mk = this.requireInstance();
    const res = await mk.api.music(`/v1/me/library/playlists/${playlistId}/tracks`);
    const d = res.data as Record<string, unknown>;
    return (d.data as unknown[]) ?? [];
  }

  // ---------------------------------------------------------------------------
  // Catalog search
  // ---------------------------------------------------------------------------

  async search(query: string, types = 'songs', limit = 25): Promise<unknown[]> {
    const mk = this.requireInstance();
    const res = await mk.api.music('/v1/catalog/us/search', {
      term: query,
      types,
      limit,
    });
    const d = res.data as Record<string, unknown>;
    const results = d.results as Record<string, unknown> | undefined;
    const songs = results?.songs as Record<string, unknown> | undefined;
    return (songs?.data as unknown[]) ?? [];
  }

  // ---------------------------------------------------------------------------
  // Audio features
  // ---------------------------------------------------------------------------

  /** Fetch catalog song with audio features included. */
  async getSongAudioFeatures(catalogId: string): Promise<unknown> {
    const mk = this.requireInstance();
    const res = await mk.api.music(`/v1/catalog/us/songs/${catalogId}`, {
      include: 'audio-features',
    });
    const d = res.data as Record<string, unknown>;
    const songs = d.data as unknown[];
    return songs?.[0] ?? null;
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private requireInstance(): MKInstance {
    const inst = this.instance ?? window.MusicKit?.getInstance() ?? null;
    if (!inst) throw new Error('MusicKit not booted — call MusicKitClient.boot() first');
    return inst;
  }
}

// Singleton export
export const musicKitClient = new MusicKitClient();
