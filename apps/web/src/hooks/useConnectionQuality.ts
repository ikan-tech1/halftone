import { useEffect, useReducer } from 'react';
import { usePlayerStore } from '../stores/playerStore';

export type ConnectionQuality = 'excellent' | 'good' | 'poor' | 'buffering' | 'idle' | 'error';

interface ConnectionQualityState {
  quality: ConnectionQuality;
  /** Connect latency in milliseconds (set on successful play). */
  latencyMs: number | null;
  /** Buffering events seen since the current play started. */
  stallCount: number;
}

interface MetricsState {
  stationId: string | null;
  startedAt: number | null;
  latencyMs: number | null;
  stallCount: number;
  wasBuffering: boolean;
}

type MetricsAction =
  | { type: 'reset'; stationId: string | null; isBuffering: boolean }
  | { type: 'play'; now: number }
  | { type: 'stall' }
  | { type: 'buffer-ended' };

const INITIAL_METRICS: MetricsState = {
  stationId: null,
  startedAt: null,
  latencyMs: null,
  stallCount: 0,
  wasBuffering: false,
};

function metricsReducer(state: MetricsState, action: MetricsAction): MetricsState {
  switch (action.type) {
    case 'reset':
      return {
        stationId: action.stationId,
        startedAt: action.stationId ? Date.now() : null,
        latencyMs: null,
        stallCount: 0,
        wasBuffering: action.isBuffering,
      };
    case 'play':
      if (state.latencyMs !== null || !state.startedAt) return state;
      return { ...state, latencyMs: Math.max(0, action.now - state.startedAt) };
    case 'stall':
      if (state.wasBuffering || state.latencyMs === null) return state;
      return { ...state, stallCount: state.stallCount + 1, wasBuffering: true };
    case 'buffer-ended':
      if (!state.wasBuffering) return state;
      return { ...state, wasBuffering: false };
  }
}

/**
 * Tracks the active station's connection quality. Latency is measured from
 * setStation() to the first onplay event (best-effort via the buffering
 * transition). Quality tiers blend that latency with bitrate and recent stall
 * count.
 */
export function useConnectionQuality(): ConnectionQualityState {
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const lastError = usePlayerStore((s) => s.lastError);
  const [metrics, dispatch] = useReducer(metricsReducer, INITIAL_METRICS);

  // Reset metrics whenever the station changes.
  useEffect(() => {
    dispatch({ type: 'reset', stationId: station?.id ?? null, isBuffering });
    // Intentional: only reset when station id changes, not on buffering flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station?.id]);

  // First successful play -> compute latency.
  useEffect(() => {
    if (isPlaying && !isBuffering) {
      dispatch({ type: 'play', now: Date.now() });
    }
  }, [isPlaying, isBuffering]);

  // Each new buffering event after first play is a stall.
  useEffect(() => {
    if (isBuffering) dispatch({ type: 'stall' });
    else dispatch({ type: 'buffer-ended' });
  }, [isBuffering]);

  const { latencyMs, stallCount } = metrics;

  if (lastError) return { quality: 'error', latencyMs, stallCount };
  if (!station) return { quality: 'idle', latencyMs, stallCount };
  if (isBuffering) return { quality: 'buffering', latencyMs, stallCount };
  if (!isPlaying) return { quality: 'idle', latencyMs, stallCount };

  const bitrate = station.bitrate;
  if (latencyMs !== null && latencyMs < 1500 && stallCount === 0 && bitrate >= 192) {
    return { quality: 'excellent', latencyMs, stallCount };
  }
  if (latencyMs !== null && latencyMs < 4000 && stallCount < 2) {
    return { quality: 'good', latencyMs, stallCount };
  }
  return { quality: 'poor', latencyMs, stallCount };
}
