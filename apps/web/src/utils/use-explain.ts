/**
 * useExplain hook — AI-1
 *
 * Fetches the causal chain for "why am I hearing this?" from the API.
 * Caches per (trackId, seedId) pair in module-level memory so a second
 * click on the same chip is instant. The API caches forever in KV, so
 * even the first call is fast on a warmed pair.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiFetchError, apiFetch } from './api-base';
import { explainApiBase } from './explain-api-base';

export interface CausalChain {
  seed: { id: string; title: string; artist: string } | null;
  similarity: number;
  cluster: string;
  novelty: number;
  noveltyReason: string;
  plain: string;
}

export interface ExplainState {
  chain: CausalChain | null;
  loading: boolean;
  error: string | null;
  cached: boolean;
}

// Module-level cache survives component remounts during a single session.
// Stored separately from the API/KV cache so it's instant on repeat opens
// of the same chip.
const memCache = new Map<string, CausalChain>();

function cacheKey(trackId: string, seedId: string | null): string {
  return `${trackId}::${seedId ?? ''}`;
}

export function useExplain(
  trackId: string | null,
  seedId: string | null = null,
): ExplainState & { refresh: () => void } {
  const [chain, setChain] = useState<CausalChain | null>(() =>
    trackId ? (memCache.get(cacheKey(trackId, seedId)) ?? null) : null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cached, setCached] = useState(false);

  // Track the in-flight request so we don't apply a stale response if
  // trackId/seedId change mid-fetch.
  const reqIdRef = useRef(0);

  const fetchExplain = useCallback(
    async (forceRefresh = false) => {
      if (!trackId) return;
      const key = cacheKey(trackId, seedId);
      if (!forceRefresh) {
        const hit = memCache.get(key);
        if (hit) {
          setChain(hit);
          setCached(true);
          setLoading(false);
          setError(null);
          return;
        }
      }

      const myReqId = ++reqIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const data = await apiFetch<{ chain: CausalChain; cached: boolean }>(
          `${explainApiBase()}/explain`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(seedId ? { trackId, seedId } : { trackId }),
          },
        );
        if (myReqId !== reqIdRef.current) return; // stale
        memCache.set(key, data.chain);
        setChain(data.chain);
        setCached(data.cached);
      } catch (err) {
        if (myReqId !== reqIdRef.current) return;
        // Soft-fail: keep any previously-shown chain; render a friendly
        // fallback so the panel never goes blank.
        const isDegraded = err instanceof ApiFetchError && err.degraded;
        setError(
          isDegraded
            ? 'AI is warming up — explanation will be ready soon'
            : err instanceof Error
              ? err.message
              : 'Could not load explanation',
        );
        if (!chain) {
          setChain({
            seed: null,
            similarity: 0,
            cluster: 'Your library',
            novelty: 0,
            noveltyReason: 'Pulled from what you usually play',
            plain: isDegraded
              ? 'AI is warming up — try again in a moment.'
              : "Couldn't reach the explainer right now — try again in a moment.",
          });
        }
      } finally {
        if (myReqId === reqIdRef.current) setLoading(false);
      }
    },
    // chain intentionally omitted: we only read it for the offline fallback,
    // and including it would re-fire the effect every time chain changes.
    [trackId, seedId],
  );

  useEffect(() => {
    if (!trackId) return;
    void fetchExplain(false);
  }, [trackId, fetchExplain]);

  return { chain, loading, error, cached, refresh: () => void fetchExplain(true) };
}
