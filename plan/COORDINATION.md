# Coordination — read this BEFORE you do anything

> Hard guardrails. Every agent dispatched on Halftone reads this doc + `HALFTONE_SPEC.md` before touching a single line.

## 1. Your role

You are ONE agent in a small focused team rebuilding Halftone — a Spotify-and-YouTube killer. The lead architect (the orchestrator) dispatched you with a specific, scoped task. Your job is to complete THAT task to the standard in `HALFTONE_SPEC.md §8 (Definition of Done)`. Not to redesign the entire app. Not to rewrite other agents' work.

## 2. Read order (mandatory)

1. `plan/HALFTONE_SPEC.md` — the canonical product spec
2. `plan/COORDINATION.md` — this file
3. Your task description from the lead architect
4. The specific files you're allowed to touch (your task lists them)
5. Run the dev server locally and look at the current state of your surface before changing anything

## 3. Scope discipline

- **Touch ONLY the files your task says to touch.** If you discover a bug in another agent's area, write a note in `plan/CROSS_TEAM_NOTES.md` (create if missing) — DO NOT FIX IT.
- **Do not introduce new dependencies** without checking license (MIT / BSD / Apache 2.0 / ISC / MPL 2.0 / LGPL-with-dynamic-linking only). Run `node tools/license-scan/check.mjs` if you add anything.
- **Do not modify** `packages/audio/src/AudioGraph.ts` unless your task explicitly says so. This is shared infrastructure.
- **Do not modify** `packages/state/src/playerStore.ts` or `apps/web/src/stores/playerStore.ts` unless your task explicitly says so.
- **Do not modify** `plan/HALFTONE_SPEC.md` or this file.
- **Do not change** the brand palette, type stack, or motion tokens in `packages/ui/src/tokens/` unless your task explicitly says so.

## 4. The forbidden patterns (zero-tolerance)

From `HALFTONE_SPEC.md §3.8`, copied here for visibility:

- Purple-blue AI gradients (the generic ChatGPT look)
- Glassmorphism (`backdrop-blur-*`)
- Neumorphism (extruded buttons / inset shadows)
- `Inter` at 16px on grey card (the generic SaaS look)
- Spotify shell (sidebar + main + bottom-player triplet)
- "Made For You" wall of identical cards
- A nav item literally named "AI"
- 12-identical-squares grid
- Emoji as chrome icon
- Modal popups in the core flow
- Skeleton loaders > 400ms

If you find yourself reaching for any of these — STOP. Re-read `HALFTONE_SPEC.md §3 (brand)` and find another way.

## 5. The brand stack (use these names verbatim)

CSS variables (already defined in `packages/ui/src/tokens/tokens.css`):

```
--ht-ink           #0B0A07
--ht-paper         #F4EFE6
--ht-risograph-orange  #FF4D2E   (primary accent)
--ht-acid-lime     #C8FF00       (AI / machine surfaces only)
--ht-cobalt        #1E3FFF       (focus / link / secondary)
--ht-bruise        #3B0F4A
--ht-hot-coral     #FF5B5B       (like / favorite)
--ht-ochre         #E2A93B       (caption color)
--ht-font-display  "PP Editorial New" → Playfair Display fallback
--ht-font-machine  "PP Neue Machina" → Space Grotesk fallback
--ht-font-body     "Söhne" → Inter fallback
--ht-font-mono     "PP Fraktion Mono" → JetBrains Mono fallback
--ht-ease-poster   cubic-bezier(0.16, 1.04, 0.32, 1.02)
```

Use the role tokens (`--ht-surface`, `--ht-text`, `--ht-accent`, `--ht-text-muted`, etc.) so canvas mode switching works. Don't hardcode hex except in special design moments documented in the spec.

## 6. Type rules

- One expressive (display) face per scene.
- Track titles at scale: `font-style: italic; font-family: var(--ht-font-display); font-size: clamp(96px, 14vw, 240px);` for hero. Smaller surfaces: clamp(48px, 8vw, 96px).
- Captions: mono, uppercase, `letter-spacing: 0.08em`, 10-11px.
- Body: 14-17px line-height 1.5. Never below 14px for prose.
- No `text-shadow` ever. No `letter-spacing > 0` on display faces.

## 7. Motion rules

- Hover / focus transitions: 120ms with `--ht-ease-poster`
- Page / route transitions: 280ms
- Hero transitions (poster peel, halftone wipe): 520ms
- Respect `prefers-reduced-motion` — substitute slow gradient drift for movement
- Don't use the default Material `cubic-bezier(0.4, 0, 0.2, 1)` — use `--ht-ease-poster`

## 8. Definition of Done (copy from spec §8)

A surface is done when ALL of:

1. Looks intentional (every pixel a decision)
2. Empty + loading + error + populated states all designed
3. All interactive elements have visible feedback < 100ms
4. Keyboard accessible (every action, focus rings visible)
5. WCAG 2.2 AA contrast everywhere
6. Works at 375px and 1920px (no horizontal scroll, no overflow)
7. No console errors on the route
8. Playwright e2e covers happy path + one error path
9. Lighthouse ≥ 90 (Perf / A11y / Best Practices)
10. Surface-specific acceptance criteria from your task met

If you can't pass all 10, mark the task as INCOMPLETE in your report. Don't fake it.

## 9. Verification before reporting done

Run, in order, before declaring done:

```bash
pnpm --filter @halftone/web typecheck   # must be clean
pnpm --filter @halftone/web lint        # 0 errors (warnings OK)
pnpm --filter @halftone/web build       # must succeed
```

Then start the dev server and **actually click around your surface**:

```bash
pnpm --filter @halftone/web dev
# open http://localhost:5173/<your-route>
# click EVERY button you added or touched
# verify no console errors
# verify the layout at 375px and 1440px (DevTools responsive)
# take a screenshot
```

If you have access to Playwright, write a smoke test that proves the happy path works.

## 10. Reporting back

When done, report:

1. Acceptance gates 1-10 each as PASS / PARTIAL / FAIL with one-line evidence
2. Files you changed (list)
3. Files you created (list)
4. Commit hash(es)
5. Live dev server URL where the lead can verify
6. Screenshot of the surface at 1440x900 + 390x844
7. Any items you noted for `plan/CROSS_TEAM_NOTES.md`
8. Any blockers (be specific — exact error messages, exact files)

If you couldn't finish, say so. Partial honest > false completion.

## 11. The autonomous loop

The lead architect (orchestrator) will:
1. Read your report
2. If pass → next wave
3. If partial / fail → re-dispatch you with a specific gap list

This loop continues until the spec is 100% implemented. There is no "ship it and move on." There is only "the bar is met or we keep going."

## 12. Working with other agents

Other agents are working in parallel on other surfaces. To avoid stepping on each other:

- The lead orchestrator does NOT dispatch multiple agents to touch the same file
- If you discover you NEED to touch a file outside your scope, STOP and add a note to `plan/CROSS_TEAM_NOTES.md`, then continue with what you can
- Use `git status` before starting + `git diff` between your changes and main before committing — if you see changes you didn't make, another agent may have committed; rebase carefully

## 13. When you're stuck

- If you can't meet a Definition of Done item, **document why** in your report. Don't fake it.
- If the spec is ambiguous, **make the call that aligns with the brand and note your reasoning**. The lead can override.
- If you need a credential that isn't in `CREDENTIALS_NEEDED.md`, **say so in your report** — don't try to bypass.
- If a dependency is GPL/AGPL, **STOP and report**. Do not commit it.

## 14. Tools you'll use a lot

- `commit` skill — for clean commits with proper conventional-commit subjects
- `verification-before-completion` skill — before reporting done
- `web-design-guidelines` skill — design audit of any UI work
- `find-bugs` skill — quick scan of your area
- `simplify` skill — pre-commit simplification pass
- `playwright` skill — for e2e tests

## 15. The standard

This is a Spotify-and-YouTube killer. The user has said directly: "every surface looks polished like it was designed by a whole team of engineers perfecting every single tiny detail down to the full stop."

The bar is: **a designer at Apple, Spotify, or Linear would look at your work and not be embarrassed.**

If you can't hit that bar, the lead will keep re-dispatching you. The work continues until the bar is met.

---

*End of coordination. Now read `HALFTONE_SPEC.md`, then your task description, then start.*
