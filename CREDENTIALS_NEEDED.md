# Halftone — Credentials needed

This document tracks the external credentials needed to take Halftone from
"runs locally" to "ships to users." Nothing is blocking local dev — the
code is written cleanly against env vars and feature-flags through cleanly
when keys are absent.

Drop what you have; the corresponding features come online. Everything
else keeps working in stub/mock mode.

## Already provided

| Credential | Status | Notes |
|---|---|---|
| OpenRouter API key (`OPENROUTER_API_KEY`) | ✓ provided 2026-05-21 | Stored at `/Users/eashangupta/Projects/.secrets/openrouter.env`; symlinked into `services/api/.env.local`. Owl Alpha smoke-tested working. |

## Critical (blocks features but not local dev)

| Credential | Used by | Format | Where to set | What it unlocks |
|---|---|---|---|---|
| `ANTHROPIC_API_KEY` | services/api (Claude Haiku/Sonnet/Opus tiered) | `sk-ant-...` | `services/api/.env.local` + `wrangler secret put` | Conversational DJ, planner, agents, lyric Q&A, intent classifier |
| `DATABASE_URL` | services/api (Drizzle/Postgres + pgvector) | `postgresql://...` | `services/api/.env.local` + `wrangler secret put` | Track cards cache, recommendations, embeddings, listening history, user library |
| `MODAL_API_TOKEN` | services/ingest (GPU pipelines) | Modal CLI auth | `~/.modal.toml` + `services/api/.env.local` for client | Audio analysis: MERT + CLAP + Whisper + Demucs + librosa + Chromaprint |
| `VERCEL_TOKEN` | Deployment | personal token from https://vercel.com/account/tokens | `~/.vercel/auth.json` or `VERCEL_TOKEN` env | Preview + production deploys to `prj_mtRsbfCtnr9N4HwSshOIib7RWnsw` |

## Streaming / TTS (non-blocking; graceful degrade)

**DJ voice works out of the box with no credentials** — the default TTS
provider is `'browser'`, which uses the Web Speech API (`SpeechSynthesis`)
built into every modern browser. No account, no API key, no server
configuration needed.

ElevenLabs is an **optional quality upgrade** that unlocks a more expressive,
low-latency AI voice. Set the server-side env var to activate it; the client
auto-detects via the `tts_provider` field in the WebSocket handshake.

| Credential | Used by | Default without it | What it upgrades |
|---|---|---|---|
| `ELEVENLABS_API_KEY` | services/api DJ Durable Object | Browser SpeechSynthesis (free, instant) | Sub-1s expressive AI voice via ElevenLabs Flash v2.5. Server streams binary audio frames; client plays via AudioContext. |
| `MEILISEARCH_KEY` + `MEILISEARCH_URL` | services/api search | NL/vibe search via CLAP embeddings still works | Literal keyword search across the catalog. |
| `SLACK_WEBHOOK_URL` | services/api cost monitor | Cron writes only to KV | Daily cost alerts to a Slack channel. |

## Mobile (blocks TestFlight + Internal Testing; not local dev)

| Credential | What you give | Required for |
|---|---|---|
| Apple Developer Program enrollment | $99/yr | Bundle id `fm.halftone.app`, MusicKit entitlement, CarPlay entitlement, TestFlight, macOS code signing |
| Apple MusicKit developer token | ES256 JWT signed with a private key from App Store Connect | Native iOS MusicKit framework integration (not the JS SDK — Apple-source quality) |
| ActivityKit entitlement + APNS push key | from App Store Connect | Live Activity / Dynamic Island push updates (Phase 2 polish) |
| EAS project ID | from `eas init` | EAS Build pipeline |
| Google Play Console enrollment + service account JSON | $25 one-time + key.json | Internal Testing track + production Play Store |

## Desktop (blocks signed releases; not local builds)

| Credential | What you give | Required for |
|---|---|---|
| Apple Developer ID Application certificate | from Apple Developer | macOS code signing + notarization for .dmg release |
| Apple notarization credentials | App-specific password + team id | Notarization of signed .dmg |
| Windows EV signing cert | from DigiCert / Sectigo / etc. | Windows .msi code signing (no SmartScreen warning) |
| Tauri updater private key | already generated at `~/.tauri/halftone.key` (Polish Fix P-1) | CI release pipeline. Add `TAURI_SIGNING_PRIVATE_KEY` (base64) + `TAURI_SIGNING_PASSWORD` (`halftone-builder`) as GitHub Action secrets |

## Catalog provider keys (non-blocking; each provider just disabled if missing)

| Credential | What you give | What lights up |
|---|---|---|
| `APPLE_MUSIC_DEVELOPER_TOKEN` | ES256 JWT (Web MusicKit) | Apple Music catalog access in the web app (separate from mobile native) |
| `LAST_FM_API_KEY` | from https://www.last.fm/api/account/create | Scrobble out + recommendation pull |
| `BANDSINTOWN_APP_ID` | from https://www.bandsintown.com/api | Concert agent: live shows near you |
| `PODCAST_INDEX_API_KEY` + `PODCAST_INDEX_API_SECRET` | from https://podcastindex.org/getkey | Podcast catalog metadata |

## Brand fonts (already in repo via mobile, license verification pending)

| Font family | Foundry | Verified? |
|---|---|---|
| PP Editorial New (Italic + Regular) | Pangram Pangram | License check pending — see `apps/web/public/fonts/NOTICE.md` |
| PP Neue Machina (Regular + Ultrabold) | Pangram Pangram | License check pending |
| PP Fraktion Mono (Regular) | Pangram Pangram | License check pending |
| Söhne (Buch + Halbfett + Breit Halbfett) | Klim Type Foundry | License check pending |

If licenses are not in place, swap to: Playfair Display Italic + Major Mono Display + Inter + JetBrains Mono (all SIL OFL, free). The tokens are typeface-agnostic; only `packages/ui/src/styles/fonts.css` needs to change.

## Defensive — recommend rotating

| Credential | Why |
|---|---|
| OpenRouter Owl Alpha key | Was briefly written to `services/api/.env.local` in the working tree by the first build wave (file is `.gitignored` — never made git history). Now stored only at `/Users/eashangupta/Projects/.secrets/openrouter.env`. Rotation is conservative-defensive, not strictly necessary. |

---

## What works *right now* with only the OpenRouter key

Local dev (`pnpm --filter @halftone/web dev`):
- Full UI: Home, Search, Library, Now Playing, DJ chat, Settings, Visualizer demo
- Manifesto-grade design system (after Visual QA Wave 2 verification confirms)
- AudioGraph singleton + GainNode crossfade + ReplayGain
- Idle ambient visualizer scene
- In-tree test audio for the /_demo/viz route
- Internet radio stations (existing data — no provider key needed)
- Local catalog from CC seed data + Internet Archive (public)
- Owl Alpha LLM calls for intent classification + fast UI strings
- Storybook (8 OTFs + 5 anchor screens)
- Tauri desktop build (.dmg unsigned)
- Expo mobile dev client

What needs credentials before it works:
- Real DJ conversation (needs Anthropic key)
- Real recommendations (needs Anthropic + Neon Postgres)
- Apple Music catalog (needs Apple developer token)
- TestFlight / Play release (needs Apple Dev + Google Play accounts)
- Signed desktop binaries (needs Apple Developer ID + Windows EV cert)
- Production deploy (needs `VERCEL_TOKEN`)
