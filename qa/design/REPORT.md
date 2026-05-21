# HALFTONE Wave 1 — Design Audit Report

**Date:** 2026-05-21
**Scope:** `packages/ui/`, `packages/visualizer/`, `apps/web/` against `plan/DESIGN_MANIFESTO.md`
**Verdict:** **Structurally non-compliant.** Manifesto-faithful design system exists in `packages/ui/` but is **wholly unused** by the web app, which still runs the legacy "cosmic" purple-gradient Spotify-clone aesthetic.
**Overall compliance: ~22%.** Tokens pass; almost every screen the user sees fails.

## Executive summary

There are effectively **two HALFTONEs in this repo**:

1. **The Manifesto HALFTONE** — `packages/ui/src/**` — the eight named colors, the four faces, the four ease tokens, the four motion primitives, the editorial AppShell, the Vibrant adapter. Faithful to the manifesto at the token level.
2. **The legacy app** — `apps/web/src/**` — `--accent-purple: #a855f7`, `--gradient-primary: linear-gradient(135deg, #a855f7, #6366f1, #06b6d4)`, `glass-surface` classes everywhere, Sidebar+Main+PlayerBar shell, `<span className="gradient-text">vibe</span>` headline. Almost line-for-line the *forbidden* aesthetic from §10.

**`apps/web/package.json` does not depend on `@halftone/ui`** (line 14-30 — zero hits). The design package compiles then sits on a shelf while `apps/web/src/main.tsx:4-5` loads `halftone.css` first then `index.css` — and `index.css` (cosmic purple) wins the cascade.

## §-by-§ verdict

| § | Topic | packages/ui | apps/web running |
|---|---|---|---|
| 2 | Art direction (Editorial Riso) | passes | fails (cosmic/glassmorphic) |
| 3 | 8 named colors defined | passes | partial (legacy overrides) |
| 3 | Newsprint as default canvas | passes (`tokens.css:18-30`) | fails (`--bg-primary: #030305`) |
| 3 | Adaptive Vibrant wired | partial — extractor falls back to off-palette `#6366f1` | fails (never consumed) |
| 4 | Three faces declared | passes (`fonts.css`, `typography.ts`) | partial (Neue Machina misused) |
| 4 | Hero at album-cover scale | scale exists (240px monumental) | partial (hero at floor: 96px) |
| 5 | `--ease-poster` defined | passes (`tokens.css:96`) | partial (most uses Material) |
| 5 | Motion primitives implemented | passes (HeroMorph/PosterPeel/HalftoneWipe/BreathingPulse) | fails (none imported) |
| 5 | `prefers-reduced-motion` | passes | passes (declared twice in two CSS files) |
| 6 | Generative ambient field | fails (no shader, only static dot pattern) | fails (purple `animate-orb-drift`) |
| 7 | Personality & voice | n/a | fails (`vibe`/`journey`/`seamless` in copy) |
| 9 | One hero per scene | encoded in tokens | fails |
| 10 | All forbidden patterns absent | passes | **all forbidden patterns present** |

## Top 5 design debts

1. **`apps/web` does not depend on `@halftone/ui`.** Entire design system is dead code from the app's perspective. Single largest-leverage fix in the repo.
2. **Two parallel CSS systems with the legacy one winning the cascade.** `main.tsx:4-5` loads `halftone.css` then `index.css`. The cosmic file overrides `--accent-primary`, `--bg-primary`, body font, `::selection`.
3. **Pervasive purple/glow/glass.** 17+ `--gradient-primary` consumers, 17+ `backdrop-blur*` sites, 6+ rgba(168,85,247,...) glow boxes, `glass-sm/md/lg/surface` utility classes used everywhere.
4. **Vibrant fallback is Tailwind indigo.** When extraction fails (often: CORS, missing art, taint), chrome silently goes purple instead of falling to the named palette.
5. **Settings tab literally named "AI."** Violates VISION design ethos #3 ("We never ship a screen whose title is 'AI.'"). `settings/layout.tsx:19`, `settings/ai.tsx:95`.

## Priority-ordered fix list

1. **(half-day)** Add `@halftone/ui` to `apps/web/package.json`. Import `@halftone/ui/tailwind/theme.css` in `main.tsx`. Delete `apps/web/src/styles/index.css` (migrate any still-needed keyframes into `halftone.css`).
2. **(1 day)** Replace `apps/web/src/routes/layout.tsx` with the `<AppShell>` from `packages/ui`. Move sidebar nav into AppShell's `nav` slot, mini-player into `miniPlayer`.
3. **(half-day)** Delete the `[data-theme="cosmic|ocean|forest|sunset"]` blocks and the `ThemeSelector` component. Theme becomes Newsprint / Press Black / Bruise / Adaptive driven by `applyAdaptivePalette` and `setCanvas`.
4. **(half-day)** Codemod-sweep `var(--gradient-primary)`, `--accent-purple`, `--accent-indigo`, `--shadow-glow`, `glass-*` classes. Replace with `bg-accent` / `bg-surface` / `shadow-paper`.
5. **(2 hours)** Fix Vibrant fallback in `packages/visualizer/src/palette/vibrant.ts:93,95,96,114-118` + `types.ts:126,130` to use the 8 named house colors.
6. **(2 hours)** Replace inline poster-peel/morph with the primitives in `packages/ui/src/motion/`. Standardize on `--ease-poster`; ban `[0.4, 0, 0.2, 1]` in code review.
7. **(2 hours)** Rename settings nav `AI` → `Personalization`/`DJ`. Drop `<h2>AI</h2>` headline.
8. **(2 hours)** Sweep `vibe`, `journey`, `seamless`, `magical`, `delightful`, `unleash`, `embark`, `harness`, `elevate` out of copy. Add a linter rule for the banned-word list.
9. **(2-3 days)** Implement the idle ambient shader per manifesto §6 in `packages/visualizer` (Three.js/OGL fragment shader keyed to track features). Consume on Now Playing.
10. **(1 day)** Push Now Playing hero to `clamp(96px, 14vw, 180px)` with intentional crop; same for Home hero.
11. **(2 hours)** Strip `v1.0 · cosmic` brand label in `Sidebar.tsx:168`.

## Structural vs cosmetic

- **Structural (block ship):** design system isn't loaded, shell is Spotify-shaped, idle state has no generative field, default canvas is dark, Vibrant fallback is off-palette, "AI" tab exists.
- **Cosmetic (block ship but small):** banned voice words, Sparkles iconography, hero scale at floor, cosmic brand label.
- **Token-level: passing.** `packages/ui/` is in good shape and is the right basis for the rebuild. Don't rewrite the tokens — *use* them.

The structural failures are not "the team forgot to apply the polish." They are "the team built a beautiful design system on the shelf and then shipped the legacy app under a Halftone rename." That distinction matters: this is a one-week swap if the team commits to deleting the legacy CSS and importing the package — not a months-long rewrite.
