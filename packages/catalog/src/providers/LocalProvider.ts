import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * LocalProvider — Tauri-only local file scanner.
 *
 * Uses Tauri's `asset://` protocol (via `convertFileSrc()`) to serve files
 * to the WebView. The actual scan + tagging is done by the Rust crate in
 * apps/desktop/src-tauri/crates/local-scanner (lofty-rs + fpcalc shellout).
 *
 * In the web context (non-Tauri), this provider is always unavailable.
 * canVisualize = true — asset:// URLs are CORS-clean (03-visualizers.md §5.8).
 *
 * License note: lofty-rs (MIT), fpcalc (Chromaprint LGPL — dynamic-link only,
 * never imported here). We shellout to fpcalc binary; no GPL contamination.
 */
import type { Track } from '../model/Track.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

/** Shape of the Tauri command response from the local scanner crate. */
interface TauriScannedTrack {
  path: string;
  title?: string;
  artist?: string;
  album?: string;
  album_artist?: string;
  track_number?: number;
  disc_number?: number;
  year?: number;
  genre?: string;
  duration_ms?: number;
  artwork_base64?: string;
  isrc?: string;
  mbid?: string;
  fingerprint?: string; // AcoustID fingerprint from fpcalc
}

/** Tauri command bridge — typed minimally to avoid importing @tauri-apps/api (avoid Node-only drift). */
interface TauriAPI {
  convertFileSrc(path: string, protocol?: string): string;
  invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T>;
}

function getTauri(): TauriAPI | null {
  const w = window as unknown as { __TAURI__?: TauriAPI };
  return w.__TAURI__ ?? null;
}

const LOCAL_CAPABILITIES: Capabilities = {
  canVisualize: true,
  canSeparate: false, // on-demand via backend job for user uploads
  canScrobble: true,
  canSeek: true,
  isCorsClean: true, // asset:// is same-origin in Tauri WebView
  isLossless: false, // updated per-file in mapScannedTrack
  isDrm: false,
  maxBitrateKbps: null,
};

const LOSSLESS_EXTENSIONS = new Set(['flac', 'wav', 'aiff', 'aif', 'alac', 'm4a']);

function extension(path: string): string {
  return path.split('.').pop()?.toLowerCase() ?? '';
}

function mapScannedTrack(t: TauriScannedTrack): Track {
  const tauri = getTauri();
  const assetUrl = tauri ? tauri.convertFileSrc(t.path, 'asset') : `asset://localhost${t.path}`;
  const ext = extension(t.path);
  const isLossless = LOSSLESS_EXTENSIONS.has(ext);

  const caps: Capabilities = { ...LOCAL_CAPABILITIES, isLossless };

  return {
    id: crypto.randomUUID(),
    title:
      t.title ??
      t.path
        .split('/')
        .pop()
        ?.replace(/\.[^.]+$/, '') ??
      'Unknown',
    artist: t.artist ?? t.album_artist ?? 'Unknown',
    album: t.album ?? '',
    durationMs: t.duration_ms ?? 0,
    trackNumber: t.track_number,
    discNumber: t.disc_number,
    year: t.year,
    genre: t.genre,
    isrc: t.isrc,
    mbid: t.mbid,
    sources: [
      {
        providerId: 'local',
        externalId: t.path,
        streamUrl: assetUrl,
        capabilities: caps,
        priority: 30,
      },
    ],
    capabilities: caps,
  };
}

export class LocalProvider implements Provider {
  readonly id: ProviderId = 'local';

  /** In-memory library after scanning. */
  private library: Track[] = [];

  isAvailable(): boolean {
    return getTauri() !== null;
  }

  /**
   * Invoke the Rust local-scanner to scan a directory.
   * Returns the number of tracks found.
   */
  async scanDirectory(dirPath: string): Promise<number> {
    const tauri = getTauri();
    if (!tauri) throw new Error('LocalProvider requires Tauri');
    const scanned = await tauri.invoke<TauriScannedTrack[]>('scan_directory', { path: dirPath });
    const tracks = scanned.map(mapScannedTrack);
    // Merge into library, replacing tracks with same path
    const paths = new Set(tracks.map((t) => t.sources[0]?.externalId ?? ''));
    this.library = [
      ...this.library.filter((t) => !paths.has(t.sources[0]?.externalId ?? '')),
      ...tracks,
    ];
    return tracks.length;
  }

  /**
   * Fingerprint a track via the Rust fpcalc shellout and return the AcoustID.
   */
  async fingerprint(track: Track): Promise<string | null> {
    const tauri = getTauri();
    if (!tauri) return null;
    const ref = track.sources.find((s) => s.providerId === 'local');
    if (!ref) return null;
    try {
      const result = await tauri.invoke<{ fingerprint: string; duration: number }>(
        'fingerprint_file',
        { path: ref.externalId },
      );
      return result.fingerprint;
    } catch {
      return null;
    }
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    if (!this.isAvailable()) return [];
    const q = query.toLowerCase();
    const results = this.library.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q),
    );
    const start = opts.offset ?? 0;
    return results.slice(start, start + (opts.limit ?? 25));
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    if (!this.isAvailable()) throw new Error('LocalProvider requires Tauri');
    const ref = track.sources.find((s) => s.providerId === 'local');
    if (!ref?.streamUrl) throw new Error('No local stream URL on this track');
    return { kind: 'rust', path: ref.externalId };
  }

  capabilities(_track: Track): Capabilities {
    return LOCAL_CAPABILITIES;
  }

  getLibrary(): Track[] {
    return this.library;
  }
}
