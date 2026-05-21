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
