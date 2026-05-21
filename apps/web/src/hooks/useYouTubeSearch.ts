/**
 * useYouTubeSearch — fetches YouTube search results from /api/youtube/search
 * with debounce and session-level LRU caching.
 *
 * Returns a stable array of YouTubeHit objects. Callers convert these into
 * CatalogTrack objects (source: 'youtube') before passing to playTrack.
 */

import { useEffect, useRef, useState } from 'react';
import { getApiBase } from '../utils/api-base';

export interface YouTubeHit {
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnailUrl: string;
  viewCount: string;
}

interface State {
  hits: YouTubeHit[];
  loading: boolean;
  error: string | null;
  source: 'youtube' | 'invidious' | null;
}

const DEBOUNCE_MS = 600;
const cache = new Map<string, YouTubeHit[]>();

export function useYouTubeSearch(query: string, enabled: boolean): State {
  const [state, setState] = useState<State>({
    hits: [],
    loading: false,
    error: null,
    source: null,
  });
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const q = query.trim();

    if (!enabled || q.length < 2) {
      setState({ hits: [], loading: false, error: null, source: null });
      return;
    }

    // Immediate cache hit
    const cached = cache.get(q);
    if (cached) {
      setState({ hits: cached, loading: false, error: null, source: 'youtube' });
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));

    // Cancel previous request + debounce timer
    abortRef.current?.abort();
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      const controller = new AbortController();
      abortRef.current = controller;

      const url = `${getApiBase()}/api/youtube/search?q=${encodeURIComponent(q)}&limit=20`;
      fetch(url, { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw new Error(`YouTube search failed: ${r.status}`);
          return r.json() as Promise<{
            hits: YouTubeHit[];
            source: 'youtube' | 'invidious';
          }>;
        })
        .then((data) => {
          const hits = data.hits ?? [];
          cache.set(q, hits);
          setState({ hits, loading: false, error: null, source: data.source ?? 'youtube' });
        })
        .catch((err: Error) => {
          if (err.name === 'AbortError') return;
          setState({ hits: [], loading: false, error: err.message, source: null });
        });
    }, DEBOUNCE_MS);

    return () => {
      abortRef.current?.abort();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, enabled]);

  return state;
}
