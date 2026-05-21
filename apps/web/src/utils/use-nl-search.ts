/**
 * useNLSearch — AI-2 natural-language / semantic search hook
 *
 * VISION §"The wedge" + design ethos #3 ("AI is a verb, not a tab"):
 *   The /search bar accepts both literal queries and prompts.
 *
 * Strategy:
 *   1. Heuristic NL-detection on the query (e.g. "something like X", "that
 *      whistling song from a 2017 commercial")
 *   2. Debounce 200ms before firing — typing should never spam the API
 *   3. Call GET /search?q=... which already does intent classification +
 *      CLAP semantic retrieval on the server when intent != 'literal'
 *   4. Surface the intent (literal | vibe | artist | discovery) plus the
 *      isVibeMatch flag per row so the UI can split into "Literal" /
 *      "Semantic" tabs.
 *
 * Local cache: keyed by (query, limit) for the session — repeat searches
 * (e.g. tab switches) are instant.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { explainApiBase } from './explain-api-base';

export interface NLSearchResult {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  providerId: string;
  score: number;
  isVibeMatch?: boolean;
}

export type SearchIntent = 'literal' | 'vibe' | 'artist' | 'discovery';

export interface NLSearchState {
  query: string;
  isNL: boolean;
  loading: boolean;
  error: string | null;
  intent: SearchIntent;
  literalResults: NLSearchResult[];
  semanticResults: NLSearchResult[];
  cached: boolean;
  latencyMs: number;
}

// Words that bias the heuristic toward "this is a vibe query, not an exact
// title search". Kept generous on purpose — false positives just trigger the
// semantic tab; they don't change the literal tab content.
const NL_KEYWORDS = [
  'like',
  'similar',
  'sounds',
  'sound like',
  'feel',
  'feels',
  'feeling',
  'something',
  'vibe',
  'mood',
  'that song',
  'that whistling',
  'commercial',
  'movie',
  'used in',
  'from a',
  'remember',
  'reminds',
  'about',
];

export function detectNLQuery(q: string): boolean {
  const lower = q.toLowerCase().trim();
  if (!lower) return false;
  // Long natural-language sentences (>4 words) almost always qualify
  const wordCount = lower.split(/\s+/).length;
  if (wordCount >= 6) return true;
  return NL_KEYWORDS.some((kw) => lower.includes(kw));
}

// Module-level cache survives remounts; cleared when the tab closes
const sessionCache = new Map<string, NLSearchState>();

function cacheKey(query: string, limit: number): string {
  return `${query}::${limit}`;
}

export function useNLSearch(
  query: string,
  options: { limit?: number; debounceMs?: number } = {},
): NLSearchState {
  const limit = options.limit ?? 20;
  const debounceMs = options.debounceMs ?? 200;

  const [state, setState] = useState<NLSearchState>(() => ({
    query,
    isNL: detectNLQuery(query),
    loading: false,
    error: null,
    intent: 'literal',
    literalResults: [],
    semanticResults: [],
    cached: false,
    latencyMs: 0,
  }));

  const reqIdRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  const runSearch = useCallback(
    async (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setState((s) => ({
          ...s,
          query: q,
          isNL: false,
          loading: false,
          literalResults: [],
          semanticResults: [],
          intent: 'literal',
        }));
        return;
      }

      // Cache hit?
      const key = cacheKey(trimmed, limit);
      const hit = sessionCache.get(key);
      if (hit) {
        setState(hit);
        return;
      }

      const myReqId = ++reqIdRef.current;
      setState((s) => ({
        ...s,
        query: q,
        isNL: detectNLQuery(q),
        loading: true,
        error: null,
      }));

      const start = performance.now();
      try {
        const url = new URL(`${explainApiBase()}/search`, window.location.origin);
        url.searchParams.set('q', trimmed);
        url.searchParams.set('limit', String(limit));

        const resp = await fetch(url.toString());
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const data = (await resp.json()) as {
          query: string;
          intent: SearchIntent;
          results: NLSearchResult[];
          cached: boolean;
          latencyMs: number;
        };
        if (myReqId !== reqIdRef.current) return; // stale

        const literal: NLSearchResult[] = [];
        const semantic: NLSearchResult[] = [];
        for (const r of data.results) {
          if (r.isVibeMatch) {
            semantic.push(r);
          } else {
            literal.push(r);
          }
        }

        const nextState: NLSearchState = {
          query: q,
          isNL: detectNLQuery(q) || data.intent !== 'literal',
          loading: false,
          error: null,
          intent: data.intent,
          literalResults: literal,
          semanticResults: semantic,
          cached: data.cached,
          latencyMs: Math.round(performance.now() - start),
        };
        sessionCache.set(key, nextState);
        setState(nextState);
      } catch (err) {
        if (myReqId !== reqIdRef.current) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: err instanceof Error ? err.message : 'Search failed',
          latencyMs: Math.round(performance.now() - start),
        }));
      }
    },
    [limit],
  );

  // Debounced fire-on-change
  useEffect(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      void runSearch(query);
    }, debounceMs);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [query, debounceMs, runSearch]);

  return useMemo(() => state, [state]);
}
