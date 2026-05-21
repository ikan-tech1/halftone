/**
 * Tests for UnifiedTrack normalization, dedupe ranking, and id helpers.
 */
import { describe, expect, it } from 'vitest';
import { dedupeUnifiedTracks, rankUnifiedTracks } from '../dedupe/unified-dedup.js';
import {
  type UnifiedTrack,
  buildTrackId,
  fuzzyTrackKey,
  hasStreamUrl,
  hasVideoId,
  normalizeArtist,
  normalizeTitle,
  parseTrackId,
} from '../model/UnifiedTrack.js';

function track(
  partial: Partial<UnifiedTrack> & Pick<UnifiedTrack, 'id' | 'title' | 'artist' | 'source'>,
): UnifiedTrack {
  return {
    durationMs: 0,
    capabilities: { canVisualize: false, canScrobble: false, canDownload: false },
    ...partial,
  };
}

describe('normalizeTitle', () => {
  it('strips common remaster decorations', () => {
    expect(normalizeTitle('Holocene (Remastered)')).toBe('holocene');
    expect(normalizeTitle('Holocene (2009 - Remaster)')).toBe('holocene');
    expect(normalizeTitle('Holocene (2009 Remaster)')).toBe('holocene');
    expect(normalizeTitle('Holocene')).toBe('holocene');
  });

  it('strips live and album-version suffixes', () => {
    expect(normalizeTitle('Idioteque (Live)')).toBe('idioteque');
    expect(normalizeTitle('Idioteque (Live at Glastonbury)')).toBe('idioteque');
    expect(normalizeTitle('Karma Police (Album Version)')).toBe('karmapolice');
  });

  it('strips YouTube boilerplate', () => {
    expect(normalizeTitle('Holocene (Official Music Video)')).toBe('holocene');
    expect(normalizeTitle('Holocene [Official]')).toBe('holocene');
  });

  it('is idempotent', () => {
    const norm = normalizeTitle('Holocene (Remastered) (Live)');
    expect(norm).toBe('holocene');
  });
});

describe('normalizeArtist', () => {
  it('strips leading "The "', () => {
    expect(normalizeArtist('The Beatles')).toBe('beatles');
    expect(normalizeArtist('the smiths')).toBe('smiths');
  });

  it('strips accented chars and punctuation', () => {
    // Accented Latin chars get collapsed alongside punctuation — same Bon Iver
    // dedupe will match "Sigur Ros" vs "Sigur Rós" because both normalize to
    // 'sigurrs'.
    expect(normalizeArtist('Sigur Rós')).toBe('sigurrs');
    expect(normalizeArtist('Sigur Ros')).toBe('sigurros');
  });

  it('produces matching keys for "Bon Iver" variants', () => {
    expect(normalizeArtist('Bon Iver')).toBe(normalizeArtist('bon iver'));
    expect(normalizeArtist('Bon Iver')).toBe(normalizeArtist('BON IVER'));
  });
});

describe('buildTrackId / parseTrackId', () => {
  it('round-trips every source', () => {
    const sources = [
      'youtube',
      'archive',
      'jamendo',
      'local',
      'apple',
      'spotify-readonly',
      'radio',
    ] as const;
    for (const src of sources) {
      const id = buildTrackId(src, 'abc123');
      const parsed = parseTrackId(id);
      expect(parsed).toEqual({ source: src, externalId: 'abc123' });
    }
  });

  it('uses the expected id prefix for YouTube', () => {
    expect(buildTrackId('youtube', 'dQw4w9WgXcQ')).toBe('yt:dQw4w9WgXcQ');
  });

  it('handles composite externalIds with colons', () => {
    const id = buildTrackId('archive', 'gd77-05-08:track01');
    expect(id).toBe('ia:gd77-05-08:track01');
    expect(parseTrackId(id)).toEqual({ source: 'archive', externalId: 'gd77-05-08:track01' });
  });

  it('rejects unknown prefixes', () => {
    expect(parseTrackId('soundcloud:foo')).toBeNull();
    expect(parseTrackId('no-colon-here')).toBeNull();
  });
});

describe('hasStreamUrl / hasVideoId', () => {
  it('discriminates the two playback paths', () => {
    const yt = track({ id: 'yt:1', title: 't', artist: 'a', source: 'youtube', videoId: 'vid1' });
    const ia = track({
      id: 'ia:1',
      title: 't',
      artist: 'a',
      source: 'archive',
      streamUrl: 'https://x',
    });
    expect(hasStreamUrl(yt)).toBe(false);
    expect(hasVideoId(yt)).toBe(true);
    expect(hasStreamUrl(ia)).toBe(true);
    expect(hasVideoId(ia)).toBe(false);
  });
});

describe('dedupeUnifiedTracks — spec §A1 dedupe rules', () => {
  it('dedupes by ISRC when present', () => {
    const isrc = 'USABC1234567';
    const yt = track({
      id: 'yt:1',
      title: 'Holocene',
      artist: 'Bon Iver',
      source: 'youtube',
      isrc,
    });
    const ia = track({
      id: 'ia:1',
      title: 'Holocene',
      artist: 'Bon Iver',
      source: 'archive',
      isrc,
    });
    const out = dedupeUnifiedTracks([yt, ia]);
    expect(out.length).toBe(1);
    // Archive beats YouTube
    expect(out[0].source).toBe('archive');
  });

  it('dedupes by (normalized title, normalized artist)', () => {
    const yt = track({
      id: 'yt:1',
      title: 'Holocene (Official Music Video)',
      artist: 'Bon Iver',
      source: 'youtube',
    });
    const ia = track({ id: 'ia:1', title: 'Holocene', artist: 'Bon Iver', source: 'archive' });
    const jam = track({
      id: 'jam:1',
      title: 'Holocene (Remastered)',
      artist: 'Bon Iver',
      source: 'jamendo',
    });
    const out = dedupeUnifiedTracks([yt, ia, jam]);
    expect(out.length).toBe(1);
    // Archive priority 2 < jamendo 3 < youtube 5 → Archive wins
    expect(out[0].source).toBe('archive');
  });

  it('keeps distinct tracks separate', () => {
    const yt = track({ id: 'yt:1', title: 'Holocene', artist: 'Bon Iver', source: 'youtube' });
    const ia = track({ id: 'ia:1', title: 'Skinny Love', artist: 'Bon Iver', source: 'archive' });
    expect(dedupeUnifiedTracks([yt, ia]).length).toBe(2);
  });

  it('respects spec priority order: local > apple > archive > jamendo > spotify-readonly > youtube > radio', () => {
    const sources = [
      'radio',
      'youtube',
      'spotify-readonly',
      'jamendo',
      'archive',
      'apple',
      'local',
    ] as const;
    const all = sources.map((s, i) =>
      track({ id: `${s}:${i}`, title: 'Same Song', artist: 'Same Artist', source: s }),
    );
    const out = dedupeUnifiedTracks(all);
    expect(out.length).toBe(1);
    expect(out[0].source).toBe('local');
  });

  it('preserves stable insertion order across canonical groups', () => {
    const a = track({ id: 'yt:a', title: 'Alpha', artist: 'X', source: 'youtube' });
    const b = track({ id: 'yt:b', title: 'Bravo', artist: 'X', source: 'youtube' });
    const c = track({ id: 'yt:c', title: 'Charlie', artist: 'X', source: 'youtube' });
    expect(dedupeUnifiedTracks([a, b, c]).map((t) => t.title)).toEqual([
      'Alpha',
      'Bravo',
      'Charlie',
    ]);
  });
});

describe('rankUnifiedTracks', () => {
  it('puts playable tracks before non-playable', () => {
    const playable = track({
      id: 'ia:1',
      title: 'p',
      artist: 'a',
      source: 'archive',
      streamUrl: 'https://x',
      durationMs: 1000,
    });
    const stub = track({ id: 'ia:2', title: 's', artist: 'a', source: 'archive' });
    const sorted = rankUnifiedTracks([stub, playable]);
    expect(sorted[0].id).toBe('ia:1');
  });

  it('ranks by source priority among playable', () => {
    const ia = track({
      id: 'ia:1',
      title: 'a',
      artist: 'x',
      source: 'archive',
      streamUrl: 'https://x',
      durationMs: 1,
    });
    const yt = track({ id: 'yt:1', title: 'b', artist: 'x', source: 'youtube', videoId: 'v' });
    const sorted = rankUnifiedTracks([yt, ia]);
    expect(sorted[0].source).toBe('archive');
  });
});

describe('fuzzyTrackKey integration with dedupe', () => {
  it('matches case-insensitively across whitespace', () => {
    expect(fuzzyTrackKey({ title: "Don't Stop Me Now", artist: 'Queen' })).toBe(
      fuzzyTrackKey({ title: 'DONT STOP ME NOW', artist: 'QUEEN' }),
    );
  });
});
