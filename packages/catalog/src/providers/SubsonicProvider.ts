import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * SubsonicProvider — OpenSubsonic protocol adapter.
 *
 * Speaks the OpenSubsonic spec (opensubsonic.netlify.app) to any
 * compatible server: Navidrome, Airsonic, Gonic, Funkwhale, etc.
 *
 * canVisualize = true — Navidrome serves signed URLs with CORS headers.
 * We set crossOrigin='anonymous' before assigning src (failure-mode fix #1).
 *
 * Per 02-opensource.md §2.1: the server speaks REST/JSON, no code import.
 * License risk: zero (we are an HTTP client, not a fork).
 */
import type { Track } from '../model/Track.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

export interface SubsonicConfig {
  /** Base URL of the Subsonic server, e.g. https://music.example.com */
  serverUrl: string;
  username: string;
  /** Token (md5(password + salt)) or legacy password. */
  token: string;
  salt: string;
  /** Server version to advertise, defaults to 1.16.1. */
  serverVersion?: string;
  /** Client name sent in API calls. */
  clientName?: string;
}

function buildUrl(
  config: SubsonicConfig,
  path: string,
  params: Record<string, string> = {},
): string {
  const url = new URL(`${config.serverUrl}/rest/${path}`);
  url.searchParams.set('u', config.username);
  url.searchParams.set('t', config.token);
  url.searchParams.set('s', config.salt);
  url.searchParams.set('v', config.serverVersion ?? '1.16.1');
  url.searchParams.set('c', config.clientName ?? 'halftone');
  url.searchParams.set('f', 'json');
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url.toString();
}

async function subsonicFetch<T>(
  config: SubsonicConfig,
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = buildUrl(config, path, params);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Subsonic HTTP ${res.status} on ${path}`);
  const json = (await res.json()) as Record<string, unknown>;
  const wrapper = json['subsonic-response'] as Record<string, unknown>;
  if (wrapper.status !== 'ok') {
    const err = wrapper.error as Record<string, unknown> | undefined;
    throw new Error(
      `Subsonic API error ${String(err?.code ?? '?')}: ${String(err?.message ?? 'unknown')}`,
    );
  }
  return wrapper as T;
}

function mapSubsonicSong(song: Record<string, unknown>, config: SubsonicConfig): Track {
  const id = String(song.id ?? '');
  const streamUrl = buildUrl(config, 'stream', { id, format: 'raw' });

  const caps: Capabilities = {
    canVisualize: true,
    canSeparate: false,
    canScrobble: true,
    canSeek: true,
    isCorsClean: true, // Navidrome serves CORS headers
    isLossless: song.suffix === 'flac' || song.suffix === 'wav' || song.suffix === 'alac',
    isDrm: false,
    maxBitrateKbps: typeof song.bitRate === 'number' ? song.bitRate : null,
  };

  return {
    id: randomUUID(),
    title: String(song.title ?? song.name ?? 'Unknown'),
    artist: String(song.artist ?? 'Unknown'),
    album: String(song.album ?? ''),
    durationMs: typeof song.duration === 'number' ? song.duration * 1000 : 0,
    artworkUrl: song.coverArt
      ? buildUrl(config, 'getCoverArt', { id: String(song.coverArt), size: '1024' })
      : undefined,
    genre: typeof song.genre === 'string' ? song.genre : undefined,
    year: typeof song.year === 'number' ? song.year : undefined,
    trackNumber: typeof song.track === 'number' ? song.track : undefined,
    discNumber: typeof song.discNumber === 'number' ? song.discNumber : undefined,
    sources: [
      { providerId: 'subsonic', externalId: id, streamUrl, capabilities: caps, priority: 10 },
    ],
    capabilities: caps,
  };
}

export class SubsonicProvider implements Provider {
  readonly id: ProviderId = 'subsonic';
  private config: SubsonicConfig | null = null;

  configure(config: SubsonicConfig): void {
    this.config = config;
  }

  isAvailable(): boolean {
    return this.config !== null;
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    const config = this.config;
    if (!config) return [];
    try {
      const res = await subsonicFetch<Record<string, unknown>>(config, 'search3', {
        query,
        songCount: String(opts.limit ?? 25),
        songOffset: String(opts.offset ?? 0),
        albumCount: '0',
        artistCount: '0',
      });
      const result = res.searchResult3 as Record<string, unknown> | undefined;
      const songs = result?.song as unknown[] | undefined;
      if (!Array.isArray(songs)) return [];
      return songs.map((s) => mapSubsonicSong(s as Record<string, unknown>, config));
    } catch {
      return [];
    }
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    if (!this.config) throw new Error('SubsonicProvider not configured');
    const ref = track.sources.find((s) => s.providerId === 'subsonic');
    if (!ref) throw new Error('No Subsonic source on this track');
    const url =
      ref.streamUrl ?? buildUrl(this.config, 'stream', { id: ref.externalId, format: 'raw' });
    return { kind: 'mediaElement', url, crossOriginAnonymous: true };
  }

  capabilities(_track: Track): Capabilities {
    return {
      canVisualize: true,
      canSeparate: false,
      canScrobble: true,
      canSeek: true,
      isCorsClean: true,
      isLossless: false, // conservative default; mapSubsonicSong sets per-track
      isDrm: false,
      maxBitrateKbps: null,
    };
  }

  /** Ping the server to verify connectivity. Returns server version string or throws. */
  async ping(): Promise<string> {
    if (!this.config) throw new Error('SubsonicProvider not configured');
    const res = await subsonicFetch<Record<string, unknown>>(this.config, 'ping');
    return String(res.version ?? 'unknown');
  }
}
