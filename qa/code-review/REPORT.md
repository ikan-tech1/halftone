# HALFTONE Wave 1 — Code Review Report

**Commit:** `cb838fd38a0144e9c71d5d1cc9eadebdc797bb4f`

## Executive summary (per-team verdict)

| Team | Verdict |
|---|---|
| Team 2 — UI (`packages/ui/`) | YELLOW |
| Team 3 — Audio/Visualizer (`packages/audio/`, `packages/visualizer/`) | YELLOW |
| Team 4 — Web App (`apps/web/`) | YELLOW |
| Team 5 — API/AI (`services/api/`, `packages/ai/`) | GREEN (one HIGH caveat) |
| Team 6 — Catalog/Data (`packages/catalog/`, `packages/data/`) | YELLOW |
| Team 7 — Desktop (`apps/desktop/`) | YELLOW |
| Team 8 — Mobile (`apps/mobile/`) | YELLOW |
| Cross-cutting | RED — active secret in working tree |

**Total:** 3 Blocker, 5 High, 7 Medium, 6 Low = 21 findings.

## BLOCKER

### B-1: Real OpenRouter API key committed to working tree
**File:** `services/api/.env.local:5`
Gitignored (`*.local`), not in history. But trivially capturable by `git add .`, CI logs, scans.
**Fix:** Delete, rotate, add `.env.local.example`.

### B-2: Second `AudioContext` in `playerStore.ts`
**File:** `apps/web/src/stores/playerStore.ts:660` — `const ctx = state.audioContext ?? new AudioCtor();`
Production web app runs Howler's AudioContext; `AudioGraph` singleton only wired in `_demo/` routes. Safari hard-limits at 4.
**Fix:** Migrate `initAudioContext` to `AudioGraph.get().ctx`; wire `VisualizerCanvas` to `AudioGraph.features`.

### B-3: Third `AudioContext` in `useAmbientSounds`
**File:** `apps/web/src/hooks/useAmbientSounds.ts:331`
**Fix:** Use `AudioGraph.get().ctx`; create `BufferSourceNode` inside it.

## HIGH

### H-1: `QueueManager._playMusicKit` placeholder, untagged
**File:** `packages/audio/src/QueueManager.ts:326-328` — `console.warn('[QueueManager] MusicKit playback: implement in Team 6 AppleAdapter');`
**Fix:** Tag `HALFTONE-TEAM-6`, throw typed `MusicKitNotImplementedError`.

### H-2: `useAudioAnalyzer` re-allocates typed arrays on every `analyser` identity change
**File:** `apps/web/src/hooks/useAudioAnalyzer.ts:13-19`
**Fix:** `useRef<Uint8Array>`; resize only when `fftSize` changes.

### H-3: `HALFTONE_UPDATER_PUBKEY` literal placeholder in production Tauri config
**File:** `apps/desktop/src-tauri/tauri.conf.json:83`
**Fix:** `pnpm tauri signer generate`; inject via CI.

### H-4: Circuit-breaker token count is per-isolate
**File:** `services/api/src/handlers/ai/router.ts:80-88`
Module-level mutable state in a CF Worker isolate — never accumulates meaningfully under load.
**Fix:** Persist to CF KV with TTL key `cost:tokens:YYYY-MM-DD`; lazy load at init.

### H-5: `disable-library-validation = true` in macOS entitlements
**File:** `apps/desktop/src-tauri/entitlements.plist:30-31`
Required for Tauri WebKit injection but blocks MAS submission + opens DLL injection surface.
**Fix:** CI gate that fails the App Store build target when this entitlement is present.

## MEDIUM

- **M-1**: 40+ `as any` casts across `packages/ui/src/rn/*` — fix with typed `ViewStyle` subset.
- **M-2**: Eight `console.warn` in `useAmbientSounds.ts` — Sentry breadcrumbs behind `isDev` guard.
- **M-3**: `extractCacheStats` uses `as unknown as Record<string, number>` for Anthropic usage fields — local augmented type.
- **M-4**: `useFonts` always returns `true` — return real load status; CI font-file assertion.
- **M-5**: `VisualizerCanvas.tsx:74` doesn't cap DPR at 2 — `Math.min(window.devicePixelRatio || 1, 2)`.
- **M-6**: `ShaderSceneEngine.test.ts:3-8` comment claims missing failure-mode coverage — they're in `AudioGraph.test.ts`; cross-reference.
- **M-7**: `QueueManager.ts:328` console.warn floods production on every Apple Music track attempt.

## LOW

- **L-1**: Demo route console.error calls in shipped bundle — gate behind `import.meta.env.DEV`.
- **L-2**: `console.info` in `useTauriIntegration.ts:77` — remove or Sentry breadcrumb.
- **L-3**: `ErrorBoundary` logs to console, doesn't report to Sentry — add `Sentry.captureException`.
- **L-4**: Tauri `fs` scope includes `$HOME/*` — over-broad; restrict to `$MUSIC/*` + dialog selections.
- **L-5**: PiP window shares full capability set with main window — create minimal `pip.json`.
- **L-6**: `signingIdentity: null` silently produces unsigned binaries — CI fail for non-dev builds.

## Specific checks

| Check | Result |
|---|---|
| `console.log` in shipped code | NONE (zero hits outside tests) |
| Untagged TODO/FIXME | YES — `QueueManager.ts:326` (H-1) |
| `any` type or `@ts-ignore` | YES — 40+ `as any` in `packages/ui/src/rn/` (M-1), 1 in `router.ts` (M-3) |
| Hardcoded secrets | YES — BLOCKER — B-1 |
| Leaked OpenRouter key in committed code | NO — `.gitignore` `*.local` excludes |
| All 8 visualizer failure modes tested | YES — split across `AudioGraph.test.ts` (#1-3, #8) + `ShaderSceneEngine.test.ts` (#4-7) |
| AI router implements tiered routing | YES |
| Per-listen LLM calls | NO — cards + recs are cached DB reads at serve time |
| Tauri capabilities least-privilege | MOSTLY — `$HOME/*` and PiP sharing main capability are exceptions |
| Unawaited promises in effects | NO |
| `useEffect` cleanup functions correct | MOSTLY — `useAudioAnalyzer` (H-2) is wrong |
| Strict Mode incompatible | POTENTIAL — `initAudioContext` setTimeout double-invocation risk; resolved by B-2 |
| Direct DOM mutation in React | NO |
| `AudioGraph` actually a singleton | YES in `@halftone/audio`; NO in production web app (B-2) |

## Priority-ordered fix list

1. **BLOCKER** — Delete `services/api/.env.local`; rotate OpenRouter key (Team 5)
2. **BLOCKER** — Migrate `playerStore.initAudioContext` to `AudioGraph.get().ctx`; wire `VisualizerCanvas` to `AudioGraph.features` (Teams 3 + 4)
3. **BLOCKER** — Migrate `useAmbientSounds` to reuse `AudioGraph.get().ctx` (Team 4)
4. **HIGH** — Generate + inject real Tauri updater public key (Team 7)
5. **HIGH** — Tag `_playMusicKit` `HALFTONE-TEAM-6` + throw typed error (Team 6)
6. **HIGH** — Persist circuit-breaker token count to CF KV (Team 5)
7. **HIGH** — Fix `useAudioAnalyzer` to use `useRef` typed arrays (Team 4)
8. **HIGH** — CI gate blocking App Store build when `disable-library-validation` is present (Team 7)
9. **MEDIUM** — Replace `as any` in RN components with typed `ViewStyle` subset (Team 2)
10. **MEDIUM** — Cap DPR at 2 in `VisualizerCanvas.tsx` (Team 4)
11. **MEDIUM** — Replace `console.warn` flood in `useAmbientSounds` with Sentry breadcrumbs (Team 4)
12. **MEDIUM** — Fix `useFonts` real load status + CI font-file assertion (Team 8)
13. **LOW** — Remove `$HOME/*` from Tauri fs scope (Team 7)
14. **LOW** — Create separate minimal PiP capability file (Team 7)
15. **LOW** — Gate `_demo/` routes from production bundle (Team 4)
16. **LOW** — Add `Sentry.captureException` in `ErrorBoundary` (Team 4)
17. **LOW** — Update `ShaderSceneEngine.test.ts` comment to cross-reference AudioGraph failure-mode tests (Team 3)
