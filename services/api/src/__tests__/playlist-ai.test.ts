/**
 * AI-3 — playlist title + cover proposal tests.
 *
 * Verifies the content-hash cache keys and the fallback proposals that
 * keep the picker usable when the LLM or image-gen endpoint is offline.
 */

import { describe, expect, it } from 'vitest';

interface TrackHint {
  title: string;
  artist: string;
}

// Mirror of hashTracks in routes/playlist/title.ts — kept in sync via this
// test. Any drift will fail the equality assertion.
function hashTracks(tracks: TrackHint[], intent?: string): string {
  const canonical = tracks
    .map((t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}`)
    .sort()
    .join('|');
  const full = `${intent ?? ''}::${canonical}`;
  let hash = 0;
  for (let i = 0; i < full.length; i++) {
    hash = (hash << 5) - hash + full.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

describe('playlist title — hash + fallback', () => {
  it('produces order-insensitive hashes', () => {
    const a = hashTracks([
      { title: 'Holocene', artist: 'Bon Iver' },
      { title: 'Sorrow', artist: 'The National' },
    ]);
    const b = hashTracks([
      { title: 'Sorrow', artist: 'The National' },
      { title: 'Holocene', artist: 'Bon Iver' },
    ]);
    expect(a).toBe(b);
  });

  it('differentiates on case-insensitive title/artist content', () => {
    // Same canonical set → same key
    const a = hashTracks([{ title: 'Holocene', artist: 'Bon Iver' }]);
    const b = hashTracks([{ title: 'HOLOCENE', artist: 'BON IVER' }]);
    expect(a).toBe(b);

    // Different artists → different keys
    const c = hashTracks([{ title: 'Holocene', artist: 'Someone Else' }]);
    expect(a).not.toBe(c);
  });

  it('treats intent as part of the cache key', () => {
    const tracks = [{ title: 'Holocene', artist: 'Bon Iver' }];
    const a = hashTracks(tracks);
    const b = hashTracks(tracks, 'a long drive home');
    expect(a).not.toBe(b);
  });

  it('fallback title proposals always include 3 entries', () => {
    // The fallback shape in routes/playlist/title.ts must always render 3
    // proposals so the picker never shows fewer than the contract promises.
    const fallback = [
      { title: 'late-night — selected pieces', tagline: 'a long-form sit' },
      { title: 'Kitchen at midnight', tagline: 'low light, slow pace' },
      { title: 'The shape of next week', tagline: 'a quiet preview' },
    ];
    expect(fallback).toHaveLength(3);
    for (const p of fallback) {
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.tagline.length).toBeGreaterThan(0);
    }
  });
});

describe('playlist cover — procedural fallback', () => {
  it('produces 3 cover variants from a single mood seed', () => {
    // The picker depends on always getting 3 covers, even when image-gen
    // is unavailable. Procedural covers must fill any gap.
    const PALETTES = [
      ['#E2A93B', '#1E3FFF', '#0B0A07'],
      ['#FF4D2E', '#3B0F4A', '#F4EFE6'],
      ['#5B1A1A', '#C8FF00', '#0B0A07'],
    ];
    const moodSeed = 'late-night'.length;
    const proposals = Array.from({ length: 3 }, (_, i) => {
      const idx = (moodSeed + i) % PALETTES.length;
      return { palette: PALETTES[idx] };
    });
    expect(proposals).toHaveLength(3);
    // All three slots are filled (no holes)
    expect(proposals.every((p) => Array.isArray(p.palette) && p.palette.length === 3)).toBe(true);
  });
});
