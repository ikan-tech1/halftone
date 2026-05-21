# HALFTONE — Canonical Product Spec

> The Spotify-and-YouTube killer. Everything that follows is the source of truth.
> Every agent, every PR, every commit, every screen is judged against this doc.
> Last revised 2026-05-21. Owner: lead architect.

---

## 0. Charter (read this twice)

Halftone is the music application of the 2030s. It plays **every song ever recorded** (via YouTube's catalog), with the **most-considered visual design of any music app on the planet**, with **AI that acts** (not just chats), across **web, macOS, Windows, Linux, iOS, Android, CarPlay, Apple Watch** from a single codebase.

It replaces Spotify (recommendations + library + social), YouTube/YouTube Music (catalog + videos), Apple Music (signal-path lossless + integration), Plexamp (audiophile + adventures), Bandcamp (indie discovery), Last.fm (scrobble + stats), Genius (lyrics + annotations), Bandsintown (concerts), Endel (generative ambient), in one product.

The brand voice: **a music-nerd friend who happens to have the world's best taste**. Warm. Knowing. Bold. Unmistakable.

The visual character: **Editorial Riso** — a contemporary art-music magazine printed two-color on uncoated stock, crossed with screen-printed fly-poster urgency, translated to motion, and adapted in real-time to the music. Every screen feels like an album sleeve.

The technical character: **fast, free, open**. Every interaction is responsive within 100ms. The entire product runs on free tiers (OpenRouter Owl Alpha, Vercel free, IndexedDB, public YouTube embed, public LRCLIB) so we can iterate without bleeding money. User data lives on their device (IndexedDB) so we never need a database for the core loop.

If a screen does not feel like it was designed by a team of obsessive editorial designers, it does not ship.

---

## 1. The wedge — why people switch

1. **Catalog is infinite.** Every song that exists is on YouTube. We embed YouTube's IFrame Player and use the world's largest music catalog as our floor. Long tail (deep cuts, bootlegs, covers, demos, live sessions, full albums never on Spotify) is also there. Spotify cannot match this without re-licensing the world.
2. **Design as a value.** Spotify is utility green. Apple Music is liquid glass corporate. We are editorial — magazine cover scale typography, paper canvas, halftone-dot textures that respond to the music. People will subscribe to us because it *feels* like nothing else.
3. **AI is a verb.** The DJ doesn't say "here are some songs" — it *rewrites your queue*, *plans an adventure from track A to track B*, *explains why* it picked something. Every recommendation has a one-tap causal chain.
4. **Free at the floor.** No subscription required for the core experience. YouTube embed is free. Internet Archive is free. Local file uploads are free. OpenRouter Owl Alpha is free. Optional Premium ($X/mo) unlocks ElevenLabs DJ voice, offline downloads, and lossless from connected paid services.
5. **Your music, your device.** Library/playlists/history/likes live in IndexedDB. We never sell your data because we never collect it.
6. **One codebase, every surface.** Web (PWA), macOS / Windows / Linux (Tauri), iOS / Android (Expo), CarPlay, Android Auto, Apple Watch. Same React core, native shells.
7. **Open ecosystem.** Plugin API for community visualizers, custom themes, alternative sources. Public export of your library in JSON. Scrobble out to Last.fm.

---

## 2. Who it's for

We build for the top decile and the bottom decile simultaneously. The middle finds us through them.

**Power listeners (top decile)** — file 10k+ plays/year, have opinions about lossless, maintain 5+ active playlists. They want depth — adventures, stems, Why-am-I-hearing-this, fingerprint visualizations, Wrapped year-round, scrobble out, library export. They're our evangelists.

**First-timers (bottom decile)** — search for "that song from the commercial," type "something chill" into the DJ, save a playlist their friend texted them. They need the catalog to never disappoint and the surface to never confuse. Five clicks deep is too far.

**Audiophiles** — care about signal path, ReplayGain, EBU R128, lossless from sources they trust. Want the player to be honest about what's happening — Roon's signal-path popup applied to a modern UI.

**Music nerds** — read liner notes, click sample lineage, want context. Halftone's "Tell me about this song" — RAG-grounded against Genius + Wikipedia + RYM + Discogs metadata — is their reason to switch from Spotify.

**ADHD/dyslexic/visual learners** (the author's own profile, design-relevant) — full-bleed album art, big synced lyrics, kinetic motion as cognitive aid, one hero per screen, never a wall of identical rows.

**Practicing musicians and DJs** — get key/BPM/Camelot wheel, stem isolation (vocals on/off, bass solo), tempo-warped slowdowns, loop sections.

**Cratediggers** — nightly agent surfaces tracks under 10k plays globally that match their micro-cluster taste.

Casuals come last, after the evangelist base. We don't dilute for them.

---

## 3. The brand

### 3.1 Name and wordmark
**Halftone.** Lowercase. Set in PP Editorial New italic, never uppercase, never with a stroke or shadow. The wordmark may be cropped at the leading or trailing edge for hero moments (magazine-cover treatment). The full wordmark in app chrome is 18-24pt.

### 3.2 Tattoo (single sentence on the wrist)
*Make the app the sleeve.*

Meaning: every screen feels like an album sleeve. The cover is the page. The chrome wears the music.

### 3.3 Voice
- Warm, knowing, slightly cheeky. Music-nerd friend.
- Never bro. Never em-dash AI slop. Never "delight" or "magical" or "journey."
- Microcopy reads like the liner notes on a record you'd save.
- Use proper names. *Bon Iver* not *bon iver*. *Sigur Rós* with the accent.

### 3.4 Color (the 8 named hues)
- **Risograph Orange** `#FF4D2E` — primary accent
- **Acid Lime** `#C8FF00` — AI / machine accent (DJ surfaces, intent badges)
- **Cobalt** `#1E3FFF` — focus, links, secondary accent
- **Bruise** `#3B0F4A` — late-night canvas alternate
- **Hot Coral** `#FF5B5B` — like / favorite / playing-now indicator
- **Mustard Ochre** `#E2A93B` — caption / kicker color
- **Press Black** `#0B0A07` — ink, body text
- **Newsprint** `#F4EFE6` — paper, default canvas

### 3.5 Canvas modes
- **Newsprint** (default, daytime) — paper background, ink text
- **Press Black** (cinematic, evening) — ink background, paper text
- **Bruise** (late-night, focus) — bruise background, hot-coral accent
- **Adaptive** — chrome rebinds from currently-playing track's Vibrant palette

User can pick any; default is Newsprint, automatic switch optional via time-of-day setting.

### 3.6 Typography
- **Display**: PP Editorial New (Pangram Pangram) → fallback Playfair Display (Google Fonts). Italic at hero scale (96-240pt) for track titles and section heros. Magazine-cover treatment — happy to crop, never to shadow.
- **Machine**: PP Neue Machina (Pangram Pangram) → fallback Space Grotesk. Exclusively for AI and machine surfaces: DJ chat, intent classifier, signal path, BPM/key/format tags.
- **Body**: Söhne (Klim) → fallback Inter. 14-17px for prose, 22px for prominent body.
- **Mono**: PP Fraktion Mono (Pangram Pangram) → fallback JetBrains Mono. Timestamps, file metadata, technical truth.

Type rules:
- One expressive face per scene. Display + Body + Mono can coexist; never two display faces fighting.
- Track titles at scale: clamp(96px, 14vw, 240px), italic. Crop happily.
- Captions: mono, uppercase, 0.08em tracking, 10-11px.
- Body: 15-17px line-height 1.5. Never below 14px for prose.
- No `text-shadow` ever. No `letter-spacing` on display faces > 0.

### 3.7 Motion
- Signature easing: `--ease-poster: cubic-bezier(0.16, 1.04, 0.32, 1.02)` — has a slight overshoot, settles confident
- Standard durations: 120ms (micro), 280ms (standard), 520ms (hero)
- Signature transitions: **Poster Peel** (mini-player → Now Playing expansion, like a folded poster unfolding), **Halftone Wipe** (route changes, a halftone-dot field sweeping across), **Breathing Pulse** (track titles gently breathe to BPM)
- Reduced-motion fallback substitutes slow gradient drift for movement — still beautiful, never static

### 3.8 The forbidden patterns
- Purple-blue AI gradients (the generic ChatGPT look)
- Glassmorphism (frosted blur on cards)
- Neumorphism (extruded buttons)
- Inter at 16px on grey card (the default SaaS look)
- Spotify shell: sidebar + main + bottom-player triplet
- "Made For You" wall of identical-looking cards
- A "AI" tab in the navigation
- 12-identical-squares grids
- Emoji as icon (🔥 trending, 🚀 launch, 📣 announcement)
- "Coming soon" badges or paywall teasers in the core flow
- Modal popups blocking content
- Skeleton loaders longer than 400ms (use real progress or progressive content)

---

## 4. Information architecture — every surface

### 4.1 Top nav (persistent across all routes)
**Desktop**: horizontal magazine top bar
- Halftone wordmark (left, click → /)
- Primary nav: HOME · SEARCH · LIBRARY · DJ · CONCERTS (center, current route underlined Risograph Orange)
- Profile + canvas picker + ⌘K (right)

**Mobile**: bottom tabs (5)
- Home · Search · Library · DJ · Profile

No sidebar. No drawer. Top nav stays out of the way; the music is the content.

### 4.2 Persistent PlayerBar (bottom, every page)
Already rewritten. Ink background, Paper text, Risograph Orange progress. Three columns: artwork+title (italic) / transport / time+volume. Click the chip → Now Playing.

### 4.3 Home (`/`)
**Purpose**: the magazine cover. First thing the user sees. Makes them want to stay.

**Layout** (desktop):
- **Hero band** — full-width, 60vh. "Today's Halftone" curator pick. Editorial italic title at 180pt. Cropped album art bleed-right with adaptive Vibrant palette running into the canvas. Single Risograph Orange play button. Mono caption: "TODAY'S HALFTONE · MON 21 MAY · 28 TRACKS · 1H 52M".
- **Shelf 1: For You** — 6-8 mixed cards (real album art at varying sizes — 1 hero card double-width, others standard).
- **Shelf 2: Recently Played** — horizontal scroll of 12 recent.
- **Shelf 3: New from Artists You Follow** — last-7-day releases.
- **Shelf 4: Tonight's Mood** — context-aware (time of day, weather, day of week).
- **Shelf 5: Long Lost** — surfaces from your library you haven't played in 3+ months.
- **Editorial footer** — a small magazine-style colophon: today's curator note, the canvas mode you're in, font credits.

**States**:
- Empty (new user): hero shows "Welcome. Start listening." with a search prompt + 3 sample tracks
- Loading: hero placeholder fades in halftone-dot first, then content
- Error: editorial empty state with one CTA

**Interactions**:
- Hover on any track card → reveals play button + heart + add-to-playlist
- Click hero → starts the day's mix
- Right-click any card → context menu (Add to queue, Save, Add to playlist, Share)

### 4.4 Search (`/search`)
**Purpose**: find any song. Period.

**Layout**:
- Single hero search input at top — full-width but inset 24px sides, large (24pt placeholder)
- Tabs below input: ALL · YOUTUBE · LIBRARY · LOCAL · INTERNET ARCHIVE · LYRICS
- Default (no query): editorial Browse grid — varied genre tiles in asymmetric magazine layout (NEVER identical squares)
- With query: results below input, grouped by source

**Sources, in parallel**:
- YouTube (universal — every song)
- Internet Archive (CC-licensed long tail)
- Jamendo (indie)
- Your local uploads
- Your library
- Lyrics (search by lyric snippet — LRCLIB reverse lookup)

**Natural language** (auto-detected):
- "something like Nala Sinephro" → semantic search via embedding similarity
- "that song from the 2017 commercial with whistling" → LLM-mediated semantic lookup
- "Holocene Bon Iver" → literal hits

**Result row**:
- Cover (40x40) | Title (display italic 17pt) + Artist (mono 11pt caption) | Album · Year · Duration | Source badge (small mono caption) | Actions (Play / +Queue / Heart / More)

### 4.5 Library (`/library`, `/library/:tab`)
**Purpose**: your music. CRUD.

**Tabs**: Playlists · Albums · Artists · Liked · Recent · Local Files

**Each tab is its own composition** (not just a list):
- **Playlists**: magazine grid — 1 hero card (most-recent or most-played playlist with AI-generated cover) + smaller cards. "+ New Playlist" floats top-right.
- **Albums**: cover-wall — album art at varying sizes (most-played biggest).
- **Artists**: portrait grid — round artist photos, ranked by listen count.
- **Liked**: virtualized track list (the long one), filter by source/year/duration.
- **Recent**: grouped by day, "Today" / "Yesterday" / "This Week" / day labels for older.
- **Local Files**: drag-drop zone visible + uploaded tracks list + storage estimate.

**Playlist detail** (`/library/playlists/:id`):
- Hero band: AI-generated cover (or first track's art) full-bleed, title italic display, mono metadata (track count · duration · created date · last edited)
- Action row: Play · Shuffle · Heart · Share · More (rename, delete, export, add collaborator)
- Tracks: drag-reorder (dnd-kit), inline play, right-click menu
- Bottom: "AI suggestions" — 3-5 tracks the DJ thinks fit, with one-tap add

### 4.6 Now Playing (`/now-playing`)
**Purpose**: the room. Full immersion.

**Layout** (desktop):
- Full-bleed album art OR visualizer (toggle)
- Adaptive Vibrant palette taking over chrome
- Title in display italic at clamp(96, 14vw, 240)pt
- Artist + album in mono caption
- Progress bar with click-to-seek
- Transport row (prev / play / next / shuffle / repeat)
- Right panel (toggleable): Lyrics scroll OR Queue OR Why-am-I-hearing-this OR Stems
- Bottom: chip row for steering — "more energy" "less familiar" "fewer male vocals" — sends to DJ

**States**:
- No track playing: idle ambient (slow Perlin field driven by time of day) + "Pick something to listen to" + 3 suggested tracks
- Playing local audio: full visualizer reactivity (FFT)
- Playing YouTube: simulated reactive motion (no FFT access — DRM) + caption "via YouTube"
- Playing IA / CC source: full FFT + lossless badge if applicable

**Lyrics panel**:
- LRCLIB synced lyrics scrolling with track position
- Current line highlighted (size up + Risograph Orange)
- Tap a line → seek to that timestamp
- "Tell me about this song" inline below lyrics

### 4.7 DJ (`/dj`)
**Purpose**: your music conscience. Conversational.

**Layout**:
- Top: header with DJ name (italic display "The DJ"), Owl Alpha trust line, mute/unmute voice toggle
- Center: chat scroll
- Each DJ message: small ink avatar + Editorial italic name "The DJ" + mono timestamp + message body + (optional) track suggestion cards with real cover art + (optional) chip row of follow-ups + (optional) "Applied to queue" footer if a tool fired
- User messages: right-aligned, ink bubble
- Bottom: input row — text input + voice button + chip row of starter prompts ("more like this," "make it brighter," "go weirder")

**The DJ can**:
- Recommend tracks (with real covers, not color blocks)
- Rewrite the queue ("skip ahead, fewer male vocals" → fires `rewrite_queue` tool, queue updates in real-time, undo button on the message)
- Add to queue
- "Take me somewhere" (start track → destination track, plans 10-step path through catalog)
- Explain a recommendation
- Answer lyric questions
- Surface deep cuts
- Speak (browser SpeechSynthesis default, ElevenLabs if upgraded)

### 4.8 Adventures (`/adventures`)
**Purpose**: sonic journeys.

**Layout**:
- Hero: "Take me somewhere" italic display
- Start track picker (search or pick from library)
- Destination track picker
- Knobs: tracks count (5-30), tempo arc (steady / build / cool), familiarity (familiar / mixed / weird)
- "Plan adventure" button → DJ generates path with Owl Alpha narration
- Result: timeline of N tracks with cover art + narration captions between
- "Start" button plays the whole adventure as a queue

### 4.9 Concerts (`/concerts`)
**Purpose**: live music near you.

**Layout**:
- Hero: top-match concert with cover art of the artist + date + venue + tickets link
- Filter chips: This week / This month / Next 3 months / Any · Within 10mi / 25mi / 50mi / 100mi · All genres / matching your taste
- Cards: artist photo + date + venue + Bandsintown link

**Without Bandsintown key**: graceful empty state with "We're not connected to a live ticket API yet. Add a Bandsintown app id in Settings → Sources to light this up."

### 4.10 Settings (`/settings/*`)
**Sub-routes**: Sources · Audio · Visualizer · DJ · Notifications · Account · Privacy · Storage · About

Each sub-page is editorial — not a typical "stack of toggle rows." Each setting has a clear "what this does" caption in mono, and a visible state (currently selected option highlighted).

### 4.11 Profile (mobile-only tab, replaces Concerts on small)
**Purpose**: your listening identity.

- Hero: your "listening fingerprint" — generative art derived from your top genres + tempo histogram + favorite key
- Stats: top artists / top tracks / top genres / total minutes / streak
- Wrapped-style cards (year-round, always fresh)
- Share button → shareable image of your fingerprint

---

## 5. Features — exhaustive list

### A. Catalog & Search
- A1. Universal search across YouTube + IA + Jamendo + Library + Local + Lyrics
- A2. Natural-language search ("that song from the commercial")
- A3. Semantic search (embedding similarity)
- A4. Reverse lyric search ("song that goes 'I will follow you into the dark'")
- A5. Hum-to-search (mobile, uses Whisper)
- A6. Search by mood, genre, decade, BPM range, key, energy
- A7. Sample lineage explorer (interactive tree of "what samples this / what this samples" via WhoSampled/Genius data)
- A8. Cover/version finder (every cover of a song with side-by-side compare)

### B. Playback
- B1. Universal player (YouTube + audio elements unified behind one playerStore API)
- B2. Gapless playback (dual-buffer scheduling)
- B3. Crossfade (configurable 0-12s)
- B4. ReplayGain / EBU R128 loudness normalization
- B5. Click-to-seek + arrow-key seek + J/L seek 10s
- B6. Speed control (0.5x-2x with pitch preservation)
- B7. EQ (10-band + presets)
- B8. Real progress with sub-second accuracy
- B9. Background play (browser audio + media session)
- B10. Spatial audio mode (HRTF processing for headphones)
- B11. Sleep timer with gradual fade
- B12. Smart shuffle (genre-aware, avoids repeats within window)
- B13. Repeat modes (off / one / all)

### C. Library & Personalization
- C1. Like / unlike with hot-coral heart
- C2. Playlists (CRUD, drag-reorder, AI cover, share)
- C3. Smart playlists (rules-based — "all tracks I like that are < 4min and in minor key")
- C4. Save album / follow artist
- C5. Listening history (chronological + per-day grouping)
- C6. "Recently played" auto-derived from history
- C7. Listening fingerprint (generative art identity)
- C8. Wrapped-style stats (year-round, always fresh)
- C9. Top tracks / artists / genres (by week/month/year/all-time)
- C10. Export library (JSON download)
- C11. Import from Spotify (read-only via OAuth, resolves tracks against our sources)
- C12. Import from Apple Music (.xml, .csv)
- C13. Tag your own tracks (custom labels, custom moods)
- C14. Pin tracks to multiple playlists without duplicating

### D. AI & Discovery
- D1. Conversational DJ (Owl Alpha SSE streaming)
- D2. Queue rewrite via natural language
- D3. "Take me somewhere" adventures
- D4. "Why am I hearing this" — causal chain on every recommendation
- D5. "Tell me about this song" — context, history, lyric meaning, similar
- D6. Mood from text → playlist
- D7. AI-generated playlist cover art (free procedural + flux-1-schnell when available)
- D8. AI-generated playlist titles
- D9. Crate-digger agent (nightly: surfaces deep cuts matching your micro-taste)
- D10. Release radar (per-artist, per-genre)
- D11. Concert finder agent (Bandsintown + your taste)
- D12. Listening companion (passive, occasional notes — "this is a sample of...")
- D13. Lyric Q&A
- D14. Stem-aware playback (Demucs precomputed — vocal mute, instrumental, bass solo, drums only)
- D15. AI mashups (beat-matched crossfades with key shifting)
- D16. Generative transitions (MusicGen interludes between tracks)
- D17. Time-machine processing (hear how a song would sound mixed in 1985 vs 2025)
- D18. AI remix on demand (slower / dubbier / 8-bit)
- D19. Voice DJ personas (chill late-night / energetic morning / vinyl-nerd / indie blogger)
- D20. Smart skip prediction (subtle de-emphasis of tracks you'd skip)
- D21. Auto-DJ between tracks (continuous mix mode)
- D22. Track decomposition view (instruments, key changes, emotion arc)

### E. Social (opt-in, lightweight)
- E1. Listen-with-friends (synced playback, low-latency chat)
- E2. Mixtape gifts (design a card → send a playlist URL)
- E3. Friend feed (opt-in, summary not stream — "Sasha discovered 4 things you'd like this week")
- E4. Public profile (your fingerprint + your 12 most-played + your top mixtape)
- E5. Collaborative playlists (multi-author with attribution per track)
- E6. Share to anywhere (twitter, IG, etc. with shareable image)
- E7. Listening party (host invites, real-time chat overlay)

### F. Audio Quality
- F1. Lossless from sources that support it (IA, user FLAC uploads, paid services)
- F2. Quality selector (auto / hi-fi / standard / data-saver)
- F3. Signal path popup (Roon-style: source → format → DSP → output device)
- F4. ReplayGain / EBU R128 (album / track / off)
- F5. Cellular data saver
- F6. Bluetooth codec preference (LDAC / aptX / AAC)
- F7. Output device picker (system / AirPlay / specific BT device)

### G. Visual / Visualizer
- G1. Dual-engine visualizer (butterchurn + Three.js shaders)
- G2. 8+ in-house scenes
- G3. IdleAmbientScene (default when no audio energy)
- G4. Adaptive palette extraction (node-vibrant)
- G5. Picture-in-picture window (desktop)
- G6. Full-bleed visualizer mode (any device)
- G7. Visualizer-as-control (pinch to zoom on beat, drag to scrub by emotional intensity)
- G8. Per-track scene memory (the scene you picked sticks per track)
- G9. WCAG strobe-safe defaults + epilepsy-safe override
- G10. Reduced-motion fallback (still gradient + slow hue drift)

### H. Settings & Power-user
- H1. Sources connect (YouTube on/off, Apple, IA, local uploads, Spotify read-only import)
- H2. Audio quality preferences
- H3. Visualizer scene picker
- H4. DJ persona + voice provider
- H5. Notifications (per category)
- H6. Account (display name, fingerprint visibility)
- H7. Privacy (no-sell pledge, data retention, delete-all)
- H8. Storage (Navigator.storage estimate, clear cache, delete local files)
- H9. About (version, keyboard shortcuts, credits)
- H10. Keyboard shortcuts customization
- H11. Custom DSP chain (chain reverb, EQ, pitch, time, granular)
- H12. Plugin system (community visualizers, themes, sources)
- H13. Public API key (for personal automation)
- H14. Webhooks (fire on play / save / playlist update)
- H15. Listening data export (CSV, JSON, ListenBrainz format)

### I. Mobile-specific
- I1. Bottom tab navigation
- I2. Swipe gestures (left/right = prev/next, up = expand player, down = dismiss)
- I3. Lock-screen artwork
- I4. Live Activity / Dynamic Island (iOS 16+)
- I5. CarPlay
- I6. Android Auto
- I7. Wear OS / Apple Watch remote control
- I8. Hum-to-search
- I9. Background download (Wi-Fi smart download of Today's Halftone)
- I10. Native MusicKit on iOS (Apple Music subscription users get Apple quality)
- I11. Haptic feedback on key actions
- I12. AirPlay 2 receiver picker

### J. Desktop-specific
- J1. System tray with now-playing + transport
- J2. Global hotkeys (Cmd+Opt+Space play/pause from anywhere)
- J3. Media keys (play/pause/next/prev OS-level)
- J4. Native menu bar (File / Edit / View / Playback / Window / Help)
- J5. Picture-in-picture window (visualizer always visible)
- J6. Drag-and-drop folder → scan to library
- J7. Auto-update via Tauri Updater
- J8. Multi-window (open Now Playing in its own window)

### K. Premium tier (later, optional, $X/mo)
- K1. ElevenLabs DJ voice
- K2. Unlimited offline downloads
- K3. Cloud library sync across devices
- K4. Lossless from premium-licensed sources
- K5. Custom AI personas (train a DJ on your taste)
- K6. Advanced analytics dashboards
- K7. Priority API access (fewer rate limits on imports)

---

## 6. Technical architecture

### 6.1 Monorepo
```
halftone/
  apps/
    web/          — React 19 + Vite + Tailwind 4 + PWA, deployed Vercel
    desktop/     — Tauri 2 shell (Mac universal, Windows x64+ARM64, Linux .deb+.AppImage)
    mobile/      — Expo 53 + custom dev client + react-native-track-player
  packages/
    ui/          — design system (tokens, primitives, layout, components, motion)
    audio/       — AudioGraph singleton, QueueManager, gapless, crossfade, EQ
    visualizer/  — butterchurn + Three.js + 8 scenes + IdleAmbientScene
    state/       — Zustand stores (playerStore, libraryStore, uiStore, localFilesStore)
    catalog/     — unified Track/Album/Artist model + 8 provider adapters
    data/        — API clients (LRCLIB, MusicBrainz, ListenBrainz, Bandsintown, etc.)
    ai/          — OpenRouter client, prompts, intent classifier
    util/        — shared hooks (useKeyboardShortcuts, useMediaSession, useTauriIntegration, etc.)
  services/
    api/         — Hono (DEPRECATED — moved to apps/web/api Edge Functions)
    ingest/      — Python GPU pipelines on Modal (DEFERRED — premium feature later)
```

### 6.2 Audio model
- **Single AudioContext per page session** (`AudioGraph` singleton)
- **Single AnalyserNode** for FFT (shared by visualizer)
- **QueueManager** with dual `<audio>` element scheduling for gapless + crossfade
- **YouTube IFrame Player** as an alternate playback engine — controlled via the same `playerStore.playTrack(track)` API, swaps engine based on `track.source`
- **Provider abstraction**: every Track has `source: 'youtube' | 'archive' | 'jamendo' | 'local' | 'apple' | 'subsonic'` and `streamUrl` (for `<audio>` sources) or `videoId` (for YouTube)

### 6.3 State model
- **Zustand stores** for everything client-side
- **IndexedDB** (via `idb-keyval`) for persistence — library, playlists, history, likes, local files, settings, DJ conversation history
- **NO server-side database for the core loop** — single-user app, lives on device. (Premium tier later adds optional sync.)
- **localStorage** for tiny preferences (canvas mode, font choice)

### 6.4 AI / LLM
- **OpenRouter** for all LLM calls
- **Owl Alpha** (`openrouter/owl-alpha`) primary — free
- **DeepSeek V4 Flash** (`deepseek/deepseek-v4-flash:free`) overflow for long context
- **Qwen3 80B** (`qwen/qwen3-next-80b-a3b-instruct:free`) overflow for complex reasoning
- **Flux-1-schnell** (`black-forest-labs/flux-1-schnell`) for AI cover art generation
- **All calls go through Vercel Edge Functions** (`apps/web/api/*`) — never expose key client-side
- **Aggressive caching** (per-track explanations cached forever; per-query semantic search cached 24h)
- **No per-listen LLM calls** — session-level only

### 6.5 Catalog providers
| Provider | Auth | Used for |
|---|---|---|
| YouTube IFrame Player + public search | None | Universal catalog playback |
| Internet Archive | None | CC-licensed tracks, lossless |
| Jamendo | Public demo client_id | Indie discovery |
| LRCLIB | None | Synced lyrics |
| MusicBrainz | None (UA header) | Canonical metadata |
| Bandsintown | App id (optional) | Concerts |
| Apple Music | Apple Developer Token (optional) | Premium catalog for users with subscription |
| Spotify | OAuth (read-only, optional) | Import playlists, audio analysis data |
| Last.fm | API key (optional) | Scrobble out |
| User uploads | None | Local library |

### 6.6 Deployment
- **Web**: Vercel project `prj_mtRsbfCtnr9N4HwSshOIib7RWnsw`, rootDirectory `apps/web`
- **API**: Same Vercel project, Edge Functions under `apps/web/api/`
- **Desktop**: Tauri 2 → .dmg (mac), .msi (win), .deb / .AppImage (linux) → distribute via GitHub Releases + auto-update via Tauri Updater
- **Mobile**: Expo EAS Build → TestFlight + Google Play Internal Testing → production stores

### 6.7 Secrets
- `OPENROUTER_API_KEY` — Vercel env (already set)
- `VERCEL_TOKEN` — local + CI
- All others (Anthropic, Bandsintown, Apple Dev, etc.) optional with graceful degrade

### 6.8 Quality bar (machine-checkable)
- TypeScript: strict, no `any`, no `@ts-ignore`, no untagged TODOs
- Biome lint: zero errors (warnings acceptable for now)
- Tests: every package with logic has Vitest tests; e2e flows have Playwright
- Lighthouse mobile + desktop: ≥ 90 across Performance / Accessibility / Best Practices / SEO
- Bundle: < 800KB initial JS gzipped for apps/web
- Console: zero errors on any route (warnings allowed in dev only)
- License: zero AGPL/GPL in repo (SBOM scan in CI)

---

## 7. Build sequence — agent dispatch plan

Every wave is a discrete agent dispatch. Every agent reads `HALFTONE_SPEC.md` (this doc) + `COORDINATION.md` first.

### Wave A — Foundation (must finish first)
- **A1** Universal Catalog: rebuild `packages/catalog` so every Track has source/streamUrl/videoId/etc.; YouTube + IA + Jamendo + Local + Apple + Spotify-readonly all return unified Track shape
- **A2** AudioGraph multi-source: extend `packages/audio` so QueueManager dispatches to YouTube IFrame OR `<audio>` element based on `track.source`; one playerStore API for both
- **A3** PlayerBar polish (already done, no rework)
- **A4** Top nav rebuild: clean magazine-style top bar, ⌘K palette, canvas picker

### Wave B — Surfaces (each is a full rebuild — no patching)
- **B1** Home
- **B2** Search
- **B3** Library (and all 6 sub-tabs)
- **B4** Now Playing (with lyrics + queue + why panel + stems)
- **B5** DJ (with chat ergonomics matching Linear/Raycast)
- **B6** Adventures
- **B7** Concerts
- **B8** Settings (all 9 sub-pages)

### Wave C — AI features
- **C1** Why-am-I-hearing-this (already shipped, polish)
- **C2** Conversational DJ tools (already shipped, expand)
- **C3** AI playlist title + cover (already shipped, image-gen wire)
- **C4** Sonic Adventures (already shipped, polish)
- **C5** Tell me about this song (NEW)
- **C6** Mood from text (NEW)
- **C7** Voice DJ personas (NEW)
- **C8** Listening companion (NEW)

### Wave D — Cross-platform polish
- **D1** Mac app: native menus, tray, hotkeys, PiP window, drag-drop, auto-update
- **D2** Windows: signed installer, system integration
- **D3** Linux: .deb + .AppImage + MPRIS
- **D4** Mobile (iOS): Live Activity, Dynamic Island, CarPlay, native MusicKit
- **D5** Mobile (Android): Auto integration, MediaSessionService

### Wave E — Premium tier (deferred, scoped)
- **E1** Cloud library sync (requires server DB)
- **E2** ElevenLabs voice opt-in
- **E3** Offline downloads with DRM-respecting cache
- **E4** Custom AI persona training

### Wave F — Social
- **F1** Listen-with-friends (WebRTC for low-latency sync)
- **F2** Mixtape gifts
- **F3** Friend feed (lightweight, opt-in)
- **F4** Public profile + fingerprint share

---

## 8. Definition of Done — per surface

A surface is **done** when:

1. **Looks intentional** — every pixel is a design decision. No default browser styling visible. Type uses the brand stack. Spacing follows the 4px grid. Color uses the 8 named hues + adaptive palette.
2. **Empty / loading / error / populated states all designed** — no blank screens, no spinners-longer-than-400ms, no generic "Error" text.
3. **All interactive elements have visible feedback < 100ms** — hover, focus, active states.
4. **Keyboard accessible** — every action reachable, focus rings visible, tab order logical.
5. **WCAG 2.2 AA contrast everywhere** — including against adaptive palette extremes.
6. **Works at 375px and 1920px** — no horizontal scroll, no overflow.
7. **No console errors on the route**.
8. **Playwright e2e covering the happy path + one error path**.
9. **Lighthouse score ≥ 90** for Performance + Accessibility + Best Practices on the route.
10. **Surface-specific acceptance criteria** met (per the spec section).

If any one of these fails, the surface is NOT done. Return to the agent.

---

## 9. The autonomous loop

After every wave:
1. **Build agent** ships the code, opens a PR-equivalent (commit), declares acceptance criteria.
2. **Visual QA agent** captures screenshots at 1440/390, runs the route in headless browser, checks against Definition of Done.
3. **Code review agent** runs `code-review` + `find-bugs` + `web-design-guidelines` skills.
4. **Lead agent** (me) reads both reports. If pass → next wave. If fail → re-dispatch with specific gap list.
5. Repeat until the spec is 100% implemented and verified.

---

## 10. Working agreements

- **No agent declares done without verifying live in a browser.**
- **No agent ships a screen that hasn't been compared to the brand stack from this doc.**
- **No agent uses `any` type, `// TODO`, `console.log`, or `alert()`.**
- **Every commit message references the spec section it implements.**
- **Each agent works in one focused scope — no "fix everything" agents.**
- **Each agent commits at logical checkpoints — small PRs.**
- **The lead agent (me) does NOT dispatch parallel agents touching the same files.**
- **The user's feedback is the highest priority signal — every direct callout becomes a fix in the next wave.**

---

*This document supersedes the prior VISION.md / FEATURES.md / ARCHITECTURE.md / BUILD_PLAN.md. Where they conflict, this wins. End of spec.*
