# Operating Principles

Every agent (human or AI) working on this project reads this first. These are non-negotiable.

## 1. The standing directive

> "There should be no bugs, nothing that doesn't work, that is out of place, that doesn't look correct, that is rendering incorrectly, or is built wrong. Build until 100% of whatever we envision is built."

A task is **done** only when:

1. The acceptance criteria in the relevant spec doc are met.
2. The change has been **verified in the running app** — typecheck passes, lint passes, tests pass, and the actual UI/behavior has been exercised (browser for web, real device or simulator for mobile, native window for desktop). Use the `verification-before-completion` skill.
3. No console errors, no runtime warnings, no broken images, no layout shifts, no accessibility violations (axe-core clean).
4. The work has been reviewed against `DESIGN_MANIFESTO.md` and `VISION.md`. If it looks generic, it isn't done.
5. There are no `TODO`, `FIXME`, or `// will fix later` comments left in shipped code.
6. The change has been committed to git with a descriptive message.

**If you cannot verify, you have not completed.** Say "blocked" out loud and explain why — never claim done when you couldn't check.

## 2. We go beyond, not after

Every feature must clear two bars:

- **Parity bar**: at least as good as Spotify / Apple Music / Plexamp at this thing.
- **Wedge bar**: in some specific way, decisively better — either a capability they can't ship (structural reasons), a level of polish they don't reach, or an entirely new mechanic.

If a feature only meets parity, it is incomplete. Reject "Spotify also has this" as a finishing line. We are not building a clone with better paint.

See `BEYOND.md` for features that exemplify the wedge bar.

## 3. The artist's hand, the trillion-dollar polish

The dual constraint: bold + cohesive. From the founder:

> "Designed by artists, by painters, by designers, by graphic designers, by street artists, by musicians — not software engineers. But it should not be chaotic. It should still have that polished look and feel even though it is bold."

Reference: Hermès × Teenage Engineering × Mubi × *032c* × A24 × Aesop. **Not** Material Design, not generic glassmorphic dark mode, not pastel SaaS.

See `DESIGN_MANIFESTO.md` for the visual & motion language.

## 4. AI is a verb, not a tab

AI does not live in a corner. It rewrites the queue, narrates the journey, explains the recommendation, surfaces the deep cut, generates the transition, designs the cover. Every screen has an AI affordance. The DJ is conversational and *acts*, not just chats.

LLM routing tiers (cost-aware):
- **Owl Alpha (OpenRouter, free)** — heavy lifting where context is small
- **Claude Haiku 4.5** — intent classification, microcopy generation, fast streaming UI strings
- **Claude Sonnet 4.6** — DJ conversation, playlist composition, lyric Q&A
- **Claude Opus 4.7** — long-horizon agents (crate-digger, concert-finder, week-plan), complex reasoning, design QA

**Never per-listen LLM calls without caching.** See `ARCHITECTURE.md` §AI.

## 5. The audio engine is one thing

One `AudioContext`. One `AnalyserNode`. One queue manager. One provider abstraction. Visualizer subscribes; lyrics subscribe; insights subscribe. See `03-visualizers.md` and `packages/audio/`.

## 6. Idle is a state worth designing

When the user isn't interacting, the app is not "off". It evolves — generative ambient backgrounds, slow color shifts derived from current track or time of day, kinetic micro-motion. The app is alive even when paused. See `DESIGN_MANIFESTO.md` §"Idle / Ambient state".

## 7. Personalization is genuine, not a recommendation row

The app feels like *yours*: your season (a 1-2 month visual moment), your listening fingerprint (a generative coat-of-arms regenerated as taste evolves), your DJ persona (the voice you chose), your custom palette derivation from current play.

## 8. Accessibility is non-negotiable

WCAG 2.2 AA minimum. Dyslexia-friendly typography option. Reduced motion respected without becoming boring (we still ambient, we just don't strobe). Full keyboard control. Screen-reader perfect with `aria-live` regions for player state changes. The user is dyslexic — this matters personally.

## 9. Cross-platform from day one

Web (PWA, installable) + Tauri (Mac/Windows/Linux) + Expo (iOS/Android). Shared design tokens; per-platform refinements respect native conventions (Cmd vs Ctrl, swipe-back on iOS, etc.). One codebase for logic, platform-specific shells.

## 10. The autonomous loop

After every build wave:
1. Each team's deliverable is verified via the `verification-before-completion` skill and `simplify` skill.
2. A code-review agent reviews the wave against `DESIGN_MANIFESTO.md` and `VISION.md`.
3. A visual-QA agent screenshots every screen and compares to the manifesto's reference moods.
4. A bug-hunt agent runs `find-bugs` against the new code.
5. The lead agent reads all reports and dispatches the next wave: bug fixes, polish, missing features.
6. Repeat until VISION.md and BEYOND.md are 100% implemented and verified.

There is no "ship it and move on." There is only "ship the next better version."

## 11. License hygiene

No GPL/AGPL code in our repo. We can interoperate (OpenSubsonic protocol, Apple MusicKit JS) but we do not lift code. SBOM + license-scanner in CI from week one.

## 12. Tone

Microcopy is warm, knowing, a little cheeky, never bro-y, never em-dash-AI-slop. The app talks like a music-nerd friend, not a brand voice doc.

---

*Read once, internalize forever. If you find yourself shipping something that feels generic, stop, re-read §3 and §11.*
