/**
 * Tests for the unified search router.
 */
import { describe, expect, it, vi } from 'vitest';
import type { Capabilities } from '../model/ProviderRef.js';
import type { Track } from '../model/Track.js';
import type { Provider } from '../providers/Provider.js';
import { unifiedSearch } from '../search/searchRouter.js';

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
  id: string,
  title: string,
  artist: string,
  providerId: 'archive' | 'subsonic' | 'apple' = 'archive',
): Track {
  return {
    id,
    title,
    artist,
    album: '',
    durationMs: 240000,
    sources: [{ providerId, externalId: id, streamUrl: null, capabilities: caps, priority: 20 }],
    capabilities: caps,
  };
}

function makeProvider(id: string, tracks: Track[], available = true, delayMs = 0): Provider {
  return {
    id: id as Provider['id'],
    isAvailable: () => available,
    search: async (q: string) => {
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      return tracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q.toLowerCase()) ||
          t.artist.toLowerCase().includes(q.toLowerCase()),
      );
    },
    resolveStream: async () => {
      throw new Error('not implemented');
    },
    capabilities: () => caps,
  };
}

describe('unifiedSearch', () => {
  it('returns results from all available providers', async () => {
    const archiveTracks = [
      makeTrack('550e8400-e29b-41d4-a716-446655440001', 'Dark Star', 'Grateful Dead'),
    ];
    const subsonicTracks = [
      makeTrack(
        '550e8400-e29b-41d4-a716-446655440002',
        'Dark Star Live',
        'Grateful Dead',
        'subsonic',
      ),
    ];

    const providers: Provider[] = [
      makeProvider('archive', archiveTracks),
      makeProvider('subsonic', subsonicTracks),
    ];

    const result = await unifiedSearch('Dark Star', providers);
    expect(result.tracks.length).toBeGreaterThan(0);
    expect(result.providerStats.length).toBe(2);
  });

  it('skips unavailable providers', async () => {
    const tracks = [makeTrack('550e8400-e29b-41d4-a716-446655440003', 'Test', 'Artist')];
    const providers: Provider[] = [
      makeProvider('archive', tracks, true),
      makeProvider('apple', [], false), // unavailable
    ];

    const result = await unifiedSearch('Test', providers);
    const provStats = result.providerStats;
    expect(provStats.length).toBe(1); // only archive
    expect(provStats[0].providerId).toBe('archive');
  });

  it('respects the timeout and returns partial results', async () => {
    const fastTracks = [makeTrack('550e8400-e29b-41d4-a716-446655440004', 'Fast Song', 'Artist')];
    const providers: Provider[] = [
      makeProvider('archive', fastTracks, true, 0), // instant
      makeProvider('subsonic', [], true, 5000), // way over timeout
    ];

    const start = Date.now();
    const result = await unifiedSearch('Fast Song', providers, { timeoutMs: 100 });
    const elapsed = Date.now() - start;

    // Should complete around the timeout, not 5000ms
    expect(elapsed).toBeLessThan(500);
    // The subsonic provider errored (timeout), archive may have resolved
    const subsonicStat = result.providerStats.find((s) => s.providerId === 'subsonic');
    expect(subsonicStat?.error).toContain('timeout');
  });

  it('deduplicates results across providers', async () => {
    const isrc = 'USX8E5551234';
    const t1: Track = {
      ...makeTrack('550e8400-e29b-41d4-a716-446655440005', 'Shared Song', 'Band'),
      isrc,
    };
    const t2: Track = {
      ...makeTrack('550e8400-e29b-41d4-a716-446655440006', 'Shared Song', 'Band', 'subsonic'),
      isrc,
    };

    const providers: Provider[] = [makeProvider('archive', [t1]), makeProvider('subsonic', [t2])];

    const result = await unifiedSearch('Shared Song', providers);
    // Should deduplicate by ISRC → 1 merged track
    expect(result.tracks.length).toBe(1);
    expect(result.tracks[0].sources.length).toBe(2);
  });

  it('filters by providerFilter option', async () => {
    const archiveTracks = [
      makeTrack('550e8400-e29b-41d4-a716-446655440007', 'Archive Only', 'Artist'),
    ];
    const subsonicTracks = [
      makeTrack('550e8400-e29b-41d4-a716-446655440008', 'Subsonic Only', 'Artist', 'subsonic'),
    ];

    const providers: Provider[] = [
      makeProvider('archive', archiveTracks),
      makeProvider('subsonic', subsonicTracks),
    ];

    const result = await unifiedSearch('Only', providers, { providerFilter: ['archive'] });
    expect(result.providerStats.length).toBe(1);
    expect(result.providerStats[0].providerId).toBe('archive');
  });

  it('returns empty result when no providers available', async () => {
    const result = await unifiedSearch('test', []);
    expect(result.tracks).toEqual([]);
    expect(result.providerStats).toEqual([]);
  });

  it('includes timing info', async () => {
    const tracks = [makeTrack('550e8400-e29b-41d4-a716-446655440009', 'Timed', 'Artist')];
    const result = await unifiedSearch('Timed', [makeProvider('archive', tracks)]);
    expect(result.totalMs).toBeGreaterThanOrEqual(0);
    expect(result.providerStats[0].durationMs).toBeGreaterThanOrEqual(0);
  });
});
