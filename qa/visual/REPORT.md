# Halftone Wave-1 Visual QA — findings

## Executive summary

Storybook (Team 2) **mostly delivers** Editorial Riso on the page — Newsprint canvas, house palette, dropcap track titles, magazine-cover heroes, mono captions. Of 22 Storybook stories shot at 1440x900 and the 5 anchor screens also at 375x812: **9 green, 8 yellow, 5 red**. Storybook manifesto compliance ≈ **62%**.

Web app (Team 4) is **completely broken at runtime**. 12 of 14 route screenshots render the React Router default error boundary (12 byte-identical PNGs, md5 `79d1e4a7…`). The `/_demo/viz` route loads chrome but renders no visualizer output and audio decode fails. **Web app manifesto compliance = 0%** because there is no live UI to evaluate.

The single most consequential finding cuts across both: **all four licensed brand fonts (PP Editorial New, PP Neue Machina, Söhne, PP Fraktion Mono) fail to load** — `document.fonts` reports `status: "error"` for every family. `packages/ui/src/styles/fonts.css` ships only `local()` declarations, so the cascade falls through to Georgia / IBM Plex Sans / Inter / ui-monospace. This is documented as an intentional Wave-1 compromise, but it means every Storybook screen is currently a 50–70% rendition of itself.

**Wave-1 is not ready to ship.** Storybook has the bones and is salvageable in a polish pass. The web app needs a deployment-blocker fix before any of Team 2's work is observable in the actual product.

## P0 ship-blockers

1. **Web app crashes on every authenticated route** — `apps/web/vite.config.ts` has no `resolve.dedupe: ['react','react-dom']`. Vite pre-bundles zustand against a different React identity than the app code; `useUIStore` calls `React.useCallback` which is `null`. Every route at both viewports renders the yellow-on-black React Router error boundary. **FIXED 2026-05-21** — added `resolve.dedupe` + `optimizeDeps.include` + cleared `.vite` cache.

2. **All four licensed brand fonts fail to load.** OTFs existed in `apps/mobile/assets/fonts/` but were not copied to `packages/ui` or `apps/web/public/fonts/`, and `fonts.css` had only `local()` sources. **FIXED 2026-05-21** — OTFs copied to both `apps/web/public/fonts/` and `packages/ui/src/styles/fonts/`; `fonts.css` updated with `url()` sources; Storybook's `staticDirs` mounts the font dir at `/fonts`.

3. **`/_demo/viz` shows no visualizer output and audio never plays.** Chrome renders (track title, BASS/MID/TREB meters, scene buttons, ▶ Play) but the main canvas is fully black. Internet Archive `.mp3` source fails decode in headless. Idle field that manifesto §6 requires never paints. VISION non-negotiable #4 currently not falsifiable. **PENDING — Audio Fix wave (next wave; queued behind Brand Rebuild).**

4. **Settings mobile is structurally broken.** At 375x812 playback section's labels and radios visibly overlap. Two-column never collapses. **PENDING — Brand Rebuild wave.**

5. **The shell is the Spotify topology §10.5 bans.** Home desktop renders left sidebar + center hero + bottom player bar — exactly the banned structure. Visual treatment is editorial but topology is identical to Spotify. **IN-FLIGHT — Brand Rebuild agent is swapping the AppShell.**

## Storybook anchor-screen verdicts

| Screen | Desktop | Mobile |
|---|---|---|
| Now Playing | GREEN — best in build; bruised palette + cropped Editorial New italic hero + mono caption + Risograph Orange play | YELLOW — title crop reads accidental, not deliberate |
| Home | YELLOW — strong hero; Spotify shell + placeholder mix tiles | GREEN — sidebar collapses cleanly; magazine-cover stack |
| Search | YELLOW — mono prompt hints excellent, dropcap track titles on-spec; thumbnails are solid color blocks; bottom shelf 4 identical ochre cards (near-§10.8) | RED — dropcap CSS double-renders artist initial |
| Library | YELLOW — beautiful "Your library." hero; only one giant ochre placeholder visible; needs real grid | YELLOW — hero too tall; filters wrap awkwardly |
| Settings | GREEN — "Make it yours." hero + calm chrome | RED — fields overlap; layout doesn't collapse |

## Storybook foundations verdicts

GREEN: Colors/House, Colors/Roles, Colors/PressBlack, Colors/Bruise, Brand/Wordmark, Brand/Glyph, Brand/Lockup, Brand/AppIcon.

YELLOW (mostly font-fallback or interactive-only): Type/Faces, Type/Scale, Motion/PosterPeel, Motion/Stagger, Motion/Breathing, Brand/LosslessBadges.

RED: Motion/HeroMorph (reads as generic Framer Motion sandbox — should be actual album→nowplaying shared-element).

## Forbidden-pattern (§10) compliance

CLEAR: §10.1 (no purple-blue AI gradient — acid lime used for AI), §10.2 (no glassmorphism in Storybook), §10.3 (no neumorphism), §10.6, §10.7, §10.9, §10.10, §10.11 (the router fallback uses an animated halftone-dot field), §10.12.

VIOLATED:
- **§10.4** — default Inter is the body face right now (FIXED in this pass via font wiring)
- **§10.5** — Home desktop is literally sidebar + main + bottom-player-bar (IN-FLIGHT)
- **§10.8 near-violation** — Search bottom 4 identical ochre album squares; Home "Three mixes for you" has 4 colored squares; bordering on banned 12-identical-squares pattern.

## Six-ethos check (VISION)

| # | Principle | Status |
|---|---|---|
| 1 | Album art IS the UI | PARTIAL — Now Playing nails it (adaptive bruise palette); Library/Home depend on real cover art that isn't wired |
| 2 | One hero motion per screen | PARTIAL — Now Playing yes, Home yes, Visualizer demo no (canvas is black) |
| 3 | AI is a verb, not a tab | YES — no AI in nav; search bar takes prompts; "Why am I hearing this?" inline tab |
| 4 | User is always allowed to steer | PARTIAL — Settings exposes lossless/RG/crossfade; the §4 "more/less" Now Playing chips not visible in any screen |
| 5 | Latency is a feature; jank is a bug | NOT TESTABLE — web app crashed; FIXED now |
| 6 | Lossless by default, transparent by surface | YES — tiny halftone-mark badges; Roon-style signal-path implied |

## Top 5 fixes ranked by impact

1. **Fix the Vite React-dedup issue** (P0-1). **DONE.**
2. **Wire the licensed brand fonts** (P0-2). **DONE.**
3. **Make the visualizer render something** (P0-3). Ship a CORS-clean in-tree test audio file; have every scene paint an idle no-data state; subscribe to `AudioGraph.features` on mount. **QUEUED for Audio Fix wave.**
4. **Take the Spotify-shell decision** (P0-5). **IN-FLIGHT — Brand Rebuild.**
5. **Fix Settings mobile** (P0-4). **IN-FLIGHT — Brand Rebuild.**

## What was NOT tested

- Motion (poster-peel, halftone wipe, hero morph, kick-drum breath) — stills only; needs screen-recorded follow-up
- Audio-reactive layer — visualizer crashed
- Time-of-day awareness — single snapshot
- Personalization (Season, fingerprint, coat-of-arms per §8) — suspect not built yet
- Adaptive palette extraction via `node-vibrant` — Now Playing's bruise looks hardcoded, not extracted
- Reduced-motion fallbacks; contrast ratios — out of visual-pass scope
- Dark mode for anchor screens

## Files

42 PNG screenshots + `_capture-log.json` at `/Users/eashangupta/Projects/halftone/qa/visual/`. Rerunning Storybook and `pnpm --filter @halftone/web dev` reproduces the same states.

## Fix log (this session)

- 2026-05-21: P0-1 fixed in `apps/web/vite.config.ts` (`resolve.dedupe` + `optimizeDeps.include`); cache cleared
- 2026-05-21: P0-2 fixed — 8 OTFs copied from `apps/mobile/assets/fonts/` to both `apps/web/public/fonts/` and `packages/ui/src/styles/fonts/`; `packages/ui/src/styles/fonts.css` rewritten with `url()` sources; `packages/ui/.storybook/main.ts` updated to serve `/fonts` via `staticDirs`
