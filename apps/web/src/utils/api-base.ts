/**
 * API base URL and fetch utilities for all Halftone Edge Function endpoints.
 *
 * Priority:
 *   1. VITE_HALFTONE_API_URL env var (set in Vercel deployments)
 *   2. window.__HALFTONE_API__ runtime override (tests)
 *   3. '' (empty string) — same-origin relative URLs → /api/*
 *
 * Usage: `fetch(`${API_BASE}/explain`, ...)`
 * → In production: `fetch('/api/explain', ...)`
 * → In tests with override: `fetch('http://localhost:1234/api/explain', ...)`
 */

interface RuntimeOverride {
  __HALFTONE_API__?: string;
}

export function getApiBase(): string {
  const envBase = import.meta.env?.VITE_HALFTONE_API_URL;
  if (typeof envBase === 'string' && envBase.length > 0) {
    return envBase.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const override = (window as unknown as RuntimeOverride).__HALFTONE_API__;
    if (typeof override === 'string' && override.length > 0) {
      return override.replace(/\/+$/, '');
    }
  }
  return '';
}

/**
 * Same-origin relative API base — always returns '' for Vercel Edge Functions
 * so fetch('/api/explain') works without any base URL prefix.
 *
 * Exported as a constant for static analysis; the runtime value is computed once.
 */
export const API_BASE = '';

// ---------------------------------------------------------------------------
// apiFetch — hardened fetch for all Halftone API routes
// ---------------------------------------------------------------------------

/** Error thrown when an API call fails after all retries. */
export class ApiFetchError extends Error {
  public readonly status: number;
  public readonly degraded: boolean;
  public readonly code: string;

  constructor(message: string, status: number, code = 'INTERNAL', degraded = false) {
    super(message);
    this.name = 'ApiFetchError';
    this.status = status;
    this.degraded = degraded;
    this.code = code;
  }
}

export interface ApiFetchOptions extends RequestInit {
  /**
   * Retry on 502/503 with exponential backoff (default: 2 retries).
   * Set to 0 to disable.
   */
  maxRetries?: number;
  /**
   * AbortSignal for cooperative cancellation (e.g. from useEffect cleanup).
   * apiFetch attaches its own abort controller internally; the external signal
   * is chained so that either can cancel the request.
   */
  signal?: AbortSignal;
}

const RETRYABLE_STATUSES = new Set([502, 503]);
const BASE_RETRY_DELAY_MS = 300;

/**
 * Fetch a Halftone API endpoint with:
 *   - HTML-response detection (converts Vercel error pages to ApiFetchError)
 *   - Auto-retry with exponential backoff on 502/503 (max 2 retries by default)
 *   - Cooperative cancellation via AbortSignal
 *
 * @example
 * const data = await apiFetch<SearchResponse>('/api/search?q=ambient');
 *
 * @example
 * // In a useEffect, cancel when the component unmounts:
 * const controller = new AbortController();
 * apiFetch('/api/explain', { signal: controller.signal, method: 'POST', ... });
 * return () => controller.abort();
 */
export async function apiFetch<T>(path: string, init: ApiFetchOptions = {}): Promise<T> {
  const { maxRetries = 2, signal: externalSignal, ...fetchInit } = init;

  const url = `${getApiBase()}${path}`;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    // Check external abort before each attempt
    if (externalSignal?.aborted) {
      throw new DOMException('Request aborted by caller', 'AbortError');
    }

    // Internal controller so we can cancel on unmount from the external signal
    const internalController = new AbortController();
    const externalAbortHandler = () => internalController.abort();
    externalSignal?.addEventListener('abort', externalAbortHandler, { once: true });

    try {
      const resp = await fetch(url, {
        ...fetchInit,
        signal: internalController.signal,
      });

      // Detect HTML error pages (Vercel's FUNCTION_INVOCATION_TIMEOUT, 5xx fallback pages)
      const contentType = resp.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        const text = await resp.text().catch(() => '');
        const preview = text.slice(0, 120).replace(/\s+/g, ' ');
        throw new ApiFetchError(
          `API returned non-JSON response (${resp.status}): ${preview}`,
          resp.status,
          'INTERNAL',
          false,
        );
      }

      // Retry on gateway errors
      if (RETRYABLE_STATUSES.has(resp.status) && attempt < maxRetries) {
        const delay = BASE_RETRY_DELAY_MS * 2 ** attempt;
        lastError = new ApiFetchError(`HTTP ${resp.status}`, resp.status, 'INTERNAL');
        await sleep(delay, externalSignal);
        continue;
      }

      const json = (await resp.json()) as unknown;

      if (!resp.ok) {
        // API returned a structured error envelope
        const apiErr = json as { error?: string; code?: string; degraded?: boolean };
        throw new ApiFetchError(
          apiErr.error ?? `HTTP ${resp.status}`,
          resp.status,
          apiErr.code ?? 'INTERNAL',
          apiErr.degraded ?? false,
        );
      }

      return json as T;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err; // Don't retry on abort
      }
      if (err instanceof ApiFetchError) {
        lastError = err;
        if (!RETRYABLE_STATUSES.has(err.status)) throw err; // Don't retry 4xx or 5xx non-retryable
        if (attempt >= maxRetries) throw err;
        const delay = BASE_RETRY_DELAY_MS * 2 ** attempt;
        await sleep(delay, externalSignal);
      } else {
        throw err;
      }
    } finally {
      externalSignal?.removeEventListener('abort', externalAbortHandler);
    }
  }

  // Unreachable but TypeScript needs it
  throw lastError ?? new ApiFetchError('Fetch failed', 500);
}

/** Sleep for `ms` ms, cancellable via AbortSignal. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}
