# FEATURES

> Phased feature catalog for Halftone.
> Phase 0 (week 1–2): pivot the eashan-radio shell into a hybrid music app.
> Phase 1 (week 3–6): MVP that is already better than Spotify on day one.
> Phase 2 (week 7–12): differentiation moats nobody else has shipped.
> Phase 3 (later): ecosystem and platform.
> Author: lead architect. Date: 2026-05-21.

Every Phase 1 feature has a one-line description and acceptance criteria. Phase 2/3 are charters; acceptance is defined when the team starts.

---

## Phase 0 — Pivot (week 1–2)

The goal of Phase 0 is **the existing eashan-radio repo stops being an internet radio app and starts being Halftone** without losing the deployment URL (`prj_mtRsbfCtnr9N4HwSshOIib7RWnsw`) or the salvageable architecture (hooks, stores, Tauri, Media Session). The repo at `/Users/eashangupta/Projects/eashan-radio` becomes `apps/web` inside a new monorepo at `/Users/eashangupta/Projects/halftone`.

### P0.1 Repo rename and monorepo scaffold

- Move `eashan-radio/` contents under `halftone/apps/web/`.
- Create `halftone/package.json` (root) with workspace globs `apps/*` and `packages/*` and `services/*`. Use **pnpm 10** workspaces (better hoisting than npm; lower disk than yarn).
- Add **Turborepo 2.x** for task orchestration (`turbo build`, `turbo dev`, `turbo lint --filter=@halftone/web`). Cache via Vercel Remote Cache.
- Keep `apps/web/.vercel/` in place; do not delete `.vercel/project.json`. Verify the Vercel project still deploys from the new path by updating `vercel.json` at the root with `rootDirectory: "apps/web"`.
- Add `pnpm-workspace.yaml`, `.npmrc` (`engine-strict=true`, `node-linker=hoisted`), root `tsconfig.base.json` with `paths` aliases to `@halftone/*`.
- Acceptance: `pnpm install` from root; `pnpm --filter @halftone/web dev` serves the existing app; `pnpm --filter @halftone/web build` produces the same output as `cd apps/web && npm build` did; Vercel preview on PR works.

### P0.2 Rebrand surface scrub

- Replace all "radio" / "stations" / "tune in" language with track / library / play / queue.
- Replace logo, favicon, app icon, `apple-touch-icon`, social card with the Halftone wordmark + the halftone glyph (provided by Design System team v0).
- Rename Tauri bundle identifier from `com.eashan.radio` to `fm.halftone.app`.
- Update `index.html` title, `meta description`, OG tags, `manifest.webmanifest` `name` / `short_name` / `theme_color`.
- Acceptance: a brand audit grep for the strings "radio", "station", "eashan" returns zero hits in `apps/web/src/`, `apps/web/public/`, and `apps/desktop/src-tauri/`.

### P0.3 Move salvageable code into shared packages

- `src/hooks/` → split: `useKeyboardShortcuts`, `useMediaSession`, `useTauriIntegration`, `useSwipe`, `usePrefersReducedMotion`, `useDebouncedValue`, `useDesktopNotifications`, `useNotifications`, `useOnlineStatus`, `useNetworkRecovery`, `useConnectionQuality` → `packages/util/src/hooks/`.
- `src/hooks/useAudioAnalyzer.ts` → bin it; replaced by `packages/audio/AudioGraph` singleton (see P0.5).
- `src/hooks/useStationMetadata.ts`, `useStationSchedule.ts`, `useAlarm.ts`, `useAmbientSounds.ts`, `useAudioRecorder.ts`, `useListenTracker.ts`, `useAchievements.ts`, `useRecentSearches.ts` → bin (radio-specific) or rewrite for v2.
- `src/stores/playerStore.ts`, `uiStore.ts`, `libraryStore.ts` → move to `packages/state/` and rewrite types around the new `Track` schema.
- `src/stores/alarmStore.ts`, `ambientStore.ts`, `achievementsStore.ts`, `ratingsStore.ts`, `groupsStore.ts` → bin or defer.
- `src-tauri/` → move to `apps/desktop/src-tauri/`. Keep `tauri.conf.json` structure; update bundle id, app name, icons. Audit Cargo deps for radio-specific crates; remove.
- Howler is removed in favor of the new AudioGraph; keep `framer-motion`, `lucide-react`, `three`, `zustand`, `react`, `react-dom`, `tailwindcss`.
- Acceptance: `pnpm typecheck` passes across the monorepo with the new package boundaries; the web app builds.

### P0.4 Catalog provider abstraction

Create `packages/catalog/` with the unified schema:

```ts
type ProviderId = 'apple' | 'subsonic' | 'local' | 'archive' | 'cc' | 'podcast' | 'ai' | 'spotify-readonly';
type Track = {
  id: string;                     // halftone-stable id
  title: string;
  artists: Artist[];
  album?: Album;
  durationMs: number;
  audioFeatures?: AudioFeatures;  // populated by ingest, optional
  providerRefs: ProviderRef[];    // same logical track on multiple providers
  artworkUrl?: string;
  isrc?: string;
  mbid?: string;                  // MusicBrainz
};
type ProviderRef = { providerId: ProviderId; externalId: string; streamUrl?: () => Promise<string>; capabilities: Capabilities };
type Capabilities = { canVisualize: boolean; canStem: boolean; canSeek: boolean; lossless: boolean; offline: boolean };
```

Implement Phase 0 providers as stubs returning seed data:
- `appleProvider` — boots MusicKit JS, calls `MusicKit.getInstance().setQueue({songs: [...]})`. `canVisualize=false` (DRM).
- `archiveProvider` — Internet Archive search/`metadata` endpoints. `canVisualize=true`.
- `ccProvider` — small seed of CC-BY/CC0 catalog (Free Music Archive mirror, ccMixter). `canVisualize=true`.
- `localProvider` — Tauri-only file scanner using `lofty-rs` for tags. `canVisualize=true`.
- `radioProvider` — existing radio stations, kept as a discovery surface ("Live Radio" shelf on Home), not the primary catalog.
- Acceptance: search for "Grateful Dead" returns hits from `archive`, `cc`, and `apple` (if connected) in a unified result list; tapping a result enqueues it via the right provider.

### P0.5 Replace the broken audio path with the AudioGraph singleton

- Create `packages/audio/AudioGraph.ts` per `03-visualizers.md §6`. One `AudioContext`, one `AnalyserNode`, one optional `AudioWorkletNode` for beat detection. Lives for the page session; never recreate on route change.
- Implement `attach(el: HTMLMediaElement)` that sets `crossOrigin='anonymous'` *before* `src` (per `03-visualizers.md §5.1`) and wires source → analyser → destination *before* play.
- Implement `tick()` that updates `features.{fft,waveform,bass,mid,treb,loudness}` in place — no new arrays per frame.
- Implement `resume()` callable from any user gesture.
- Provide a `playerStore` that holds a `currentTrack: Track`, a `queue: Track[]`, and a `provider: Provider` ref; the store mutates the `<audio>` element via the active provider's adapter.
- Acceptance: playing an Internet Archive track shows non-zero FFT bytes in dev tools; the visualizer paints reactive output; pausing and resuming works; switching tracks does not leak AudioContexts (Safari hard-limit is 4 per page, per `03-visualizers.md §4`).

### P0.6 Fix the visualizer

- Create `packages/visualizer/` with the `VisualizerEngine` interface from `03-visualizers.md §6`.
- Ship two engines: `ButterchurnEngine` and `ShaderSceneEngine` (Three.js).
- Bundle ~80 hand-curated butterchurn presets (filter for NaN-prone, strobing, profanity in names per `03-visualizers.md §8`).
- Ship 5 in-house Three.js scenes for v0: spectrum bars (Canvas2D fallback), album-art kaleidoscope, particle field, waveform tunnel, raymarched metaball blob.
- All eight failure-mode fixes from `03-visualizers.md §5` are baked in: CORS-clear source nodes, gesture-driven `ctx.resume()`, wire-before-play, DPR scaling, async preset await, ref-based FFT (no React state), context-loss handler, asset:// protocol on Tauri.
- `prefers-reduced-motion` defaults to scene 1 (calm bars) with epilepsy-safe clamps (<3 flashes/sec per WCAG SC 2.3.1).
- Acceptance: full-screen visualizer on an Internet Archive track runs at 60fps on M1 Air; on iPhone 13 in Safari, average frame time stays under 22ms and downshifts to bars + pixelRatio=1 if it doesn't.

### P0.7 Seed UX shell

- New routes: Home, Search, Library, Now Playing, Settings. (Adventures, DJ chat, Concerts come in Phase 1.)
- Home v0: one "Continue listening" shelf + one "Radio" shelf (the old stations, repositioned) + one "Internet Archive picks" shelf + a `Connect Apple Music` empty state.
- Search v0: a single unified search bar across all connected providers.
- Library v0: read-only mirror of Apple Music library + local files.
- Now Playing v0: full-bleed art, Vibrant-driven background, mini transport, expand to full visualizer.
- Settings v0: providers, audio quality, visualizer picker, motion / reduced-motion toggle.
- Acceptance: all 5 routes load without console errors; mobile viewport renders correctly; keyboard shortcuts from the old hooks (Space=play, arrows=seek) work; Media Session API hooks into lock-screen on macOS and Android.

### P0.8 Deploy parity

- `apps/web` deploys to the existing Vercel project on push. Vercel project root directory updated to `apps/web`; build command unchanged.
- The production URL `https://eashan-radio.vercel.app` redirects to `https://halftone.fm` (or `https://gethalftone.app` if `.fm` is unavailable) via Vercel rewrites once a domain is purchased; until then the existing URL stays live and renders Halftone.
- A health-check route at `/healthz` returns the build SHA.

---

## Phase 1 — MVP that is already better than Spotify (week 3–6)

The goal of Phase 1 is **shipping something a Spotify defector can install today and not miss anything load-bearing**, plus six features Spotify does not have. Grouped by domain.

### 1A. Catalog & Search

- **Unified catalog search.** Single search bar; results blend Apple Music, OpenSubsonic-attached server (Navidrome), Internet Archive, CC seed catalog, podcasts, and local files. Per-source pills to filter. *Accept:* searching "Phoebe Bridgers" returns hits from Apple Music (if connected), plus user library; latency under 300ms p95.
- **Natural-language search.** The search bar also accepts vibe queries: "the whistling indie song from a 2017 commercial" routes to CLAP text-to-audio retrieval over our embedding index. Detected via Claude Haiku 4.5 intent classifier. *Accept:* 10 hand-picked vibe queries each return the right answer in top 3 results (eval set seeded by the AI team).
- **Browse by genre/mood/era.** Faceted browse over the Apple catalog (via MusicKit `/charts`) and over our own embedded indie catalog. *Accept:* "shoegaze 1991-1994" returns a coherent grid.
- **Connect a Subsonic server.** Settings → Music Sources → Subsonic URL + creds. Library tab merges seamlessly. *Accept:* a Navidrome library with 50k tracks lists in <2s.
- **Import Spotify library (read-only).** Use Spotify Web API's library-read endpoints to import playlists and saved tracks into Halftone's library. Match by ISRC/title-artist; the user picks a Halftone provider per missing track (Apple Music, archive, or "leave gap"). Per `02-opensource.md §2.2`, this is a one-time courtesy feature; we do not stream from Spotify.
- **Connect Spotify for audio analysis only.** When connected, Halftone reads `/v1/audio-analysis` for tracks the user plays via *any* provider; beat/bar/segment data drives metadata-mode visualizers for Apple Music tracks. *Accept:* DRM'd Apple Music tracks pulse to the beat (envelope-simulated visualizer using Spotify analysis).
- **Recent / recommended / new releases shelves** on Home, driven by hybrid recommender (content-first per `04-ai-features.md §1.2`).
- **Concerts shelf** on Home (warm-up to the dedicated tab in Phase 2): "your top 5 artists playing within 100mi in the next 90 days," via Bandsintown.

### 1B. Playback

- **One AudioGraph for everything.** Apple MusicKit, HTML5 element (archive, CC, podcasts), file://-via-asset:// (local on Tauri), all funnel into one player surface. Lock-screen / MediaSession integration consistent across providers.
- **Gapless playback.** Dual-buffer `AudioBufferSourceNode` scheduler on web (steal Tone.js pattern per `02-opensource.md §3.1`); libmpv handles it natively on Tauri desktop; RNTP queue handles it on mobile.
- **Crossfade.** User-configurable 0–12s. Defaults: 4s for "Mixes," off for "Albums," 0s for "Gapless-tagged albums."
- **Loudness normalization.** EBU R128 / ReplayGain. Compute at ingest for our catalog; honor existing tags for user uploads; fallback to MusicKit's own leveling for Apple tracks.
- **Parametric EQ + presets.** 10-band, per-output-device. Per `02-opensource.md §1.11` and Roon precedent, this is a power-user feature exposed in Settings → Audio.
- **Audio quality picker.** Auto / FLAC / Opus 256k / MP3 320k / cellular-safe Opus 96k. *Accept:* changing quality mid-playback re-buffers in under 1s without losing position.
- **Multi-output / device picker.** AirPlay 2 on iOS/Mac, Cast on Android/Chrome, Tidal Connect protocol on supported gear (Phase 2 wraps Spotify Connect via SpotConnect protocol — Phase 1 is just AirPlay + Cast).
- **MediaSession integration.** Lock-screen art (animated where supported, per `01-competitors.md §C.23`), prev/next/seek controls on every OS.

### 1C. Queue & Now Playing

- **Now Playing screen.** Full-bleed album art, Vibrant-derived background gradient, large hero typography, mini-transport at bottom, swipe-to-skip on mini-player (per `01-competitors.md §C.4`). Pull-up reveals queue + lyrics + stem controls + "why am I hearing this" + DJ chat.
- **Queue.** Drag-to-reorder (mobile: haptic snap, per Spotify pattern), swipe-to-remove, "play next" / "play later" inline, sleep timer, sleep-at-end-of-album, repeat (one/all/off), shuffle (smart/dumb), smart-shuffle (inject sonically-similar tracks per Spotify 2025 pattern).
- **Lyrics panel.** LRCLIB synced, scrolls in sync, karaoke vocal slider, tap a line to seek, tap+long-press to mark for share.
- **"Why am I hearing this" panel.** Plain-language causal chain. Always-on. The single highest-trust feature (per `04-ai-features.md §5`).
- **Track info card.** Tap album art → "Tell me about this song": history, samples used, related artists, sample sources, lyric meaning. Per `01-competitors.md §C.14` (Genius pattern) — but with Halftone RAG-grounding so no hallucinations.
- **Inline DJ chat.** Long-press the DJ button or swipe up from anywhere → chat panel. Voice or text. Streamed Sonnet 4.6 reply. Queue updates inline.
- **Waveform seek bar (Plexamp signature).** Real waveform precomputed at ingest for our catalog; on-the-fly for local files via Web Audio sample-and-decimate; faked-from-loudness-envelope for DRM'd tracks. Tap-and-drag with sub-second precision.

### 1D. Discovery

- **Sonic Adventures (Phase 1!).** Pick start track, pick destination track, slider for duration (10/30/60/120 min) and "smoothness" — generated playlist that morphs through the catalog. Per `04-ai-features.md §1.1` and `§8`, this is the killer Plexamp-inspired moat we ship at launch, not later.
- **Daylist-style refresh.** Halftone's version is called **"Today's Halftone"** — refreshes 4× daily, hyper-specific generated title, cover art is the title typeset on a Vibrant-derived gradient (per `01-competitors.md §C.7`).
- **Discover Friday.** Weekly per-user mix, sized 30 tracks, narrative-arc-ordered (familiar → adventurous → familiar), each track carries its causal chain.
- **Micro-cluster mixes.** "Yacht rock revival," "phonk for studying," "Midwest emo Monday morning." Generated from MERT cluster embeddings + an LLM titler. Per `01-competitors.md §1` (Niche Mixes).
- **Cratedigger digest.** Nightly agent surfaces 10 tracks under 10k global plays that match your top micro-clusters. Per `04-ai-features.md §10`. Push notification at 9am local time, opt-out per user.
- **Hum-to-search.** YouTube Music pattern (per `01-competitors.md §C.11`). Mic button in search bar; record ≥3s; AI matches to catalog. Implementation: ACRCloud or Audd.io API for fingerprint match.

### 1E. Library

- **Saved tracks / albums / artists.** First-class. Cross-provider; the same logical track shows once even if it exists in your Apple library *and* your Subsonic server.
- **Offline downloads.** Tauri desktop and mobile only (browsers can't do this well). Per-track, per-album, "smart download" of refreshed Today's Halftone overnight on Wi-Fi (per `01-competitors.md §4` — YouTube Music pattern).
- **Smart playlists.** Rule-based. "BPM > 120 AND year >= 2020 AND I haven't heard in 30 days." Per `01-competitors.md §B.13`, this is a power-user feature mainstream apps don't have.
- **Bulk edit.** Multi-select, add to playlist, remove, tag.
- **Per-track and per-album ratings** (5-star or thumb-up/thumb-down, user picks in Settings).
- **Tags.** User-defined; powers smart playlists.
- **Scrobble out.** ListenBrainz primary, last.fm secondary (per `02-opensource.md §2.5`). Background queue; survives offline. Opt-out per source in Settings.

### 1F. Personalization

- **Onboarding without a Spotify export.** Pick 5–10 artists from a curated grid + answer 3 prompts ("what's your background noise?" / "what's your driving music?" / "what's your focus music?") → cold-start CLAP-text retrieval builds an initial taste vector. Per `04-ai-features.md §11`.
- **Onboarding with a Spotify or Apple export.** Optional: paste a Spotify username or upload an Apple Music library export; we ingest the listening history, build the taste vector instantly.
- **Steerable personalization sliders.** On the Now Playing screen: chips for "more energy / less familiar / fewer male vocals / more 90s / less repetitive." Per design ethos #4. The DJ honors these in real time.
- **Taste profile dashboard.** Stats: top artists this week / month / year, top genres, top decades, your taste vector visualized as a t-SNE plot you can rotate. Per `01-competitors.md §14` (Last.fm pattern but always-on, not weekly digest).
- **Always-on Wrapped.** Public profile URL with chart, monthly Replay playlists auto-generated. Per `01-competitors.md §C` (Apple Replay pattern).

### 1G. AI DJ

- **Conversational DJ button on Home.** Sticky pulsing pill at top of Home. Tap = enter DJ mode. Long-press = voice-to-text into a prompt.
- **Voice intros (TTS).** ElevenLabs Flash v2.5 streams the DJ's intro line in <1s perceived latency (per `04-ai-features.md §6.3`). Voice roster: 3 options at launch (calm-night, hyped-morning, friend-of-yours), all consented voice actors.
- **Steerable queue.** "Skip ahead, more upbeat, fewer male vocals" — the queue rewrites in <1s. Per `04-ai-features.md §8`.
- **Cached commentary.** DJ scripts are written by Sonnet 4.6 over a cached prompt (user profile + queue context); each script is reusable for the same queue, so re-listens don't burn tokens. Per `04-ai-features.md §6.2`.
- **Ducks the music** during ASR listen (per `04-ai-features.md §11`).
- **Mood-from-text playlists.** Text prompt → 25-track narrative arc, e.g. "I just got dumped" → devastation-to-defiance arc. Per `04-ai-features.md §10`.

### 1H. Visualizer

- **Dual-engine architecture** per Phase 0; both engines feed off the AudioGraph singleton.
- **Scene picker** in Now Playing (pull-up sheet). 80 butterchurn presets + 8 in-house Three.js scenes at launch.
- **Album-art-reactive scene.** Three.js scene that uses the current artwork as a `DataTexture`, displaces it with FFT, kaleidoscopes it on the beat. Default scene for casuals.
- **VJ params row.** Hue / motion / intensity / kaleido sliders, persisted per-scene in localStorage.
- **Picture-in-picture / standalone window.** Tauri-only on desktop: pop the visualizer out as its own borderless window for "music + work" setups. Per `01-competitors.md §C.16` (Plex Mini-player precedent).
- **Calm mode toggle.** Honors `prefers-reduced-motion`; defaults to scene 1.
- **Metadata mode for DRM tracks.** When playing Apple Music, the visualizer driver swaps from FFT to envelope synthesis from Spotify audio-analysis-on-connect data (if connected) or to a slower color-pulse from the track's loudness curve (if not). Halftone mark in Now Playing changes color to indicate which mode.

### 1I. Lyrics

- **Synced lyrics on every track that has them.** LRCLIB primary (self-hosted mirror per `02-opensource.md §2.8`). Embedded tags secondary. Long-tail tracks fall back to **on-device WhisperX alignment** (Phase 2 ships full server-side karaoke alignment).
- **Karaoke vocal slider.** Continuous 0–100% vocal level, per `01-competitors.md §C.9`. For tracks we have stems for, this is real vocal attenuation; for others, a midrange EQ approximation.
- **Translation toggle.** Inline translation for non-English lyrics via a one-shot Claude Haiku call per (track, language) pair, cached.
- **Tap a line → annotation Q&A.** Phase 2 ships full RAG over Genius; Phase 1 is "tap → Claude generates a short note from the lyric in context." Cached per (line, question).

### 1J. Audio analysis & insights

- **Per-track audio info pop-up.** BPM, key (Camelot notation), energy, loudness (LUFS), danceability, instrumentalness, mood, dominant instruments. Per `04-ai-features.md §2.1` (Essentia).
- **Signal path display.** Roon-style modal: Source (FLAC 24/96) → Decoder → Volume Leveling → EQ → Output (AirPods Pro, AAC-re-encoded). Red dot on first lossy step. Per `01-competitors.md §C.12`.
- **Quality badge.** Halftone mark in Now Playing colored by current quality: white = lossless end-to-end, yellow = lossy step somewhere, blue = AI-generated.

### 1K. Settings

- **Music Sources.** Apple Music / Spotify (read-only) / Subsonic URL / Local Files. Each with status + last-sync.
- **Audio.** Quality, crossfade, loudness normalization, EQ, output device.
- **Visualizer.** Scene picker, intensity, motion, hue, calm mode.
- **AI.** Voice picker, voice on/off, personalization on/off, data-export, "what does Halftone know about me" page.
- **Notifications.** Cratedigger digest, concert alerts, new release radar (per-artist or per-cluster).
- **Account.** Better Auth — Apple, Google, email / password. Per `02-opensource.md §8` and the `email-and-password-best-practices` skill.
- **Privacy.** GDPR / CCPA / Quebec Law 25 export-and-delete (per `02-opensource.md §10.4`).
- **About.** Build SHA, version, halftone glyph credit, "Trust" page link.

### 1L. Mobile (Expo + RN)

- **iOS + Android shared codebase.** Expo SDK 53, custom dev client. Per `02-opensource.md §7.4`.
- **react-native-track-player** for background audio + lock-screen + Android Auto / CarPlay placeholder. Per `02-opensource.md §3.6` / `§7.1`.
- **Bottom-tab nav:** Home / Search / Library / DJ / Settings.
- **Gesture-driven Now Playing.** Swipe up from mini-player → full screen with bounce; swipe down to dismiss; swipe left/right on art = prev/next (per `01-competitors.md §C.4`).
- **Live Activity / Dynamic Island** (iOS): current track + scrubber. Native module.
- **Lock-screen artwork** with animated where supported (per `01-competitors.md §C.23`).
- **Offline downloads** with WiFi-only smart-download for Today's Halftone.
- *Accept:* TestFlight build at end of Phase 1; functional on iPhone 12+ and Pixel 6+.

### 1M. Desktop (Tauri 2)

- **Tauri 2 wrapping the web build.** Mac (Apple Silicon + Intel universal), Windows (x64 + ARM64), Linux (x64 .deb + .AppImage). Per `02-opensource.md §6.5`.
- **Audio engine path:** the web AudioGraph for streaming providers; libmpv shelled out via `tauri-plugin-mpv` for local files (gapless, ReplayGain, etc.). Symphonia + Rodio + CPAL come in Phase 2 if we hire the Rust engineer.
- **System tray** with play/pause/next + Now Playing.
- **Global hotkeys** (media keys + customizable).
- **File picker** (drop a folder, Halftone scans it via `lofty-rs`, dedupes against the cloud library via Chromaprint).
- **Native menu bar** (File, Edit, View, Playback, Window, Help).
- **Auto-update** via Tauri Updater + Vercel-hosted manifest.
- **Picture-in-picture visualizer window.**
- *Accept:* .dmg, .msi, .deb / .AppImage in CI; cold start under 500ms on M1; bundle size under 20MB.

### 1N. Web / PWA

- **Installable PWA** via manifest + service worker. Per `02-opensource.md §8`.
- **Cmd-K command palette** (search, jump to, run DJ prompt). Per `01-competitors.md §C` (not directly cited, but everyone ships this).
- **Keyboard shortcuts** (Space, arrows, J/K/L, /, M, V, Q for queue, L for like).
- **Responsive** down to 360px; the `responsive-design` skill is consulted by the design system team.
- **Light / dark / system theme.** Default = system; dark mode is the canonical brand.
- *Accept:* Lighthouse PWA score >90; mobile Lighthouse perf >85.

---

### Day-1 feature parity matrix

| Feature | Spotify | Apple Music | Plexamp | **Halftone Day 1** |
|---|---|---|---|---|
| Lossless audio | Yes (since late 2025) | Yes (ALAC) | Yes (own files) | **Yes** (FLAC, MusicKit pass-through) |
| Spatial / Dolby Atmos | Yes | Yes | No | OS-decoded only (no own implementation) |
| Hi-Res (24/192) | No | Yes | Yes | **Yes** on own catalog + MusicKit |
| Gapless + crossfade | Yes | Yes | Yes | **Yes** (sweet fades on by default) |
| ReplayGain / loudness norm | Yes | Yes | Yes | **Yes** (EBU R128) |
| Parametric EQ | No | No | Yes | **Yes** (10-band) |
| Lyrics, synced | Yes | Yes | Yes (LRCLIB) | **Yes** (LRCLIB + WhisperX fallback) |
| Karaoke / vocal slider | No | Yes (Sing) | No | **Yes** (continuous slider) |
| Real reactive visualizer | No | No | Yes (FFT bars) | **Yes** (butterchurn + Three.js dual-engine) |
| AI DJ with voice | Yes | Limited | No | **Yes** (sub-1s steered) |
| Voice-prompt steering | Yes (2025) | No | No | **Yes** |
| Natural-language search | Limited (Prompted Playlists) | No | Sonic Sage | **Yes** (CLAP) |
| "Why am I hearing this" | No | No | No | **Yes** (causal chain on every rec) |
| Daily refreshing mix | Daylist (6×) | Made for You | Mixes For You | **Today's Halftone** (4×) |
| Sonic-similarity discovery | Limited | Limited | Yes (Sonic Analysis) | **Yes** (MERT, our own embeddings) |
| Sonic Adventures (A→B morph) | No | No | Yes (local only) | **Yes** (global catalog) |
| Stem-aware playback | No | Sing only | No | Phase 2 (precomputed for top 10%) |
| Generated transitions | No | No | No | Phase 2 (continuous-mix mode) |
| Branching playlists | No | No | No | Phase 2 |
| Concerts as tab | No (buried) | No | No | Phase 2 (shelf in Phase 1) |
| Hum-to-search | No | No | No | **Yes** (ACRCloud) |
| Waveform seek bar | No | No | Yes | **Yes** |
| Lock-screen animated art | No | Yes | n/a | **Yes** (iOS 26+) |
| Multi-room sync | Connect | AirPlay 2 | Yes | AirPlay 2 + Cast (own protocol = Phase 3) |
| CarPlay / Android Auto | Yes | Yes | No | Phase 2 native modules |
| Watch app | Yes | Yes | No | Phase 2 |
| Offline downloads | Yes | Yes | Yes | **Yes** (desktop + mobile) |
| Smart playlists | No | Yes (basic) | Yes | **Yes** (rule-based) |
| Public profile / scrobble | Limited | No | No | **Yes** (ListenBrainz + own) |
| Friend compatibility / Blend | Yes | No | No | Phase 2 |
| Ad-free | Premium only | Yes | Yes | **Yes, always** |
| Paid placement in recs | Yes (Discovery Mode) | No | No | **Never** (contractual) |
| Theming / customization | No | Limited | Yes (palette) | **Yes** (Vibrant per-track; theme marketplace = Phase 3) |
| Plugin / extension SDK | No (Spicetify is unauthorized) | No | No | Phase 3 |

Halftone ships **>80% of the parity-matrix table-stakes on Day 1**, plus six features no competitor has (Sonic Adventures global, "why am I hearing this," real visualizer with steerable params, true natural-language search with CLAP, conversational queue rewrite, hum-to-search). Phase 2 fills the remaining moats; Phase 3 fills the ecosystem.

---

## Phase 2 — Differentiation moats (week 7–12)

Each Phase 2 item is a charter. Acceptance criteria are defined when the team starts; here we set scope and intent.

### 2.1 Stem-aware playback

- Demucs htdemucs_ft pipeline runs on top 10% of our catalog + on-demand for the long tail (per `04-ai-features.md §2.3`).
- Stems stored as 4 Opus-encoded streams in R2; loaded as separate `AudioBufferSourceNode`s and mixed in Web Audio.
- Now Playing pull-up reveals a "Stems" section: Vocals / Drums / Bass / Other sliders (-inf to +12dB, plus solo and mute per stem).
- Karaoke mode is one preset (vocals -inf, lyrics big, ball follows).
- Instrumental mode is another (vocals -inf, no lyrics).
- DJ practice mode: Drums solo (slow down 5–25% with phase-vocoder pitch preservation), Bass solo, etc.

### 2.2 Generated transitions / continuous-mix mode

- Toggle on Now Playing: "Continuous mix."
- Between each pair of tracks, a backend job using MusicGen generates a 12–20s instrumental bridge that shares the BPM ramp + key from track A's outro and track B's intro.
- Per `04-ai-features.md §3.2`, this is the killer continuous-mix feature.
- Falls back to phase-vocoded crossfade if MusicGen generation latency exceeds the buffer.
- Initially only between tracks we control (our catalog, archive, CC, uploads). Apple Music tracks get standard crossfade.

### 2.3 Branching playlists

- Playlists are trees, not lists. "Fork this playlist" copies the tree and lets the user diverge.
- Attribution carried in metadata; if the original updates, forks can pull "upstream changes" with a one-tap merge UI.
- Inpainting: long-press a song or range → "Regenerate this section" with options (more energy, less repetitive, different era, different mood). Per `01-competitors.md §C.21`.
- Public-by-default forks discoverable in a "Forks" tab on each playlist.

### 2.4 Sonic Adventures upgrades

- "Adventures Across the World" — start in Brazilian bossa, end in Detroit techno, 60 minutes, ramps through Brazilian-electronic, French-touch, German-techno over the path.
- "Adventures Across My Life" — start at your most-played track from 2015, end at 2025; the path is your taste evolution.
- "Adventures by Day" — Halftone auto-generates a 24-hour adventure based on time, light, calendar (opt-in).

### 2.5 AR album experiences

- For featured albums, an AR mode (web + native): tilt the phone, the album art parallaxes, layered with the visualizer and the lyrics in 3D. Per `03-visualizers.md §3.10` (raymarched + DeviceOrientation).
- For Tauri desktop: bigger version with mouse-driven parallax.
- Editorial partnerships: 5 albums at launch with custom AR scenes built by the team.

### 2.6 Multi-voice AI DJ with persona

- 10+ ElevenLabs cloned voices, each with a persona: late-night college-radio DJ, hyped morning sports radio, your music-snob friend, NPR weekend host, your grandma, etc.
- User picks a default; can switch per-session.
- Each persona has system-prompt + few-shot examples so the steering and intros sound consistent.
- Per `04-ai-features.md §10` (honorable mention).

### 2.7 Karaoke

- Standalone karaoke mode: full-screen lyrics, vocal-killed track, scoring via pitch detection from mic.
- Friend mode: invite a friend, sing alternating lines, sync via WebRTC.
- Per `01-competitors.md §C.9` extended.

### 2.8 Lyric Q&A and annotation

- RAG over Genius API metadata (annotations, not lyric text — we already have lyric text from LRCLIB).
- "What does this verse reference?" → Claude Haiku call, cached per (track, line, question).
- Tap a sample reference → jump to the sampled track (where we have a provider for it).

### 2.9 AI mashups (user-initiated)

- Pick two tracks → Halftone extracts stems via Demucs, key/tempo-matches via Essentia, recombines (vocals from A over instrumental from B).
- Output is a Halftone-only track; downloadable; sharable as a 30s clip on social.
- Per `04-ai-features.md §3.2`.

### 2.10 Listening companion

- Opt-in always-on commentary mode. Between every track, the DJ drops a 5-second fact ("OK this is from the Lemonade tour, you've played this 14 times this year, the next one is the demo version which is two seconds shorter").
- Cached per-track + per-user; only the user-specific deltas are generated live.
- Per `04-ai-features.md §4`.

### 2.11 Concert agent + Concerts tab

- Concerts becomes a top-level nav tab.
- Agent runs nightly: matches your top 50 artists × Bandsintown × your tracking radius.
- Pre-show playlist: artist's setlist (Setlist.fm API) + warm-up tracks.
- Post-show recap: "you just saw Phoebe Bridgers — here's the encore she played, want it in your library?"
- Phase 3 adds in-app ticket purchase via Ticketmaster / SeatGeek partner.

### 2.12 Friends layer (lightweight, optional)

- Private by default. The user explicitly adds friends (via username, contacts, share link).
- Per-friend compatibility % (per `01-competitors.md §C.13`).
- "Friends listening to" widget on Home shelf (3 entries max; explicitly small).
- Send-a-track DM, shows up in their Inbox shelf.
- No timeline, no comments-on-tracks at launch.

---

## Phase 3 — Ecosystem (later, not week-numbered)

### 3.1 Plugin / extension SDK

- First-party plugin marketplace, sandboxed, signed plugins.
- Capabilities: custom Home shelves, custom Now Playing extensions, custom DJ tools, custom integrations (Discord Rich Presence, etc.).
- Per `02-opensource.md §1.8` (Spicetify proof of demand), `§9` (we build the first-party version).

### 3.2 Public API

- Hono-served REST + GraphQL. Read-only at v1, write-scopes at v1.5.
- Used by third-party apps, hardware integrations, scripting.

### 3.3 Sonos + AirPlay 2 sender / receiver

- We are an AirPlay 2 sender (already in Phase 1 via OS); become a receiver on macOS (other devices can target us).
- Sonos integration via their S2 API.

### 3.4 CarPlay / Android Auto (native modules)

- Native iOS + Android modules wrapping the Halftone audio service.
- Voice-first single-screen UI (per `01-competitors.md §C.24`).

### 3.5 Watch apps

- watchOS: Now Playing complication, on-watch controls, offline downloads via the iPhone bridge.
- Wear OS: same.

### 3.6 Custom visualizer marketplace

- User-submitted GLSL scenes uploaded to a marketplace; community voting; revenue share with creators.
- Built on the Phase 2 plugin SDK.

### 3.7 Hardware partnerships

- Roon-Ready-style certification for Halftone-bit-perfect DACs.
- Halftone Connect protocol (open-spec, like Tidal Connect) for casting to receivers.

---

## Killer demos

Eight scripted 30-second flows that make someone want to switch immediately. These are also the marketing site's hero videos and the launch-day social posts.

### Demo 1 — "Steer the queue mid-song"

User is listening to a chill indie track. Long-presses the DJ button, says "more upbeat, fewer male vocals." 800ms later: ElevenLabs voice says "got it — bringing in some St. Vincent and Olivia Dean," and the next track is St. Vincent's "Pay Your Way in Pain" at the kick-in. The queue panel slides open showing the new ordering with a "rewritten 4 seconds ago by you" badge.

### Demo 2 — "Sonic Adventure across the catalog"

User opens Adventures, picks "Tiny Dancer" by Elton John as start, picks "Strobe" by deadmau5 as destination, slides duration to 30 minutes, taps Generate. A loading sequence (~2s) shows the path on a map of the embedding space: piano-rock → glam → 80s synth-pop → 90s house → progressive house → deadmau5. They tap play. The visualizer is full-bleed, each track's transition smooth.

### Demo 3 — "Why am I hearing this"

User is playing a track they've never heard. They tap the info icon on the Now Playing screen. A bottom sheet slides up: "Because you played 'Black Country, New Road' three times this week, this is in the same micro-cluster (post-rock chamber pop) and you haven't heard it. 64% match." Below: "Show me the signal weights" reveals the breakdown (similarity 0.84, novelty 0.6, cluster 'post-rock chamber pop', boost 0.0 — no paid promotion, ever).

### Demo 4 — "Karaoke with the vocal slider"

User is at a friend's house playing "Take On Me." They drag the vocal slider down to 30%, lyrics scale up to full screen, the bouncing ball lands on each syllable on time. They drag the vocal slider to 0% — pure instrumental, lyrics still tracking — and sing the high note. Halftone scores them via mic.

### Demo 5 — "Hum-to-search finds the thing"

User: "I keep humming this song from a 2017 commercial, I don't know what it is." Taps the mic in the search bar, hums for 5 seconds. Halftone returns: "Featherweight" by The Lumineers, used in a Bose ad in 2017. They tap play; it starts. Below the result, a card: "Want to play more like this?" → one-tap to start a Halftone radio from the seed.

### Demo 6 — "Generated transition between two impossible tracks"

User has continuous-mix mode on. The current track ends; the next track in the queue is a 174 BPM drum-and-bass track and the previous was a 70 BPM jazz ballad. Instead of an awkward cut, a 14-second MusicGen-generated instrumental bridges them: the ballad's chord progression slowly transforms into a half-time DnB break, which kicks into the next track on the downbeat. The visualizer never breaks rhythm.

### Demo 7 — "Cratedigger surfaces something nobody knows"

User opens Halftone in the morning. A "Cratedigger" card on Home: "10 tracks you'd love that nobody's heard." Tap → 10 tracks, all with global play counts under 10k, all matched against the user's top three micro-clusters. They play one. It's perfect. The "why" panel shows: "matches your 'lo-fi instrumental hip-hop' cluster at 0.91 similarity; 4.2k global plays; first heard by Halftone users this week."

### Demo 8 — "Concert agent surfaces a show I'd miss"

User gets a push notification: "Big Thief is at the Brooklyn Steel in 6 weeks. You've played them 47 times this year. Tickets go on sale Friday at 10am." Tap → in-app pre-show playlist already built (their setlist + the album they're touring); a "remind me Friday" toggle; the show appears on Halftone's Concerts tab.

These eight demos are the spec. Every Phase 1 / Phase 2 team works back from them.
