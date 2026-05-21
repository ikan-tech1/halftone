# @halftone/ui

The design system for **Halftone** — a music app for people who treat
listening as a hobby, not a habit.

Editorial Riso tokens, Radix-backed primitives, framer-motion motion
primitives, layout primitives, higher-level components, RN variants for the
mobile app, and a Storybook with five anchor screens. Tailwind 4 plugin
exposes the token contract as utilities + CSS variables so each track's
Vibrant palette can re-skin the whole surface at runtime.

This package is **source-only** — consumers (`apps/web`, `apps/desktop`,
`apps/mobile`) import the TS files directly through the monorepo. No build
step. No tree-shaking risk.

---

## The six design principles

These come from `plan/VISION.md` §"Design ethos". If a primitive or screen
fails any of them, it doesn't ship.

1. **The album art is the UI, not a thumbnail.** Cover bleeds. Vibrant palette
   re-skins the chrome via `applyAdaptivePalette` + `[data-palette="adaptive"]`.
2. **Every screen has exactly one hero motion.** Motion primitives are named
   (PosterPeel, HeroMorph, HalftoneWipe, StaggerList, BreathingPulse) so we
   compose deliberately, not accidentally.
3. **AI is a verb, not a tab.** No "AI" nav. The CommandPalette accepts both
   queries and prompts. The `machine` Button variant + Acid Lime AI role token
   are the only places PP Neue Machina shows up.
4. **The user is always allowed to steer.** Slider, Toggle, Switch, RadioGroup
   — every personalization surface has visible, manipulable inputs.
5. **Latency is a feature; jank is a bug.** Motion durations are token-named
   (`--ht-dur-micro`, `--ht-dur-standard`, `--ht-dur-hero`). Reduced-motion
   zeroes them out automatically.
6. **Lossless by default, transparent by surface.** `LosslessBadge` shows the
   current quality; tapping it opens the Roon-style signal path popover.

The full art direction (Editorial Riso, the 8 named house colors, type stack)
is in `plan/DESIGN_MANIFESTO.md` — read that before touching a pixel.

---

## Install in an app

The package is already wired into the monorepo's `tsconfig.base.json`. You
get types automatically.

```ts
import { Button, Card, MiniPlayer } from '@halftone/ui';
import { TrackRow, AlbumCard } from '@halftone/ui/components';
import { PosterPeel, spring } from '@halftone/ui/motion';
import { AppShell, BottomTabsLayout } from '@halftone/ui/layout';
import { applyAdaptivePalette, setCanvas } from '@halftone/ui';
import { HalftoneMark, LosslessBadge } from '@halftone/ui/brand';
```

### Wire the Tailwind 4 theme

In your app's root CSS (e.g. `src/index.css`), one line after the Tailwind import:

```css
@import "tailwindcss";
@import "@halftone/ui/tailwind/theme.css";
```

That gets you the eight house-color utilities (`bg-paper`, `text-ink`,
`bg-cobalt`), the role utilities (`bg-surface`, `text-accent`, `border-rule`),
the four font families (`font-display`, `font-machine`, `font-body`,
`font-mono`), the 12-step type scale (`text-micro` through `text-monumental`),
the spacing scale, easings (`ease-poster`, `ease-confident`), and durations
(`duration-hero` etc.). It also imports the runtime CSS variable contract so
`[data-canvas="press-black"]` and `[data-palette="adaptive"]` work.

### Re-skin from a Vibrant palette

When a track plays, Team 3's worker computes its Vibrant palette and calls:

```ts
import { applyAdaptivePalette } from '@halftone/ui';

applyAdaptivePalette({
  surface: '#3B0F4A',     // page background
  chrome:  '#7A2F8B',     // primary chrome (mini-player bg)
  accent:  '#FF5B5B',     // interactive accent
  text:    '#F4EFE6',     // body text (AA against surface)
  textMuted: '#C7A8D5',
});
```

The role tokens above re-bind immediately on every surface that consumes
them. Call `clearAdaptivePalette()` to return to the canvas defaults.

### React Native variants

Mobile (`apps/mobile`) consumes a separate entry:

```ts
import {
  TrackRow,
  AlbumCard,
  MiniPlayer,
  NowPlayingShell,
  BottomTabsLayout,
  BottomTab,
  rnTokens,
} from '@halftone/ui/rn';
```

The RN entry does NOT depend on `react-native` at the package level — it
requires it lazily at runtime so the package type-checks in isolation.
Consumers install `react-native` in their Expo app and the bundler resolves
it.

---

## Storybook

```bash
pnpm --filter @halftone/ui storybook       # runs at http://localhost:6006
pnpm --filter @halftone/ui build-storybook # builds storybook-static
```

Three toolbar controls let any story flip:

- **Canvas**: Newsprint (paper) / Press Black (night) / Bruise (late-night)
- **Motion**: Auto (follow OS) / Full / Reduced
- **Font**: Söhne (default) / Atkinson Hyperlegible (dyslexia-friendly)

### The five anchor screens

Each lives under `Anchor screens/` in the Storybook sidebar and is the
acceptance-load-bearing composition for the screen it names:

1. **Now Playing** — full bleed, visualizer is the hero
2. **Home** — magazine cover (Today's Halftone), shelves
3. **Search** — editorial search input + AI prompt, staggered results
4. **Library** — cover-wall with the first row breaking the grid
5. **Settings** — form discipline; bold meets boring well

Each is reviewed against the six VISION principles and the
DESIGN_MANIFESTO §9 cohesion rules ("one hero per screen", "fixed type
stack with one expressive face per scene", "palette adaptive but never
random").

---

## Package layout

```
src/
  tokens/         color, typography, spacing, motion, radius, elevation, z-index
                  + tokens.css (the runtime CSS variable contract)
  tailwind/       theme.css + plugin.ts (paste-into-Tailwind contract)
  styles/         fonts.css (PP Editorial, PP Neue Machina, Söhne, PP Fraktion,
                  Atkinson Hyperlegible)
  utils/          cn, useReducedMotion, applyAdaptivePalette, setCanvas
  brand/          HalftoneMark (wordmark / glyph / lockup / app-icon), LosslessBadge
  motion/         spring/tween/pick, HeroMorph, StaggerList, PosterPeel,
                  HalftoneWipe, BreathingPulse
  layout/         AppShell, SidebarLayout, BottomTabsLayout, FullBleedLayout,
                  Container, Grid+GridItem, Stack
  primitives/     Button, IconButton, Card, Slider, Toggle, Switch, RadioGroup,
                  Checkbox, Input, Textarea, Select, Modal, Sheet, Toast,
                  Skeleton, Spinner, Tooltip, Popover, Tabs, ContextMenu,
                  DropdownMenu, ScrollArea, CommandPalette
  components/     TopBar, CoverImage, PlayingBars, TrackRow, AlbumCard,
                  ArtistCard, PlaylistCard, MiniPlayer, NowPlayingShell,
                  LyricsScroller, QueueList, Waveform
  rn/             RN variants of TrackRow, AlbumCard, MiniPlayer, NowPlayingShell,
                  BottomTabsLayout + rnTokens mirror
  types/          TrackSummary, AlbumSummary, ArtistSummary, PlaylistSummary
```

---

## The 8 named house colors

| Token | Name | Hex | Use |
|---|---|---|---|
| `--ht-ink` | Press Black | `#0B0A07` | Body type. Not pure black — warm. |
| `--ht-paper` | Newsprint | `#F4EFE6` | The canonical paper canvas. |
| `--ht-risograph-orange` | Risograph Orange | `#FF4D2E` | Hero accent. The play pulse. |
| `--ht-acid-lime` | Acid Lime | `#C8FF00` | *brat* citation. AI moments. One per screen max. |
| `--ht-cobalt` | Cobalt | `#1E3FFF` | Links, focus rings, seek-fill. |
| `--ht-bruise` | Bruise | `#3B0F4A` | Late-night surfaces. |
| `--ht-hot-coral` | Hot Coral | `#FF5B5B` | Likes, hearts, lyric highlights. |
| `--ht-ochre` | Mustard Ochre | `#E2A93B` | Editorial accent, captions on dark. |

Pure white / pure black are reserved for *photographic* content only. The UI
never uses them.

---

## Type stack

| Family | Use | Token |
|---|---|---|
| PP Editorial New | Display: track titles, lyrics, editorial heroes | `--ht-font-display` |
| PP Neue Machina | AI / machine / audio-tech only | `--ht-font-machine` |
| Söhne | Body, 13-22px | `--ht-font-body` |
| PP Fraktion Mono | Captions, timestamps, BPM/key, signal path | `--ht-font-mono` |
| Atkinson Hyperlegible | Dyslexia-friendly body alternate (opt-in) | `[data-font="hyperlegible"]` |

Type scale (12 named steps): `--ht-size-micro` (11px) through
`--ht-size-monumental` (240px). Track titles render at the *album-cover
scale*, not the *list-item scale* — even in lists.

---

## Motion contract

| Token | Value | Use |
|---|---|---|
| `--ht-ease-poster` | `cubic-bezier(0.16, 1.04, 0.32, 1.02)` | The signature: paper-pinned overshoot |
| `--ht-ease-confident` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Micro-interactions, no bounce |
| `--ht-dur-micro` | 120ms | Hover, button press, toggle |
| `--ht-dur-standard` | 280ms | Panel, sheet, halftone-wipe |
| `--ht-dur-hero` | 520ms | Now Playing peel, scene change |

`prefers-reduced-motion` (or `[data-motion="reduced"]`) zeros every duration
above out automatically. The motion primitives substitute opacity-only
fallbacks; never an "ugly fallback" — designed with the same care.

---

## Accessibility

- All primitives: WCAG 2.2 AA contrast minimums on every default token pairing.
- All interactive elements: visible `--ht-focus` ring (Cobalt at 100%) on
  keyboard focus.
- All decorative SVGs: `aria-hidden`; all functional SVGs (slider, waveform):
  `role="slider"` + ARIA value attributes.
- All form controls: backed by Radix Primitives — keyboard nav, ARIA, RTL.
- The `Spinner` and `Skeleton` honor `prefers-reduced-motion` (static
  fallback).
- Dyslexia-friendly body font is opt-in via `[data-font="hyperlegible"]`.

---

## Version

v0 tokens (color + typography + spacing + motion + radius + elevation +
z-index) published 2026-05-21. Schema version surfaced as `VERSION`.
