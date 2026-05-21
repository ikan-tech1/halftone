/**
 * useNLSearch — AI-2 natural-language / semantic search hook.
 *
 * Now backed by the federated unified `/api/search` route (HALFTONE_SPEC §A1).
 * The hook accepts a literal or natural-language query and returns:
 *   - merged       : deduped + ranked UnifiedTrack[] across all sources
 *   - bySource     : per-source Track buckets (YouTube, IA, Jamendo, Local)
 *   - intent       : 'literal' | 'vibe' | 'artist' | 'discovery' (heuristic)
 *   - isNL         : true when the query reads as a natural-language prompt
 *
 * Strategy:
 *   1. Heuristic NL-detection on the query.
 *   2. Debounce 200ms before firing.
 *   3. Call GET /search?q=... → unified shape.
 *   4. Split into literal vs vibe rows by intent.
 *
 * Session cache: keyed by (query, limit) — repeat searches are instant.
 */

import type { TrackSource, UnifiedTrack } from '@halftone/catalog';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type ClientSearchResult, searchEverythingClient } from './api-search';

export type SearchIntent = 'literal' | 'vibe' | 'artist' | 'discovery';

/**
 * Legacy row shape — preserved for surfaces that already render against it.
 * Built from a UnifiedTrack per row so we don't break consumers mid-Wave.
 */
export interface NLSearchResult {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  providerId: TrackSource;
  score: number;
  isVibeMatch?: boolean;
}

export interface NLSearchState {
  query: string;
  isNL: boolean;
  loading: boolean;
  error: string | null;
  intent: SearchIntent;
  /** Deduped + ranked tracks across all sources. */
  merged: UnifiedTrack[];
  /** Per-source buckets in the unified shape. */
  bySource: Record<TrackSource, UnifiedTrack[]>;
  /** Convenience: merged mapped to the legacy NLSearchResult shape. */
  literalResults: NLSearchResult[];
  /** Convenience: vibe-tagged matches (intent != 'literal'). */
  semanticResults: NLSearchResult[];
  cached: boolean;
  latencyMs: number;
  /** True when the API is running in degraded mode (catalog not yet indexed). */
  degraded: boolean;
}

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
  const wordCount = lower.split(/\s+/).length;
  if (wordCount >= 6) return true;
  return NL_KEYWORDS.some((kw) => lower.includes(kw));
}

function emptyBySource(): Record<TrackSource, UnifiedTrack[]> {
  return {
    youtube: [],
    archive: [],
    jamendo: [],
    local: [],
    apple: [],
    'spotify-readonly': [],
    radio: [],
  };
}

function toRow(track: UnifiedTrack, vibe: boolean, score: number): NLSearchResult {
  return {
    id: track.id,
    title: track.title,
    artist: track.artist,
    album: track.album,
    artworkUrl: track.artworkUrl,
    providerId: track.source,
    score,
    isVibeMatch: vibe || undefined,
  };
}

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
    merged: [],
    bySource: emptyBySource(),
    literalResults: [],
    semanticResults: [],
    cached: false,
    latencyMs: 0,
    degraded: false,
  }));

  const reqIdRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runSearch = useCallback(
    async (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setState((s) => ({
          ...s,
          query: q,
          isNL: false,
          loading: false,
          merged: [],
          bySource: emptyBySource(),
          literalResults: [],
          semanticResults: [],
          intent: 'literal',
          degraded: false,
        }));
        return;
      }

      const key = cacheKey(trimmed, limit);
      const hit = sessionCache.get(key);
      if (hit) {
        setState(hit);
        return;
      }

      const myReqId = ++reqIdRef.current;
      // Cancel any in-flight request from the previous keystroke
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState((s) => ({
        ...s,
        query: q,
        isNL: detectNLQuery(q),
        loading: true,
        error: null,
      }));

      const start = performance.now();
      try {
        const data: ClientSearchResult = await searchEverythingClient(trimmed, {
          limit,
          signal: controller.signal,
        });
        if (myReqId !== reqIdRef.current) return;

        const intent: SearchIntent = detectNLQuery(q) ? 'vibe' : 'literal';
        const isVibe = intent !== 'literal';
        const rows = data.merged.map((t, i) => toRow(t, isVibe, 1 - Math.min(0.95, i * 0.04)));

        const nextState: NLSearchState = {
          query: q,
          isNL: isVibe,
          loading: false,
          error: null,
          intent,
          merged: data.merged,
          bySource: data.bySource,
          literalResults: isVibe ? [] : rows,
          semanticResults: isVibe ? rows : [],
          cached: data.cached,
          latencyMs: Math.round(performance.now() - start),
          degraded: false,
        };
        sessionCache.set(key, nextState);
        setState(nextState);
      } catch (err) {
        if (myReqId !== reqIdRef.current) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setState((s) => ({
          ...s,
          loading: false,
          error: err instanceof Error ? err.message : 'Search failed',
          degraded: false,
          latencyMs: Math.round(performance.now() - start),
        }));
      }
    },
    [limit],
  );

  useEffect(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      void runSearch(query);
    }, debounceMs);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [query, debounceMs, runSearch]);

  // Cancel any in-flight request when the hook unmounts.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return useMemo(() => state, [state]);
}
