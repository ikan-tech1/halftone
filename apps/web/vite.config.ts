import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { type Plugin, defineConfig, loadEnv } from 'vite';

// ---------------------------------------------------------------------------
// Server-side env vars for edge handlers (DO NOT prefix with VITE_)
// ---------------------------------------------------------------------------
//
// These are read by `process.env.*` inside `apps/web/api/**/*.ts` at request
// time. They MUST NOT have a VITE_ prefix — Vite would otherwise expose them
// to the client bundle. We hydrate `process.env` from:
//   1. `apps/web/.env.local` (Vite's `loadEnv`, prefix='')
//   2. `/Users/eashangupta/Projects/.secrets/openrouter.env` (user's vault)
// Never commit any .env file — see DEV.md.
const FORWARDED_ENV_KEYS = [
  'OPENROUTER_API_KEY',
  'OPENROUTER_BASE_URL',
  'OPENROUTER_IMAGE_MODEL',
  'JAMENDO_CLIENT_ID',
  'BANDSINTOWN_APP_ID',
  'BANDSINTOWN_API_KEY',
  'ELEVENLABS_API_KEY',
  'DATABASE_URL',
  'MEILISEARCH_URL',
  'MEILISEARCH_KEY',
  'MODAL_API_URL',
  'MODAL_API_TOKEN',
  'LRCLIB_URL',
] as const;

function parseEnvFile(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync(path)) return out;
  try {
    const contents = readFileSync(path, 'utf8');
    for (const line of contents.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const raw = trimmed.slice(eq + 1).trim();
      out[key] = raw.replace(/^["']|["']$/g, '');
    }
  } catch {
    // Silent: optional file
  }
  return out;
}

function hydrateEdgeEnv(mode: string): void {
  // Vite's loadEnv (prefix='') reads .env, .env.local, .env.<mode>.local
  // from the project root WITHOUT injecting them into process.env (otherwise
  // VITE_* vars would leak to the client). We forward the keys our edge
  // handlers actually need.
  const fromVite = loadEnv(mode, __dirname, '');
  for (const key of FORWARDED_ENV_KEYS) {
    if (!process.env[key] && fromVite[key]) process.env[key] = fromVite[key];
  }

  // Fallback: read the user's secret vault directly.
  const fromVault = parseEnvFile('/Users/eashangupta/Projects/.secrets/openrouter.env');
  for (const key of FORWARDED_ENV_KEYS) {
    if (!process.env[key] && fromVault[key]) process.env[key] = fromVault[key];
  }
}

/**
 * Halftone dev API plugin.
 *
 * `pnpm dev` (or `pnpm --filter @halftone/web dev`) only runs Vite, which does
 * NOT serve the Vercel Edge functions under `apps/web/api/`. That made every
 * AI call (notably /api/dj/chat) return 404 in local dev — the user has to run
 * `npx vercel dev` separately to get the API routes.
 *
 * This middleware intercepts /api/* requests and reuses the exact same edge
 * function code by loading the handler via Vite's SSR loader. The handler is
 * called with a fetch-style Request and we stream its Response back to the
 * browser. The shape matches Vercel's edge runtime contract:
 *
 *   export default async function handler(req: Request): Promise<Response>
 *
 * The OpenRouter helper reads `process.env.OPENROUTER_API_KEY`, which is
 * loaded from `.env.local` by Vite automatically (or from the user's shell).
 * If the key is missing the helper enters mock mode so the DJ still streams a
 * canned line — never returns the raw "HTTP 404" error the user saw.
 *
 * URL → file mapping (mirrors Vercel's filesystem router):
 *   /api/dj/chat         → ./api/dj/chat.ts
 *   /api/dj/chat?foo=1   → ./api/dj/chat.ts (query stripped)
 *   /api/lyrics/abc-123  → ./api/lyrics/[trackId].ts (single dynamic segment)
 */
function halftoneDevApi(mode: string): Plugin {
  return {
    name: 'halftone-dev-api',
    configureServer(server) {
      hydrateEdgeEnv(mode);
      const have = (k: string) => (process.env[k] ? 'set' : 'missing');
      server.config.logger.info(
        `[halftone-dev-api] OPENROUTER_API_KEY=${have('OPENROUTER_API_KEY')} JAMENDO_CLIENT_ID=${have('JAMENDO_CLIENT_ID')} BANDSINTOWN_APP_ID=${have('BANDSINTOWN_APP_ID')}`,
      );

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();

        const pathname = req.url.split('?')[0];
        const rel = pathname.replace(/^\/api\//, '').replace(/\/+$/, '');
        if (!rel) return next();

        // Resolve filesystem path. Try the literal first, then look for a
        // [param] folder (Vercel's dynamic segment convention).
        const candidates: Array<{ filePath: string; pathParam?: string }> = [
          { filePath: resolve(__dirname, 'api', `${rel}.ts`) },
        ];
        const lastSlash = rel.lastIndexOf('/');
        if (lastSlash > -1) {
          const parent = rel.slice(0, lastSlash);
          const leaf = rel.slice(lastSlash + 1);
          // /api/lyrics/abc → ./api/lyrics/[trackId].ts
          candidates.push({
            filePath: resolve(__dirname, 'api', parent, '[trackId].ts'),
            pathParam: leaf,
          });
          candidates.push({
            filePath: resolve(__dirname, 'api', parent, '[id].ts'),
            pathParam: leaf,
          });
        }

        const match = candidates.find((c) => existsSync(c.filePath));
        if (!match) return next();

        try {
          const mod = await server.ssrLoadModule(match.filePath);
          const handler =
            (mod as { default?: unknown }).default ??
            (mod as { GET?: unknown }).GET ??
            (mod as { POST?: unknown }).POST;
          if (typeof handler !== 'function') {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: `No handler exported from ${rel}` }));
            return;
          }

          // Reconstruct a fetch Request from the Node IncomingMessage.
          const url = `http://localhost${req.url}`;
          const hasBody = req.method && !['GET', 'HEAD'].includes(req.method);
          const bodyText = hasBody ? await readBody(req) : undefined;

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (v == null) continue;
            headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
          }

          const request = new Request(url, {
            method: req.method ?? 'GET',
            headers,
            body: bodyText,
          });

          const response = (await (handler as (r: Request) => Promise<Response>)(
            request,
          )) as Response;

          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          if (!response.body) {
            res.end();
            return;
          }

          // Stream SSE / chunked responses back to the browser.
          const reader = response.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            res.write(value);
          }
          res.end();
        } catch (err) {
          // Surface dev errors clearly in the terminal AND to the client.
          // eslint-disable-next-line no-console
          console.error(`[halftone-dev-api] ${match.filePath} failed:`, err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: `Dev API handler failed: ${err instanceof Error ? err.message : String(err)}`,
            }),
          );
        }
      });
    },
  };
}

async function readBody(req: import('node:http').IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer));
  }
  return Buffer.concat(chunks).toString('utf-8');
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), halftoneDevApi(mode)],
  server: {
    port: 5173,
    host: true,
  },
  // CRITICAL: dedupe React + ReactDOM + JSX runtime across the workspace.
  // Without this, Vite's pre-bundler can resolve zustand and other deps
  // against a different React instance than the app code, causing
  // `useCallback is null` and other hook-resolution crashes that surface
  // as runtime errors on every route (caught by React Router's default
  // error boundary). See qa/visual/REPORT.md P0-1.
  resolve: {
    dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'zustand',
      'zustand/middleware',
    ],
  },
  build: {
    rollupOptions: {
      input: {
        // Main app entry
        main: resolve(__dirname, 'index.html'),
        // Picture-in-Picture visualizer window (Tauri only)
        pip: resolve(__dirname, 'pip.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three')) return 'three';
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('react-dom') || id.includes('react/') || id.includes('/react/')) {
              return 'react';
            }
          }
        },
      },
    },
  },
}));
