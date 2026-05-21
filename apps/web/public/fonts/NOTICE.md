# Brand fonts — license check required before public release

This directory ships four licensed type families used as the Halftone brand:

- **PP Editorial New** (Italic + Regular) — Pangram Pangram Foundry
- **PP Neue Machina** (Regular + Ultrabold) — Pangram Pangram Foundry
- **PP Fraktion Mono** (Regular) — Pangram Pangram Foundry
- **Söhne** (Buch + Halbfett + Breit Halbfett) — Klim Type Foundry

The OTF files were imported from `apps/mobile/assets/fonts/` (committed by
Team 8 in `146ee57`) and mirrored here for the web app and to
`packages/ui/src/styles/fonts/` for Storybook so the same `url()`
declarations resolve in every surface.

## ACTION REQUIRED before public ship

These are commercial typefaces. The owner of the project must confirm a
license is in place that covers:

- Self-hosted desktop/web use
- iOS + Android app embedding
- Number of monthly active users at launch
- Number of internal developer seats

Foundries:
- Pangram Pangram — https://pangrampangram.com
- Klim Type Foundry — https://klim.co.nz

Until license verification is complete:
- Do not push these files to a public CDN
- Do not include them in a public marketing site
- Keep `apps/web/dist/` private (Vercel preview only, no public domain)
- The fallback cascade in `packages/ui/src/styles/tokens.css` will degrade
  gracefully to Tiempos / Inter / JetBrains Mono if these files are stripped

If you do not have a license, replace these with:
- Display: Playfair Display Italic (Google Fonts, SIL OFL) — closest free
  substitute for PP Editorial New Italic
- Machine: Major Mono Display or Space Grotesk Bold (Google Fonts, SIL OFL)
- Body: Inter (already loaded) or Source Serif Pro
- Mono: JetBrains Mono (already loaded)

The design system tokens are typeface-agnostic — only the `@font-face`
declarations in `packages/ui/src/styles/fonts.css` would change.
