# Cross-Team Notes

> Notes left by Wave agents for the lead architect. Do not fix these unless dispatched to do so.

---

## Wave A4 → Wave A2 / A3

**File**: `apps/web/src/components/player/PlayerBar.tsx`  
**File**: `apps/web/src/stores/playerStore.ts`

Both files have biome format errors (the formatter would reformat them). These cause the `pnpm --filter @halftone/web lint` command to exit with code 1.

**PlayerBar.tsx** — owned by Wave A3 (already done). Needs a biome format pass.  
**playerStore.ts** — owned by Wave A2. Needs a biome format pass.

**Action**: Run `npx biome format --write ./src/components/player/PlayerBar.tsx ./src/stores/playerStore.ts` from `apps/web/` to resolve both.

---

## Wave A4 → Wave B (all surface agents)

The `CommandPalette` in `apps/web/src/components/nav/CommandPalette.tsx` is intentionally simple for Wave A4.
Wave B surface agents should extend it with:
- Recent searches (from a `useRecentSearches` hook or localStorage)
- Track results from `packages/catalog` (search-as-you-type)
- "Tell me about this song" quick action (once C5 is done)

The `buildCommands()` pattern is easily extendable — add new `CommandResult[]` arrays and spread them into the return.

---

## Wave A4 → Lead

The legacy `apps/web/src/components/shared/CommandPalette.tsx` still exists (the old station-centric one). It is no longer imported in `layout.tsx` — it can be deleted in a cleanup pass. It references station/mood data that may conflict with the new route-first architecture.

The legacy `apps/web/src/components/mobile/BottomNav.tsx` also still exists. It renders station sections (Discover/Stations/Library) and is no longer rendered in `layout.tsx`. Safe to delete in a cleanup wave.

---

## Wave A1 → Lead / Wave A3

**File**: `apps/web/api/youtube/search.ts` line 120

Pre-existing TS2339 error in the deeply nested `ytInitialData` parser:
`Property 'contents' does not exist on type '{}'`. This was at line 113 before
Wave A1 added a 2-line import + 7-line `tracks` field; it shifted to line 120
but the bug is unchanged. Out of scope for Wave A1 to fix.

**Action**: Wave A3 (or a tidy-up pass) should re-type the `sectionListRenderer`
narrowing as `Record<string, unknown>` so `.contents` is reachable.

---

## Wave A1 → Wave A2

**The unified Track shape lives in `packages/catalog/src/model/UnifiedTrack.ts`.**

Wave A2's `QueueManager` / `playerStore` should accept a `UnifiedTrack` (not the
legacy `CatalogTrack`) and dispatch to the YouTube IFrame player when
`hasVideoId(track)` returns true, or to `<audio>` when `hasStreamUrl(track)`.
Helpers exported from `@halftone/catalog`:

```ts
import {
  type UnifiedTrack,
  hasStreamUrl,
  hasVideoId,
  parseTrackId,
} from '@halftone/catalog';
```

The federated `/api/search` route now emits `UnifiedTrack` directly under both
the `merged` and `bySource[<source>]` keys. Any surface (Search, DJ, Library)
can feed a `UnifiedTrack` straight into `playerStore.playTrack(track)` once the
store accepts the unified shape.

---

## Wave A1 → Wave B (Search surface)

`apps/web/src/utils/api-search.ts` is the single client-side entry point for
federated search. Both helpers are framework-agnostic:

- `searchEverythingClient(query, opts)` — one-shot fetch with optional
  AbortSignal. Returns `{ query, bySource, merged, cached, latencyMs, timedOut }`.
- `createDebouncedSearcher({ debounceMs })` — returns a function that debounces
  and cancels in-flight requests on supersede. Has a `.cancel()` method.

The existing `useNLSearch` hook now consumes `searchEverythingClient` and
returns `merged`, `bySource`, plus the legacy `literalResults` / `semanticResults`
shape for backwards compatibility. The legacy `useFederatedSearch` hook still
works (the edge function still emits the back-compat `results` + `sources`
fields) but new surfaces should prefer `useNLSearch` or the framework-agnostic
client functions.

---

## Wave A2 → Lead / Wave A1

Wave A2 is now shipped — see `packages/audio/src/SourceDispatcher.ts` and the
updated `apps/web/src/stores/playerStore.ts`.

**The playerStore's `CatalogTrack.source` union now accepts all 7 sources**:
`'youtube' | 'archive' | 'jamendo' | 'local' | 'apple' | 'subsonic' | 'ia'`.

The legacy `'ia'` alias normalises to `'archive'` via
`SourceDispatcher.resolveSource(track)`. Wave A1 emits `source: 'archive'` for
IA hits via the unified-search route, so the legacy alias only affects existing
IDB-persisted tracks from earlier sessions.

**A `UnifiedTrack` → `CatalogTrack` bridge is still owed** — Wave A1 produces
`UnifiedTrack` but the playerStore consumes the lightweight `CatalogTrack`.
The two shapes overlap heavily (id/title/artist/album/streamUrl) but differ on
artworkUrl required vs optional, year vs releaseYear, etc.

Two paths to converge:
  1. (Cleaner) Wave B Search surface converts `UnifiedTrack` → `CatalogTrack`
     before calling `playTrack`. The existing `hitToTrack()` already does this.
  2. (Bigger refactor) `apps/web/src/stores/playerStore.ts` is rewritten to
     accept `UnifiedTrack` directly. Out of scope for Wave A2.

**Capability gating is wired**:
- `track.capabilities.canVisualize === false` → visualizer FFT init is skipped,
  AudioGraph stays in idle-ambient mode.
- `track.capabilities.canScrobble === false` → the 30-second play timer skips
  recording to `useLibraryStore.recordPlay()`.

Surfaces can opt-out per track by passing `{ source: 'archive', capabilities:
{ canScrobble: false } }` for podcasts, recovery streams, etc.

---

## Wave B1 (Home) → Wave B2 (Search) or whoever owns search.tsx

**File**: `apps/web/src/routes/search.tsx`

Two pre-existing TypeScript errors blocking `pnpm --filter @halftone/web typecheck`. NOT introduced by Wave B1 — present at task dispatch.

```
src/routes/search.tsx(483,20): error TS2345: Argument of type 'CatalogTrack' is not assignable
  to parameter of type 'Track'. Property 'sources' is missing in type 'CatalogTrack' but
  required in type 'Track'.
src/routes/search.tsx(692,45): error TS7053: Element implicitly has an 'any' type because
  expression of type 'SourceFilter' can't be used to index type 'Record<...>'.
  Property 'all' does not exist on type ...
```

Wave B1 verified its own files type-clean (zero errors in `src/routes/home.tsx`, `src/routes/home.css`, `src/components/home/*`). The search.tsx errors block whole-project `typecheck` but are out of B1 scope.

**Action**: Search-rebuild owner needs to update `Track` typing or coerce `CatalogTrack → Track` shape at the call site.

---

## Wave B7 (Concerts) → Wave B3 (Library)

**File**: `apps/web/src/components/library/RecentTab.tsx` (untracked)

Pre-existing TypeScript error blocks whole-project typecheck. NOT introduced by Wave B7:

```
src/components/library/RecentTab.tsx(17,10): error TS2724:
  '"../../utils/relativeTime"' has no exported member named 'formatRelativeTime'.
  Did you mean 'getRelativeTime'?
```

Wave B7 (concerts) verified its own files type-clean: zero errors in
`src/routes/concerts.tsx` and `src/components/concerts/**`. The library
RecentTab error blocks `pnpm --filter @halftone/web typecheck` but is out
of B7 scope.

**Action**: Library agent — rename `formatRelativeTime` import to
`getRelativeTime` (line 17), or add an alias export to
`apps/web/src/utils/relativeTime.ts`.

---

## Wave B2 (Search) → Wave B3 (Library), Wave B7 (Concerts), Wave A4 (Top nav)

Search rebuild verified type-clean for its own files (zero TS errors in
`src/routes/search.tsx` and `src/components/search/**`) and reduced its lint
output to warnings only. However, `pnpm --filter @halftone/web lint` and
`pnpm --filter @halftone/web build` are still red because of pre-existing
format/import errors in other surface owners' files:

- `src/components/library/RecentTab.tsx` — TS2724 `formatRelativeTime` (B3)
- `src/components/concerts/*.tsx` — biome format errors (B7)
- `src/components/library/{LibraryHeader,LikedTab,ArtistsTab,RecentTab,PlaylistsTab,AlbumsTab}.tsx`
  — biome format / organizeImports / useImportType errors (B3)
- `src/components/player/PlayerBar.tsx`, `src/components/settings/EditorialSettings.tsx`,
  `src/routes/concerts.tsx`, `src/routes/settings/{audio,index}.tsx` — biome
  format errors

**Action**: each surface owner runs
`npx biome check --write ./<their-files>` to clear formatter/import errors.

Search-surface scope notes:
- The spec lists a LYRICS source (LRCLIB reverse lookup) under §4.4. The
  federated `/api/search` route does not yet wire LRCLIB into `bySource.lyrics`
  — the Search UI renders a one-line note on that tab. Wave A1 or a dedicated
  AI wave should add lyrics search to the edge function.
- Search has been migrated off `useFederatedSearch` (legacy) onto `useNLSearch`
  + `unifiedToCatalogTrack` so every row becomes a CatalogTrack the playerStore
  understands. The old hook still works, but only the legacy `useYouTubeSearch`
  remains as a redundant code path — safe to delete after a follow-up sweep.
- Search relies on `usePlayerStore.addTrackToQueue` (existing) rather than a
  brand-new `enqueue` method, which the dispatch brief mentioned. If a future
  wave renames the action, the search +Queue button is the call site.

---

## Wave B5 (DJ) → Lead

DJ rebuild verified type-clean and lint-clean for its own scope:
- `src/routes/dj.tsx`
- `src/stores/djStore.ts`
- `src/components/dj/*.{ts,tsx}` (10 new files)

The whole-project `pnpm --filter @halftone/web build` still fails because of
the pre-existing `RecentTab.tsx` TS2724 (`formatRelativeTime` missing) and
the pre-existing `search.tsx` errors already noted above. None of these
were introduced by Wave B5.

Wave B5 scope notes for future waves:
- Undo for `rewrite_queue` / `play_now` performs a *best-effort* rollback: it
  strips the freshly added tracks from `trackQueue` but cannot restore the
  previously playing track because `playerStore` does not snapshot prior
  state. A future Wave (or a small `playerStore` extension) could add a
  `snapshotForUndo()` / `restoreSnapshot()` pair so DJ rewrites are fully
  reversible.
- The DJ uses the existing `addTrackToQueue` action and the `queue` option
  on `playTrack`. No new playerStore mutations were added.
- Voice input uses the browser SpeechRecognition API; Safari (which lacks
  it natively) shows a disabled mic with an "unavailable" tooltip — matches
  the spec's graceful-degrade requirement.
- DJ TTS continues to use `utils/dj-tts.ts` (SpeechSynthesis). The voice
  toggle now lives in the DJ store and persists across reloads.
- The dev server (Vite) was already alive when Wave B5 started and crashed
  some time during the task (likely due to the pre-existing build errors
  in RecentTab). Per the brief, the agent did not restart it — verification
  fell back to per-file `tsc --noEmit` and `biome check`.

---

## Wave B7 (Concerts) → Wave B3 (Library) — second item

**File**: `apps/web/src/routes/library/artists.$id.tsx`

Four TypeScript `'artist' is possibly 'null'` errors at lines 156/162/174/187
block whole-project typecheck. NOT introduced by Wave B7 — present at task
dispatch (file is modified-but-not-staged by another agent).

Wave B7 own files type-clean.

**Action**: Library agent — add `if (!artist) return null;` guard or chain
`artist?.` accesses through those JSX expressions.

---

## Dev-mode API gap fix → Wave F3 (DJ polish)

**Files**: `apps/web/vite.config.ts`, `apps/web/DEV.md`, `apps/web/.env.example`

The dev-mode `/api/*` 404 has been fixed. Vite now serves the Vercel Edge
functions via a `configureServer` middleware (`halftone-dev-api`) that loads
each handler with `server.ssrLoadModule`, calls it with a fetch-style
`Request`, and streams the `Response` back (SSE included). The plugin lives
in `apps/web/vite.config.ts`.

Env hydration is also wired: `vite.config.ts` reads `apps/web/.env.local` via
`loadEnv(mode, __dirname, '')` and falls back to
`/Users/eashangupta/Projects/.secrets/openrouter.env`. The forwarded keys are
`OPENROUTER_API_KEY`, `JAMENDO_CLIENT_ID`, `BANDSINTOWN_APP_ID`, etc. — see
the `FORWARDED_ENV_KEYS` array in `vite.config.ts` and the full list in
`apps/web/.env.example`.

**F3 (DJ polish): do NOT re-add this middleware.** If you need to extend it
(e.g. body-size limits, per-route auth), edit the existing plugin in
`vite.config.ts`. Do NOT touch `apps/web/api/**` handlers — they're already
correct.

`pnpm dev` is unchanged (`vite`); the middleware is invoked automatically.
The user must restart the dev server once to pick up the new plugin.

---

## Wave B8 (Settings) → Lead

Settings rebuild verified type-clean and lint-clean for its own scope:
- `apps/web/src/routes/settings/*.tsx` (9 sub-pages + layout)
- `apps/web/src/components/settings/EditorialSettings.tsx` (shared primitives)

Whole-project `pnpm --filter @halftone/web typecheck` still fails on
**pre-existing** issues from earlier waves:

- `src/routes/library/artists.$id.tsx` — `artist` possibly null (B3 / B7 note above)
- `src/components/concerts/ConcertCard.tsx` — JSX closing-tag error around
  lines 144-146 (B7 surface, current on disk)

Both files are owned by other waves; B8 did not modify them. Settings code
in `routes/settings/*` and `components/settings/EditorialSettings.tsx`
compiles cleanly when checked in isolation.

Scope notes for future waves:
- The Audio EQ uses a perceptual 5-band UI that maps to the 10-band store.
  Custom preset is the only band-editable preset; presets lock the bands.
- The 5-band sliders write to two underlying bands at the average value
  the user chose — when revisiting Custom the per-band fidelity is preserved
  inside the store (we don't down-sample).
- Settings sources writes a small set of `halftone:sources:*` keys to
  localStorage. The `useUIStore` is not extended; if a future wave wants
  Apple/Subsonic credentials in the central store, the keys are listed
  in `STORAGE_KEYS` at the top of `routes/settings/sources.tsx`.
- The DJ settings persist tools as a JSON array under
  `halftone:dj:tools`. The DJ runtime reads from this set to enable/disable
  the corresponding tool callbacks.
- The Visualizer settings page maps four high-level engines (Halftone /
  Butterchurn / Three.js / Off) onto the playerStore's lower-level
  `VisualizerMode` set via `ENGINE_TO_MODE`. Other engine choices the store
  exposes (waveform, circular, etc.) are still reachable from the inline
  Now Playing visualizer picker but are not surfaced as top-level engines
  in the editorial settings — match the spec which lists exactly four.
- The Privacy "Delete all my data" button wipes every `halftone*`
  localStorage key. It does NOT call any IDB store's clear method directly;
  the persisted Zustand stores rehydrate to defaults on the next reload.
  A future wave can extend with a `clearAllIDB()` call if a full disk wipe
  is desired (the Storage page already has uploads / cache clears).

---

## Wave C (AI features C5-C8) → Wave B5 (DJ chat.ts) + Lead

Wave C built 4 new AI features:

- **C5** — `POST /api/about` (SSE stream) — "Tell me about this song" panel
  added to the Now Playing PanelDock. Wired from the existing LyricsPanel's
  "Tell me about this song" CTA.
- **C6** — `POST /api/mood` — "Mood from text" hero band on Home. Owl Alpha
  parses the mood text into structured intent + ranks the local seed catalog.
- **C7** — DJ Personas. New component `DJPersonas` + module
  `apps/web/src/components/dj/personas.ts`. Three personas: "The DJ" (default),
  "The Critic" (Hot Coral), "The Historian" (Ochre). Active persona persists
  to `localStorage` under `halftone:dj:active-persona`. Picker mounted in the
  /dj header strip AND on /settings/dj.
- **C8** — Listening Companion sidebar on /dj. New `companionStore.ts` +
  `POST /api/companion`. The persistent site-wide overlay was deferred — the
  companion now lives in a sidebar on the DJ surface (>=lg) and inline below
  the conversation (<lg) so it stays in scope per COORDINATION.md.

### Action items for follow-up waves

**1. chat.ts persona map — ONE-LINE CHANGE in `apps/web/api/dj/chat.ts`**

The DJ route now sends `context.persona: 'critic' | 'historian' | 'default'`
on every /api/dj/chat call (Wave C7). `chat.ts` already accepts the field, but
`PERSONA_VOICES` in `DJ_SYSTEM_PROMPT()` (line ~44) only knows
`default | midnight | hype | curator`. Unknown ids fall through to default —
this is the intentional graceful degrade.

To make Critic + Historian actually swap the system prompt:

```ts
const PERSONA_VOICES: Record<string, string> = {
  // ...existing entries...
  critic:
    "You are The Critic — opinionated, sharp, allergic to received wisdom. You take strong positions, name names, and never hedge. Warm to art, cold to hype.",
  historian:
    "You are The Historian — deep context first. Every recommendation comes with the lineage: who begat whom, what scene, what year. Like a record-store clerk with a PhD.",
};
```

This is a 2-line change, can ship in a future commit.

**2. ListeningCompanion mount placement**

The brief asked for a persistent site-wide overlay toggleable with ⌘J.
`apps/web/src/routes/layout.tsx` is locked per COORDINATION.md, so the
companion currently mounts ONLY on the /dj surface as a sidebar. Lead can:

- Add `<ListeningCompanion />` to `routes/layout.tsx` for site-wide overlay
- Add a ⌘J keyboard shortcut + TopNav toggle that flips `enabledForSession`
- Move the mount out of `routes/dj.tsx` after the layout mount lands

Component is layout-agnostic — just import from
`apps/web/src/components/companion/ListeningCompanion.tsx`.

**3. Mood-to-playlist save flow**

`MoodFromText.onSaveAsPlaylist` navigates to
`/library/playlists?new=1&title=...&from=mood&text=...`. The Library
playlists route doesn't yet read those querystring params to pre-fill the
NewPlaylistSheet. A future wave (or B3 polish) should consume the params.

**4. Dev-mode catalog loader uses `Host` header**

`/api/mood` and `/api/companion` both load the local seed catalog by
`fetch(`${baseUrl}/seed/catalog.json`)`. In Vite dev mode,
`new URL(req.url).host` is just `localhost` with no port — the existing
`/api/search` route has the same blind spot for the local source. Wave C
fixed it for `/api/mood` by preferring the incoming `Host` header. A future
sweep should backport the same pattern to `/api/search` (~10 lines).

**5. ElevenLabs persona voice ids**

Each persona in `components/dj/personas.ts` has a commented-out
`elevenlabsVoiceId` for the future Premium tier. Locked behind PREMIUM per
HALFTONE_SPEC.md §K1 — wire when E2 ships.

