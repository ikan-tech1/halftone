/**
 * Tests for the deduplication engine.
 */
import { describe, expect, it } from 'vitest';
import { deduplicateTracks, mergeTracks, resolveSpotifyImport } from '../dedupe/dedup.js';
import type { Capabilities } from '../model/ProviderRef.js';
import type { Track } from '../model/Track.js';

const caps: Capabilities = {
  canVisualize: true,
  canSeparate: false,
  canScrobble: true,
  canSeek: true,
  isCorsClean: true,
  isLossless: false,
  isDrm: false,
  maxBitrateKbps: 192,
};

function makeTrack(
  overrides: Partial<Track> & { id: string; title: string; artist: string },
): Track {
  return {
    album: '',
    durationMs: 240000,
    sources: [
      {
        providerId: 'archive',
        externalId: overrides.id,
        streamUrl: null,
        capabilities: caps,
        priority: 20,
      },
    ],
    capabilities: caps,
    ...overrides,
  };
}

describe('mergeTracks', () => {
  it('returns single track unchanged', () => {
    const t = makeTrack({ id: '550e8400-e29b-41d4-a716-446655440000', title: 'T', artist: 'A' });
    const merged = mergeTracks([t]);
    expect(merged.id).toBe(t.id);
  });

  it('merges sources from two tracks', () => {
    const t1 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Song',
      artist: 'Band',
      isrc: 'USX8E1234567',
    });
    const t2: Track = {
      ...makeTrack({ id: '550e8400-e29b-41d4-a716-446655440002', title: 'Song', artist: 'Band' }),
      sources: [
        {
          providerId: 'subsonic',
          externalId: 'sub-123',
          streamUrl: 'http://example.com/song.flac',
          capabilities: { ...caps, isLossless: true },
          priority: 10,
        },
      ],
    };
    const merged = mergeTracks([t1, t2]);
    expect(merged.sources.length).toBe(2);
  });

  it('capabilities union: canVisualize true if any source has it', () => {
    // Build t1 with a source that cannot visualize (e.g. Apple DRM)
    const noVisCaps: Capabilities = { ...caps, canVisualize: false };
    const t1: Track = {
      ...makeTrack({ id: '550e8400-e29b-41d4-a716-446655440003', title: 'X', artist: 'Y' }),
      capabilities: noVisCaps,
      sources: [
        {
          providerId: 'apple',
          externalId: 'apple-x',
          streamUrl: null,
          capabilities: noVisCaps,
          priority: 0,
        },
      ],
    };
    // Build t2 with a source that can visualize (Archive)
    const visibleCaps: Capabilities = { ...caps, canVisualize: true };
    const t2: Track = {
      ...makeTrack({ id: '550e8400-e29b-41d4-a716-446655440004', title: 'X', artist: 'Y' }),
      capabilities: visibleCaps,
      sources: [
        {
          providerId: 'archive',
          externalId: 'archive-x',
          streamUrl: 'https://archive.org/x',
          capabilities: visibleCaps,
          priority: 20,
        },
      ],
    };
    const merged = mergeTracks([t1, t2]);
    expect(merged.capabilities.canVisualize).toBe(true);
  });

  it('prefers ISRC from any source in the group', () => {
    const t1 = makeTrack({ id: '550e8400-e29b-41d4-a716-446655440005', title: 'Z', artist: 'W' });
    const t2 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440006',
      title: 'Z',
      artist: 'W',
      isrc: 'GBF089412345',
    });
    const merged = mergeTracks([t1, t2]);
    expect(merged.isrc).toBe('GBF089412345');
  });
});

describe('deduplicateTracks', () => {
  it('deduplicates by ISRC', () => {
    const isrc = 'USX8E9999999';
    const t1 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440010',
      title: 'Hit',
      artist: 'Star',
      isrc,
    });
    const t2: Track = {
      ...makeTrack({
        id: '550e8400-e29b-41d4-a716-446655440011',
        title: 'Hit',
        artist: 'Star',
        isrc,
      }),
      sources: [
        {
          providerId: 'apple',
          externalId: 'apple-123',
          streamUrl: null,
          capabilities: { ...caps, isDrm: true, canVisualize: false },
          priority: 0,
        },
      ],
    };
    const result = deduplicateTracks([t1, t2]);
    expect(result.length).toBe(1);
    // Merged track should have 2 sources
    expect(result[0].sources.length).toBe(2);
  });

  it('deduplicates by fuzzy title+artist', () => {
    const t1 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440012',
      title: "Don't Stop Me Now",
      artist: 'Queen',
    });
    const t2 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440013',
      title: 'dont stop me now',
      artist: 'QUEEN',
    });
    const result = deduplicateTracks([t1, t2]);
    expect(result.length).toBe(1);
  });

  it('keeps distinct tracks separate', () => {
    const t1 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440014',
      title: 'Track One',
      artist: 'Artist A',
    });
    const t2 = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440015',
      title: 'Track Two',
      artist: 'Artist B',
    });
    const result = deduplicateTracks([t1, t2]);
    expect(result.length).toBe(2);
  });

  it('returns empty array for empty input', () => {
    expect(deduplicateTracks([])).toEqual([]);
  });
});

describe('resolveSpotifyImport', () => {
  it('matches by ISRC and merges streaming source', () => {
    const isrc = 'DEF451234567';
    const spotifyStub = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440020',
      title: 'Song',
      artist: 'Band',
      isrc,
    });
    spotifyStub.sources[0].providerId = 'spotify-readonly';

    const archiveTrack: Track = {
      ...makeTrack({
        id: '550e8400-e29b-41d4-a716-446655440021',
        title: 'Song',
        artist: 'Band',
        isrc,
      }),
      sources: [
        {
          providerId: 'archive',
          externalId: 'item/file.mp3',
          streamUrl: 'https://archive.org/download/item/file.mp3',
          capabilities: caps,
          priority: 20,
        },
      ],
    };

    const { resolved, unresolved, resolutionRate } = resolveSpotifyImport(
      [spotifyStub],
      [archiveTrack],
    );
    expect(resolved.length).toBe(1);
    expect(unresolved.length).toBe(0);
    expect(resolutionRate).toBeCloseTo(1.0);
  });

  it('places unmatched tracks in unresolved', () => {
    const spotifyStub = makeTrack({
      id: '550e8400-e29b-41d4-a716-446655440022',
      title: 'Obscure B-Side',
      artist: 'Unknown Band',
    });
    const { resolved, unresolved } = resolveSpotifyImport([spotifyStub], []);
    expect(resolved.length).toBe(0);
    expect(unresolved.length).toBe(1);
  });

  it('reports 0 resolution rate for empty import', () => {
    const { resolutionRate } = resolveSpotifyImport([], []);
    expect(resolutionRate).toBe(0);
  });
});
