/**
 * Typed environment for Vercel Edge Functions.
 *
 * All routes import from here — never read process.env.X directly.
 * This centralises validation and makes missing-env bugs loud at runtime
 * rather than silent.
 *
 * Required:
 *   OPENROUTER_API_KEY — set as a Vercel env var; key from openrouter.ai
 *
 * Optional (routes degrade gracefully when absent):
 *   OPENROUTER_BASE_URL — defaults to https://openrouter.ai/api/v1
 *   DATABASE_URL        — Postgres (neon.tech); routes return { degraded: true } without it
 *   ELEVENLABS_API_KEY  — DJ TTS audio; falls back to browser TTS without it
 *   MEILISEARCH_URL     — NL search literal tier; omit for vibe-only search
 *   MEILISEARCH_KEY     — Meilisearch API key
 *   MODAL_API_URL       — CLAP embedding endpoint; omit to skip vibe search
 *   MODAL_API_TOKEN     — Modal API token
 *   BANDSINTOWN_API_KEY — Concert radar; omit for stub response
 *   OPENROUTER_IMAGE_MODEL — Image-gen model for playlist covers (e.g. black-forest-labs/flux-1-schnell)
 *   LRCLIB_URL          — Lyrics fallback API
 */

export interface Env {
  // Required
  OPENROUTER_API_KEY: string;
  // Optional
  OPENROUTER_BASE_URL: string;
  DATABASE_URL: string | undefined;
  ELEVENLABS_API_KEY: string | undefined;
  MEILISEARCH_URL: string | undefined;
  MEILISEARCH_KEY: string | undefined;
  MODAL_API_URL: string | undefined;
  MODAL_API_TOKEN: string | undefined;
  BANDSINTOWN_API_KEY: string | undefined;
  OPENROUTER_IMAGE_MODEL: string | undefined;
  LRCLIB_URL: string | undefined;
}

export function getEnv(): Env {
  return {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY ?? '',
    OPENROUTER_BASE_URL: process.env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1',
    DATABASE_URL: process.env.DATABASE_URL,
    ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY,
    MEILISEARCH_URL: process.env.MEILISEARCH_URL,
    MEILISEARCH_KEY: process.env.MEILISEARCH_KEY,
    MODAL_API_URL: process.env.MODAL_API_URL,
    MODAL_API_TOKEN: process.env.MODAL_API_TOKEN,
    BANDSINTOWN_API_KEY: process.env.BANDSINTOWN_API_KEY,
    OPENROUTER_IMAGE_MODEL: process.env.OPENROUTER_IMAGE_MODEL,
    LRCLIB_URL: process.env.LRCLIB_URL,
  };
}

/** True when the API key is present — routes can serve real AI responses. */
export function hasApiKey(): boolean {
  return !!process.env.OPENROUTER_API_KEY;
}

/** True when a database URL is configured — DB-backed routes can query. */
export function hasDatabase(): boolean {
  return !!process.env.DATABASE_URL;
}
