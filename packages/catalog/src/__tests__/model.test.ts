/**
 * Tests for the unified Track/Album/Artist/Capabilities model.
 */
import { describe, expect, it } from 'vitest';
import { AlbumSchema } from '../model/Album.js';
import { ArtistSchema } from '../model/Artist.js';
import { AudioFeaturesSchema } from '../model/AudioFeatures.js';
import { CapabilitiesSchema, ProviderRefSchema } from '../model/ProviderRef.js';
import { TrackSchema } from '../model/Track.js';

const baseCapabilities = {
  canVisualize: true,
  canSeparate: false,
  canScrobble: true,
  canSeek: true,
  isCorsClean: true,
  isLossless: false,
  isDrm: false,
  maxBitrateKbps: 192,
};

const baseProviderRef = {
  providerId: 'archive' as const,
  externalId: 'grateful-dead-1977/gd77-05-08d1t01.flac',
  streamUrl: 'https://archive.org/download/gd77-05-08/gd77-05-08d1t01.flac',
  capabilities: baseCapabilities,
  priority: 20,
};

const baseTrack = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: 'Scarlet Begonias',
  artist: 'Grateful Dead',
  album: 'Cornell 5/8/77',
  durationMs: 435000,
  artworkUrl: 'https://archive.org/download/gd77-05-08/folder.jpg',
  isrc: 'USX8E1234567',
  sources: [baseProviderRef],
  capabilities: baseCapabilities,
};

describe('CapabilitiesSchema', () => {
  it('validates a complete capabilities object', () => {
    expect(() => CapabilitiesSchema.parse(baseCapabilities)).not.toThrow();
  });

  it('requires canVisualize boolean', () => {
    expect(() => CapabilitiesSchema.parse({ ...baseCapabilities, canVisualize: 'yes' })).toThrow();
  });

  it('accepts null maxBitrateKbps', () => {
    expect(() =>
      CapabilitiesSchema.parse({ ...baseCapabilities, maxBitrateKbps: null }),
    ).not.toThrow();
  });
});

describe('ProviderRefSchema', () => {
  it('validates a full provider ref', () => {
    expect(() => ProviderRefSchema.parse(baseProviderRef)).not.toThrow();
  });

  it('validates all ProviderId values', () => {
    const ids = [
      'apple',
      'subsonic',
      'archive',
      'cc',
      'local',
      'podcast',
      'ai',
      'spotify-readonly',
    ] as const;
    for (const id of ids) {
      expect(() => ProviderRefSchema.parse({ ...baseProviderRef, providerId: id })).not.toThrow();
    }
  });

  it('rejects unknown providerIds', () => {
    expect(() => ProviderRefSchema.parse({ ...baseProviderRef, providerId: 'youtube' })).toThrow();
  });

  it('allows null streamUrl', () => {
    expect(() => ProviderRefSchema.parse({ ...baseProviderRef, streamUrl: null })).not.toThrow();
  });
});

describe('TrackSchema', () => {
  it('validates a complete track', () => {
    const result = TrackSchema.safeParse(baseTrack);
    expect(result.success).toBe(true);
  });

  it('requires at least one source', () => {
    const result = TrackSchema.safeParse({ ...baseTrack, sources: [] });
    expect(result.success).toBe(false);
  });

  it('validates ISRC format', () => {
    const result = TrackSchema.safeParse({ ...baseTrack, isrc: 'INVALID' });
    expect(result.success).toBe(false);
  });

  it('accepts a valid ISRC', () => {
    const result = TrackSchema.safeParse({ ...baseTrack, isrc: 'USX8E1234567' });
    expect(result.success).toBe(true);
  });

  it('allows optional fields to be omitted', () => {
    const minimal = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Minimal Track',
      artist: 'Artist',
      album: '',
      durationMs: 0,
      sources: [baseProviderRef],
      capabilities: baseCapabilities,
    };
    expect(() => TrackSchema.parse(minimal)).not.toThrow();
  });

  it('rejects non-UUID ids', () => {
    const result = TrackSchema.safeParse({ ...baseTrack, id: 'not-a-uuid' });
    expect(result.success).toBe(false);
  });

  it('rejects negative durationMs', () => {
    const result = TrackSchema.safeParse({ ...baseTrack, durationMs: -1 });
    expect(result.success).toBe(false);
  });
});

describe('AudioFeaturesSchema', () => {
  const baseFeatures = {
    bpm: 120,
    key: '5A',
    mode: 'major' as const,
    danceability: 0.8,
    energy: 0.9,
    loudnessLufs: -14,
    instrumentalness: 0.1,
    valence: 0.7,
    acousticness: 0.2,
    speechiness: 0.05,
    moodTags: ['upbeat', 'energetic'],
    source: 'librosa' as const,
    computedAt: '2026-05-21T00:00:00.000Z',
  };

  it('validates complete audio features', () => {
    expect(() => AudioFeaturesSchema.parse(baseFeatures)).not.toThrow();
  });

  it('accepts null values', () => {
    const nullFeatures = { ...baseFeatures, bpm: null, key: null, mode: null };
    expect(() => AudioFeaturesSchema.parse(nullFeatures)).not.toThrow();
  });

  it('validates danceability range', () => {
    const result = AudioFeaturesSchema.safeParse({ ...baseFeatures, danceability: 1.5 });
    expect(result.success).toBe(false);
  });

  it('accepts spotifyBeats for spotify-analysis source', () => {
    const spotifyFeatures = {
      ...baseFeatures,
      source: 'spotify-analysis' as const,
      spotifyBeats: [
        { start: 0.5, confidence: 0.9 },
        { start: 1.0, confidence: 0.85 },
      ],
    };
    expect(() => AudioFeaturesSchema.parse(spotifyFeatures)).not.toThrow();
  });
});

describe('AlbumSchema', () => {
  it('validates a minimal album', () => {
    const album = {
      id: '550e8400-e29b-41d4-a716-446655440002',
      title: 'Cornell 5/8/77',
      artistName: 'Grateful Dead',
    };
    expect(() => AlbumSchema.parse(album)).not.toThrow();
  });
});

describe('ArtistSchema', () => {
  it('validates a minimal artist', () => {
    const artist = {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Grateful Dead',
    };
    expect(() => ArtistSchema.parse(artist)).not.toThrow();
  });

  it('validates country code length', () => {
    const result = ArtistSchema.safeParse({
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Test',
      country: 'USA', // 3 chars, should fail
    });
    expect(result.success).toBe(false);
  });
});
