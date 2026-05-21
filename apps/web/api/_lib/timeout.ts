/**
 * Timeout utilities for Vercel Edge Functions.
 *
 * Vercel imposes a 25s wall-clock limit on Edge Function invocations.
 * Every async call MUST be wrapped in withTimeout() with an explicit budget
 * so we return a clean JSON error rather than hitting the wall and getting
 * an HTML FUNCTION_INVOCATION_TIMEOUT response.
 *
 * Budget guidelines (must sum to < 22s total per route):
 *   DB queries    : 4 000 ms
 *   OpenRouter LLM: 15 000 ms
 *   External APIs : 6 000 ms
 *   Total route   : 22 000 ms  (3s buffer below Vercel's 25s wall)
 */

// ---------------------------------------------------------------------------
// Budgets — import these constants everywhere instead of magic numbers
// ---------------------------------------------------------------------------

/** Total route budget — hard ceiling; return 504 if breached. */
export const BUDGET_TOTAL_MS = 22_000;
/** Budget for a single DB query. */
export const BUDGET_DB_MS = 4_000;
/** Budget for a single OpenRouter / LLM call. */
export const BUDGET_LLM_MS = 15_000;
/** Budget for external API calls (LRCLIB, Bandsintown, etc.). */
export const BUDGET_EXTERNAL_MS = 6_000;

// ---------------------------------------------------------------------------
// withTimeout — race a promise against a timer
// ---------------------------------------------------------------------------

/**
 * Race `promise` against a timer of `ms` milliseconds.
 *
 * - When `fallback` is provided: resolves with `fallback` on timeout (degraded mode).
 * - When `fallback` is omitted: rejects with a TimeoutError on timeout.
 *
 * @example
 * // Degrade gracefully — return null instead of hanging
 * const data = await withTimeout(fetchSomething(), BUDGET_EXTERNAL_MS, null);
 *
 * @example
 * // Let the outer catch handle the error
 * const text = await withTimeout(callOwl(opts), BUDGET_LLM_MS);
 */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T>;
export function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T>;
export function withTimeout<T>(promise: Promise<T>, ms: number, fallback?: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve, reject) =>
      setTimeout(() => {
        if (fallback !== undefined) {
          resolve(fallback);
        } else {
          const err = new Error(`Timeout after ${ms}ms`);
          err.name = 'TimeoutError';
          reject(err);
        }
      }, ms),
    ),
  ]);
}

// ---------------------------------------------------------------------------
// withDeadline — structured result type (no exceptions)
// ---------------------------------------------------------------------------

type DeadlineResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: 'timeout' | 'abort' | string };

/**
 * Like withTimeout but returns a result object instead of throwing.
 * Accepts an optional AbortSignal for cooperative cancellation.
 *
 * @example
 * const result = await withDeadline(fetchSomething(), BUDGET_EXTERNAL_MS, signal);
 * if (!result.ok) return errorResponse('Service unavailable', 503);
 * const data = result.value;
 */
export async function withDeadline<T>(
  promise: Promise<T>,
  ms: number,
  signal?: AbortSignal,
): Promise<DeadlineResult<T>> {
  if (signal?.aborted) return { ok: false, reason: 'abort' };

  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timerPromise = new Promise<DeadlineResult<T>>((resolve) => {
    timeoutId = setTimeout(() => resolve({ ok: false, reason: 'timeout' }), ms);
  });

  // Abort signal listener
  let abortResolve: ((v: DeadlineResult<T>) => void) | undefined;
  const abortPromise = signal
    ? new Promise<DeadlineResult<T>>((resolve) => {
        abortResolve = resolve;
        signal.addEventListener('abort', () => resolve({ ok: false, reason: 'abort' }), {
          once: true,
        });
      })
    : null;

  const workPromise = promise.then(
    (value): DeadlineResult<T> => ({ ok: true, value }),
    (err: unknown): DeadlineResult<T> => ({
      ok: false,
      reason: err instanceof Error ? err.message : String(err),
    }),
  );

  const races: Array<Promise<DeadlineResult<T>>> = [workPromise, timerPromise];
  if (abortPromise) races.push(abortPromise);

  const result = await Promise.race(races);

  // Cleanup
  clearTimeout(timeoutId);
  if (abortResolve && signal) {
    // AbortSignal.removeEventListener expects (string, EventListener) — we cast
    // through unknown since tsconfig targets Node types (no DOM lib).
    // biome-ignore lint/suspicious/noExplicitAny: DOM/Node compat cast
    signal.removeEventListener('abort', abortResolve as unknown as any);
  }

  return result;
}
