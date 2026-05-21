/**
 * AI-2 — natural-language search heuristic + cache tests.
 *
 * Verifies the detectNLQuery heuristic that gates whether a query gets
 * routed to semantic (CLAP) retrieval in addition to Meilisearch.
 */

import { describe, expect, it } from 'vitest';
import { detectNLQuery } from '../use-nl-search';

describe('detectNLQuery — AI-2 routing heuristic', () => {
  it('treats short literal queries as not-NL', () => {
    expect(detectNLQuery('radiohead')).toBe(false);
    expect(detectNLQuery('kid a')).toBe(false);
    expect(detectNLQuery('motion picture soundtrack')).toBe(false);
  });

  it('flags vibe-keyword queries as NL', () => {
    expect(detectNLQuery('something like Nala Sinephro but faster')).toBe(true);
    expect(detectNLQuery('that whistling song from a 2017 commercial')).toBe(true);
    expect(detectNLQuery('reminds me of a rainy sunday')).toBe(true);
    expect(detectNLQuery('similar to Holocene')).toBe(true);
  });

  it('flags long sentences as NL even without keywords', () => {
    expect(detectNLQuery('this one piano track I heard in a coffee shop yesterday')).toBe(true);
  });

  it('ignores whitespace and empty strings', () => {
    expect(detectNLQuery('')).toBe(false);
    expect(detectNLQuery('   ')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(detectNLQuery('SIMILAR TO Holocene')).toBe(true);
    expect(detectNLQuery('That Song')).toBe(true);
  });
});
