# Halftone Wave 1 Bug Hunt — REPORT.md

**Date:** 2026-05-21  
**Commit:** cb838fd38a0144e9c71d5d1cc9eadebdc797bb4f  
**Agent:** Bug Hunt Agent (Claude Sonnet 4.6)  

---

## Executive Summary

| Severity | Count |
|---|---|
| Blocker  | 5 |
| High     | 7 |
| Medium   | 5 |
| Low      | 4 |
| **Total** | **21** |

**No hardcoded secrets were found in committed source code.** An OpenRouter key exists at `services/api/.env.local` — that file is gitignored but the key is live and should be rotated.

---

## Blocker Bugs

### BUG-001 — QueueManager GainNodes disconnected from audio graph

**File:** `packages/audio/src/QueueManager.ts:76–84, 130–156`

The `_gainA`/`_gainB` GainNodes are created at lines 77–80 but never inserted into the audio graph. `AudioGraph.attach()` wires `source → analyser → destination` directly, bypassing both nodes. `crossfade()` and `cutTo()` animate these orphaned nodes — crossfade and ReplayGain silently have zero effect.

**Fix:** Wire `source.connect(gainNode); gainNode.connect(analyser)` inside QueueManager, or have `AudioGraph.attach()` accept an intermediate node.

---

### BUG-002 — All API routes have zero authentication (IDOR)

**Files:** `services/api/src/routes/recommendations.ts:28`, `concerts.ts:40`, `agents/cratedigger.ts:44`, `dj/ws.ts:26`

Every data-bearing route accepts `userId` from query params/body with no session verification. Better Auth is installed (`services/api/package.json`) but no auth middleware is wired in `src/index.ts`. Any caller can read any user's recommendations, trigger Opus 4.7 agent runs for any user, or hijack a user's DJ session.

**Fix:** Add Better Auth `verifySession` middleware; reject requests where session userId ≠ param userId.

---

### BUG-003 — Live API key in `.env.local` on disk

**File:** `services/api/.env.local:5`

OpenRouter key `REDACTED_OPENROUTER_KEY` is present in plaintext. The file is gitignored but the key is live. A stray `git add .` would expose it.

**Fix:** Rotate the key now. Add a pre-commit hook blocking `sk-or-v1` patterns.

---

### BUG-004 — `DJSession.conversationHistory` grows without bound

**File:** `services/api/src/routes/dj/DJSession.ts:97, 174, 200, 237, 253`

`conversationHistory` is a plain unbounded array. After ~50 turns the full history is sent to Sonnet 4.6 on every request, eventually exceeding the 200k context window and generating API errors. Cost scales linearly with session length.

**Fix:** Cap to last 20 user+assistant pairs; summarize older turns with a Haiku 4.5 call once cap is hit.

---

### BUG-005 — `btoa(String.fromCharCode(...value))` crashes on large TTS chunks

**File:** `services/api/src/routes/dj/DJSession.ts:378`

Spreading a large `Uint8Array` as function arguments hits V8's ~65,535 max argument count. Any ElevenLabs audio chunk above ~64KB throws `RangeError: Maximum call stack size exceeded`. The `catch {}` silently swallows it — the client receives no audio for that segment. DJ TTS is broken for any non-trivial response.

**Fix:** Replace with `let bin = ''; for (const b of value) bin += String.fromCharCode(b); return btoa(bin);`

---

## High Severity Bugs

### BUG-006 — `/admin/cost` endpoint has no authentication

**File:** `services/api/src/index.ts:117–120`

The cost dashboard route returns 7 days of token usage, feature attribution, and cache hit rates with no auth check. The code comment says "protect with IP allowlist or shared secret in prod" — it is not implemented.

**Fix:** Check `x-admin-secret` header against a Cloudflare Workers secret binding.

---

### BUG-007 — `/adventure` calls Sonnet 4.6 per request without caching

**File:** `services/api/src/routes/adventure.ts:180–187`

Every `POST /adventure` invokes `callClaude(tier: 'planning')` with no prior KV cache check. Identical start→destination pairs regenerate the same waypoints on every call. Violates ARCHITECTURE.md §4.3 cost rule.

**Fix:** Hash `(startTrackId, destinationTrackId, steps)` → KV check → cache on miss for 7 days.

---

### BUG-008 — `extractPalette` does not set `crossOrigin` on album art image

**File:** `packages/visualizer/src/palette/vibrant.ts:87`

`node-vibrant` creates an `<img>` internally. For cross-origin CDN art (R2, MusicBrainz CAA, Discogs), the canvas is CORS-tainted and `getImageData()` throws. The `catch {}` returns the default `#6366f1` purple palette. Album-reactive visualizer colors are permanently broken for most tracks.

**Fix:** Pass `{ crossOrigin: 'anonymous' }` to the Vibrant constructor.

---

### BUG-009 — `AudioGraph.destroy()` leaves dangling `visibilitychange` listener

**File:** `packages/audio/src/AudioGraph.ts:106–110, 225–244`

The `visibilitychange` listener added in the constructor captures `this.ctx` in a closure. `destroy()` closes `this.ctx` but never removes the listener. After `destroy()` + `AudioGraph.get()`, two listeners exist — one on the dead closed context. The dead listener calls `void this.ctx.resume()` on a closed `AudioContext`, generating uncaught DOMExceptions on iOS tab-background events.

**Fix:** Store the listener function and `removeEventListener` it in `destroy()`.

---

### BUG-010 — DJ WebSocket `userId` from query param enables session hijacking

**File:** `services/api/src/routes/dj/ws.ts:26–27`

The Durable Object is keyed by `userId` from the unauthenticated query string. Any attacker who knows another user's UUID can connect to their DJ session, read conversation history, inject queue rewrites, and issue utterances. UUIDs may be leaked via shared playlist URLs or profile pages.

**Fix:** Validate against the Better Auth session token; reject mismatches.

---

### BUG-011 — DJ utterance text has no length cap

**File:** `services/api/src/routes/dj/DJSession.ts:162–165`

`utterance.text` has no `max` validation before becoming a Sonnet 4.6 user message. An attacker can send multi-megabyte text to exhaust token budgets and trigger context window errors per-session.

**Fix:** Add `if (msg.text.length > 2000) { this.send(ws, { type: 'error', message: 'Utterance too long' }); return; }` before `handleUtterance`.

---

### BUG-012 — FM3 and FM5 regression tests are near-no-ops

**Files:** `packages/audio/__tests__/AudioGraph.test.ts:306–316`, `packages/visualizer/__tests__/ShaderSceneEngine.test.ts:122–142`

FM3 ("wire order before play") only checks that `attach()` sets `crossOrigin` — it asserts nothing about graph topology or ordering relative to `play()`. FM5 ("webglcontextlost recovery") contains `expect(true).toBe(true)` as its sole assertion. Both tests pass regardless of whether the fixes are actually implemented.

**Fix:** FM3: spy on `connect()` calls relative to `play()`. FM5: assert `stop()` is called after `webglcontextlost` dispatched; assert `webglcontextrestored` listener is registered.

---

## Medium Severity Bugs

### BUG-013 — `playerStore.ts` audio actions are stubs (no audio playback)

**File:** `packages/state/src/playerStore.ts:193–308`

`play()`, `pause()`, `setVolume()`, `setPlaybackRate()`, `setEQ()`, `prev()`, `random()` update Zustand state but emit no AudioGraph calls (all marked `// HALFTONE-TEAM-3`). The web app UI shows playing state but produces no audio.

**Fix:** Team 3 must wire `QueueManager.play()`, `pause()`, `seek()`, and gain/EQ calls into these actions.

---

### BUG-014 — Service worker `isApiCall()` does not cover Cloudflare Workers API origin

**File:** `apps/web/public/sw.js:71–78`

`isApiCall()` checks for `/api/` pathname prefix and three hardcoded hostnames. The actual Cloudflare Workers API (`*.workers.dev` or `api.halftone.fm`) is not listed. The SW would cache API responses in `RUNTIME_CACHE`, serving stale recommendations or auth data offline.

**Fix:** Add `url.hostname.includes('workers.dev') || url.hostname.includes('api.halftone.fm')` to `isApiCall()`.

---

### BUG-015 — `_playMusicKit()` is an empty stub with `console.warn` in production

**File:** `packages/audio/src/QueueManager.ts:325–329`

Apple Music tracks with `canGapless: true` call `_playMusicKit()` which logs a warning and does nothing. Apple Music playback is completely non-functional.

**Fix:** Implement `MusicKit.getInstance().setQueue().then(() => MusicKit.getInstance().play())` or escalate to Team 6.

---

### BUG-016 — `recordFeatureCost()` has a KV read-modify-write race condition

**File:** `services/api/src/handlers/cost-monitor.ts:133–167`

Concurrent Worker invocations can read the same cost state simultaneously and both write back, causing lost updates. Daily token counts are under-reported, suppressing cost alerts.

**Fix:** Use a Cloudflare Durable Object for atomic cost counters, or use append-only KV records aggregated at read time.

---

### BUG-017 — `hashQuery` has 32-bit collision risk and is duplicated

**Files:** `services/api/src/routes/search.ts:113–121`, `services/api/src/routes/lyrics.ts:28–36`

Same djb2-style hash is copy-pasted in two files. At ~65,000 unique queries there is a 50% chance of a collision, causing wrong cached results to be returned. For lyric Q&A this means factually incorrect answers.

**Fix:** Use Web Crypto `crypto.subtle.digest('SHA-256', ...)` and extract to a shared utility.

---

## Low Severity Bugs

### BUG-018 — `node-forge` dual license `(BSD-3-Clause OR GPL-2.0)` is a transitive dep

**File:** `node_modules/node-forge/package.json`

SBOM scanner will flag this as GPL if not configured for dual-license packages. Legally acceptable (BSD-3-Clause chosen), but needs an allowlist entry in `tools/license-scan/` to prevent CI from blocking.

**Fix:** Add `node-forge` to the license scan allowlist with a comment.

---

### BUG-019 — `AnimatedBackground.tsx` drops live DOM child references via `innerHTML = ''`

**File:** `apps/web/src/components/main/AnimatedBackground.tsx:97`

`container.innerHTML = ''` detaches all children including any that `orbsRef.current` still points to. The rAF loop then updates detached (no-op) nodes for one cycle. The particle layer is re-appended but orbsRef elements are replaced only after effect re-runs.

**Fix:** Replace with `orbsRef.current.forEach(el => el.remove()); orbsRef.current = [];`

---

### BUG-020 — `ShaderSceneEngine._tick()` fires concurrent `_activateScene()` calls on repeated render errors

**File:** `packages/visualizer/src/engine/ShaderSceneEngine.ts:208–219`

On each 16ms rAF tick where `scene.render()` throws, `void this._activateScene('bars')` is called — an async function that sets `_activeScene = null` at the start. At 60fps, 5–10 concurrent `_activateScene` calls can be in-flight before the first resolves.

**Fix:** Add a `_reinitPending: boolean` guard; return early if already reinitializing.

---

### BUG-021 — `@halftone/ai`, `@halftone/state`, `services/api` have zero unit tests

**Files:** All files in `packages/ai/src/`, `packages/state/src/`, `services/api/src/`

The cost circuit-breaker (`router.ts:82–97`), `effectiveTier()`, all Zustand stores, and all API route handlers have no unit or integration tests. A regression could silently remove the cost-downgrade behavior.

**Fix:** Add unit tests for `effectiveTier`, `recordTokenUsage`, `callClaude` (mocked SDK), and critical playerStore actions.

---

## Kill List — Top 10 Bugs to Fix in Wave 2

| Priority | ID | Reason |
|---|---|---|
| 1 | BUG-003 | Rotate live OpenRouter key — zero-effort, immediate risk reduction |
| 2 | BUG-002 | Add auth middleware — IDOR on all user data, trivial to exploit |
| 3 | BUG-005 | Fix btoa crash — DJ TTS is broken for any real audio chunk |
| 4 | BUG-001 | Wire GainNodes — crossfade and ReplayGain are silent no-ops |
| 5 | BUG-004 | Cap conversationHistory — unbounded memory/cost growth per session |
| 6 | BUG-010 | Auth-validate DJ WebSocket userId — session hijacking vector |
| 7 | BUG-006 | Protect /admin/cost — operational data exposed publicly |
| 8 | BUG-008 | Set crossOrigin in Vibrant — visualizer color always wrong |
| 9 | BUG-007 | Cache /adventure responses — per-request Sonnet calls are a cost rule violation |
| 10 | BUG-012 | Strengthen FM3/FM5 tests — near-no-op assertions give false confidence |
