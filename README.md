# Halftone

Music, structured around you.

A music app for people who treat listening as a hobby, not a habit. Plays Apple Music, Subsonic/Navidrome, Internet Archive, your own files, and AI-generated audio — all in one unified queue with lossless audio, a real reactive visualizer, synced lyrics, and a conversational AI DJ.

## Quick start

```bash
# Prerequisites: pnpm 10, Node 20+
pnpm install
pnpm --filter @halftone/web dev    # web app at localhost:5173
```

## Architecture

Turborepo monorepo with pnpm workspaces:

- `apps/web` — React 19 + Vite PWA (deploys to Vercel)
- `apps/desktop` — Tauri 2 desktop shell
- `packages/util` — shared hooks
- `packages/state` — Zustand stores
- `packages/audio` — AudioGraph singleton (Team 3)
- `packages/visualizer` — butterchurn + Three.js engines (Team 3)
- `packages/ai` — Claude wrapper + prompts (Team 5)
- `packages/catalog` — unified Track model + providers (Team 6)
- `packages/data` — external API clients (Team 6)
- `packages/ui` — design system (Team 2)

## Commands

```bash
pnpm install           # install
pnpm dev               # start all dev servers
pnpm build             # build everything
pnpm test              # run all tests
pnpm lint              # lint (Biome)
pnpm typecheck         # type check
```

## Tech stack

React 19 · TypeScript · Vite 8 · Tailwind 4 · Zustand · Three.js · framer-motion · Tauri 2 · pnpm · Turborepo · Biome
