/**
 * Standard API response envelope for all Halftone Edge Functions.
 *
 * Every route MUST return one of these shapes.  The client-side `apiFetch`
 * utility understands both the ok and error arms and surfaces them to the UI.
 *
 * Error codes:
 *   TIMEOUT   — a sub-call or the total route budget was exceeded
 *   DEGRADED  — a dependency is unavailable; response is partial/empty
 *   INVALID   — bad request (validation failure, missing params)
 *   INTERNAL  — unexpected server error
 */

export type ApiErrorCode = 'TIMEOUT' | 'DEGRADED' | 'INVALID' | 'INTERNAL';

export type ApiResponse<T> =
  | { ok: true; data: T; cached?: boolean; degraded?: boolean }
  | {
      ok: false;
      error: string;
      code: ApiErrorCode;
      /** True when the response is partial/empty but usable (degrade gracefully) */
      degraded?: boolean;
    };

/**
 * Build a successful envelope.
 *
 * @example
 * return okResponse({ results: [], intent: 'literal' });
 */
export function okResponse<T>(
  data: T,
  opts: { cached?: boolean; degraded?: boolean } = {},
): Response {
  const body: ApiResponse<T> = { ok: true, data, ...opts };
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

/**
 * Build an error envelope.  Always returns `application/json` — never HTML.
 *
 * @example
 * return errResponse('AI temporarily unavailable', 'TIMEOUT', 504);
 */
export function errResponse(
  message: string,
  code: ApiErrorCode,
  status = 500,
  opts: { degraded?: boolean } = {},
): Response {
  const body: ApiResponse<never> = {
    ok: false,
    error: message,
    code,
    ...opts,
  };
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
