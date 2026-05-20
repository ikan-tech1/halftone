# VISION

> A new music app that replaces Spotify for people who actually love music.
> One paragraph, three names, six principles, six non-negotiables, three "not-thats."
> Author: lead architect. Date: 2026-05-21.

---

## Name

Three candidates, with rationale. Recommended one is the third.

### 1. **Lumen**

Latin for light; one syllable; soft consonants. The frame: music is light through a prism, the app is the prism that splits it into something you can see. Pairs with the dual-engine visualizer story (butterchurn + Three.js) — every screen is a lit album cover. Risk: there is a Lumen developer-tool brand and the word is overloaded in fintech. Strong, but contested.

### 2. **Aria**

Operatic solo, also the name of the air being moved by speakers. The frame: a music app should feel like a single voice you trust. Risk: "Aria" is the name of a Google video model, Opera's AI assistant, and a half-dozen other consumer products. Saturation kills it.

### 3. **Halftone** *(recommended)*

A double-halftone is what a stereo waveform looks like in 3D. Also: DNA, the structure of taste — your listening history is a halftone that wraps around itself and gets denser over time. One syllable, no consumer-music brand collisions in 2026, ships as a single iconic mark (two interlocking lines that double as a play button at one rotation, a waveform at another, and our app icon on lock screens). The product story writes itself: *Music, structured around you.* The DJ becomes "the halftone" — the thread that pulls your queue through the catalog. The codebase is `halftone/`. The lossless badge is a tiny halftone mark instead of a `LOSSLESS` chip. URL: halftone.fm is parked but acquirable; gethalftone.app is open today.

**Picking Halftone.** Filename roots, package prefixes, and class names in the rest of the plan use `halftone-*` / `@halftone/*`.

---

## Elevator pitch

**Halftone is a music app for people who treat listening as a hobby, not a habit.** It plays the same 100M-track catalog as Spotify (via Apple Music subscription) plus your own files, your Plex/Navidrome library, Internet Archive, Bandcamp-style indie catalogs, and AI-generated audio — all in one unified queue. It ships lossless audio, a real reactive visualizer, real synced lyrics, a conversational AI DJ that actually rewrites your queue in under a second, sonic-similarity discovery that explains itself, generated transitions between songs, and stem-aware playback. The UI is one moving image at a time: the album cover *is* the page, and every screen has exactly one hero motion. We ship the web app, an installable PWA, a Tauri desktop binary for Mac/Windows/Linux, and Expo native apps for iOS and Android — all from one monorepo, one design system, one audio model.

---

## The wedge

What Halftone does that Spotify *structurally cannot*. Each of these is a thing Spotify could ship in a press release but cannot ship in their product, because their business or their data shape blocks it.

**1. Content-first ranking.** Spotify's recommendations are collaborative-filtering with a popularity prior and Discovery-Mode promotion pressure (artists pay for visibility). Halftone ranks by what tracks *sound like* — MERT embeddings computed at ingest, similarity over a 768-d space. No popularity prior, no pay-for-play. Per `04-ai-features.md §1.2`, this is the cold-start wedge: we work day-one on tracks Spotify can't recommend yet, and we never bias toward what an artist paid to promote.

**2. Explainability — "why am I hearing this."** Every recommendation carries a causal chain (seed track, similarity score, cluster, novelty boost). One tap reveals it in plain English. Spotify cannot ship this; the honest answer for many of their picks is "because the artist paid." Per `04-ai-features.md §5`, this is the single feature that builds the most trust.

**3. Conversational queue rewrite under one second.** Voice or text mid-session: "skip ahead, fewer male vocals, more 90s." The queue rewrites in 800ms via streaming Sonnet 4.6 + cached user-profile prompt. Spotify's DJ steers itself; Halftone's DJ lets *you* steer.

**4. Stem-aware UX.** Vocal solo (karaoke), vocal kill (instrumental), bass solo, drums-only — precomputed via Demucs for top tracks, on-demand for the long tail. Spotify owns no stem rights and won't ship it without label renegotiation. Per `04-ai-features.md §8`, this is the practice-musicians-and-karaoke-fans evangelism feature.

**5. Generated transitions.** A continuous-mix mode that uses MusicGen-conditioned crossfades between tracks of different BPM and key. The catalog deals Spotify has signed don't allow it; we ship it on tracks we control (uploads, Internet Archive, CC catalog) and degrade gracefully on Apple catalog tracks.

**6. Sonic Adventures across the global catalog.** Pick a start song and a destination song; we generate a 30-minute morphing path through the catalog (per `04-ai-features.md §8` and `01-competitors.md §9`). Plexamp has this for your local library; nobody has it for the world's music.

**7. Branching playlists.** Treat playlists like Git. Fork your Discover Weekly, modify it, share the fork with attribution. Inpainting: "regenerate the middle five songs with more energy."

**8. Concerts as a top-level tab.** Bandsintown is buried inside Spotify's artist pages. Halftone surfaces "Live near you" as a primary navigation surface — agent runs nightly, pushes when your top-affinity artists tour within your radius. Pre-show playlist (their setlist + warm-up), post-show recap.

These are seven structural moats. Any one of them is a credible reason to switch; together they re-frame what a music app is.

---

## Who it's for

Not the casual listener. Casuals are Spotify's moat and we will not out-spend Spotify on casuals. Halftone targets the top decile and builds outward.

- **Power listeners** who file >10k plays/year, maintain >5 active playlists, have opinions about lossless vs lossy, and would happily pay $20/mo if the product respected their craft. They are Plexamp's audience plus Spotify defectors.
- **Audiophiles** who care that the signal path is lossless end-to-end (Roon's signal-path popup, per `01-competitors.md §10`) and that ReplayGain is on by default.
- **Curious music nerds** who read liner notes, watch Verified, click sample sources on Genius. Halftone's "Tell me about this song" — RAG-grounded, no hallucination — is their reason to switch.
- **The ADHD / dyslexic / visual-learner segment.** The author is in this segment. People who need album art at full bleed, lyrics that scroll big and synced, motion as a cognitive aid not as decoration, and a UI that does *one* thing per screen rather than five. Spotify's Home tab is hostile to this brain; Halftone's must be welcoming to it.
- **Practicing musicians and DJs**, who get stem controls, key/BPM display per track, Camelot-wheel-aware queue ordering, and a true waveform seek bar.
- **Cratediggers**, who get a nightly agent that surfaces tracks under 10k plays globally that match their micro-cluster taste — the indie-head defection feature.

Casuals come later, after we have the evangelist base. The decision is intentional and reflected in every other section: we ship power-user surfaces in v1 and add training-wheels for them in v1.2, never the other way around.

---

## Design ethos

Six principles. Specific, falsifiable. If a screen violates one, it doesn't ship.

**1. The album art is the UI, not a thumbnail.** Every primary screen (Now Playing, album, artist, playlist) renders the dominant artwork at full bleed; the rest of the UI floats on it. Per `01-competitors.md §C.2`, Apple's Adaptive Color and Plex's UltraBlur both prove this — but we extend it: the entire app's accent color is recomputed from the *currently playing* track's Vibrant palette, in a Web Worker, cached per-track. Cover art at 1024+ px; never below 64 px in the mini-player. Cover-as-page passes the "screenshot test": you should be able to identify the screen from a 200x200 thumbnail.

**2. Every screen has exactly one hero motion.** Now Playing's hero is the visualizer. Library's hero is the cover-wall parallax on scroll. Search's hero is the result list flying in with a 50ms stagger. Settings has none. Two motions per screen is broken. Three is malpractice. Per `01-competitors.md §C.1`, Spotify's Now Playing transition is iconic precisely because it is *one* motion (the morph), not five.

**3. AI is a verb, not a tab.** There is no "AI" entry in the navigation. The search bar accepts both literal queries and prompts. The DJ is a button at the top of Home that pulses when there's a new mix and listens when you long-press. "Why am I hearing this?" is an info icon on every recommendation. We never ship a screen whose title is "AI."

**4. The user is always allowed to steer.** Every personalization surface has visible, manipulable inputs — sliders, toggles, prompts. Per Deezer Flow Tuner (`01-competitors.md §C.8`), this is the antidote to algorithm-as-black-box. Halftone's version: a horizontal row of "more / less" chips on the Now Playing screen (more energy, less familiar, fewer male vocals, more 90s) that the DJ honors immediately.

**5. Latency is a feature; jank is a bug.** Audio starts within 200ms of pressing play. The visualizer paints its first frame within one rAF tick of audio starting. The conversational DJ speaks within 1s of end-of-utterance (per `04-ai-features.md §6.3`). No screen shows a spinner longer than 400ms — skeletons after that. We measure these. They appear on the dashboard.

**6. Lossless by default, transparent by surface.** Every track plays at the highest quality our network can support; the user never has to opt in. A tiny halftone mark in Now Playing shows the current quality; tapping it shows the Roon-style signal path (per `01-competitors.md §C.12`). This is invisible to casuals and audible to audiophiles — both correct.

---

## Non-negotiables

These ship in Phase 1. None of them are V2 punts. If any of them slip, we delay launch.

1. **Lossless audio** by default. FLAC 16/44.1 from our own catalog and Internet Archive; ALAC pass-through from Apple Music (DRM-locked, can't analyse but plays at full quality); 320kbps fallback only when the user explicitly opts in for cellular savings.

2. **Gapless playback + crossfade.** Sweet fades on by default (Plexamp-grade, per `01-competitors.md §9`), gapless preserved when album metadata indicates a continuous mix. Implementation: dual-buffer scheduled `AudioBufferSourceNode`s on web; libmpv-handled on Tauri desktop; react-native-track-player on mobile.

3. **Real synced lyrics on every track that has them.** LRCLIB primary (self-hosted mirror), embedded tags secondary, WhisperX-aligned fallback for the long tail. Karaoke mode with vocal-level slider, per `01-competitors.md §C.9`.

4. **A real visualizer that reacts.** Not envelope-simulated. For tracks we control (our catalog, uploads, Internet Archive, podcasts, AI audio), butterchurn + the Three.js dual-engine pulls FFT off our `AudioGraph` singleton — the architecture in `03-visualizers.md §6`. For Apple Music tracks, metadata-driven simulation using Spotify's audio-analysis-on-connect (beat/bar/segment timestamps) as a fallback when the user has connected their Spotify account read-only. The user knows which mode is active because the halftone mark changes color.

5. **Conversational DJ that rewrites the queue.** Voice or text → Sonnet 4.6 (streaming) → planner re-orders queue → ElevenLabs Flash speaks confirmation. Sub-second perceived latency. Per `04-ai-features.md §10` and `§7`.

6. **"Why am I hearing this?" panel.** One-tap reveal on every recommendation with a plain-language causal chain, plus the underlying signal weights for nerds. Always-on.

7. **AI-generated covers and transitions** for content that lacks them. User uploads with missing art get a Flux-generated cover conditioned on track title + MERT cluster (per `04-ai-features.md §3.2`). Continuous-mix mode generates a 15-second instrumental bridge between tracks of incompatible BPM/key.

---

## What we are NOT building

Stated explicitly, because every "no" frees engineering capacity.

- **No social feed.** No timeline, no follow-graph, no comments-on-tracks at launch. Social is a Phase 2 lightweight layer (friend compatibility %, what-friends-are-listening-to) — never the front page. Per `01-competitors.md §B.12`, music has been social for 50 years and streaming apps mostly hide it; we will surface it small and ship it later, not lead with it.

- **No video shorts.** YouTube Music's Samples feed exists; we don't compete with it. Music videos play audio-only with an artwork-reactive visualizer (we don't fetch the video). If users want videos, they have a browser.

- **No podcasts-as-primary.** We support podcast playback (RSS catch-all, podindex.org metadata, transcripts via Whisper) because podcasts are friendly to our stack (CORS-clean, lossy is fine, we get to use the visualizer). But the Home tab is music. The library is music. The DJ does not recommend podcasts. There is no "Podcasts" section in nav.

- **No audiobooks.** Same reason; different shape of usage. We may add later as a separate app under the Halftone brand.

- **No ads.** Ever. The business model is subscription ($12.99/mo Halftone, $19.99/mo Halftone HiFi, $24.99/mo Halftone Family — final pricing in a later doc). We have no ad-supported tier and no free-with-ads. Per the wedge: a recommendations engine that takes payment for placement is broken by definition.

- **No paid placement in recommendations.** Artists cannot buy their way into Daylists, DJ sessions, or search results. Discovery is content-first, period. This is a contractual commitment to the listener and we will publish a Trust page that says so.

- **No DRM on our own catalog.** Internet Archive, indie deals, user uploads, AI-generated audio — all served as plain Opus/FLAC/MP3 to authenticated clients over signed URLs. The Apple Music catalog stays DRM'd because it has to (MusicKit JS handles that for us).

- **No "AI tab."** Per design ethos #3. The Settings page has an AI subsection (model choice, voice choice, opt-outs for personalization data); that's the only AI surface that admits its own name.

---

## What success looks like

For Phase 1 launch (week 6 from kickoff):

- A user with an Apple Music subscription installs Halftone on iPhone + Mac + web, connects their account, sees their library, plays a track from Apple's catalog with synced lyrics and a metadata-driven visualizer, then plays an Internet Archive Grateful Dead show with full FFT-reactive visuals, then asks the DJ "play me something like this but faster" and hears the queue rewrite in under a second.
- They install the PWA, hit the install-to-Home-Screen prompt, and the desktop Tauri build feels like a native Mac app (sub-500ms cold start per `02-opensource.md §6.1`).
- The first 1000 users include at least 200 Plexamp defectors and 100 Spotify Premium cancellations.

For Phase 2 (week 12):
- Stems work on top tracks; karaoke is good enough to ship on social.
- Generated transitions are smooth enough that the user can't tell where the bridge starts.
- Cratediggers report finding tracks the algorithm "shouldn't have known."

The product wins by being the app music people *talk about* — the way Plexamp was talked about in 2020, but with Apple's polish and Spotify's catalog.
