/**
 * API base URL for all Halftone Edge Function endpoints.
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
