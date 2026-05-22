# Running Halftone in dev mode

## Quick start

```bash
pnpm install
pnpm --filter @halftone/web dev   # or `pnpm dev` from the repo root
```

That serves the React app **and** every `apps/web/api/**/*.ts` Vercel Edge
function on `http://localhost:5173`. You do **not** need `vercel dev` or any
separate API server.

How this works: `vite.config.ts` registers a `configureServer` middleware
(`halftone-dev-api`) that intercepts `/api/*` requests, locates the matching
handler file, loads it via Vite's SSR loader, builds a fetch-style `Request`,
and streams the handler's `Response` back to the browser. SSE routes such as
`/api/dj/chat` flush events incrementally — no extra config needed.

## Required env vars

Edge handlers read `process.env.*`. Set these in `apps/web/.env.local`
(see `.env.example` for the full list — copy it and fill in real values):

| Var | Required by |
|-----|-------------|
| `OPENROUTER_API_KEY` | `/api/dj/chat`, `/api/explain`, `/api/adventure`, `/api/playlist/title`, `/api/playlist/cover`, `/api/search?nl=1` |
| `JAMENDO_CLIENT_ID` | _Optional_ — federated `/api/search` includes Jamendo when set |
| `BANDSINTOWN_APP_ID` | _Optional_ — `/api/concerts` shows real shows when set |

If `OPENROUTER_API_KEY` is missing the OpenRouter helper enters **mock mode**:
the DJ still streams a canned line, `/api/explain` returns a stock sentence,
etc. Everything degrades to a smoke-test response instead of throwing.

### Easiest setup: symlink your secrets vault

The user's keys live at `/Users/eashangupta/Projects/.secrets/openrouter.env`.
Either:

```bash
# Option A — symlink the whole vault as .env.local
ln -s /Users/eashangupta/Projects/.secrets/openrouter.env apps/web/.env.local
```

…or do nothing: `vite.config.ts` reads that exact path directly as a
fallback if `OPENROUTER_API_KEY` isn't already set via `.env.local` or the
shell. The symlink is faster (no extra disk read per cold dev start) and
keeps `loadEnv` as the single source of truth, but both work.

**Never commit any `.env` file.** `.gitignore` already excludes `.env*` and
`.secrets/`, but double-check `git status` before staging.

## Restarting picks up env changes

Vite hydrates `process.env` once when `configureServer` runs. After editing
`.env.local`, **restart the dev server** (`Ctrl-C` → `pnpm dev`) so the new
values reach the edge handlers. Edits to handler files themselves hot-reload
automatically via Vite's SSR module loader.

## Verifying env wiring

On startup the plugin logs which keys it found:

```
[halftone-dev-api] OPENROUTER_API_KEY=set JAMENDO_CLIENT_ID=missing BANDSINTOWN_APP_ID=missing
```

`missing` means the route will degrade gracefully (or hit mock mode for
OpenRouter). `set` means the real upstream is wired.

## Production

On Vercel, set the same vars under **Project → Settings → Environment
Variables**. The dev middleware is `apply: 'serve'`-equivalent — it doesn't
run on `vercel build`, so there's no production overhead.
