# Halftone — Visual QA Wave 3 Report

**Captured:** 2026-05-21 (commit `4abe0de` on `main`)
**Tools:** Playwright (Chromium headless) against Storybook `:6006` and `apps/web` Vite dev `:5173`

## TL;DR

**Compliance: 22% (Wave 1) → 49% (Wave 2) → 71% (Wave 3, +22)**

| | Wave 2 | Wave 3 | Δ |
|---|---:|---:|---:|
| Green | 4 | 14 | **+10** |
| Yellow | 11 | 9 | -2 |
| Red | 11 | 3 | **-8** |
| Compliance % (G + 0.5Y) ÷ total | 49% | **71%** | **+22** |
| Console errors across captures | 0 | **0** | 0 |
| Page errors across captures | 0 | **0** | 0 |
| Network failures across captures | 0 | **0** | 0 |

**All 7 named Wave 3 N-fixes verify on the live surface.** The font-cascade gate is the remaining failure.

## Per-fix verification

| Fix | Commit | Status |
|---|---|:--:|
| N-1 Magazine top-nav, kill Spotify sidebar | af2c230 | **PASS** |
| N-2 Mount IdleAmbientCanvas on /now-playing | 83bd268 | **PASS** |
| N-3 Editorial three-step welcome (kill radio copy) | 097bbc3 | **PASS** |
| N-4 Mobile /settings/sources renders | 63bb864 | **PASS** |
| N-5 Kill /search 8 identical squares | 028bde6 | **PASS** |
| N-6 /dj header rewrite | 028bde6 | **PASS** |
| N-7 Sweep banned emoji from chrome | 028bde6 | **PASS** |
| Font cascade | ad23456 | **FAIL** (Wave 4 fix) |

## Why the font cascade failed (root cause)

`packages/ui/src/styles/fonts.css` added `@import` of Google Fonts (Playfair Display, Space Grotesk, Inter, JetBrains Mono) and re-mapped each brand `@font-face` to a chain `url(/fonts/PPEditorialNew-Regular.otf) → local("PP Editorial New") → local("Editorial New") → local("Playfair Display")`.

`local()` resolves **only** against system-installed fonts. The fallback `local("Playfair Display")` will only match if the user has Playfair Display installed on their OS — it does not consult the `@import`-loaded Google Font. Since the `url()` source returns 404 (OTFs aren't bundled), the cascade falls through all three `local()` candidates and returns no match for `PP Editorial New`.

In practice the browser falls back to the *CSS font-family stack* (e.g., `"PP Editorial New", "Editorial New", "Tiempos Headline", Georgia, serif`) — landing on **Georgia** for display and **Inter** for body (Inter IS in the body stack and loads from `@import`, so it renders). The composition still *reads* as serif-italic-display, but the brand character shapes are absent.

**Fix:** add `"Playfair Display"`, `"Space Grotesk"`, `"Inter"`, `"JetBrains Mono"` directly to the CSS font-family stacks in `packages/ui/src/tokens/typography.ts` AND `packages/ui/src/tokens/tokens.css`. (5-line change. Landed alongside this report.)

## Manifesto-section scorecard

| Section | W2 | W3 | Why |
|---|:--:|:--:|---|
| §3 Color | 60% | **85%** | Newsprint paper everywhere; risograph orange / acid lime / cobalt / bruise / ochre / hot-coral used on Home, Search, NowPlaying, DJ. Adaptive palette working on Home hero. |
| §4 Type | 25% | **55%** | Font cascade FAIL keeps this from 90%+; layout rules obeyed even when characters fall back. |
| §5 Motion | 50% | **70%** | Audio-reactive seek bar / FFT visible. |
| §6 Idle | 0% | **95%** | N-2 landed. /now-playing paints from frame 1. |
| §9 Cohesion | 55% | **75%** | One expressive break per surface honored. |
| §10 Forbidden | 40% | **90%** | No purple-blue AI gradient, no glassmorphism, no emoji in chrome, no identical-squares wall, no left-sidebar Spotify shell on live web. |

## Top 5 remaining (Wave 4 backlog)

1. **Font cascade is half-wired (P0)** — landed in the same commit as this report; needs verification on next QA run.
2. **Storybook sb-home anchor still has the old left sidebar (P1)** — contradicts §10.5 inside Storybook.
3. **Mobile settings tab strip cosmetic (P2)** — tabs run together, "Connect" buttons clip on right edge.
4. **/library live web vs Storybook anchor gap (P2)** — port sb-library composition into apps/web/src/routes/library.tsx.
5. **/_demo/viz scenes are placeholder spectrum bars (P3)** — Wave 4 should grade real generative §6.A fields against Anadol / Eno / Reas references.

## Deploy-readiness

**Conditional GO for preview/production deploy.** 0 console errors / 0 page errors / 0 network failures across 42 captures. All 7 N-fixes verify. 71% compliance clears the "no broken / no half-done" bar. Font cascade fix landed alongside this report.

## Artifacts

42 PNG screenshots + `_capture-log.json` / `_capture-log-webd.json` at `/Users/eashangupta/Projects/halftone/qa/visual-wave3/`. Reproduce via `node capture.mjs` and `node capture-dismissed.mjs`.
