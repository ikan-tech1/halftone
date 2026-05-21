import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * AppleProvider — Apple MusicKit JS adapter.
 *
 * canVisualize = false for ALL Apple tracks: DRM prevents tapping raw PCM
 * via Web Audio (ARCHITECTURE.md §2.4, 03-visualizers.md §2.4).
 *
 * resolveStream returns { kind: 'musickit' } — the QueueManager drives
 * MusicKit's own play/pause/seek API, not HTMLMediaElement.
 *
 * The MusicKit JS library is expected to be pre-booted by the time
 * AppleProvider.isAvailable() is called. Boot happens in
 * packages/data/src/apple/MusicKitClient.ts.
 */
import type { Track } from '../model/Track.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

/**
 * Minimal ambient shape of a MusicKit instance.
 * Must stay compatible with MKInstance in @halftone/data (same window.MusicKit global).
 * Do NOT add a `declare global { Window }` here — the authoritative declaration
 * lives in packages/data/src/apple/MusicKitClient.ts.
 */
interface MusicKitInstance {
  authorize(): Promise<string>;
  unauthorize(): Promise<void>;
  isAuthorized: boolean;
  readonly api: {
    music(path: string, params?: Record<string, unknown>): Promise<{ data: unknown }>;
  };
  readonly player: {
    nowPlayingItem: unknown;
    playbackState: number;
  };
  setQueue(opts: Record<string, unknown>): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  stop(): void;
  seekToTime(seconds: number): Promise<void>;
  currentPlaybackTime: number;
  currentPlaybackDuration: number;
}

function getMusicKit(): MusicKitInstance | null {
  // Access via index signature to avoid redeclaring the global window.MusicKit type.
  const mk = (window as unknown as Record<string, unknown>).MusicKit as
    | { getInstance(): MusicKitInstance }
    | undefined;
  return mk?.getInstance() ?? null;
}

/**
 * Map an Apple Music API song object to a Halftone Track.
 */
function mapAppleSongToTrack(song: Record<string, unknown>): Track {
  const attrs = (song.attributes ?? {}) as Record<string, unknown>;
  const artworkObj = attrs.artwork as Record<string, unknown> | undefined;
  const artworkUrl = artworkObj?.url
    ? String(artworkObj.url).replace('{w}', '1024').replace('{h}', '1024')
    : undefined;

  const durationMs = typeof attrs.durationInMillis === 'number' ? attrs.durationInMillis : 0;

  return {
    id: randomUUID(), // halftone internal id — dedupe will merge on ISRC later
    title: String(attrs.name ?? 'Unknown'),
    artist: String(attrs.artistName ?? 'Unknown'),
    album: String(attrs.albumName ?? ''),
    durationMs,
    artworkUrl,
    isrc: typeof attrs.isrc === 'string' ? attrs.isrc : undefined,
    year:
      typeof attrs.releaseDate === 'string' ? new Date(attrs.releaseDate).getFullYear() : undefined,
    genre: Array.isArray(attrs.genreNames) ? (attrs.genreNames as string[]).join(' · ') : undefined,
    sources: [
      {
        providerId: 'apple',
        externalId: String(song.id ?? ''),
        streamUrl: null, // MusicKit manages its own URLs
        capabilities: APPLE_CAPABILITIES,
        priority: 0,
      },
    ],
    capabilities: APPLE_CAPABILITIES,
  };
}

const APPLE_CAPABILITIES: Capabilities = {
  canVisualize: false, // DRM — no Web Audio tap possible
  canSeparate: false,
  canScrobble: true,
  canSeek: true,
  isCorsClean: false,
  isLossless: true, // MusicKit delivers ALAC where supported
  isDrm: true,
  maxBitrateKbps: null,
};

export class AppleProvider implements Provider {
  readonly id: ProviderId = 'apple';

  isAvailable(): boolean {
    return getMusicKit()?.isAuthorized ?? false;
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    const mk = getMusicKit();
    if (!mk?.isAuthorized) return [];
    try {
      const res = await mk.api.music('/v1/catalog/us/search', {
        term: query,
        types: 'songs',
        limit: opts.limit ?? 25,
        offset: opts.offset ?? 0,
      });
      const data = res.data as Record<string, unknown>;
      const results = data.results as Record<string, unknown> | undefined;
      const songs = results?.songs as Record<string, unknown> | undefined;
      const songData = songs?.data as unknown[];
      if (!Array.isArray(songData)) return [];
      return songData.map((s) => mapAppleSongToTrack(s as Record<string, unknown>));
    } catch {
      return [];
    }
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    const mk = getMusicKit();
    if (!mk?.isAuthorized) throw new Error('Apple MusicKit not authorized');
    const appleRef = track.sources.find((s) => s.providerId === 'apple');
    if (!appleRef) throw new Error('No Apple source on this track');
    // Set MusicKit queue to this single song
    await mk.setQueue({ song: appleRef.externalId });
    return { kind: 'musickit', instance: mk };
  }

  capabilities(_track: Track): Capabilities {
    return APPLE_CAPABILITIES;
  }

  async enqueueHook(track: Track): Promise<void> {
    const mk = getMusicKit();
    if (!mk) return;
    const appleRef = track.sources.find((s) => s.providerId === 'apple');
    if (!appleRef) return;
    await mk.setQueue({ song: appleRef.externalId });
  }
}
