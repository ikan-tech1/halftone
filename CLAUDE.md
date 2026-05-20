# Halftone — Agent Context

Read all four plan docs before starting any work:

1. `plan/OPERATING_PRINCIPLES.md` — non-negotiable rules
2. `plan/VISION.md` — what we're building and why
3. `plan/DESIGN_MANIFESTO.md` — visual ethos (read this before touching any UI)
4. `plan/ARCHITECTURE.md` — monorepo layout, package contracts
5. `plan/FEATURES.md` — phased feature catalog
6. `plan/BUILD_PLAN.md` — team charters and acceptance gates

## Secrets

The OpenRouter Owl Alpha key lives at `/Users/eashangupta/Projects/.secrets/openrouter.env`.
**Never commit that file or any .env file.**

## Quick dev commands

```bash
pnpm install               # Install all deps from root
pnpm dev                   # Run all dev servers (Turborepo)
pnpm --filter @halftone/web dev     # Run only the web app
pnpm --filter @halftone/web build   # Build the web app
pnpm --filter @halftone/web typecheck
pnpm --filter @halftone/web lint
pnpm --filter @halftone/desktop tauri build   # Build Tauri desktop app
pnpm build                 # Build everything
pnpm test                  # Run all tests
pnpm lint                  # Lint everything (Biome)
```

## Monorepo layout

```
halftone/
  apps/web/          @halftone/web      — React 19 + Vite web app
  apps/desktop/      @halftone/desktop  — Tauri 2 desktop shell
  packages/util/     @halftone/util     — shared hooks and utilities
  packages/state/    @halftone/state    — Zustand stores (Track schema)
  packages/audio/    @halftone/audio    — AudioGraph singleton (Team 3)
  packages/visualizer/ @halftone/visualizer — butterchurn + Three.js (Team 3)
  packages/ai/       @halftone/ai       — Claude wrapper + prompts (Team 5)
  packages/catalog/  @halftone/catalog  — unified Track/Album/Artist (Team 6)
  packages/data/     @halftone/data     — API clients (Team 6)
  packages/ui/       @halftone/ui       — design system (Team 2)
```

## Brand rules

- "Halftone" everywhere — never "Eashan Radio", "radio station", "tune in"
- Internet radio stations (SomaFM etc.) are kept as a discovery surface in
  `packages/catalog/seed/radio-stations.ts` — they are NOT the primary product
- Tauri identifier: `fm.halftone.app`

## Autonomous loop principle

Per `plan/OPERATING_PRINCIPLES.md §10`:
After every build wave, verify with real commands — not assumed-true.
Use the `verification-before-completion` skill before reporting done.
No `TODO`, `FIXME`, or `// will fix later` in shipped code.
Use `// HALFTONE-TEAM-N` for items owned by a downstream team.
