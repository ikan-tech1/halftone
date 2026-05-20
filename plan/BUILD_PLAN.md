# BUILD_PLAN

> Execution plan for Halftone.
> Eight parallel agent teams, charters, deliverables, dependencies, prompts.
> Critical path, verification, risks, iteration loop.
> Author: lead architect. Date: 2026-05-21.

This document tells the orchestrator how to dispatch work and how to know when each team is done. It assumes `VISION.md`, `FEATURES.md`, and `ARCHITECTURE.md` are already in `/Users/eashangupta/Projects/plan/` and that all agents read them before starting.

---

## Team composition

Eight parallel teams. Each team is one or more agent sessions; "model" is the default for the lead session — they can spawn Haiku grunts as needed.

| # | Team | Model | Initial size | Owns |
|---|---|---|---|---|
| 1 | **Pivot & Rebrand** | Sonnet 4.6 | 1 session | Phase 0: monorepo, scrub radio-only language, migrate salvageable code |
| 2 | **Design System** | **Opus 4.7** | 1 session | tokens, primitives, motion, Storybook, RN variants |
| 3 | **AudioGraph + Visualizer** | Sonnet 4.6 | 1 session | `@halftone/audio`, `@halftone/visualizer`, the 8 failure-mode fixes |
| 4 | **Web App / PWA** | Sonnet 4.6 | 1 session | `apps/web` routes, shell, layouts, command palette |
| 5 | **AI & Backend** | Sonnet 4.6 | 1 session | `services/api`, `services/ingest`, `@halftone/ai` |
| 6 | **Catalog Integrations** | Sonnet 4.6 | 1 session | Apple, Subsonic, LRCLIB, MusicBrainz, ListenBrainz, local scanner, Spotify-readonly |
| 7 | **Desktop (Tauri)** | Sonnet 4.6 | 1 session | `apps/desktop`, system tray, hotkeys, file picker, auto-update |
| 8 | **Mobile (Expo)** | Sonnet 4.6 | 1 session | `apps/mobile`, RNTP, lock-screen, gestures |

Lead architect (you, the dispatching agent) runs on **Opus 4.7**. Haiku 4.5 is used by every team for grunt work: file renames, type-only PRs, copy-paste from research, lint fixes.

**Why Opus on Design System.** The Design System team makes calls that every other team is bound by; reversal cost is brutal. The Design System lead is the only team where one extra-good decision per day saves multiple weeks downstream — that's the trade Opus is for.

**Why Sonnet on Architect-not-Design.** The lead architect role (orchestrator) is Opus. The teams executing against this plan are Sonnet because the spec is already detailed; their job is implementation quality, not architectural invention. The Design System lead is the exception — they're inventing the visual language of the product.

---

## Team 1 — Pivot & Rebrand

**Charter.** Take `/Users/eashangupta/Projects/eashan-radio` and turn it into `/Users/eashangupta/Projects/halftone` as a pnpm + Turborepo monorepo, preserving the Vercel project, salvaging hooks/stores/Tauri/Media Session integration, and scrubbing every "radio" / "station" word. Output: Phase 0.1, 0.2, 0.3, 0.8 from `FEATURES.md`. Hand off `apps/web` with a green CI to Team 4.

**Deliverables.**
- `/Users/eashangupta/Projects/halftone/package.json` (workspaces root) + `pnpm-workspace.yaml` + `turbo.json` + `tsconfig.base.json` + `vercel.json` + `.changeset/config.json` + `.github/workflows/ci.yml`.
- `/Users/eashangupta/Projects/halftone/apps/web/` with the eashan-radio src tree migrated under it, dependencies cleaned, build & dev scripts working, deploys to existing Vercel project.
- `/Users/eashangupta/Projects/halftone/apps/desktop/` with the Tauri shell moved over, bundle id `fm.halftone.app`, builds .dmg locally.
- `/Users/eashangupta/Projects/halftone/packages/util/` containing the reusable hooks (`useKeyboardShortcuts`, `useMediaSession`, `useTauriIntegration`, `useSwipe`, `usePrefersReducedMotion`, `useDebouncedValue`, `useDesktopNotifications`, `useNotifications`, `useOnlineStatus`, `useNetworkRecovery`, `useConnectionQuality`).
- `/Users/eashangupta/Projects/halftone/packages/state/` containing rebuilt `playerStore`, `libraryStore`, `uiStore` against the new Track schema (delivered by Team 6 stub).
- Brand audit: zero hits in `apps/web/src/` and `apps/desktop/src-tauri/` for the strings `eashan`, `radio`, `station(s)?`, `tune in`.
- `CLAUDE.md` at repo root pointing to the four plan files.

**Dependencies.** Needs Team 2 v0 tokens to do final brand polish on logo/colors — but starts before Team 2 finishes (uses placeholder halftone-glyph SVG + neutral palette).

**Acceptance gate.**
1. `pnpm install` from root succeeds on macOS + Linux.
2. `pnpm --filter @halftone/web dev` serves the existing app at `localhost:5173`.
3. `pnpm --filter @halftone/web build` produces a deployable dist.
4. `pnpm --filter @halftone/web lint` passes.
5. `pnpm --filter @halftone/web typecheck` passes.
6. PR preview deploy succeeds on Vercel under the existing project id.
7. `apps/desktop` builds a .dmg via `pnpm --filter @halftone/desktop tauri build`.
8. Brand-audit grep returns zero hits.
9. The four plan files (`VISION.md`, `FEATURES.md`, `ARCHITECTURE.md`, `BUILD_PLAN.md`) are copied to `/Users/eashangupta/Projects/halftone/plan/` and linked from the new repo's `CLAUDE.md`.

**Initial prompt (~150 words).**

> You are Team 1, Pivot & Rebrand. Read `/Users/eashangupta/Projects/plan/VISION.md`, `FEATURES.md` (focus §Phase 0), `ARCHITECTURE.md` §1, and `BUILD_PLAN.md` Team 1 section in full. Existing project is at `/Users/eashangupta/Projects/eashan-radio` (React 19 + Vite + TS + Tailwind 4 + Zustand + Howler + Three.js + Tauri 2). Deployed at `https://eashan-radio.vercel.app` via Vercel project `prj_mtRsbfCtnr9N4HwSshOIib7RWnsw` — preserve that deployment URL. Build the monorepo skeleton at `/Users/eashangupta/Projects/halftone/`. Migrate salvageable code per `FEATURES.md` §P0.3 — keep the hooks, stores, Tauri integration, Media Session; remove radio-only modules; replace Howler with a stub that imports `@halftone/audio` (Team 3 will fill it in). Use pnpm 10 + Turborepo 2 + Biome 2 + Vitest 3. Stop when your acceptance gate (Team 1 section) passes; report back with the green CI URL and a Vercel preview link. Use the `block-no-verify-hook` skill on any commit.

---

## Team 2 — Design System

**Charter.** Invent and ship `@halftone/ui` — the design language of the app. Tokens, primitives, motion, layout, Storybook. Both web (React + Tailwind + Radix primitives) and an RN-compatible export for mobile. Publish v0 tokens in week 1 so Teams 4, 7, 8 can build screens.

**Deliverables.**
- `packages/ui/src/tokens/` — color (Vibrant-aware), typography, spacing, radius, elevation, motion-easing, z-index. Tailwind plugin + CSS variables for the same tokens (so RN can read CSS-in-JS shape).
- `packages/ui/src/primitives/` — Button, IconButton, Card, Slider, Toggle, Switch, RadioGroup, Checkbox, Input, Textarea, Select, Modal, Sheet, Toast, Skeleton, Spinner, Tooltip, Popover, Tabs, ContextMenu, CommandPalette, DropdownMenu, ScrollArea. Built atop Radix Primitives where applicable, styled with Tailwind 4 utilities + CSS vars.
- `packages/ui/src/motion/` — motion primitives: `<HeroMorph from={el} to={el} duration={350} />`, `<StaggerList>`, spring presets (`spring.snappy`, `spring.gentle`, `spring.overshoot`). Built on framer-motion (already in eashan-radio's deps).
- `packages/ui/src/layout/` — `AppShell`, `SidebarLayout`, `BottomTabsLayout` (mobile-friendly), `FullBleedLayout`, `Container`, `Stack`, `Grid` primitives.
- `packages/ui/src/components/` — higher-level: `TrackRow`, `AlbumCard`, `ArtistCard`, `PlaylistCard`, `MiniPlayer`, `NowPlayingShell`, `LyricsScroller`, `QueueList`, `Waveform`, `HalftoneMark` (the brand glyph; lossless badge).
- `packages/ui/src/rn/` — RN-variant exports of `TrackRow`, `AlbumCard`, `MiniPlayer`, `NowPlayingShell`, `BottomTabsLayout`. Shared types from `packages/ui/src/types/`.
- Storybook (Storybook 8 + Vite builder) at `packages/ui/.storybook/`, deployed to Vercel under the same project as a preview branch (or its own project — Team 1 decides).
- A `README.md` in `packages/ui/` with the design ethos (six principles from VISION) and component usage notes.
- Five "anchor screens" in Storybook as composition examples: Now Playing (full bleed), Home (shelves), Search (results), Library (grid), Settings (form). These are the design's load-bearing examples.
- A v0 logo: halftone glyph as SVG (two interlocking lines, can be rotated to read as play button / waveform / icon). Delivered as `packages/ui/src/brand/HalftoneMark.tsx`.

**Dependencies.** None — starts on day 1. Publishes v0 tokens (color + typography + spacing) by end of day 2 so other teams can begin building.

**Acceptance gate.**
1. `pnpm --filter @halftone/ui storybook` runs locally; every component has at least one story + an interaction test.
2. Five anchor screens in Storybook are reviewed against the design ethos from `VISION.md` (Lead Architect approves).
3. RN variants of `TrackRow`, `AlbumCard`, `MiniPlayer` consumed by a smoke screen in `apps/mobile` (Team 8 dependency, but Team 2 ships the package).
4. `web-design-guidelines` skill review passes on each anchor screen (use the skill).
5. `accessibility-compliance` skill review passes: keyboard nav, focus rings, ARIA, contrast 4.5:1 minimum.
6. Tailwind plugin exports CSS vars so the entire palette flips when `data-palette={vibrant}` is set on root.

**Initial prompt (~150 words).**

> You are Team 2, Design System. You're the only team on Opus 4.7. Your decisions bind every other team. Read `/Users/eashangupta/Projects/plan/VISION.md` (the six design principles are your specification), `FEATURES.md` §1A-1N (see what we're building), `ARCHITECTURE.md` §1 (monorepo layout for `@halftone/ui`), and `BUILD_PLAN.md` Team 2 section. Use the `frontend-design`, `design-system-patterns`, `responsive-design`, `web-design-guidelines`, `accessibility-compliance`, and `tailwind-design-system` skills as appropriate. Tailwind 4 (already in deps) + Radix Primitives + framer-motion + a Tailwind v4 plugin to expose color tokens as CSS variables that get rewritten from each track's Vibrant palette. Ship the v0 tokens on day 2 so Teams 4/7/8 can unblock. Build Storybook with five anchor-screen compositions; review each against the six VISION design principles. RN variants for the components mobile needs. Stop when the acceptance gate passes; report with a Storybook URL.

---

## Team 3 — AudioGraph + Visualizer

**Charter.** Build `@halftone/audio` (AudioGraph singleton, QueueManager, crossfade, EQ, ReplayGain, MediaSession adapter) and `@halftone/visualizer` (dual-engine VisualizerEngine + 8 in-house scenes), per `ARCHITECTURE.md §2-3` and `03-visualizers.md` whole document. Bake in the eight failure-mode fixes.

**Deliverables.**
- `packages/audio/src/AudioGraph.ts` — singleton, exact API per `ARCHITECTURE.md §2.1`. Includes the AudioWorklet (`packages/audio/worklets/feature-extractor.ts`) for beat onset + rolling BPM.
- `packages/audio/src/QueueManager.ts` — dual `<audio>` element scheduler for web; crossfade + gapless + ReplayGain on web; behind-the-scenes Tauri Rust bridge calls for desktop (with fallback to libmpv via `tauri-plugin-mpv` if no Rust hire by week 3).
- `packages/audio/src/Crossfade.ts`, `Eq.ts`, `ReplayGain.ts`.
- `packages/audio/src/ProviderAdapters/` — adapter contracts that Team 6 implements against (`AppleAdapter`, `SubsonicAdapter`, `ArchiveAdapter`, `CcAdapter`, `LocalAdapter`, `PodcastAdapter`, `AiAdapter`, `SpotifyReadOnlyAdapter`).
- `packages/visualizer/src/engine/ButterchurnEngine.ts` — wraps butterchurn; curated preset list of ~80 in `packages/visualizer/presets/curated.json`.
- `packages/visualizer/src/engine/ShaderSceneEngine.ts` — Three.js renderer; `DataTexture` FFT upload; pixelRatio cap at 2.
- `packages/visualizer/src/scenes/` — 8 scenes per `03-visualizers.md §3` and `ARCHITECTURE.md §3.2`: bars, kaleidoscope, particles, waveform-tunnel, raymarched-blob, generative-fluid, kinetic-lyric-type, live-VJ.
- `packages/visualizer/src/palette/vibrant.ts` — Web Worker computing Vibrant palette per track; results cached by track id in IndexedDB.
- `packages/visualizer/src/types.ts` per `03-visualizers.md §6` exactly.
- Unit tests in Vitest for AudioGraph (no-allocation per-frame check, fft byte sanity, 3-band split correctness against known sine waves).
- Playwright E2E test: open a CORS-clean Internet Archive track in the dev shell, confirm FFT bytes are non-zero, screenshot the visualizer canvas, diff against a baseline.

**Dependencies.** Needs Team 1's monorepo skeleton (week 1). Needs Team 2's tokens for the scene picker UI. Needs Team 6's Catalog stub providing `Track.capabilities.canVisualize` (a one-line type interface).

**Acceptance gate.**
1. `pnpm --filter @halftone/audio test` passes; AudioGraph allocates zero new typed arrays per frame (asserted via heap snapshot diff).
2. The eight failure-mode fixes from `03-visualizers.md §5` each have a regression test.
3. A demo route at `apps/web/src/routes/_demo/viz.tsx` plays an Internet Archive track and renders a full-screen visualizer at 60fps on M1 / under 22ms frame time on iPhone 13 Safari.
4. Three Three.js scenes (kaleidoscope, particle field, raymarched blob) work in butterchurn-disabled mode (proves the dual-engine abstraction).
5. `prefers-reduced-motion` defaults to scene 1; reduced-motion brightness/hue clamps measured to be within WCAG SC 2.3.1.
6. Tauri desktop build plays a local FLAC file via `asset://` protocol and visualizes it (no CORS taint).

**Initial prompt (~150 words).**

> You are Team 3, AudioGraph + Visualizer. Read `/Users/eashangupta/Projects/plan/ARCHITECTURE.md` §2-3 and `/Users/eashangupta/Projects/research/03-visualizers.md` in full (especially §5 failure modes, §6 architecture, §7 minimal implementation, §8 recommendation). Build `@halftone/audio` and `@halftone/visualizer` per `BUILD_PLAN.md` Team 3 deliverables. The eight failure-mode fixes must each have a regression test. One AudioContext per page; mutate FFT buffers in place; never put typed arrays in React state. Butterchurn first, Three.js second, both behind the `VisualizerEngine` interface. 80 curated presets, 8 in-house scenes. Honor `prefers-reduced-motion` and the WCAG strobe clamps. Coordinate with Team 1 (monorepo), Team 2 (palette/scene picker UI), Team 6 (provider capabilities). Use the `playwright` and `verification-before-completion` skills before declaring done.

---

## Team 4 — Web App / PWA

**Charter.** Ship `apps/web` — every Phase 1 route, the shell, command palette, keyboard shortcuts, install-as-PWA, the AI-DJ chat panel UI, all Phase 1 screens listed in `FEATURES.md` §1A-1N.

**Deliverables.**
- Route tree (file-based or `react-router-dom v7`): `/`, `/search`, `/library`, `/library/playlists/:id`, `/library/albums/:id`, `/library/artists/:id`, `/now-playing`, `/adventures`, `/dj`, `/concerts` (Phase 2-ready stub), `/settings/*`.
- App shell with `MiniPlayer` (always visible), `Sidebar` (web ≥ md), `BottomTabs` (web < md), Cmd-K command palette.
- Now Playing full-bleed screen with the dual-engine visualizer mounted, Vibrant-driven background, lyrics panel, queue panel, stems panel (Phase 2-stub), why-am-I-hearing-this panel, DJ chat panel.
- PWA manifest + service worker (Workbox-style; offline shell + recent tracks + Today's Halftone).
- Keyboard shortcuts (Space, arrows, J/K/L, /, M, V, Q, L) wired via `useKeyboardShortcuts` from `@halftone/util`.
- Onboarding flow: Apple Music connect, Spotify connect (read-only), Subsonic connect, taste-vector cold-start grid.
- Settings screens for every category in `FEATURES.md §1K`.
- Lighthouse PWA score ≥ 90; mobile perf ≥ 85.
- Playwright E2E tests for: install PWA, connect Apple Music (mocked), play a track, open Now Playing, ask the DJ a prompt (mocked), navigate via Cmd-K.

**Dependencies.** Team 1 (monorepo + apps/web shell), Team 2 (UI primitives + tokens), Team 3 (audio + visualizer packages), Team 5 (AI API endpoints), Team 6 (provider adapters).

**Acceptance gate.**
1. All Phase 1 routes load without console errors.
2. Mobile viewport (375x812) renders correctly for every route; no horizontal scroll except in waveform.
3. Playwright suite green.
4. Lighthouse PWA + Performance + Accessibility scores meet targets.
5. The five anchor screens in Storybook from Team 2 are visually consistent with `apps/web`'s rendering (screenshot diff <5%).
6. Deploys to Vercel preview on every PR; production deploy succeeds on main.

**Initial prompt (~150 words).**

> You are Team 4, Web App / PWA. Read `/Users/eashangupta/Projects/plan/VISION.md`, `FEATURES.md` §Phase 1 in full, and `ARCHITECTURE.md` §1, 5.5, 7.1. Build `apps/web` per `BUILD_PLAN.md` Team 4 deliverables. Consume `@halftone/ui` (Team 2), `@halftone/audio` and `@halftone/visualizer` (Team 3), `@halftone/ai` client (Team 5), `@halftone/catalog` providers (Team 6). React 19 + Vite + React Router 7. PWA-installable with offline shell + Today's Halftone cache. The Now Playing screen is your hero surface — it must score against VISION ethos #2 (one hero motion: the visualizer is it). Use `vercel-react-best-practices`, `vercel-react-view-transitions`, and `playwright` skills. Coordinate with Team 2 on any new primitive you need (file an issue; do not build it in `apps/web`). Stop when the acceptance gate passes; report with a Vercel preview URL and a Lighthouse screenshot.

---

## Team 5 — AI & Backend

**Charter.** Build `services/api` (Hono on Cloudflare Workers, Durable Objects for DJ sessions, WebSocket streaming), `services/ingest` (Python GPU workers on Modal for Essentia / MERT / CLAP / Whisper / Demucs / Chromaprint), and `@halftone/ai` (the client-side Claude wrapper + prompts + intent classifier). All per `ARCHITECTURE.md §4` and `04-ai-features.md`.

**Deliverables.**
- `services/api/src/routes/` — `auth/*`, `search`, `dj/ws` (Durable Object), `recommendations`, `cards/:track_id`, `lyrics/:track_id/qa`, `adventure`, `concerts`, `agents/cratedigger`, `agents/release-radar`.
- `services/api/src/handlers/ai/router.ts` — tiered Claude routing (Haiku 4.5 / Sonnet 4.6 / Opus 4.7), prompt-caching layer, streaming.
- `services/api/src/db/` — Drizzle schema (per `ARCHITECTURE.md §5.1`), migrations, query helpers.
- `services/api/wrangler.toml` + dev/staging/prod environments.
- `services/ingest/pipelines/` — six Python pipelines (Essentia / librosa, MERT, CLAP, Whisper, Demucs, Chromaprint), each as a Modal app + a TS dispatch shim in `@halftone/api/clients/ingest.ts`.
- `packages/ai/src/` — `client.ts` (Anthropic SDK wrapper using the `claude-api` skill defaults: prompt caching, model routing, streaming), `prompts/` (versioned per `ARCHITECTURE.md §4.6`), `intent/` (search intent classifier), `planner/` (DJ planner), `explainer/` (why-am-i-hearing-this).
- `tools/eval/` — eval suites for each prompt; CI gate.
- Cache-hit-rate dashboards in PostHog (per-feature LLM cost attribution).
- Sentry releases + source maps for the Worker.

**Dependencies.** Team 1 (monorepo + Better Auth scaffold), Team 6 (catalog provider clients — calls from the API), Team 2 (none; this team has no UI).

**Acceptance gate.**
1. `pnpm --filter @halftone/api dev` runs the Worker locally with miniflare; all routes return well-typed responses.
2. The DJ WebSocket endpoint streams a complete DJ session in <1s perceived latency end-to-end (mock TTS for the test).
3. The Sonnet 4.6 prompt cache hit-rate on the user-profile cache is >80% in the integration test (asserted via Anthropic API response metadata).
4. The NL search endpoint correctly routes 8/10 hand-picked vibe queries (per FEATURES eval set).
5. The ingest pipelines process a 10-track demo album end-to-end and persist all six derived rows (audio_features, embedding_mert, embedding_clap, lyrics, stems, fingerprint) within 5 minutes.
6. Cost monitoring: a `daily-cost` cron job posts a slack `#cost-alerts` summary; thresholds set (alert at $50/day, panic at $200/day).
7. Eval suite for every prompt passes the floor scores.

**Initial prompt (~150 words).**

> You are Team 5, AI & Backend. Read `/Users/eashangupta/Projects/plan/ARCHITECTURE.md` §4-5, 7.2-7.3 and `/Users/eashangupta/Projects/research/04-ai-features.md` in full. Build `services/api` (Hono on Cloudflare Workers + Durable Objects for DJ sessions + WebSocket streaming), `services/ingest` (Python on Modal: Essentia/librosa, MERT, CLAP, Whisper, Demucs, Chromaprint), and `@halftone/ai` (the client wrapper). The architectural rule is **no per-listen LLM calls** — cache at track-card, session-DJ-script, and recommendation granularities (see `ARCHITECTURE.md §4.3`). Tiered Claude per `§4.1`; prompt caching aggressive. Use the `claude-api` skill (it knows the model versions and the caching patterns), `neon-postgres` skill, `pgvector` patterns, `llm-evaluation` for eval suites, and the `embedding-strategies` + `vector-index-tuning` + `hybrid-search-implementation` + `rag-implementation` skills as you build. Coordinate with Team 6 on provider clients you call. Stop when the acceptance gate passes; report with a per-route latency table.

---

## Team 6 — Catalog Integrations

**Charter.** Build `@halftone/catalog` (unified Track model + dedupe), `@halftone/data` (API clients for every external service we touch), and all eight provider adapters from `ARCHITECTURE.md §2.4`. This team is the "everything talks to everything" team.

**Deliverables.**
- `packages/catalog/src/model/` — `Track`, `Album`, `Artist`, `ProviderRef`, `Capabilities` Zod schemas.
- `packages/catalog/src/providers/` — all 8 adapters per `ARCHITECTURE.md §2.4`: Apple, Subsonic, Archive, CC, Local, Podcast, AI, SpotifyReadOnly.
- `packages/catalog/src/search/` — unified search router (calls Meilisearch + each connected provider in parallel; merges with dedupe).
- `packages/catalog/src/dedupe/` — ISRC / MBID / Chromaprint fingerprint dedupe.
- `packages/data/src/apple/` — MusicKit JS wrapper (boot, sign in, library, search, playlists, audio features).
- `packages/data/src/subsonic/` — OpenSubsonic client (per `02-opensource.md §2.1`).
- `packages/data/src/lrclib/` — LRCLIB client; provision for self-hosted mirror URL via env.
- `packages/data/src/musicbrainz/` — MusicBrainz API client with rate-limit (1 req/s) + local cache.
- `packages/data/src/listenbrainz/` — scrobble out.
- `packages/data/src/lastfm/` — scrobble out + recommendation pull.
- `packages/data/src/bandsintown/` — concerts API.
- `packages/data/src/spotify/` — read-only library + `/v1/audio-analysis` only. No streaming calls.
- `packages/data/src/podcastindex/` — RSS catalog metadata.
- `apps/desktop/src-tauri/` Rust crate: local file scanner using `lofty-rs`, plus fingerprint-via-fpcalc (Chromaprint binary).
- Self-hosted **LRCLIB mirror** deployed on Fly.io (single Rust binary + SQLite, per `02-opensource.md §2.8`).
- Self-hosted **MusicBrainz dump** mirrored to Postgres weekly (cron worker).

**Dependencies.** Team 1 (monorepo, Tauri shell). Team 3 (provider adapter contract from `@halftone/audio`). Team 5 (calls into and out of the API).

**Acceptance gate.**
1. Apple MusicKit JS wraps cleanly: sign in, list library, play a track, get audio features. Verified by a `apps/web/src/routes/_demo/apple.tsx` smoke route.
2. Subsonic provider connects to a Navidrome demo server (we run one in CI), lists library, plays a track.
3. Internet Archive provider returns top results for "Grateful Dead 1977"; playback works in the browser with CORS-clean source.
4. Local file scanner on Tauri reads a directory of FLAC/MP3 files; reads tags via `lofty-rs`; fingerprints via fpcalc; dedupes against cloud library.
5. LRCLIB mirror responds to `/api/get` requests; latency p50 < 50ms.
6. Spotify read-only flow: import a public Spotify playlist into Halftone; library shows 80%+ resolved tracks across Apple+Archive providers.
7. Unified search returns merged results from all connected providers within 300ms p95.

**Initial prompt (~150 words).**

> You are Team 6, Catalog Integrations. Read `/Users/eashangupta/Projects/plan/ARCHITECTURE.md` §2.4, 5, 9.3 and `/Users/eashangupta/Projects/research/02-opensource.md` in full. Build `@halftone/catalog` (the unified model + 8 provider adapters), `@halftone/data` (every external API client), the LRCLIB self-hosted mirror, and the MusicBrainz weekly dump mirror. Per the wedge in VISION, our streaming providers are: Apple MusicKit (legit), Subsonic/OpenSubsonic (Navidrome users — instant distribution), Internet Archive, our own CC seed catalog, local files (Tauri only), podcasts, AI-generated, and Spotify-read-only-for-analysis. Spotify Web Playback SDK is BANNED — do not even sketch it. Use the `tauri-rs` `lofty-rs` for Tauri local scanning; Chromaprint via fpcalc binary (LGPL — dynamic-link only). Coordinate with Team 3 (audio adapter contracts), Team 5 (which API endpoints call you). License hygiene: nothing AGPL/GPL in repo; SBOM scan must pass.

---

## Team 7 — Desktop (Tauri)

**Charter.** Ship `apps/desktop` as a Tauri 2 binary on Mac (universal), Windows (x64 + ARM64), Linux (.deb + .AppImage). System tray, global hotkeys, file picker, native menus, auto-update. The audio engine path is **libmpv via `tauri-plugin-mpv`** for Phase 1; if a Rust hire lands by week 3 they pivot to Symphonia + Rodio + CPAL (per `ARCHITECTURE.md §2.6`).

**Deliverables.**
- `apps/desktop/src-tauri/` Tauri 2 shell wrapping the `@halftone/web` build.
- Bundle id `fm.halftone.app`.
- System tray with play/pause/next + Now Playing thumbnail.
- Global hotkeys: media keys (handled OS-level via SMC / SMTC / MPRIS) + customizable (default: Cmd+Opt+Space for play/pause from anywhere).
- File picker: drag a folder onto the app icon → Halftone scans it.
- Native menus per platform (File, Edit, View, Playback, Window, Help).
- Tauri Updater + Vercel-hosted manifest at `apps/desktop/release/latest.json`.
- Code signing pipeline: Apple Developer ID + notarization (macOS), EV cert (Windows).
- CI workflow at `.github/workflows/release-desktop.yml` building macOS-14 + macOS-13 + windows-latest + ubuntu-22.04.
- Picture-in-picture visualizer window: a borderless secondary window that runs the visualizer scene full-bleed, transparent background; user can pop it onto a second display.

**Dependencies.** Team 1 (Tauri shell migration), Team 4 (the web build it wraps), Team 3 (the visualizer that runs in the PiP window).

**Acceptance gate.**
1. `.dmg`, `.msi`, `.deb`, `.AppImage` artifacts produced in CI matrix.
2. Cold start under 500ms on M1 Air.
3. Bundle size under 20MB.
4. System tray works on all three OSes.
5. Media keys (play/pause/next/prev) work on all three OSes via OS APIs (no app focus required).
6. Auto-update flow: install v0.1.0, push v0.1.1 to update manifest, app updates on relaunch.
7. PiP visualizer window pops out and renders at 60fps on M1.

**Initial prompt (~150 words).**

> You are Team 7, Desktop (Tauri). Read `/Users/eashangupta/Projects/plan/ARCHITECTURE.md` §1, 2.6, 7.4 and `/Users/eashangupta/Projects/research/02-opensource.md` §6 (Tauri vs Electron — we chose Tauri 2). Build `apps/desktop` as a Tauri 2 shell wrapping the `@halftone/web` build. Phase 1 audio engine: libmpv via `tauri-plugin-mpv` (Feishin-proven). If a Rust engineer lands by week 3, pivot to Symphonia + Rodio + CPAL per `ARCHITECTURE.md §2.6` — keep the Tauri command surface stable so the swap is transparent to `@halftone/audio`. System tray + global hotkeys + native menus + auto-update via Tauri Updater + Vercel manifest. Code signing for Mac + Windows. CI matrix across 4 OSes producing 4 artifact types. Picture-in-picture visualizer window is your distinctive desktop feature (Plexamp parity). Use the `block-no-verify-hook` skill on commits.

---

## Team 8 — Mobile (Expo)

**Charter.** Ship `apps/mobile` as an Expo 53 app for iOS + Android. react-native-track-player for background audio. Lock-screen artwork (animated where supported). Gesture-driven Now Playing. CarPlay + Android Auto stubs (full native modules in Phase 2). TestFlight + Internal Testing by end of Phase 1.

**Deliverables.**
- `apps/mobile/` Expo project with custom dev client (so we can ship native modules).
- react-native-track-player wired to the same `@halftone/audio` provider abstraction (RN-shaped wrapper).
- Bottom tabs: Home / Search / Library / DJ / Settings (Concerts swaps in for DJ at Phase 2 if we add a DJ FAB).
- Gesture-driven Now Playing: swipe-up to expand from mini-player; swipe-down to dismiss; swipe-left/right on art = prev/next; long-press for menu.
- Live Activity / Dynamic Island on iOS (native module).
- Lock-screen animated artwork on iOS 26+ (native module).
- Offline downloads with WiFi-only smart-download of Today's Halftone.
- Onboarding flow optimized for mobile (one-tap Apple Music connect via MusicKit native, not JS).
- Native MusicKit framework for iOS audio (so Apple-source tracks play with full Apple Music quality, not via the JS SDK).
- EAS Build pipeline + TestFlight + Internal Testing distribution.

**Dependencies.** Team 1 (monorepo). Team 2 (RN variants of `TrackRow`, `AlbumCard`, `MiniPlayer`, `BottomTabsLayout`). Team 3 (an RN-compatible AudioGraph shim wrapping RNTP). Team 6 (catalog providers).

**Acceptance gate.**
1. iOS app installs on iPhone 12+ via TestFlight; cold start under 2s.
2. Android app installs on Pixel 6+ via Internal Testing; cold start under 2.5s.
3. All 5 bottom tabs navigable; back gesture works.
4. Background audio + lock-screen controls work on both iOS and Android.
5. Swipe-to-skip on mini-player + Now Playing art works smoothly.
6. Live Activity / Dynamic Island appears on iPhone 14 Pro+.
7. Offline download + playback works on both platforms.
8. CarPlay + Android Auto stubs register correctly (full UI is Phase 2).

**Initial prompt (~150 words).**

> You are Team 8, Mobile (Expo). Read `/Users/eashangupta/Projects/plan/ARCHITECTURE.md` §1, 7.5 and `/Users/eashangupta/Projects/research/02-opensource.md` §7. Build `apps/mobile` as Expo 53 + custom dev client + react-native-track-player for background audio. Shared TS with `@halftone/state`, `@halftone/catalog`, `@halftone/data`, `@halftone/ai`. Use RN variants of `@halftone/ui` (Team 2 ships those). On iOS, use native MusicKit framework (not the JS SDK) for Apple Music — Apple-source audio quality matters. Lock-screen art + animated art (iOS 26+). Gesture-driven Now Playing: swipe-up to expand, swipe-left/right on art = prev/next. Live Activity + Dynamic Island via native modules. EAS Build + TestFlight + Google Play Internal Testing. Use the `vercel-react-native-skills` and `react-native-architecture` skills as you build, and `react-native-design` for UX patterns. Stop when the acceptance gate passes; report with TestFlight + Play Internal Testing invite links.

---

## Critical path

```
Day 1                          Week 1               Week 2-3               Week 4-5               Week 6
──────                         ──────               ───────                ───────                ──────

Team 1 ─────► [Monorepo skeleton] ─────────► [hand off apps/web,
              (P0.1, P0.2)        (P0.3-P0.8)   apps/desktop]

Team 2 ─────► [v0 tokens] ─► [primitives v1] ─► [composed components,
              (day 2 publish)  (week 1 end)      RN variants, Storybook]

Team 3                       ─► [AudioGraph singleton,
                                  Butterchurn engine]
                                ─► [Three.js engine,
                                     8 scenes, eight failure-mode fixes]
                                ─► [hand off to Team 4]

Team 4                                                      ─► [All Phase 1 routes,
                                                                  Now Playing, DJ chat UI,
                                                                  Cmd-K, PWA]
                                                                                       ─► [Lighthouse pass,
                                                                                            Vercel prod]

Team 5                       ─► [Hono + DB schema,        ─► [Ingest pipelines
                                  Better Auth wired]          (Essentia,MERT,CLAP)]
                                                              ─► [DJ Durable Object,
                                                                  NL search, why-am-I, Adventures]
                                                                                       ─► [Cratedigger,
                                                                                            concert agent]

Team 6                       ─► [Catalog model,           ─► [Apple, Subsonic,
                                  provider stubs]             Archive, LRCLIB mirror,
                                                              MusicBrainz dump]
                                                                                       ─► [Local scanner Tauri,
                                                                                            unified search]

Team 7                                  ─► [Tauri shell +
                                            libmpv +
                                            tray + hotkeys]
                                                              ─► [auto-update, code signing,
                                                                  PiP visualizer]

Team 8                                  ─► [Expo dev client +
                                            RNTP + bottom tabs]
                                                              ─► [native MusicKit,
                                                                  gesture Now Playing,
                                                                  lock-screen art]
                                                                                       ─► [TestFlight +
                                                                                            Play Internal Testing]
```

### Sequencing rules

- **Team 1 must finish Phase 0 before Teams 4/7/8 can do meaningful work.** P0.1-P0.3 are blocking; P0.8 (deploy parity) is not blocking but should be done by end of week 1.
- **Team 2 must publish v0 tokens (color + typography + spacing) by end of day 2.** Teams 4/7/8 cannot build screens without them. v0 tokens are not the final design — they're a freezable spec that downstream teams build against without rework risk.
- **Team 3 must publish AudioGraph + Butterchurn engine by end of week 2.** Team 4's Now Playing screen depends on it. The Three.js engine + 8 scenes can land later in week 3 without blocking.
- **Team 5's DB schema + Better Auth wiring is week-1 blocker for Team 4** (auth screens) and **week-2 blocker for Team 6** (which writes to the DB).
- **Team 6's provider stubs are week-1 blocker for Team 3** (provider adapter contracts) — one-day work for both teams to agree on the interface.
- **Critical-path bottleneck**: Team 5's DJ Durable Object + streaming pipeline. If it slips past week 4, the Phase 1 launch demo (Killer Demo #1) doesn't work. Lead architect monitors weekly.

### Parallelization opportunities

Use the `dispatching-parallel-agents` skill. Teams 2, 3, 5, 6 can all start day 1 once Team 1 lands the monorepo skeleton (day 1 hard target). Teams 4, 7, 8 are batched at week 2 once the package skeleton is stable.

---

## Verification strategy

Per the `verification-before-completion` skill, every team's deliverables include explicit verification artifacts. No team self-declares done; each team's acceptance gate is reviewed by the lead architect before sign-off.

| Deliverable shape | "Done" means |
|---|---|
| TS package | Unit tests in Vitest; `pnpm typecheck` and `pnpm lint` green; published Storybook stories if UI |
| Route / screen | Playwright E2E covering the happy path + at least one error path; visual screenshot diff vs Team 2 anchor screen |
| Worker route | Integration test against miniflare; latency assertion (`<300ms p95` or per-route target) |
| AI prompt | Eval suite passes floor score; cost/token assertion in test fixture |
| Provider adapter | Live test against the real service (mocked in CI for cost; manually verified by lead arch in staging) |
| Mobile build | TestFlight or Internal Testing build URL; smoke test on a real device |
| Desktop build | All 4 artifacts produced by CI; manual install on Mac + Windows test machines |

Cross-cutting gates run on every PR:
- `pnpm lint`, `pnpm typecheck`, `pnpm test`.
- License scan (SBOM via Syft, Grype + custom Python check for AGPL/GPL).
- Bundle-size budget per app (web: dist ≤ 800KB initial JS; desktop: under 20MB; mobile: under 60MB ipa).
- Lighthouse mobile + desktop on `apps/web` PR preview.
- `web-design-guidelines` + `accessibility-compliance` skill audits on any PR touching UI primitives.

The lead architect uses the `code-review` skill for cross-team PRs that touch architectural seams (provider contract, AudioGraph API, AI route shape).

---

## Risk register

Ranked by impact × probability.

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | **Spotify shuts off the `/v1/audio-analysis` endpoint** for third parties (escalating their April 2025 policy) | High — kills the metadata-mode visualizer for Apple catalog | Degrade gracefully: pulse from MusicKit's `tempo` field. Document the dependency as best-effort. Don't put any user-visible feature behind it as the only path. |
| 2 | **LLM cost overruns** despite caching | High — runaway burn | Cost-monitor cron from week 1 (Team 5 acceptance gate); per-feature attribution; budget alerts at $50/$200/day; circuit-breaker that downgrades Sonnet→Haiku if daily spend exceeds 110% of baseline |
| 3 | **AGPL/GPL contamination** via a transitive dep | High — relicensing nightmare at Series A | SBOM + Grype in CI from week 1 (`tools/license-scan/`); PR-blocking; AGPL/GPL deps are explicit reject |
| 4 | **No Rust hire by week 3** | Medium — desktop audio is libmpv-only | Plan B is built in: libmpv via `tauri-plugin-mpv` is the Phase 1 path; Symphonia+Rodio+CPAL becomes Phase 2 if the hire lands. Team 7 acceptance gate doesn't depend on Rust |
| 5 | **Apple MusicKit JS auth flow has a regression** in the next Apple Music release | Medium — bricks our Apple catalog | Bring-your-own-subscription model means we don't depend on Apple's goodwill; if it breaks, we explain and wait; meanwhile our own catalog + Subsonic + Archive still work |
| 6 | **Visualizer FFT taint** due to a CORS-misconfigured provider | Medium — silent zero-data bug | Six of the eight failure-mode fixes from `03-visualizers.md §5` are CORS-related; each has a regression test in Team 3's acceptance gate |
| 7 | **Lyrics gaps** (LRCLIB doesn't have a track) | Low — single-track UX papercut | Triple fallback: LRCLIB → embedded tags → WhisperX server-side alignment in Phase 1.5 |
| 8 | **Demucs stem quality on non-Western or classical music** | Low — power feature is limited for some catalogs | Phase 2 deliverable; clear UI badge "stems unavailable for this track"; precompute only the top 10% to keep storage in budget |
| 9 | **ElevenLabs TTS latency spikes during peak** | Low — DJ feels slow | Backup TTS provider (OpenAI TTS) configured per `ARCHITECTURE.md §4.7`; A/B circuit-breaker |
| 10 | **Vercel project lock-in** if we ever need to migrate | Low | All build scripts are framework-agnostic; the only Vercel-specific thing is the preview-deploy workflow. Migration to Cloudflare Pages or self-hosted is a 2-day port |

---

## Iteration loop

After the first wave (week 6, Phase 1 launches):

1. **Internal review week (week 7).** Lead architect + each team lead run a structured retro using the `code-review-excellence` and `receiving-code-review` skills. Output: a v1.1 scope doc.
2. **Real-user analytics review (week 8, after 7 days of closed-beta data).** PostHog dashboards drive Phase 2 prioritization. Specifically:
   - Activation funnel (download → connect provider → first play → first DJ prompt).
   - Per-feature engagement (Sonic Adventures usage, NL search usage, "why am I hearing this" tap rate — the trust metric).
   - Retention curve at day 1 / 7 / 30.
3. **Cost-of-feature analysis.** For every AI feature, compute $/MAU. Reprioritize Phase 2 if any feature exceeds $0.30/MAU.
4. **Phase 2 kickoff.** Teams 3, 5, 6 split into focused sub-teams for the 12 Phase 2 charters (stems, generated transitions, branching playlists, multi-voice DJ, karaoke, lyric Q&A, AI mashups, listening companion, concert agent UI, friends layer, Sonic Adventures upgrades, AR album experiences). Same Sonnet 4.6 default, same acceptance-gate discipline.
5. **External feedback loop.** Closed-beta users get a single feedback channel (in-app, plus a Notion form). Weekly triage; bugs that hit ≥3 unique users get an issue automatically.
6. **The launch-week press list.** Lead architect drafts the launch comms; engineering teams supply the eight killer demos as production-quality video by week 6.
7. **The Trust page.** Published with launch: explicit commitments on no paid placement, no ads, content-first ranking, signal-path transparency, GDPR rights. This is the document that converts Spotify defectors at the rate that justifies the work.

---

## Closing note

This plan is the spec. The teams execute against it. The lead architect (orchestrator) holds the line on the four documents in `/Users/eashangupta/Projects/plan/` — changes require a PR to that directory and a one-line CHANGELOG entry. No team modifies VISION / FEATURES / ARCHITECTURE / BUILD_PLAN without that PR. Drift from spec is the most expensive thing that can happen in the first six weeks; the prevention is one place, one document, one PR.
