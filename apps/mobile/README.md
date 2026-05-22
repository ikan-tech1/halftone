# @halftone/mobile

iOS + Android client for Halftone. Expo 53 (new arch) + custom dev client.
The native app reaches the same Edge functions (`/api/dj/chat`, `/api/explain`,
etc.) the web app uses, deployed on Vercel.

> **Dev client only.** This README covers running the app locally and
> building a custom dev client. It does NOT cover App Store submission —
> that comes later (see `eas.json submit.production` for the placeholders).

## What's in here

```
apps/mobile/
  app.config.ts        Expo config — bundle id, icons, plugins, MusicKit
  eas.json             EAS Build profiles (development / preview / production)
  index.ts             Entry point — registers RNTP PlaybackService
  modules/             Local native modules (CarPlay, LiveActivity, MusicKit…)
  assets/              icon.png · adaptive-icon.png · notification-icon.png · splash.png · fonts/
  src/
    app/                Expo Router routes (tabs + now-playing + onboarding)
    components/         Reusable RN components
    hooks/              useFonts · usePlayerStore · useReducedMotion
    native/             TS shims for local native modules
    providers/          ThemeProvider · TrackPlayerProvider · OfflineProvider
    tokens/             Typography tokens (mirrors packages/ui)
    utils/              Color + spacing tokens
```

## 1. Prerequisites

Required tools (install once per dev machine):

```bash
# Node toolchain (pnpm enforced by .npmrc)
node --version            # 20.x or 22.x
pnpm --version            # 9.x or later

# iOS toolchain (macOS only)
xcode-select --install    # Command Line Tools
sudo gem install cocoapods

# EAS CLI (for cloud builds)
pnpm add -g eas-cli@latest
eas login                 # uses your Expo account
```

For Android dev client builds you also need:

- Android Studio (latest)
- a connected device with USB debugging on, or an AVD running

## 2. Install dependencies

From the repo root (not `apps/mobile/`):

```bash
pnpm install
```

That hydrates the entire workspace, including `@halftone/state`, `@halftone/ai`,
`@halftone/catalog`, `@halftone/data`, `@halftone/util`, and `@halftone/audio` —
the mobile app consumes them as workspace deps.

## 3. Run in dev (Metro + dev client)

Mobile uses Expo's **custom dev client**, not Expo Go — we need
`react-native-track-player` and our local native modules (CarPlay,
LiveActivity, MusicKit), which Expo Go can't load.

```bash
cd apps/mobile

# Start Metro
pnpm expo start --dev-client
# or, equivalently:
pnpm start

# In another terminal — launch on the iOS simulator (after installing
# the dev client via `eas build` once — see §5):
pnpm ios

# Or on a connected Android device:
pnpm android
```

The first run prints a Metro QR code. Open the **Halftone (Dev)** app on
your device and either scan it or pick the dev server from the in-app menu.

### Environment variables

The mobile app reads two env vars at build/runtime:

| Var              | Default            | What it does                                                              |
| ---------------- | ------------------ | ------------------------------------------------------------------------- |
| `API_BASE_URL`   | `https://halftone.fm` | Edge functions origin (DJ chat, lyrics, explain, search).                |
| `WEB_BASE_URL`   | `https://halftone.fm` | For deep links and "Open on the web" actions.                            |
| `SENTRY_DSN`     | _(empty)_          | Crash reporting. Disabled when empty.                                     |

For a local Vercel dev (`npx vercel dev` in `apps/web/`):

```bash
API_BASE_URL=http://localhost:3000 WEB_BASE_URL=http://localhost:3000 pnpm start
```

## 4. Typecheck + lint

```bash
pnpm typecheck            # tsc --noEmit, must pass
pnpm lint                 # biome check, must pass (warnings OK)
pnpm test                 # vitest, currently --passWithNoTests
```

`pnpm test` also has a font-check helper (`scripts/check-fonts.mjs`) that
flags zero-byte font files (the PP Editorial / Söhne / Neue Machina files
are commercial; you ship the open-source fallbacks via @expo-google-fonts).

## 5. Build a custom dev client (EAS)

The dev client is a one-time install per device. EAS handles signing,
provisioning, and the IPA / APK upload.

```bash
# Log in to EAS
eas login

# First-time only: link the project (creates an EAS project if missing).
eas init

# Build a dev client for iOS (requires a paid Apple Developer account
# and a registered device — EAS walks you through both):
pnpm build:dev-client:ios
# Equivalent: eas build --platform ios --profile development

# Build a dev client for Android (APK, no Play Store required):
pnpm build:dev-client:android
# Equivalent: eas build --platform android --profile development

# Both run remotely on EAS — you'll get an install URL when they finish
# (~15 min iOS, ~7 min Android).
```

Install the resulting binary on your device, launch it once with your
Metro dev server running, and Halftone (Dev) appears with the live JS.

## 6. Build a preview (internal TestFlight / Play Internal)

For sharing with internal testers (no App Store submission):

```bash
pnpm build:ios:preview    # eas build --platform ios --profile preview
pnpm build:android:preview
```

## 7. Production builds (DO NOT submit yet)

Production builds are scaffolded but **deliberately not submitted** in this
wave — we ship the dev client first, then iterate.

```bash
pnpm build:ios            # eas build --platform ios --profile production
pnpm build:android        # eas build --platform android --profile production
```

When you eventually submit, fill in the placeholders in `eas.json` under
`submit.production` (`appleId`, `ascAppId`, `appleTeamId`,
`serviceAccountKeyPath`) and run:

```bash
pnpm submit:ios
pnpm submit:android
```

## 8. Brand assets

The icons in `assets/` are generated wordmark renders on Newsprint
(`#F4EFE6`) with Press Black ink (`#0B0A07`) and a Risograph Orange
register dot (`#FF4D2E`). When the final PP Editorial New Italic
license is in place, regenerate with the proper face — the script lives
in version control under `scripts/` (TODO: re-publish once the licensed
font is staged).

Commercial fonts (PP Editorial New, PP Neue Machina, PP Fraktion Mono,
Söhne) ship as zero-byte placeholders in `assets/fonts/` and are
**git-ignored** in the lockfile. `useFonts()` falls back to the
open-source `@expo-google-fonts/playfair-display`,
`@expo-google-fonts/space-grotesk`, `@expo-google-fonts/inter`,
and `@expo-google-fonts/jetbrains-mono` until the licensed fonts ship.

## 9. Native modules

The local modules in `modules/` are Phase-1 stubs (Swift/Kotlin scaffolds
that resolve gracefully when the native side returns `null`). The TS
shims in `src/native/` expose typed APIs that are no-ops in Expo Go but
work in the dev client.

- `CarPlay/`           — `CPListTemplate` scaffolds; full impl Phase 2
- `AndroidAuto/`       — MediaBrowserService + media-tree stub
- `LiveActivity/`      — iOS 16+ ActivityKit module for Now Playing
- `LockScreenArt/`     — MPNowPlayingInfoCenter integration
- `MusicKitNative/`    — Apple Music playback for subscribed users

## 10. Troubleshooting

| Symptom                                        | Fix                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| "Unable to resolve module react-native-track-player" | You're running in Expo Go. Install the dev client (§5).                       |
| Metro stuck "Loading dependency graph"         | `pnpm expo start --clear` to wipe Metro cache.                                |
| iOS build fails on "Unsupported architecture" | Update Xcode + CocoaPods; rebuild from a clean checkout.                       |
| EAS build fails on "missing credentials"      | `eas credentials` then follow the prompts to (re)generate the dist cert.       |
| Crash on launch: "TrackPlayer not initialized" | Hot reload sometimes loses the singleton — quit the app and relaunch the dev client. |

## 11. Status

This wave (Wave D) lands:

- App icon, adaptive icon, notification icon, splash (Newsprint + wordmark)
- Configurable `apiBaseUrl` / `webBaseUrl` via env
- EAS profiles wired (dev / preview / production)
- Typecheck + lint clean
- All five tabs render real content (Home, Search, Library, DJ, Profile/Settings)

Deferred to Wave E (premium):

- Real font licensing for PP-* faces
- CarPlay full impl (`modules/CarPlay/ios/`)
- AndroidAuto full impl (`modules/AndroidAuto/android/`)
- AppleMusic / MusicKit subscribers integration end-to-end
- App Store submission
