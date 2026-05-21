/**
 * useFederatedSearch — hits /api/search (federated IA + FMA + etree) and
 * returns SearchHit[] grouped by source.
 *
 * Debounced 300ms. Session cache keyed by (query + sourceFilter).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { explainApiBase } from './explain-api-base';

export type SearchSource = 'archive' | 'fma' | 'etree' | 'local' | 'radio';

export interface SearchHit {
  id: string;
  source: SearchSource;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  durationMs?: number;
  streamUrl: string;
  artworkUrl?: string;
  license: string;
  score: number;
  cc?: boolean;
  recordingType?: 'studio' | 'live' | 'mix';
}

export interface FederatedSearchState {
  query: string;
  loading: boolean;
  error: string | null;
  results: SearchHit[];
  sources: Record<SearchSource, number>;
  cached: boolean;
  latencyMs: number;
  timedOut?: SearchSource[];
}

// Session-level cache — cleared on tab close
const sessionCache = new Map<string, FederatedSearchState>();

function cacheKey(q: string, source: string): string {
  return `${q}::${source}`;
}

const EMPTY_SOURCES: Record<SearchSource, number> = {
  archive: 0,
  fma: 0,
  etree: 0,
  local: 0,
  radio: 0,
};

export function useFederatedSearch(
  query: string,
  options: { limit?: number; debounceMs?: number; source?: string } = {},
): FederatedSearchState {
  const limit = options.limit ?? 30;
  const debounceMs = options.debounceMs ?? 300;
  const source = options.source ?? 'all';

  const [state, setState] = useState<FederatedSearchState>(() => ({
    query,
    loading: false,
    error: null,
    results: [],
    sources: { ...EMPTY_SOURCES },
    cached: false,
    latencyMs: 0,
  }));

  const reqIdRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const runSearch = useCallback(
    async (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setState((s) => ({
          ...s,
          query: q,
          loading: false,
          results: [],
          sources: { ...EMPTY_SOURCES },
        }));
        return;
      }

      const key = cacheKey(trimmed, source);
      const hit = sessionCache.get(key);
      if (hit) {
        setState(hit);
        return;
      }

      const myId = ++reqIdRef.current;
      setState((s) => ({ ...s, query: q, loading: true, error: null }));

      const start = performance.now();

      try {
        const url = new URL(`${explainApiBase()}/search`, window.location.origin);
        url.searchParams.set('q', trimmed);
        url.searchParams.set('limit', String(limit));
        if (source !== 'all') url.searchParams.set('source', source);

        const res = await fetch(url.toString());
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as {
          query: string;
          results: SearchHit[];
          sources: Record<SearchSource, number>;
          cached: boolean;
          latencyMs: number;
          timedOut?: SearchSource[];
        };

        if (myId !== reqIdRef.current) return;

        const nextState: FederatedSearchState = {
          query: q,
          loading: false,
          error: null,
          results: data.results ?? [],
          sources: data.sources ?? { ...EMPTY_SOURCES },
          cached: data.cached,
          latencyMs: Math.round(performance.now() - start),
          timedOut: data.timedOut,
        };

        sessionCache.set(key, nextState);
        setState(nextState);
      } catch (err) {
        if (myId !== reqIdRef.current) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: err instanceof Error ? err.message : 'Search failed',
          latencyMs: Math.round(performance.now() - start),
        }));
      }
    },
    [limit, source],
  );

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => void runSearch(query), debounceMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [query, debounceMs, runSearch]);

  return useMemo(() => state, [state]);
}
