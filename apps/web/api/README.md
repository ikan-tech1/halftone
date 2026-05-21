# Halftone API — Vercel Edge Functions

All AI features ship as Vercel Edge Functions under `apps/web/api/`. A single
`vercel deploy` from the repo root ships the web app + all API routes together.

## Environment Variables

Set these in the Vercel dashboard (Settings → Environment Variables).

### Required

| Variable | Description |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter API key — all AI calls route through here |

### Optional (routes degrade gracefully when absent)

| Variable | Default | Description |
|---|---|---|
| `OPENROUTER_BASE_URL` | `https://openrouter.ai/api/v1` | OpenRouter API base URL |
| `DATABASE_URL` | — | Postgres (Neon) connection string. Routes that need DB return `{ degraded: true }` without it |
| `ELEVENLABS_API_KEY` | — | DJ TTS audio. Without it, the DJ falls back to browser SpeechSynthesis |
| `MEILISEARCH_URL` | — | NL search literal tier endpoint |
| `MEILISEARCH_KEY` | — | Meilisearch API key |
| `MODAL_API_URL` | `https://api.modal.com` | CLAP embedding endpoint for vibe search |
| `MODAL_API_TOKEN` | — | Modal API token |
| `BANDSINTOWN_API_KEY` | — | Concert radar. Without it, concerts returns empty with a note |
| `OPENROUTER_IMAGE_MODEL` | — | Image-gen model for playlist covers (e.g. `black-forest-labs/flux-1-schnell`) |
| `LRCLIB_URL` | `https://lrclib.net` | Lyrics API base URL |

## Routes

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/explain` | "Why am I hearing this?" causal chain for a track |
| `GET` | `/api/search?q=...` | NL semantic search (intent classification + Meilisearch) |
| `POST` | `/api/adventure` | Sonic Adventures — morphing playlist path between two tracks |
| `POST` | `/api/playlist/title` | AI playlist title proposals (3 candidates) |
| `POST` | `/api/playlist/cover` | AI playlist cover proposals (procedural + optional image gen) |
| `GET` | `/api/lyrics?artist=...&title=...` | Synced lyrics via LRCLIB proxy |
| `POST` | `/api/lyrics/:trackId/qa` | Lyric Q&A with caching |
| `GET` | `/api/recommendations` | User recommendations from catalog |
| `GET` | `/api/cards?trackId=...` | Track card (biography, story, similar artists) |
| `GET` | `/api/concerts?lat=...&lng=...` | Concert radar near a location |
| `POST` | `/api/agents/cratedigger` | Hidden-gem discovery agent |
| `POST` | `/api/agents/release-radar` | New-release digest agent |
| `POST` | `/api/dj/chat` | DJ conversational endpoint — streams SSE |

## DJ Chat (SSE)

The DJ route uses **Server-Sent Events** instead of WebSockets (Vercel Edge
doesn't support persistent WebSockets).

**Client usage:**

```ts
const resp = await fetch('/api/dj/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
  body: JSON.stringify({
    utterance: "Play something melancholy",
    context: {
      tracks: [...],   // current queue
      currentIndex: 2, // current track position
      persona: 'default', // 'default' | 'midnight' | 'hype' | 'curator'
      history: [...],  // last N conversation turns (client-maintained)
    },
  }),
});

const reader = resp.body.getReader();
// Each SSE event: data: { type, ... }\n\n
// type: 'text_delta' | 'tool_call' | 'queue_rewrite' | 'done' | 'error'
```

## Degraded Mode

Routes that depend on `DATABASE_URL` return `{ degraded: true, message: "..." }`
when the env var is absent. This lets the UI render a "Provisioning catalog…"
state rather than crashing.

Routes that depend only on `OPENROUTER_API_KEY` work fully once that var is set.
The in-memory LRU cache (per isolate) gives warm repeated requests sub-5ms latency.

## Caching

All routes use an in-memory LRU cache (`_lib/openrouter.ts`) per edge isolate.
This is best-effort — cache evicts on cold start. The Vercel KV addon (when added)
can provide cross-isolate persistence; the routes are designed to drop it in.
