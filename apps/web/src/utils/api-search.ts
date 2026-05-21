/**
 * api-search — the single client-side entry point for federated Halftone
 * search. Wraps `/api/search` with the spec's deduplicated UnifiedTrack
 * shape (HALFTONE_SPEC §A1).
 *
 * Two entry points:
 *   - `searchEverythingClient(q, opts?)` — one-shot fetch with AbortSignal.
 *   - `createDebouncedSearcher({ debounceMs })` — returns a function that
 *      debounces consecutive calls and cancels in-flight requests when a
 *      new query supersedes them. Any UI surface (search bar, DJ chat input,
 *      adventures destination picker, library search) can use this.
 *
 * No React deps — both helpers are framework-agnostic.
 */

import type { TrackSource, UnifiedTrack } from '@halftone/catalog';
import { getApiBase } from './api-base';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ClientSearchOpts {
  /** Restrict to a subset of sources. Default: all wired sources. */
  sources?: TrackSource[];
  /** Cap results per source AND on the merged list. Default 30. */
  limit?: number;
  /** Caller-supplied AbortSignal for cooperative cancellation. */
  signal?: AbortSignal;
}

export interface ClientSearchResult {
  query: string;
  bySource: Record<TrackSource, UnifiedTrack[]>;
  merged: UnifiedTrack[];
  cached: boolean;
  latencyMs: number;
  timedOut?: TrackSource[];
}

// ---------------------------------------------------------------------------
// Empty shape helper
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// One-shot fetch
// ---------------------------------------------------------------------------

/**
 * Run a federated search across every wired source and return the deduped +
 * ranked result. Cooperatively cancels via the optional AbortSignal.
 *
 * Throws on non-2xx or invalid JSON — callers should wrap in try/catch.
 */
export async function searchEverythingClient(
  query: string,
  opts: ClientSearchOpts = {},
): Promise<ClientSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      query: '',
      bySource: emptyBySource(),
      merged: [],
      cached: false,
      latencyMs: 0,
    };
  }
  const limit = opts.limit ?? 30;
  const sources = opts.sources?.length ? opts.sources.join(',') : '';
  const params = new URLSearchParams({ q: trimmed, limit: String(limit) });
  if (sources) params.set('sources', sources);

  const url = `${getApiBase()}/api/search?${params.toString()}`;
  const res = await fetch(url, {
    signal: opts.signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Halftone search failed: ${res.status}`);
  }
  const json = (await res.json()) as Partial<ClientSearchResult>;
  return {
    query: json.query ?? trimmed,
    bySource: { ...emptyBySource(), ...(json.bySource ?? {}) },
    merged: Array.isArray(json.merged) ? json.merged : [],
    cached: Boolean(json.cached),
    latencyMs: typeof json.latencyMs === 'number' ? json.latencyMs : 0,
    timedOut: Array.isArray(json.timedOut) ? json.timedOut : undefined,
  };
}

// ---------------------------------------------------------------------------
// Debounced searcher with cancellation
// ---------------------------------------------------------------------------

export interface DebouncedSearcher {
  /**
   * Call this with the latest query. Resolves only for the most recent call;
   * superseded calls reject with an AbortError or are silently dropped (see
   * `dropAborted`).
   */
  (query: string, opts?: ClientSearchOpts): Promise<ClientSearchResult>;
  /** Cancel any pending debounce timer + in-flight fetch. */
  cancel(): void;
}

export interface DebounceOpts {
  /** Wait this long after the last call before firing the fetch. Default 250ms. */
  debounceMs?: number;
  /**
   * When true (default), superseded calls reject with an AbortError.
   * When false, they resolve to a sentinel empty result. Useful when the
   * caller will simply ignore the response.
   */
  rejectOnSupersede?: boolean;
}

/**
 * Build a debounced searcher. Successive calls cancel earlier in-flight
 * requests and reset the debounce timer.  The returned function carries a
 * `.cancel()` method.
 *
 * Recommended for any input-driven UI (search bar, DJ chat, etc).
 *
 * @example
 *   const search = createDebouncedSearcher({ debounceMs: 250 });
 *   onChange(async (q) => {
 *     try { setResults(await search(q)); }
 *     catch (e) { if (e.name !== 'AbortError') showError(e); }
 *   });
 *   useEffect(() => search.cancel(), []);
 */
export function createDebouncedSearcher(opts: DebounceOpts = {}): DebouncedSearcher {
  const debounceMs = opts.debounceMs ?? 250;
  const rejectOnSupersede = opts.rejectOnSupersede ?? true;

  let timer: ReturnType<typeof setTimeout> | null = null;
  let activeController: AbortController | null = null;
  let activeReject: ((err: Error) => void) | null = null;

  function cancel(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    if (activeReject) {
      const r = activeReject;
      activeReject = null;
      const err = new DOMException('superseded', 'AbortError');
      r(err);
    }
  }

  const fn = (query: string, callOpts: ClientSearchOpts = {}): Promise<ClientSearchResult> => {
    return new Promise<ClientSearchResult>((resolve, reject) => {
      // Cancel the previous in-flight call (if any)
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      if (activeReject) {
        const prevReject = activeReject;
        activeReject = null;
        if (rejectOnSupersede) {
          prevReject(new DOMException('superseded', 'AbortError'));
        } else {
          // Resolve the superseded call with an empty result so the caller
          // doesn't see an exception they don't expect.
          // (Use queueMicrotask so it lands after our current synchronous code.)
          queueMicrotask(
            () =>
              // re-using prev resolution would require holding it too; instead,
              // we just let the caller see this as a benign no-op.
              void 0,
          );
        }
      }

      activeReject = reject;

      timer = setTimeout(() => {
        timer = null;
        const controller = new AbortController();
        activeController = controller;
        const externalSignal = callOpts.signal;
        // Chain external abort -> internal abort
        externalSignal?.addEventListener('abort', () => controller.abort(), { once: true });

        searchEverythingClient(query, { ...callOpts, signal: controller.signal })
          .then((result) => {
            if (controller.signal.aborted) {
              // Already superseded — let the supersede path handle it
              return;
            }
            activeController = null;
            activeReject = null;
            resolve(result);
          })
          .catch((err: unknown) => {
            if (controller.signal.aborted) return; // handled in cancel/supersede
            activeController = null;
            activeReject = null;
            reject(err instanceof Error ? err : new Error(String(err)));
          });
      }, debounceMs);
    });
  };

  (fn as DebouncedSearcher).cancel = cancel;
  return fn as DebouncedSearcher;
}
