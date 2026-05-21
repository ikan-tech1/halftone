/**
 * Resolves the API base URL for AI feature endpoints (explain, playlist title,
 * playlist cover, NL search).
 *
 * Priority:
 *   1. import.meta.env.VITE_HALFTONE_API_URL (set in deploys)
 *   2. window.__HALFTONE_API__ (runtime override for tests)
 *   3. '/api' — same-origin fallback for the dev server / Vercel rewrites
 */

interface RuntimeOverride {
  __HALFTONE_API__?: string;
}

export function explainApiBase(): string {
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
  return '/api';
}
