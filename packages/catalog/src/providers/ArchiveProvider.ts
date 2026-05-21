import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * ArchiveProvider — Internet Archive catalog adapter.
 *
 * Uses the IA Advanced Search API + item metadata endpoint.
 * CORS-clean: archive.org serves CORS headers on all download URLs.
 * canVisualize = true — this is the primary visualizer-reactivity test
 * (VISION.md §non-negotiables #4, BUILD_PLAN.md acceptance gate #3).
 *
 * License risk: Internet Archive content is under various licenses (most CC);
 * we stream the user's requested items, no rights management required here.
 * No IA code imported; this is a pure HTTP client.
 */
import type { Track } from '../model/Track.js';
import { randomUUID } from '../util/uuid.js';
import type { Provider, SearchOpts, StreamHandle } from './Provider.js';

const IA_API = 'https://archive.org';
const IA_SEARCH = 'https://archive.org/advancedsearch.php';

// Audio formats we know are CORS-clean and browser-decodable, in preference order.
const PREFERRED_FORMATS = ['Opus', 'Ogg Vorbis', 'MP3', 'FLAC', 'VBR MP3', '128Kbps MP3'];

interface IAFile {
  name: string;
  format: string;
  size?: string;
  length?: string;
  title?: string;
  creator?: string;
  track?: string;
}

interface IAMetadata {
  metadata: {
    identifier: string;
    title?: string;
    creator?: string | string[];
    description?: string;
    date?: string;
    subject?: string | string[];
    licenseurl?: string;
  };
  files: IAFile[];
}

function pickBestFile(files: IAFile[]): IAFile | null {
  for (const format of PREFERRED_FORMATS) {
    const f = files.find((file) => file.format === format);
    if (f) return f;
  }
  // Fall back to any audio
  return (
    files.find(
      (f) => f.format.toLowerCase().includes('mp3') || f.format.toLowerCase().includes('ogg'),
    ) ?? null
  );
}

function mapIAItemToTracks(meta: IAMetadata): Track[] {
  const { metadata, files } = meta;
  const identifier = metadata.identifier;
  const albumTitle = Array.isArray(metadata.creator)
    ? `${String(metadata.title ?? identifier)} — ${metadata.creator.join(', ')}`
    : String(metadata.title ?? identifier);
  const artistName = Array.isArray(metadata.creator)
    ? metadata.creator.join(', ')
    : String(metadata.creator ?? 'Internet Archive');
  const year = metadata.date ? new Date(metadata.date).getFullYear() || undefined : undefined;

  // Group files by track; prefer audio, one file per track
  const audioFiles = files.filter(
    (f) =>
      PREFERRED_FORMATS.includes(f.format) ||
      f.format.toLowerCase().includes('mp3') ||
      f.format.toLowerCase().includes('ogg') ||
      f.format.toLowerCase().includes('flac'),
  );

  if (audioFiles.length === 0) return [];

  return audioFiles.map((file) => {
    const streamUrl = `${IA_API}/download/${identifier}/${encodeURIComponent(file.name)}`;
    const caps: Capabilities = {
      canVisualize: true,
      canSeparate: false,
      canScrobble: false, // No ISRC for most IA content
      canSeek: true,
      isCorsClean: true,
      isLossless: file.format === 'FLAC' || file.format === 'ALAC' || file.format === 'WAV',
      isDrm: false,
      maxBitrateKbps:
        file.format === 'FLAC'
          ? null
          : file.format.includes('320')
            ? 320
            : file.format.includes('128')
              ? 128
              : 192,
    };

    return {
      id: randomUUID(),
      title: file.title ?? file.name.replace(/\.[^.]+$/, ''),
      artist: artistName,
      album: albumTitle,
      durationMs: file.length ? Math.round(Number.parseFloat(file.length) * 1000) : 0,
      year,
      sources: [
        {
          providerId: 'archive' as const,
          externalId: `${identifier}/${file.name}`,
          streamUrl,
          capabilities: caps,
          priority: 20,
        },
      ],
      capabilities: caps,
    };
  });
}

export class ArchiveProvider implements Provider {
  readonly id: ProviderId = 'archive';

  isAvailable(): boolean {
    // Internet Archive is always available (no auth needed)
    return true;
  }

  async search(query: string, opts: SearchOpts = {}): Promise<Track[]> {
    try {
      const params = new URLSearchParams({
        q: `${query} mediatype:audio`,
        fl: 'identifier,title,creator,date,subject,format',
        rows: String(opts.limit ?? 20),
        start: String(opts.offset ?? 0),
        output: 'json',
        'sort[]': 'downloads desc',
      });
      const res = await fetch(`${IA_SEARCH}?${params.toString()}`);
      if (!res.ok) return [];
      const json = (await res.json()) as { response?: { docs?: Array<{ identifier: string }> } };
      const docs = json.response?.docs ?? [];
      // For search results, return lightweight stubs with just the identifier.
      // Full metadata loads lazily in resolveStream.
      return docs.flatMap((doc) => {
        const caps: Capabilities = {
          canVisualize: true,
          canSeparate: false,
          canScrobble: false,
          canSeek: true,
          isCorsClean: true,
          isLossless: false,
          isDrm: false,
          maxBitrateKbps: 192,
        };
        return [
          {
            id: randomUUID(),
            title: doc.identifier,
            artist: 'Internet Archive',
            album: doc.identifier,
            durationMs: 0,
            sources: [
              {
                providerId: 'archive' as const,
                externalId: doc.identifier,
                streamUrl: null,
                capabilities: caps,
                priority: 20,
              },
            ],
            capabilities: caps,
          },
        ] satisfies Track[];
      });
    } catch {
      return [];
    }
  }

  async searchItems(query: string, limit = 20): Promise<Track[]> {
    try {
      const params = new URLSearchParams({
        q: `${query} mediatype:audio`,
        fl: 'identifier,title,creator,date',
        rows: String(limit),
        output: 'json',
        'sort[]': 'downloads desc',
      });
      const res = await fetch(`${IA_SEARCH}?${params.toString()}`);
      if (!res.ok) return [];
      const json = (await res.json()) as {
        response?: {
          docs?: Array<{ identifier: string; title?: string; creator?: string; date?: string }>;
        };
      };
      const docs = json.response?.docs ?? [];

      const tracks: Track[] = [];
      for (const doc of docs) {
        const itemTracks = await this.fetchItemTracks(doc.identifier);
        tracks.push(...itemTracks);
        if (tracks.length >= limit) break;
      }
      return tracks.slice(0, limit);
    } catch {
      return [];
    }
  }

  async fetchItemTracks(identifier: string): Promise<Track[]> {
    try {
      const res = await fetch(`${IA_API}/metadata/${identifier}`);
      if (!res.ok) return [];
      const meta = (await res.json()) as IAMetadata;
      return mapIAItemToTracks(meta);
    } catch {
      return [];
    }
  }

  async resolveStream(track: Track): Promise<StreamHandle> {
    const ref = track.sources.find((s) => s.providerId === 'archive');
    if (!ref) throw new Error('No Archive source on this track');

    if (ref.streamUrl) {
      return { kind: 'mediaElement', url: ref.streamUrl, crossOriginAnonymous: true };
    }

    // Need to resolve the actual file URL from the item metadata
    const identifier = ref.externalId;
    const tracks = await this.fetchItemTracks(identifier);
    if (tracks.length === 0) throw new Error(`No audio files found in IA item: ${identifier}`);
    const firstSource = tracks[0].sources[0];
    if (!firstSource.streamUrl) throw new Error('No stream URL resolved');
    return { kind: 'mediaElement', url: firstSource.streamUrl, crossOriginAnonymous: true };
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
      maxBitrateKbps: 192,
    };
  }
}
