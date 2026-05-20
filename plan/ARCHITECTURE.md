# ARCHITECTURE

> Technical spec for Halftone.
> Reading order: monorepo → audio → visualizer → AI → data → auth → deployment → security → telemetry.
> Author: lead architect. Date: 2026-05-21.

Decisions in this document are calls, not options. The build teams in `BUILD_PLAN.md` execute against this. Citations to research reports use the form (`03-visualizers.md §4`).

---

## 1. Monorepo layout

```
halftone/
  package.json                 # pnpm workspaces root; turbo pipeline
  pnpm-workspace.yaml          # packages: apps/*, packages/*, services/*
  turbo.json                   # build / dev / lint / test / typecheck tasks
  tsconfig.base.json           # path aliases: @halftone/* -> packages/*
  vercel.json                  # rootDirectory: apps/web; rewrites
  .github/workflows/           # ci.yml, deploy-web.yml, sbom.yml, release-desktop.yml, release-mobile.yml
  .changeset/                  # versioning for packages
  CLAUDE.md                    # agent context for the monorepo

  apps/
    web/                       # Vite + React 19 + TS — PWA, deploys to Vercel (existing project)
      src/{routes,shell,layouts}/
      public/manifest.webmanifest, sw.ts
      vite.config.ts
      package.json             # @halftone/web

    desktop/                   # Tauri 2 shell that loads the web build
      src-tauri/               # Cargo workspace; main, plugins, audio-engine crate (Symphonia/Rodio/CPAL)
      src/                     # any desktop-only React (system tray menus, file pickers)
      tauri.conf.json
      package.json             # @halftone/desktop

    mobile/                    # Expo 53 + React Native + custom dev client (iOS + Android)
      ios/                     # native modules: CarPlay, Live Activities, MusicKit native (Phase 2)
      android/                 # native modules: Android Auto, Wear OS (Phase 2)
      src/                     # RN-specific screens; shares stores + ai + data with web
      app.config.ts
      package.json             # @halftone/mobile

  packages/
    ui/                        # design system; React + Tailwind + Radix; RN-variant components
      src/{tokens,primitives,components,motion,layout}/
      stories/                 # Storybook
      package.json             # @halftone/ui

    audio/                     # AudioGraph singleton, decoders, gapless, EQ, queue
      src/{AudioGraph,QueueManager,Crossfade,ReplayGain,Eq,ProviderAdapters}/
      worklets/feature-extractor.ts
      package.json             # @halftone/audio

    visualizer/                # butterchurn + Three.js dual-engine
      src/{engine,scenes,palette,types}/
      presets/                 # curated butterchurn presets
      package.json             # @halftone/visualizer

    ai/                        # Claude client wrapper, prompts, vector search adapter
      src/{client,prompts,intent,planner,explainer,dj}/
      package.json             # @halftone/ai

    data/                      # Zod schemas, types, API clients
      src/{schemas,apple,subsonic,lrclib,musicbrainz,listenbrainz,bandsintown,spotify}/
      package.json             # @halftone/data

    catalog/                   # unified Track/Album/Artist + provider abstraction
      src/{model,providers,search,dedupe}/
      package.json             # @halftone/catalog

    state/                     # Zustand stores
      src/{player,library,queue,ui,ai,settings,prefs}/
      package.json             # @halftone/state

    util/                      # hotkeys, format, time, color, hooks
      src/{hooks,format,time,color,kv,sw}/
      package.json             # @halftone/util

  services/
    api/                       # Hono on Cloudflare Workers; auth, sync, AI orchestration, embeddings
      src/{routes,handlers,middleware,clients,db}/
      wrangler.toml
      package.json             # @halftone/api

    ingest/                    # background workers (Python + GPU) for Essentia / MERT / CLAP / Whisper / Demucs
      pipelines/{essentia,mert,clap,whisper,demucs,fingerprint}/
      Dockerfile, pyproject.toml
      package.json             # @halftone/ingest (TS dispatch shim)

  infra/
    db/                        # Neon Postgres migrations (Drizzle); pgvector extension; schema
      migrations/
      schema.ts
    storage/                   # Cloudflare R2 bucket config + signed URL helpers
    edge/                      # Cloudflare Workers KV + Durable Objects (DJ session state)
    terraform/                 # Vercel project, Neon, R2, Cloudflare workers, Better Auth config

  tools/
    license-scan/              # Syft + Grype CI script; AGPL/GPL guard
    eval/                      # NL search eval set; DJ steering eval; recommendation eval
    scripts/                   # migration helpers, seed data, batch ingest CLI
```

### Tooling

- **Package manager:** pnpm 10 (workspaces, hoisting, smallest disk).
- **Task runner:** Turborepo 2 (`turbo dev`, `turbo build`, with Remote Cache via Vercel).
- **Type system:** TypeScript 5.9 (one root `tsconfig.base.json`, per-package extends).
- **Linter / formatter:** Biome 2 (single-binary lint + format, faster than ESLint+Prettier; we still run `eslint-plugin-react-hooks` separately for the React-specific lints Biome doesn't cover).
- **Validation:** Zod 4 everywhere; one source of truth for API contracts.
- **Testing:** Vitest 3 for unit / integration; Playwright 1.60+ for E2E (`playwright` is already in eashan-radio); Storybook 8 for visual review of UI primitives.
- **Versioning:** Changesets for `packages/*`; apps are CalVer-tagged on release.
- **Node:** 22 LTS pinned via `.nvmrc` / `package.json` `engines`.
- **Bun?** No. Bun is fine for scripts; pnpm + Node 22 is more boring and we're not shipping anywhere that benchmark differences matter.

---

## 2. Audio architecture

The single most important rule: **one `AudioContext` per page session, one `AnalyserNode`, one `AudioGraph` singleton.** Per `03-visualizers.md §4` Safari hard-limits to 4 contexts per page; SPA navigations that leak contexts kill the visualizer silently.

### 2.1 AudioGraph singleton (web + Tauri webview)

Lives in `packages/audio/src/AudioGraph.ts`. Spec exactly as `03-visualizers.md §6`:

```ts
class AudioGraph {
  static get(): AudioGraph;
  ctx: AudioContext;
  analyser: AnalyserNode;            // fftSize=2048, smoothing=0.78
  features: AudioFeatures;           // { fft, waveform, bass, mid, treb, loudness, beat, bpm }
  async attach(el: HTMLMediaElement): Promise<void>;   // sets crossOrigin BEFORE src; wires before play
  async resume(): Promise<void>;     // call from any user gesture
  tick(): void;                      // call once per visualizer frame; mutates `features` in place
  destroy(): void;                   // only on app shutdown
}
```

Loudness math (RMS over the time-domain buffer) and 3-band split (bass 20–250Hz / mid 250–2k / treble 2k–8k) per `03-visualizers.md §6`. The `AudioWorklet` (`worklets/feature-extractor.ts`) computes beat onset (energy peak ratio) and rolling BPM (autocorrelation over the last 4s of onsets) and posts at ~60Hz. The Worklet is opt-in — for Now Playing it's on, for background tabs it's off.

### 2.2 Queue manager

`packages/audio/src/QueueManager.ts`:
- Holds `current: Track | null`, `queue: Track[]`, `history: Track[]`, `repeat: 'off'|'one'|'all'`, `shuffle: 'off'|'smart'|'dumb'`.
- `crossfadeMs`, `gaplessMode`, `sweetFadesPreset` configurable per session.
- Owns **two `<audio>` elements** for gapless / crossfade on web: `audioA` and `audioB`. While A plays the current track, B preloads the next; at crossfade-start, both ramp via `GainNode`s. Pattern lifted from Tone.js Transport scheduling (`02-opensource.md §3.1`).
- For Tauri, the queue manager talks to a Rust **`audio-engine` crate** (Symphonia decode → Rodio mix → CPAL output) over a Tauri command bridge; that crate handles gapless / replay-gain natively. The web AudioGraph is still around so the visualizer's `AnalyserNode` can tap the same audio output via a `MediaStream` produced by the Rust side and piped into a `MediaStreamAudioSourceNode`.

### 2.3 Crossfade, EQ, ReplayGain

- **Crossfade:** equal-power (cos/sin) ramp on `GainNode`s for web; libmpv handles for desktop natively; RNTP handles for mobile via its built-in queue API.
- **EQ:** 10-band parametric on web via `BiquadFilterNode` chain after the source, before the analyser tap and destination. Per-output-device profile persisted in `@halftone/state/settings`.
- **ReplayGain / EBU R128:** Read from track tags (we precompute LUFS at ingest for our own catalog, per `04-ai-features.md §2.1`); apply as gain offset on the source node. For Apple MusicKit (DRM), we rely on MusicKit's own leveling (it's good enough; we don't expose a toggle for Apple-source tracks).

### 2.4 Provider abstraction

`packages/catalog/src/providers/` exposes one interface:

```ts
interface Provider {
  id: ProviderId;
  search(query: string, opts?: SearchOpts): Promise<Track[]>;
  resolveStream(track: Track): Promise<{ kind: 'mediaElement'|'musickit'|'rust'|'simulated'; handle: unknown }>;
  capabilities(track: Track): Capabilities;
  enqueueHook?(track: Track): void;       // e.g., MusicKit setQueue
  releaseHook?(track: Track): void;
}
```

Implementations:
- `AppleProvider` — wraps MusicKit JS. `resolveStream` returns `{ kind: 'musickit', handle: musicKitInstance }`; the QueueManager then drives MusicKit's own `play/pause/seek` API. `canVisualize=false` (DRM blocks Web Audio per `03-visualizers.md §2.4`).
- `SubsonicProvider` — talks OpenSubsonic API (per `02-opensource.md §2.1`). `resolveStream` returns a signed `MediaElement` URL with `crossOrigin='anonymous'`. `canVisualize=true`.
- `ArchiveProvider` — Internet Archive `metadata` + signed downloads. `canVisualize=true`.
- `CcProvider` — our seed CC/Royalty-free catalog stored in R2. `canVisualize=true`.
- `LocalProvider` — Tauri only. Uses Tauri `asset://` protocol via `convertFileSrc()` (per `03-visualizers.md §5.8`).
- `PodcastProvider` — RSS feed catalog (podcastindex.org metadata). Most podcasts CDN-CORS-friendly so we get visualization for free.
- `AiProvider` — generated audio served from R2. Always visualizable.
- `SpotifyReadOnlyProvider` — `/v1/audio-analysis` + library import only. *Does not* implement `resolveStream` for audio playback (banned, per `02-opensource.md §2.2`).

The QueueManager only knows the interface; the visualizer queries `currentTrack.capabilities.canVisualize` to switch to metadata-mode if false.

### 2.5 MediaSession integration

Cross-platform via the `@halftone/util/hooks/useMediaSession` hook (lifted from eashan-radio):
- Browser: `navigator.mediaSession.setActionHandler('play'|'pause'|'previoustrack'|'nexttrack'|'seekto'|'seekforward'|'seekbackward', ...)`.
- Tauri: a thin Rust shim that publishes MPRIS (Linux) / SMTC (Windows) / NowPlayingInfoCenter (macOS) records via OS APIs.
- Mobile: RNTP handles all three platforms' lock-screen integrations natively.

### 2.6 Tauri Rust audio engine (Phase 1.5 if we hire Rust)

Per `02-opensource.md §6.5`, Tauri 2 + a real Rust audio engine is the right desktop call **iff** we hire one Rust engineer. If not: fall back to libmpv via `tauri-plugin-mpv` and ship the visualizer on web-only audio.

Engine crate (`apps/desktop/src-tauri/crates/audio-engine`):
- **Symphonia 0.5+** for decode (Opus / Vorbis / FLAC / MP3 / ALAC / WAV — no AAC; OS handles it).
- **Rodio 0.20+** for the playback Sink and crossfade.
- **CPAL 0.16+** for the output device (CoreAudio / WASAPI / ALSA).
- **lofty-rs** for tag read/write (per `02-opensource.md §8`).
- Tauri commands: `play(track_uri)`, `pause()`, `resume()`, `seek(ms)`, `set_volume(0-1)`, `crossfade_into(track_uri, ms)`, `get_position()`, `get_features()` (returns the same FFT struct as the web AudioGraph, computed in Rust via `rustfft`).
- Built with **license-clean feature flags** — no `--enable-nonfree`, no `--enable-gpl` (per `02-opensource.md §10.3`).

---

## 3. Visualizer architecture

Per `03-visualizers.md §6–§8`. Summarized here so this doc stands alone.

### 3.1 `VisualizerEngine` interface

```ts
interface VisualizerEngine {
  mount(canvas: HTMLCanvasElement): Promise<void>;
  setScene(sceneId: string, blendMs?: number): Promise<void>;
  setParams(p: Partial<Record<string, number>>): void;
  setTrack(art: HTMLImageElement | string): Promise<void>;  // recompute Vibrant palette
  start(): void;
  stop(): void;
  dispose(): void;
}
```

Two implementations:
- **`ButterchurnEngine`** — wraps `butterchurn` + `butterchurn-presets`. Scene IDs are preset names. Connects to the AudioGraph's source node via `visualizer.connectAudio(source)`. Bundle ~1.2MB lazy-loaded.
- **`ShaderSceneEngine`** — Three.js. Scenes are `VisualizerScene` objects. FFT is uploaded to a `THREE.DataTexture` once per frame in the engine's render loop and read by all active scene materials as `uniform sampler2D uFft`. Cap pixelRatio at 2 (saves ~50% fragment cost on Retina without visible quality loss).

### 3.2 In-house scenes (Phase 1)

Per `03-visualizers.md §3`, eight scenes:
1. **Spectrum bars** (Canvas2D fallback; mobile downshift target).
2. **Album-art kaleidoscope** (Three.js + DisplacementFilter; default for casuals).
3. **Particle field** (Three.js InstancedMesh, 10k–50k particles, force fields driven by 3-band FFT).
4. **Waveform tunnel** (Three.js, vertex displacement fed by `getByteTimeDomainData`).
5. **Raymarched metaball blob** (Three.js fragment shader, 6–12 metaballs, radius modulated by bass).
6. **Generative fluid** (Stam stable-fluids in a fragment shader; force impulse on each beat).
7. **Kinetic lyric type** (Pixi text + transforms, animated per word, bounce-scale by loudness). Requires synced lyrics.
8. **Live VJ** (Hydra or our Three.js scene with `lil-gui`; 6–8 user-exposed params).

Each scene implements:
```ts
{ id, name, init(ctx), render(ctx), resize(ctx), dispose() }
```

### 3.3 The eight failure-mode fixes (baked in)

From `03-visualizers.md §5`, all eight handled by the AudioGraph + the engines:
1. `crossOrigin='anonymous'` set before `src` on every `<audio>`.
2. `ctx.resume()` from every user gesture; defensive on `visibilitychange === 'visible'`.
3. Wire order strictly: `createMediaElementSource(el).connect(analyser).connect(destination)` before `el.play()`.
4. DPR scaling: `canvas.width = cssWidth * Math.min(devicePixelRatio, 2)`; `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`.
5. `await visualizer.loadPreset(preset, 0)` on first preset; non-zero `blendTime` only after first valid frame.
6. FFT stored in `useRef`, mutated in place; no React state updates per frame.
7. `webglcontextlost` / `webglcontextrestored` listeners reinitialize the renderer (butterchurn does not do this for us).
8. Tauri uses `asset://` protocol via `convertFileSrc()`; never `file://`.

### 3.4 Accessibility defaults

- `prefers-reduced-motion: reduce` → default to scene 1 (calm bars); never trigger strobing brightness flips.
- Brightness delta clamped at <33%/frame; hue rotation rate clamped at <3/sec (WCAG SC 2.3.1, per `03-visualizers.md §4`).
- "Calm mode" toggle in Settings overrides motion settings system-wide.

### 3.5 Metadata mode (DRM tracks)

When `currentTrack.capabilities.canVisualize === false` (Apple Music, MusicKit DRM):
- If the user has connected Spotify read-only, the AudioGraph driver pulls `/v1/audio-analysis` for the track at queue-add time, caches it, and synthesizes a fake `features` struct from beats, bars, segments, and loudness curve. The visualizer engines don't know the difference; they consume `features` either way.
- If no Spotify connection, fallback: pulse the visualizer at the track's `tempo` (from MusicKit's audio features), modulate intensity from the average loudness curve.
- The halftone mark in Now Playing changes color to communicate the mode (white = real FFT, yellow = Spotify analysis, blue = simulated).

---

## 4. AI architecture

Per `04-ai-features.md §6.2`, the architectural risk is LLM cost. Naive per-listen calls cost $13.5M/month at 10M MAU. Halftone's AI architecture is structured around this constraint from day one.

### 4.1 Tiered model routing

Three Claude tiers, used for different shapes of work. All routes live in `services/api/src/handlers/ai/router.ts`. Defaults:

| Tier | Model | Used for | p50 latency |
|---|---|---|---|
| **Reactive** | **Claude Haiku 4.5** | Intent classification, search-query expansion, "tell me about this song" first cache fill, lyric Q&A, single-track explanations | 300ms first token |
| **Planning** | **Claude Sonnet 4.6** | DJ session, queue rewrite planning, Sonic Adventures path planning, multi-turn conversation, mood-from-text → 25-track arc | 500ms first token |
| **Agent** | **Claude Opus 4.7 (1M context)** | Cratedigger weekly digest, concert agent's monthly catalog scan, deep listener-profile analysis | batch, multi-second |

We use the **`claude-api` skill** (see available skills) when wiring the SDK and pick the model per-call via a Zod-validated `RouteSpec`. Streaming is on by default for Reactive and Planning. Prompt caching aggressive (~90% cost reduction on repeated context per `04-ai-features.md §6.2`):

- **User profile prompt cache** — built once per session, cached for 5min: top artists, top clusters, recent listening, preferences. Holds for ~$0.001 per session amortized.
- **Catalog summary cache** — refresh nightly; loaded into every DJ request.
- **System prompt + few-shot examples** per persona — cached forever.

### 4.2 Embedding strategy

Per `04-ai-features.md §2.2`:
- **MERT 768-d** embeddings for music-music similarity. Stored in pgvector on Neon (Phase 1) with HNSW index, m=16, ef_construction=128 (per the `vector-index-tuning` skill defaults; tune at scale).
- **CLAP 512-d** embeddings for text-music search (NL search bar, Sonic Adventures destination matching, mood-from-text).
- Computed in `services/ingest/` Python workers on GPU instances; on-demand for new tracks, batch nightly for catalog refreshes.
- Per-track audio descriptors (BPM, key, mode, danceability, instrumentalness) via **Essentia**. *NB:* Essentia is **AGPL-3 + commercial dual-license** (`02-opensource.md §4.1`); we budget the commercial license (€10–50k) or use librosa for the AGPL-free path. Librosa is ISC and covers ~80% of what Essentia does; we use librosa for v1 and revisit Essentia at scale only if quality gaps emerge.
- **Demucs htdemucs_ft** (MIT) for stem separation; precompute for top 10% of catalog plus on-demand for the long tail (per `04-ai-features.md §2.3`). 4× audio size; cached in R2 by `(track_id, model_version)`.
- **Whisper large-v3-turbo** for lyric transcription on long-tail tracks; **WhisperX** for word-level alignment. Per `04-ai-features.md §2.4`.

### 4.3 Cache-or-die rule

**No per-listen LLM calls. Ever.** Per `04-ai-features.md §6.2`. The cache hierarchy:

- **Per-track explanations** ("tell me about this song") — generated once, stored in Postgres `track_card` table, served forever. New users hit the cache. ~99% hit rate after first month.
- **Session-level DJ scripts** — generated once per session; reused across re-listens within the session. If the user steers, regenerate only the affected segment.
- **"Why am I hearing this"** — computed at recommendation time alongside the rec itself, stored on the `recommendation` row. Display is a pure read.
- **NL search results** — query is hashed; result list cached for 24h in Cloudflare KV.
- **Lyric Q&A** — cached per `(track_id, line_id, question_hash)`.
- **DJ persona system prompts** — Claude prompt-caching tier-1 (5-minute TTL); persona prompts are reused thousands of times per minute across users.

### 4.4 Streaming everywhere

For the conversational DJ:
- Voice → **Whisper streaming** (Together AI or Modal-hosted faster-whisper with VAD chunking; per `04-ai-features.md §6.3`). 400ms to first token.
- Text → Sonnet 4.6 streaming via Anthropic SDK. 500ms to first token.
- TTS → **ElevenLabs Flash v2.5** WebSocket streaming. 75ms TTFB.
- Total user-perceived latency from end-of-utterance to start-of-spoken-response: **<1s** target.

The API endpoint is a Cloudflare Workers **Durable Object** holding the per-user DJ session state (current queue context, steering history, prompt-cache id). WebSocket from client → DO. DO forks two streams (Sonnet response + ElevenLabs TTS) and forwards both to the client. The client's `ai/dj.ts` driver merges them and applies queue rewrites as Sonnet streams structured tool-calls.

### 4.5 Tool catalog (DJ / agent)

The DJ Sonnet call has these tools (Zod-typed):
- `search_catalog(query, filters)` — calls our search endpoint, returns top N tracks.
- `vector_search(seed_track_id, k, filters)` — pgvector MERT similarity.
- `text_to_audio(text, k, filters)` — CLAP cross-modal retrieval.
- `get_user_taste()` — returns the cached taste vector summary.
- `rewrite_queue(diff)` — applies a queue mutation (add, remove, reorder).
- `set_dj_voice(persona_id)` — switches the TTS persona.
- `play_now(track_id)`.
- `enqueue_next(track_id)`.
- `explain_recommendation(track_id, seed_id)` — pulls the cached causal chain.

The Opus agent (cratedigger / concert) has additionally:
- `embed_query(text)`.
- `cluster_summarize(track_ids)`.
- `bandsintown_search(artist_ids, lat, lng, radius_mi)`.
- `setlist_fm_lookup(artist_id)`.

### 4.6 Prompt templates and evals

`packages/ai/src/prompts/` holds versioned prompts:
- `dj/intro.v1.ts`, `dj/steer.v1.ts`, `dj/explain.v1.ts`
- `search/intent.v1.ts`, `search/expand.v1.ts`
- `explain/why.v1.ts`
- `playlist/mood.v1.ts`, `playlist/adventure.v1.ts`
- `card/tell_me_about.v1.ts`

Each prompt is paired with an eval suite in `tools/eval/`: a JSON file of inputs, expected outputs (graded by GPT-4o-as-judge per the `llm-evaluation` skill), and a CI gate that fails the build if mean rubric score drops below the floor for that prompt.

### 4.7 ASR + TTS providers

- **ASR:** Whisper large-v3-streaming via Together AI for production; self-hosted faster-whisper as fallback. Per `04-ai-features.md §7`.
- **TTS:** ElevenLabs Flash v2.5 primary; OpenAI TTS as backup (`04-ai-features.md §7`).
- Voice cloning for personas requires consented voice-actor agreements; budgeted separately.

---

## 5. Data layer

### 5.1 Database

**Neon Postgres** (single instance; multiple branches per env). Extensions: `pgvector` (HNSW + ivfflat), `pg_trgm` (search), `uuid-ossp`. Drizzle ORM for schema + queries.

Core tables (DDL sketch):

```sql
-- catalog
track            (id uuid pk, title text, duration_ms int, isrc text unique, mbid text, primary_artist_id uuid, album_id uuid, created_at, updated_at)
artist           (id uuid pk, name text, mbid text unique, image_url text, ...)
album            (id uuid pk, title text, artist_id uuid, year int, artwork_url text, ...)
provider_ref     (track_id uuid, provider_id text, external_id text, capabilities jsonb, primary key (track_id, provider_id))

-- audio analysis (immutable per track per model)
audio_features   (track_id uuid pk, bpm float, key text, mode text, danceability float, energy float, loudness_lufs float, instrumentalness float, mood_tags text[], computed_at)
embedding_mert   (track_id uuid pk, vec vector(768), model_version text, computed_at)
embedding_clap   (track_id uuid pk, vec vector(512), model_version text, computed_at)
stems            (track_id uuid pk, vocals_url text, drums_url text, bass_url text, other_url text, model_version text, computed_at)
fingerprint      (track_id uuid pk, chromaprint bytea, indexed_at)
lyrics           (track_id uuid pk, source text, synced jsonb, plain text, lang text, computed_at)

-- user
"user"           (id uuid pk, email text unique, ... per Better Auth schema)
identity         (user_id uuid, provider text, sub text, primary key (provider, sub))
oauth_link       (user_id uuid, kind text, access_token text, refresh_token text, expires_at timestamptz, scopes text[])  -- apple_music, spotify_readonly, subsonic, lastfm, listenbrainz
prefs            (user_id uuid pk, audio jsonb, visualizer jsonb, dj jsonb, notifications jsonb)
taste_vector     (user_id uuid pk, vec vector(768), updated_at, n_listens int)

-- listening
"listen"         (id bigint pk, user_id uuid, track_id uuid, provider_id text, started_at, duration_ms int, completion float, source text)  -- source = dj|library|search|adventure|...
favorite         (user_id uuid, track_id uuid, created_at, primary key (user_id, track_id))
playlist         (id uuid pk, owner_id uuid, name text, is_public bool, parent_id uuid null, created_at)  -- parent_id supports branching
playlist_track   (playlist_id uuid, position int, track_id uuid, added_at, primary key (playlist_id, position))

-- AI
track_card       (track_id uuid pk, content jsonb, model text, generated_at)  -- "tell me about" cache
recommendation   (id uuid pk, user_id uuid, track_id uuid, seed_track_id uuid, similarity float, cluster text, novelty float, source text, explanation text, generated_at)
dj_session       (id uuid pk, user_id uuid, opened_at, closed_at, persona text, prompt_cache_id text)
dj_turn          (session_id uuid, idx int, role text, content jsonb, tool_calls jsonb, primary key (session_id, idx))
```

Indexes:
- `embedding_mert.vec` HNSW (m=16, ef_construction=128).
- `embedding_clap.vec` HNSW.
- `track(isrc)`, `track(mbid)`, `provider_ref(provider_id, external_id)`.
- `listen(user_id, started_at desc)` for history queries.
- `pg_trgm` GIN on `track.title`, `artist.name`, `album.title` for fuzzy search before LLM expansion.

### 5.2 Schema discipline

- All schemas defined in `packages/data/src/schemas/` with Zod; Drizzle types are derived from those, not the other way around.
- API request/response types are shared with the client via `@halftone/data` package. End-to-end type safety.
- Migrations via Drizzle Kit; one migration per PR; CI gate runs `drizzle-kit check` against the previous schema.

### 5.3 Object storage

**Cloudflare R2** (S3-compatible, no egress fees):
- `halftone-catalog/` — our own catalog audio (Opus 256k + FLAC where rights allow).
- `halftone-stems/` — Demucs outputs (4 Opus streams per track).
- `halftone-art/` — album art, AI-generated covers.
- `halftone-cache/` — visualizer waveform PNGs, palette JSON, transcripts.
- `halftone-uploads/{user_id}/` — user-uploaded audio (per-user signed URLs).

R2 is fronted by Cloudflare Workers serving signed URLs with per-user / per-track scoping; Workers also handle the on-demand stem decompression for the on-demand long tail.

### 5.4 Search

- **Meilisearch** (MIT, per `02-opensource.md §8`) for catalog text search. Self-hosted on Fly.io. Synced from Postgres via a CDC worker.
- pgvector for similarity search.
- The unified search endpoint (`services/api/routes/search.ts`) calls **Meilisearch first** for fast literal hits, **runs the Haiku 4.5 intent classifier in parallel** to decide if it's a vibe query, and only invokes CLAP retrieval if intent classification flags it. This keeps p95 latency under 300ms for literal queries.

### 5.5 Caching layers

- **Cloudflare KV** for: NL search results (24h), persona system prompts (forever), track card pre-renders, signed URL cache.
- **In-memory LRU** in each Worker for per-request reuse.
- **`packages/state` Zustand persisted slices** + **IndexedDB** for client-side library cache and offline support.
- **Service worker** in `apps/web/sw.ts` for offline-first PWA experience (Workbox-style: app shell + recent tracks + Today's Halftone).

---

## 6. Auth

**Better Auth** (per the `better-auth-best-practices` and `email-and-password-best-practices` skills) for the application authentication layer. TS-native, runs in our Hono workers, schema lives in Neon.

Providers:
- **Email + password** (with verification + reset + Argon2id hashing — defaults from the skill).
- **Apple** (Sign in with Apple — required for App Store).
- **Google**.
- **Magic link** as a backup.

Optionally **two-factor** (TOTP) per the `two-factor-authentication-best-practices` skill — Phase 1 ships with email-OTP for new device sign-in; TOTP at Phase 2.

Music-provider connections are *separate* OAuth flows handled by the `oauth_link` table:
- **Apple MusicKit** — JWT developer token (ES256) signed per session; user authenticates via MusicKit JS popup.
- **Spotify (read-only)** — OAuth2 Authorization Code + PKCE, scopes: `user-read-private user-read-email user-library-read playlist-read-private user-top-read`. No streaming scopes requested.
- **Subsonic** — username + password against the server URL; tokens stored encrypted at rest with `oauth_link.access_token` reused as the persisted credential blob.
- **last.fm**, **ListenBrainz** — OAuth or token, for scrobble out.

Sessions: HTTP-only secure cookies on web/desktop, Keychain/Keystore on mobile. Refresh on every request via Better Auth defaults.

---

## 7. Deployment

### 7.1 Web

- **Vercel** (existing project `prj_mtRsbfCtnr9N4HwSshOIib7RWnsw`). Root directory updated to `apps/web`. Vite build → static dist + ISR for /healthz.
- The existing URL `https://eashan-radio.vercel.app` continues to resolve; the marketing redirect to `https://gethalftone.app` (or `halftone.fm` if acquirable) ships when the domain is purchased.
- Preview deployments per PR via Vercel's GitHub integration.
- Use the **`deploy-to-vercel`** and **`vercel-cli-with-tokens`** skills for CI-driven deploys.

### 7.2 API

- **Cloudflare Workers** (`services/api`) via Wrangler. Multiple environments (`dev`, `staging`, `prod`). Region: auto. Bound to Neon (HTTP fetcher), R2, KV, Durable Objects.
- Hono router with route-level Zod validators.
- Durable Object for DJ session state (sticky user → DO; survives navigation).
- WebSocket endpoint at `/dj/ws` for streaming DJ + TTS.

### 7.3 Ingest (Python GPU workers)

- **Modal** (managed serverless GPU) for Phase 1 — fastest to ship. Pay per second.
- Per-pipeline Modal apps: `essentia.app`, `mert.app`, `clap.app`, `whisper.app`, `demucs.app`, `fingerprint.app`.
- A Cloudflare Worker enqueues jobs to Modal via REST; results write back to Postgres + R2.
- Phase 2 migrates to Fly Machines or RunPod once we know batch shapes.

### 7.4 Desktop (Tauri)

- Tauri Updater + Vercel-hosted update manifest (`apps/desktop/release/latest.json`).
- CI: GitHub Actions matrix (macOS-14 ARM, macOS-13 Intel, windows-latest, ubuntu-22.04). Outputs: universal .dmg, .msi, .deb, .AppImage.
- Code signing: Apple Developer ID + notarization; EV cert for Windows.

### 7.5 Mobile (Expo)

- **Expo EAS Build** for iOS + Android.
- **TestFlight** + **Google Play Internal Testing** for Phase 1 closed beta.
- App Store / Play Store submissions on Phase 1 → Phase 2 transition.

### 7.6 Data

- **Neon Postgres** — production branch + per-env branches (uses the `neon-postgres-branches` skill for PR previews).
- **Cloudflare R2** — single bucket, per-prefix scoping.
- **Meilisearch** on Fly.io — 1× `shared-cpu-2x` for Phase 1.

---

## 8. Data flow diagrams

### 8.1 User plays a track → AudioGraph → Visualizer

```
[User taps play]
       │
       ▼
[Player UI] ──setCurrent(track)──► [Zustand player store]
       │                                  │
       │                          [Provider resolver]
       │                                  │
       ├─────────► [QueueManager.play(handle, kind)]
       │                                  │
       │           ┌──────────────────────┼────────────────────────┐
       │           │                      │                        │
       │           ▼                      ▼                        ▼
       │   kind='mediaElement'    kind='musickit'           kind='rust' (Tauri)
       │           │                      │                        │
       │   [audio.src = url]      [musickit.setQueue]      [Tauri.invoke('play')]
       │   [audio.crossOrigin     [musickit.play()]        [Rust audio-engine]
       │      = 'anonymous']               │                        │
       │           │                      │                  ┌─────┴────┐
       │   [graph.attach(audio)]  [no Web Audio tap]         │          │
       │           │              [features = simulated]   PCM out  features
       │   [graph.resume()]               │                  │          │
       │           │                      │                  ▼          │
       │   [audio.play()]                 │           [system audio]    │
       │           │                      │                             │
       │           ▼                      ▼                             ▼
       └────► [AudioGraph.features (shared ref, mutated in place each frame)] ◄──┘
                                          │
                                          ▼
                            [VisualizerEngine.render(features)]
                                          │
                                          ▼
                                     [<canvas>]
```

Notes:
- The visualizer's `render` loop calls `graph.tick()` once per `requestAnimationFrame` to refresh `features.{fft,waveform,bass,mid,treb,loudness}`.
- The visualizer holds a *reference* to `features`; never copies the typed arrays.
- For `kind='musickit'`, the AudioGraph fills `features` from the metadata-mode synthesizer (Spotify audio-analysis-on-connect if available, else slow LFO from MusicKit's tempo).
- For `kind='rust'`, the Rust engine pushes FFT bytes back over a Tauri event each frame; the AudioGraph's `tick()` is replaced by an event listener.

### 8.2 User asks DJ "play me chill instrumental" → queue rewrite

```
[User long-presses DJ button, says "play me chill instrumental"]
       │
       ▼
[Mic stream]
       │
[VAD chunks audio]
       │
       ▼
[Whisper Streaming via Together AI WebSocket] ──partial text──► [Now Playing UI shows "listening: 'play me chill...'"]
       │
       ▼ (utterance final, after silence detect)
[DJ Client WebSocket] ──{type: 'utterance', text, session_id}──► [Cloudflare Worker /dj/ws]
                                                                       │
                                                                       ▼
                                                            [Durable Object: DJ session]
                                                                       │
                                                  ┌────────────────────┼────────────────────┐
                                                  │                    │                    │
                                                  ▼                    ▼                    ▼
                                       [Anthropic Sonnet 4.6]   [Tool: search_catalog]  [Tool: vector_search]
                                       [streaming + prompt       [Meilisearch HTTP]      [pgvector RPC]
                                        cache: user profile,
                                        recent queue, persona]
                                                  │                    │                    │
                                                  └─────tool result────┴────────────────────┘
                                                  │
                                       [Sonnet generates structured tool call:
                                        rewrite_queue({add: [t1,t2,t3], remove: [], at: 'next'})]
                                                  │
                                                  ▼
                          ┌───────────────────────┼────────────────────────────┐
                          │                       │                            │
                          ▼                       ▼                            ▼
              [Persist to dj_turn]     [Sonnet generates intro line   [ElevenLabs Flash v2.5]
              [Persist to recommendation]  "OK, bringing in some chill   [WebSocket TTS stream]
                                            instrumental"]                       │
                                                                                 │
                                                                                 ▼
                                                                       [audio chunks → client]
                          │                       │                            │
                          └────────message────────┼────────────────────────────┘
                                                  │
                                                  ▼
                                       [DJ Client WebSocket]
                                                  │
                                       [Apply queue mutation to Zustand store]
                                       [Speak intro via Web Audio playback]
                                                  │
                                                  ▼
                                          [Queue updates inline,
                                           visualizer keeps rendering]
```

Cold path target: end-of-utterance → first TTS audio byte = **800–1000ms**. End-of-utterance → queue actually mutated in UI = **500–700ms** (queue rewrite arrives before TTS finishes the intro).

---

## 9. Security & licensing

### 9.1 License hygiene from week one

- **No AGPL or GPL code in the repo.** Per `02-opensource.md §10.1`. Forbidden deps: Cider 1, Feishin, Sonixd, Navidrome (server, not client), Jellyfin server code, Strawberry, Funkwhale, Essentia (use commercial license if needed), LMS, Auxio, MusicBrainz Picard, syrics. We can interop with all of them (call their HTTP APIs, support their protocols); we cannot import their code.
- **LGPL is OK if we dynamic-link.** Chromaprint via fpcalc binary; libmpv via Tauri plugin. Both ship as separate `.so`/`.dll` files; we ship their license texts.
- **MPL-2.0 is OK** (Symphonia, Finamp). File-level copyleft only; modifications to MPL files must be published, but our app remains closed.
- **SBOM + license scan in CI from week one.** Use the `tools/license-scan/` script: Syft generates SBOM, Grype + a custom Python check flags any AGPL/GPL transitive dep. PR-blocking. The `gha-security-review` skill is consulted when setting this up.

### 9.2 Codec roadmap

Per `02-opensource.md §10.3`:
- **MP3, Opus, FLAC, Vorbis, ALAC, WAV** — shipped natively; royalty-free or own-license.
- **AAC** (and HE-AAC, xHE-AAC) — deferred to OS decoders. CoreAudio on Mac/iOS, MediaFoundation on Windows, MediaCodec on Android, AVAudio on iOS. We don't ship a Halftone-owned AAC decoder.
- **Dolby Atmos / AC-4 / E-AC-3** — skip unless we get a spec partnership; OS path-through only.
- **MQA** — skip.
- Symphonia configured with `license-clean` feature flags (no `--enable-nonfree`, no `--enable-gpl`).

### 9.3 API ToS landmines

- **Spotify Web Playback SDK:** banned, period. Spotify policy as of April 2025 (per `02-opensource.md §2.2`) — extended access reserved for apps aligned with their "platform strategy." We use only read-only library + audio-analysis endpoints, and we treat both as best-effort (degrade gracefully if shut off).
- **Apple MusicKit JS:** legitimate. We follow Apple's Developer Program License Agreement; bring-your-own-subscription model.
- **YouTube Music unofficial APIs:** not in v1. Possible Phase 3 self-hosted-only feature.
- **Discogs:** mirror their public dumps; do not resell.
- **Genius:** API only, no lyric text scraping. We use it for annotation deep-links only.
- **Musixmatch:** off the table for v1 (cost). Revisit if lyric gaps become a top-3 user complaint.

### 9.4 DRM, DMCA, takedown

- **Apple-source playback** is DRM'd by MusicKit; we never have raw audio buffers for those tracks, so no leak risk.
- **User uploads** require a DMCA agent registration + a takedown workflow + a repeat-infringer policy. Standard. We use a third-party DMCA-agent service to keep ops simple.
- **AI-generated audio** is watermarked (audible inaudible watermark per ElevenLabs convention + an explicit "AI-generated" badge on the track card). Per `01-competitors.md §B.11`.

### 9.5 Application security

The `security-best-practices` skill applies to all TS code. Highlights:
- No secrets in the client bundle; all OAuth secret-exchange via the Worker.
- CSP headers set per `web-design-guidelines` defaults; `default-src 'self'` plus explicit allowlist for MusicKit / Apple / Bandsintown / R2 / ElevenLabs.
- All Better Auth defaults: Argon2id, secure cookies, CSRF, rate-limits.
- The `security-review` skill is run on each PR that touches `services/api/src/handlers/auth/*` or `services/api/src/middleware/*`.

### 9.6 Privacy

- **GDPR / CCPA / Quebec Law 25** export-and-delete (per `02-opensource.md §10.4`). One endpoint, fulfilled within 30 days; data is JSONL + audio export bundle in R2 with a one-week signed URL.
- **Listening history is encrypted at rest.** A per-user envelope key, AES-GCM, key in KMS. Helps with the trust message.
- **No third-party trackers in the client.** No Segment, no Google Analytics, no Meta pixel. Telemetry is first-party only (Section 10).
- **Opt-out per data use:** personalization, taste-export, scrobble-out, friend visibility — each independently togglable. Default is privacy-respecting.

---

## 10. Telemetry

### 10.1 Product analytics

- **PostHog (self-hosted on Fly.io)** for product analytics. Open-source, privacy-respecting, no PII required.
- Events captured: route navigation, play/pause, track-skip, DJ-prompt-issued, search-issued, recommendation-shown, recommendation-clicked, why-am-i-hearing-this-opened.
- **No user identifiers** are sent beyond a stable hashed `anonymous_id`; the email and name never leave our DB.
- Events are batched + sent over a Worker proxy so the client never talks to PostHog directly (CSP-clean).

### 10.2 Error tracking

- **Sentry** (per the `sentry` skill) for web, desktop, mobile, and API. Source maps uploaded in CI.
- PII scrubbing enabled (auto-strip email patterns from messages).
- Release tagging tied to git SHA.

### 10.3 Performance

- **Web Vitals** (LCP, INP, CLS) captured client-side, sent to PostHog.
- **Tauri webview perf** (FPS, memory) recorded as a Sentry custom metric per session.
- **Visualizer FPS** rolling 1s average exposed in dev tools; if avg < 45 fps the engine auto-downshifts (per `03-visualizers.md §4` and `§8`).
- **AI latency** per route: ASR-to-first-token, LLM-to-first-token, TTS-TTFB. Dashboard built in PostHog Insights.

### 10.4 Cost monitoring

- **Anthropic dashboard** + a daily Sentry-cron job that pulls token counts and posts to a `#cost-alerts` Slack channel.
- Per-feature LLM cost attribution via a `feature` tag on every Claude call.
- Cache-hit-rate dashboard for `track_card`, `recommendation`, `nl_search`. The single most important operational metric.

---

## 11. Decisions index

For quick scan when this doc is referenced from `BUILD_PLAN.md`:

1. Monorepo: pnpm 10 + Turborepo 2. Web/Desktop/Mobile in `apps/`; shared TS in `packages/`; Hono on CF Workers in `services/api`; Python GPU pipelines in `services/ingest`.
2. Web: Vite + React 19 + TS, Tailwind 4, Zustand. Deploys to existing Vercel project; PWA installable.
3. Desktop: Tauri 2 + Rust audio engine (Symphonia + Rodio + CPAL) **if Rust hire**; otherwise Tauri 2 + libmpv via `tauri-plugin-mpv`.
4. Mobile: Expo 53 + react-native-track-player + custom dev client.
5. Audio: one AudioGraph singleton, one AudioContext, one AnalyserNode per session. Provider abstraction with `Capabilities.canVisualize`.
6. Visualizer: butterchurn + Three.js dual-engine; 8 in-house scenes; eight failure-mode fixes baked in; metadata-mode for DRM tracks.
7. AI: tiered Claude (Haiku 4.5 / Sonnet 4.6 / Opus 4.7-1M). Aggressive prompt caching; never per-listen LLM calls. Streaming over WebSockets via Durable Object.
8. Embeddings: MERT for music-music, CLAP for text-music. pgvector with HNSW.
9. Lyrics: LRCLIB self-hosted mirror + embedded tags + WhisperX fallback.
10. Auth: Better Auth with email/Apple/Google + magic link. Music provider OAuth separately.
11. DB: Neon Postgres + pgvector. R2 for blobs. Meilisearch for catalog text search.
12. Deploy: Vercel (web), Cloudflare Workers (API), Modal (GPU ingest), GitHub Actions for desktop/mobile builds.
13. License hygiene: no AGPL/GPL in repo; SBOM + Grype scan in CI from week one; codec roadmap defers AAC to OS decoders.
14. Telemetry: PostHog self-hosted, Sentry, no third-party trackers in client.
