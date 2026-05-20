# Design manifesto

The artistic spec for the app. Read this before touching a pixel. This document **overrides** any visual language proposed in `VISION.md` or elsewhere. The interaction patterns in `research/01-competitors.md §C` are inheritable; their *look* is not.

---

## 1. The north star

**This is the music app that a 4AD sleeve designer, a riso-print zine kid, and a stage designer would build if you gave them React and a streaming license.**

It is a *publication* for the music you love, not a *dashboard* for the music industry. Every screen is set, typeset, composed — the way a sleeve, a poster, a magazine spread is composed — and every screen is alive: it breathes with the track, it remembers the listener, it changes through the day. The app is not branded; it is *worn* by the music. Album art is not garnish, it is the architecture. Type is not a label, it is the cover. Idle is not empty, idle is a state we design.

It is *bold* in the way a Peter Saville sleeve is bold — through restraint, contrast, and conviction — not in the way a TikTok ad is bold. It is *fun* in the way a Toiletpaper magazine is fun — sly, knowing, a little weird — not in the way a confetti-animation is fun. It is *cool* the way an Aesop store is cool — confident enough not to ask you to like it.

### We are NOT
1. Not a Spotify clone (sidebar + list + bottom player bar = banned)
2. Not generic dark-mode SaaS (grey-on-grey, Inter-16, soft-shadow card)
3. Not glassmorphism / cosmic minimalism / "blurry dark" anything
4. Not pastel Material-You, not Frutiger Aero revival as a *whole* aesthetic
5. Not the generic purple-blue AI gradient. Not "Aurora". Not "Nebula"
6. Not Neumorphism, not skeuomorphic record-player kitsch, not VU-meter cosplay
7. Not Dribbble-bait: not 3D-Cinema-4D-rendered glassy spheres, not iridescent "liquid metal"
8. Not chaotic for the sake of bold — every break is intentional

---

## 2. The art direction

The dominant direction is **Editorial Riso**: the visual world of a contemporary art-music magazine printed two-color on uncoated stock, crossed with the screen-printed urgency of a fly-poster pasted to a venue wall, then translated to motion and adapted in real time to the music playing.

It is *Vaughan Oliver / v23 / 4AD* (the layered photographic surrealism of *Pixies*, *Cocteau Twins* sleeves) crossed with *Peter Saville's* restraint (*Unknown Pleasures*, *Closer*), with the design-violence of *David Carson's Ray Gun* and the punk-functionalism of *Reid Miles' Blue Note covers* (1956-67). It is *Hipgnosis* for the album experience, *Es Devlin* for the stadium moments (visualizer, AI DJ reveal), and *Toiletpaper* / *032c* for the art-directed humor in microcopy and empty states.

The supporting moods are:

- **Riso-print imperfection.** Two-color separations that mis-register by a pixel on purpose. Visible halftone dots at large sizes. The grain of *Charli XCX's brat* as a baseline. *Mitski's Be the Cowboy* hand-set Americana. *Beyoncé's Cowboy Carter* gatefold typography.
- **Editorial magazine-spread.** Pull-quote treatments for lyrics. Folio numbers. Captions in mono. The way *Apartamento*, *The Face*, *Dazed*, *i-D*, and *Bandcamp Daily* set a story.
- **Generative computational** for the ambient backgrounds and per-user identity. Casey Reas, Tyler Hobbs, Manolo Gamboa Naon, Refik Anadol, Brian Eno. Generative coats-of-arms for users. Long-evolving fields behind the player.

### The named reference list (the team studies these before designing)

Visit and feel for *texture, type, color, rhythm* — not to copy:

- **Sleeve / poster designers** — [Vaughan Oliver / v23](https://en.wikipedia.org/wiki/Vaughan_Oliver) (4AD sleeves, Pixies *Doolittle*, Cocteau Twins *Heaven or Las Vegas*); [Peter Saville](https://www.petersaville.info/) (Joy Division, New Order, *Unknown Pleasures*); [Reid Miles](https://www.bluenote.com/) (Blue Note 1956-67, two-color discipline); [Hipgnosis / Storm Thorgerson](https://www.hipgnosisltd.com/) (*Wish You Were Here*); [Jonathan Barnbrook](https://barnbrook.net/) (Bowie *Blackstar*, Virus Fonts); [Stefan Sagmeister](https://sagmeister.com/); [Paula Scher / Pentagram](https://www.pentagram.com/about/paula-scher); [David Carson](https://www.davidcarsondesign.com/) (*Ray Gun*); [Saul Bass](https://saulbassposterarchive.com/) (*Anatomy of a Murder*, *Vertigo*); [Es Devlin](https://esdevlin.com/) (Beyoncé Renaissance, U2 Sphere)
- **Generative artists** — [Refik Anadol](https://refikanadol.com/) (*Machine Hallucinations*, MoMA *Unsupervised*); [Tyler Hobbs](https://tylerxhobbs.com/fidenza) (*Fidenza*); [Casey Reas](https://reas.com/) (*Process Compendium*); [Manolo Gamboa Naon](https://www.instagram.com/manoloide/); [Brian Eno *77 Million Paintings*](https://en.wikipedia.org/wiki/77_Million_Paintings) (north star for idle state)
- **Magazines** — [*Toiletpaper*](https://www.toiletpapermagazine.org/) (Cattelan/Ferrari surrealism); [*032c*](https://032c.com/); [*The Face*](https://theface.com/); [*Apartamento*](https://www.apartamentomagazine.com/); [*i-D*](https://i-d.co/); [*Dazed*](https://www.dazeddigital.com/)
- **Sites / studios** — [Are.na](https://www.are.na/) (calm as power); [Mubi](https://mubi.com/) (single-hero curation); [Bandcamp Daily](https://daily.bandcamp.com/); [NTS Radio](https://www.nts.live/) (mono-caption editorial); [Boiler Room](https://boilerroom.tv/); [Rauno Freiberg](https://rauno.me/); [gander.studio](https://gander.studio/); [cartelle.nl](https://www.cartelle.nl/)
- **Industrial / brand** — [Teenage Engineering](https://teenage.engineering/) (OP-1, color discipline); [Aesop](https://www.aesop.com/) (restraint as glamour); [A24 posters](https://a24films.com/) (modern Saul-Bass energy)
- **Recent album worlds** — [Charli XCX *brat*](https://en.wikipedia.org/wiki/Brat_(album)) (Arial Bold, `#C8FF00`); Tyler the Creator *Igor* / *Chromakopia* (per-album palette discipline); FKA Twigs *Caprisongs* / *Eusexua* (bruised purples, hot corals); Mitski *Be the Cowboy* (hand-set Americana); Beyoncé *Cowboy Carter* (editorial photography)

### Tie-in to the music

The product is for the listener who treats music as art — the Bandcamp / NTS / Resident Advisor audience first, then the broader pop listener who *wants* their app to feel like that. The visual world has to be legible to a 16-year-old discovering FKA Twigs *and* to a 38-year-old replaying *Wish You Were Here*. Editorial Riso threads that needle because both audiences read magazines, look at album sleeves, and recognize the language of design even when they can't name it.

---

## 3. The color system

The default state of this app is **not dark mode**. It is a *paper* state — a warm, off-white field that the album-derived palette pours into. Dark mode exists and is excellent, but neither is the canonical surface. The canonical surface is *whatever the current track says it should be*.

### Bold core palette (the house colors)

Six saturated hues that the app *defaults* to before any track adapts the chrome. Used for system surfaces, the AI DJ pill, the visualizer fallback, marketing, the splash. Each has a name.

| Token | Name | Hex | Use |
|---|---|---|---|
| `--ink` | Press Black | `#0B0A07` | Body type on paper. Not pure black — has a warmth. |
| `--paper` | Newsprint | `#F4EFE6` | The canonical paper canvas. Warm off-white. |
| `--risograph-orange` | Risograph Orange | `#FF4D2E` | Hero accent. The "play" pulse. The unread dot. |
| `--acid-lime` | Acid Lime | `#C8FF00` | The *brat*-citation. Used for new-mix badges and AI moments. Used sparingly — one element per screen, max. |
| `--cobalt` | Cobalt | `#1E3FFF` | Links, focus rings, the now-playing seek-fill. |
| `--bruise` | Bruise | `#3B0F4A` | Late-night surfaces, the visualizer's resting state, vocal-isolation modal. |
| `--hot-coral` | Hot Coral | `#FF5B5B` | Likes, hearts, lyric highlights. |
| `--ochre` | Mustard Ochre | `#E2A93B` | Editorial accent. Caption color on dark spreads. |

Pure white (`#FFFFFF`) and pure black (`#000000`) are reserved for **photographic content only** (album art, video). The UI never uses them.

### The paper layer

The canvas is one of four:

1. **Newsprint** `#F4EFE6` — daytime default, warm cream, faint 1.5% noise grain baked in
2. **Press Black** `#0B0A07` — nighttime / cinematic / visualizer
3. **Bruise** `#3B0F4A` — late-night listening, after-midnight, set by the time-of-day awareness
4. **Adaptive Paper** — derived from the album art's third-most-dominant color, desaturated 40%, lightness clamped to [10, 20] or [88, 95] depending on user-preferred polarity

### Adaptive palette (the UI *wears* the music)

We extract a five-color palette from album art using [`node-vibrant`](https://github.com/Vibrant-Colors/node-vibrant) (Vibrant, DarkVibrant, LightVibrant, Muted, DarkMuted). Then:

- **Page background** — LightVibrant clamped to L ≥ 88, or DarkVibrant clamped to L ≤ 18, with the *Newsprint* or *Press Black* grain composited at 8% opacity
- **Primary chrome** (now-playing seek bar, mini-player background, headers) — Vibrant
- **Accent / interactive** — secondary Vibrant rotated +18° in hue, saturation +10%
- **Text** — algorithmically selected from `--ink` / `--paper` for ≥ 4.5:1 against background
- **Highlight (hearts, lyric karaoke)** — `--hot-coral` *unless* the adaptive palette already contains a hot warm; then we shift to `--cobalt` for contrast

Adaptive ≠ random. We **never** let the extractor return a low-contrast palette: if Vibrant lands below 30% saturation we replace it with the nearest house-color. We never let two adjacent hues clash unmusically: the rotation is constrained, not free.

**Concrete examples to design from:**

- *FKA Twigs — Caprisongs* → page becomes bruised purple `#3B0F4A`, chrome lifts to `#7A2F8B`, hot-coral `#FF5B5B` accents, negative space breathes a film-grain magenta noise at 12% opacity, type goes to `--paper` warm cream
- *Mitski — Be the Cowboy* → page becomes oxblood `#5B1A1A`, chrome is dusty rose, accent is electric mustard `#E2A93B`, type is `--paper`
- *Charli XCX — brat* → page becomes `#C8FF00`, type goes to pure `--ink`, chrome is the same lime — the album becomes the app, briefly, on purpose
- *Tyler the Creator — Igor* → page becomes hot pink `#FFA8C0`, chrome white, type ink, a single Bowie-blue lightning accent

### The engaging idle background

When the user is listening but not interacting, the area behind the now-playing card is a **slow-evolving generative field** drawn from the track's audio features (key, tempo, energy, valence — see `research/03-visualizers.md` for the analysis pipeline). The field uses the adaptive palette as its color source. It is **never** a static gradient. Three reference modes:

- **Fields** — Perlin-noise color fields that drift at ~0.05 Hz, intensity locked to RMS energy, hue locked to musical key (E minor → bruise, C major → ochre, etc.)
- **Risograph particles** — soft halftone-dot fields that breathe with the kick drum, register-shifted in two colors
- **Cover bloom** — the album art gaussian-blurred to 120px, repeated and mirrored, slowly translating, with a film-grain overlay

In light mode the field is *additive* (lifts the paper); in dark mode the field is *emissive* (glows from the page). Always at ≤ 30% opacity. Always second-fiddle to type.

---

## 4. The typography system

The app uses **three** typefaces. No more. Each does specific work. All are currently licensable in 2026.

### Display: [PP Editorial New](https://pangrampangram.com/products/editorial-new) (Pangram Pangram)
A contemporary literary serif with a confident italic. This is the *cover-of-the-magazine* face. We set track titles at 96-240pt, mixed case, often italic, often cropped off the edge of the card. It carries the editorial soul.

### Display alternate: [PP Neue Machina](https://pangrampangram.com/products/neue-machina) (Pangram Pangram)
A geometric, slightly-techno display for moments that need *machine* not *editorial* — the AI DJ panel, the visualizer header, the audio-tech surfaces (Roon-style signal path, stem-isolation modal, BPM/key tags). Set in `Plain Ultrabold` for hero, `Inktrap Light` for chrome.

### Body: [Söhne](https://klim.co.nz/retail-fonts/soehne/) (Klim Type Foundry)
The most-considered grotesk shipped this decade. Reads beautifully at 13-22px. We use `Söhne Buch` (book) for body, `Söhne Halbfett` (semibold) for emphasis, `Söhne Breit Halbfett` (the wide cut) for big buttons and section labels.

### Mono: [PP Fraktion Mono](https://pangrampangram.com/products/fraktion) (Pangram Pangram)
Captions, timestamps, BPM/key, the folio numbers, the Roon signal path, the AI DJ's "now selecting…" status line. The mono is the editorial *caption* voice and also the *machine* voice.

### The rules

**Track titles are set like album-cover type, not like list items.** Even in a list view of 30 tracks. The first letter of the title is `PP Editorial New Italic` at 28-32pt, mixed case. The rest are Söhne at 17pt. The cards breathe.

**The hero on Now Playing breaks the grid.** Title at 96-180pt PP Editorial New, *cropped* on at least one edge. The crop is the point. Magazine covers crop type. We crop type.

**Hero on the editorial Home — PP Neue Machina Plain Ultrabold, 72-128pt, all-caps or sentence-case depending on the editorial tone.** Set tight, -2% tracking.

**One expressive face per scene.** If the scene's hero is Editorial New, Neue Machina is not allowed except as mono substitute. If the hero is Neue Machina, Editorial New does not appear.

**Mono is for *truth*.** Time, BPM, key, file format, signal path, timestamps, file paths. It signals "this is data, not opinion." Used at 11-13px, always.

**When to break the grid:**
- Now Playing hero (always)
- Album / artist landing (hero crop, magazine-style)
- AI DJ commentary cards (italic pull-quote treatment)
- Editorial articles (always)
- Onboarding (a single full-bleed Editorial New italic statement per step)

**When to *not* break the grid:**
- Library lists (rhythm matters)
- Search results
- Settings
- Player chrome / mini-player

**Ligatures, alternates, italics.** PP Editorial New's stylistic set 02 (the alternate italic *g*, *a*, *k*) is *on* by default for hero. PP Editorial New's swash caps are reserved for the *one* "Welcome back, Sasha" moment per day. Söhne tabular numerals on for any number column (track length, play count, year).

**Lyrics.** Set in PP Editorial New Italic at 24-44pt depending on viewport, line-height 1.15, max-width 28ch. Each line a separate centered span; current line is `--paper` on dark, others fade to 30% opacity. Karaoke wipe is a horizontal `--hot-coral` mask, not a per-character bounce.

---

## 5. Motion and spatial language

The signature motion is the **poster peel**: when the mini-player expands into Now Playing, the card unfolds like a folded gig poster — a 3D rotation along the horizontal axis with a slight overshoot, a paper-crease shadow that resolves in 80ms, and a subtle paper-grain texture pass that fades out as the card settles. ~520ms total. This is the move people film and post.

### The default easing
Not `cubic-bezier(0.4, 0, 0.2, 1)`. We use **`--ease-poster`: `cubic-bezier(0.16, 1.04, 0.32, 1.02)`** — a slight overshoot-and-settle that reads as physical, like paper being pinned to a wall. For micro-interactions the default is **`--ease-confident`: `cubic-bezier(0.2, 0.8, 0.2, 1)`** — quick out, settled in, with no bounce.

### Default durations
- Micro (hover, button press, toggle): **120ms** with `--ease-confident`
- Standard transition (panel, sheet): **280ms** with `--ease-poster`
- Hero (Now Playing peel, scene change): **520ms** with `--ease-poster`
- Background field drift (idle, ambient): **continuous, 0.02-0.08 Hz**, no easing — sinusoidal

### Page transitions
- Tab switch on mobile: **halftone wipe** — a riso-dot mask animates across in 280ms, revealing the next scene. The mask color is `--acid-lime` on light, `--bruise` on dark. Reduced-motion: dot mask becomes a 120ms cross-fade.
- Album → Now Playing: the album cover *morphs* (shared element transform, scale + translate) AND the surrounding chrome poster-peels open
- Home → Editorial article: the hero image grows from card to full-bleed in 380ms; the rest of the chrome dissolves through halftone

### Micro-interactions
- **Heart** — a single hand-drawn `--hot-coral` ink-stamp animation, 6 frames, lifted from a real linocut. No particles, no confetti, no springs.
- **Skip** — the album art *flips* horizontally to reveal the next one on the reverse (like flipping a 45)
- **Long-press a track** — a brass-rubbing reveal: the context menu emerges as if rubbed onto the page with a graphite pencil, 220ms

### The audio-reactive layer (suffuses everything)
Even when the user is *not* in visualizer mode, the UI breathes:
- The seek-bar fill *pulses* at the kick-drum BPM by ±2% width — barely visible, deeply felt
- The hero title's letter-spacing *expands* by 0.4% on each downbeat — barely visible, deeply felt
- The background field shifts in hue ±8° on key changes
- The mini-player's left-edge accent bar is a real-time three-band FFT (Plexamp-style), not a fake animation
- The "playing" indicator in lists is a real bar-graph FFT, 3 bars, 20fps

All of this **stops** when audio is paused. The UI becomes still. The seek-bar holds. The field freezes. Stillness is a signal.

### Reduced motion
The poster peel becomes an opacity cross-fade. The halftone wipe becomes a 120ms color crossfade. The audio-reactive pulses become *static* (the kick-drum width pulse just disappears). The idle field still drifts (it's slow enough to be calm), but at 0.5x speed. **Reduced motion is not "ugly fallback" — design it with the same care.**

---

## 6. The idle and ambient state

The founder named this explicitly. Idle is not empty. Idle is the *state in which the listener spends the most time*. We treat it as a designed surface.

### Three idle modes

**A. Listening, not touching.** Now Playing hero is alive. Generative field drifts. Lyrics auto-scroll. Album credits and AI DJ commentary fade in/out in negative space every 45-90s, never both at once. Track title softly breathes (§5). A mono caption at the bottom reads: `04:32 / 06:11   ·   F# minor   ·   124 bpm   ·   side A / track 3`.

**B. Paused.** The field *freezes*. Hero crops to a still composition. Seek-bar holds. A single PP Editorial New Italic line reads `Paused. The room is still.` — or one of ~40 rotating still-life lines (§7). Visual mood: *waiting room, not error*.

**C. App open, nothing playing.** The editorial Home — a single curator-selected hero (album, mix, article) takes 70% of the viewport, magazine-cover style. Below: 3 personal mixes, 1 friend's share, 1 editorial article. No infinite-scroll algo feed. *No* "made for you" wall of identical cards. The hero rotates every 6 hours and at scene-of-day boundaries.

### Generative ambient backgrounds that evolve over hours

The background field is a [Three.js](https://threejs.org/) / [OGL](https://github.com/oframe/ogl) fragment shader that takes as input:
- Current track features (or aggregated listening if idle): `energy`, `valence`, `tempo`, `key`, `acousticness`
- Time of day in user's locale: `[dawn, day, dusk, night, late-night]`
- Day in season (the user's "season", see §8)
- A per-user random seed (so two listeners on the same track see the same *family* of motion but never identical fields)

The field never repeats within a session. Over a day, the color skews progressively: ochre dawn → ink-on-paper midday → bruise dusk → black-on-coral late-night. Over a season (1-2 months) the *generative grammar* itself shifts (different noise functions, different scale, different speed). This is patient design — the user notices the change a week in, not a minute in.

### Type that subtly moves
The current track title breathes (described in §5). When idle, a single quoted lyric or album-credit phrase *drifts* slowly across the negative space — 18-32px PP Editorial New Italic at 40% opacity, translated at 6px/second, fading in on entry and out on exit. Never two phrases on screen at once.

### References for the team
- [Brian Eno — *77 Million Paintings*](https://www.brian-eno.net/) — patient generative imagery as the gold standard
- [Refik Anadol — *Machine Hallucinations*](https://refikanadol.com/works/machine-hallucinations-nature-dreams/) — the depth of generative as an environment
- [Casey Reas — *Process Compendium*](https://reas.com/compendium_text/) — the discipline of rule-based image-making
- [Manolo Gamboa Naon](https://www.manoloide.com/) — color-rich generative discipline
- [Yiyi Shao — *Cyber City*](https://www.fxhash.xyz/u/yiyi) — generative as composition, not noise

The brief for the generative engineers is short: **"the listener should be able to look at the field for ten minutes without it becoming wallpaper or becoming a screensaver. It should reward looking, not demand it."**

---

## 7. Personality and voice

The app talks like the music nerd at the indie record store who *knows* what you'll love and isn't trying to sell you anything. Warm, knowing, occasionally cheeky, never trying-too-hard, never bro-y, never AI-slop em-dash-heavy. Sentences are short. The word "vibe" is banned. The word "curated" is banned (too 2014). We don't use em-dashes for the AI-tell. We use periods. We use full sentences.

### Tone words
Warm. Specific. Confident. Literate. Quiet humor. *Hand-written, not autogenerated.*

### Example strings (these are the canonical voice)

- **Empty library** — `No saves yet. Press the heart on anything that hits.`
- **Search, no results** — `Nothing here under that name. Try a misspelling, a producer, or a year.`
- **Network error** — `Lost the signal. Holding the last song. Trying again in a moment.`
- **AI DJ intro** — `Hi. I've been listening to what you've been listening to. Here's an hour I think you'll like. I'll talk a little between tracks. Skip me anytime.`
- **AI DJ between-track** — `This is the demo version. The album cut is sharper but this one's looser. Stay with it for the bridge.`
- **"Play similar" CTA** — `More like this.`
- **"Why am I hearing this?"** — `You played Nala Sinephro twice last week. This sits next to her records on the same shelf.`
- **Paused still-life** — `Paused. The room is still.` / `Paused. The needle's up.`
- **Onboarding hero** — `Tell us a record you've worn out. We'll start there.`
- **Account deleted** — `Gone. We'll miss the music you played.`

### Banned words and patterns
- Banned: `vibe`, `curated`, `unleash`, `journey`, `discover`, `exclusive`, `premium`, `unlock`, `seamless`, `magical`, `delightful`, `harness`, `embark`, `elevate`
- Banned: em-dashes used to soften ChatGPT-style hedges (we use the em-dash *sparingly* and *editorially*, not as connective tissue between every clause)
- Banned: `!` outside of a real exclamation; default tone is calm
- Banned: emoji in product copy except in user-generated content (playlist titles, shares)

---

## 8. Personalization that's actually personal

Personalization is not "the algorithm picked these for you". It is *the app remembers, and shows it*.

### The Season
On first run, and every 6-8 weeks thereafter, the app derives a **Season** for the user — a coherent visual moment composed of: a **palette** of three colors pulled from the user's listening; a **typographic moment** (one of ~20 alternate display cuts becomes the user's "season title" face); a **piece of generative cover art** unique to the user, rendered 2048×2048, shareable, and used as their profile poster for the season; and a **season name** derived editorially from their top genres ("Dub & Drift", "Late-night Americana", "Studio Floor"). The user can opt out, or pin a previous season they loved.

### Listening fingerprint
A generative coat-of-arms unique to each listener. Input: top 200 tracks of all time, top 50 of the season, listening hours by day-of-week, average key/tempo/valence, and a stable hash of the user ID. Output: a 1:1 square poster — a Refik-Anadol-meets-Manolo-Naon generative composition with the user's handle set in PP Neue Machina at the bottom. Used as:
- Profile poster
- The hero on any shared playlist URL (replaces generic OG image)
- The AI DJ commentary card "presented by" footer
- The Wrapped-equivalent year-end visualization (computed continuously, not just in December)

### Time-of-day awareness
- **Dawn (5-9am)** — paper warms toward ochre, type drops 10%, motion calms
- **Day (9am-5pm)** — house defaults
- **Dusk (5-8pm)** — paper deepens toward red-ochre
- **Night (8pm-midnight)** — paper transitions to Press Black, Editorial New gets more leading
- **Late-night (midnight-5am)** — paper becomes Bruise, AI DJ voice quiets, audio-reactive pulses dampen by half, suggested mixes skew ambient / instrumental / slow

### Rewarded depth
Power users unlock: alternate desktop cursors (a vinyl needle, a riso-dot crosshair, a 1960s record-store hand-pointer); custom DJ voices (Kaytranada-cadence, Worldwide-FM, BBC shipping-forecast); generative-scene packs (a *77MP*-style mode, a *Process 4*-style mode); an annotated edition (Genius lyrics + Roon signal-path always on); and the personal poster shop (your fingerprint printed on real paper).

Unlocked through *use*, not pay-to-skip. Listening 200 hours of an artist unlocks a deep-cut visual treatment for that artist's pages. The app *rewards taste*, not subscription tier.

---

## 9. Bold without chaotic — the cohesion rules

The hard part. The constraints below are why this works as a *product* and not a *Behance moodboard*.

1. **One hero per screen.** Only one element shouts. If the track title is 180pt, the rest of the screen is calm. If the AI DJ commentary is the hero, the cover image goes small. Two heroes = chaos.
2. **The type stack is fixed.** PP Editorial New OR PP Neue Machina as the scene's display face — never both as heroes on the same screen. Söhne body. Fraktion Mono captions. No exceptions without sign-off.
3. **The color system is fixed even when adaptive.** Vibrant extraction is bounded by the rules in §3 — clamped saturation, clamped lightness, hue-rotation rules. Adaptive ≠ random.
4. **One expressive break per screen.** A cropped hero, a full-bleed image, an over-large lyric — pick one. The rest holds the grid.
5. **Grid: 12-column on desktop (8-col on tablet, 4-col on mobile), 24px gutters, 1280-1440px max-content, willingness to break to full-bleed for *one* element.**
6. **Spacing rhythm: 4px base. Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 144, 240.** Break only at the hero.
7. **Don't decorate.** Every flourish — a riso-dot, a poster-peel, a hand-drawn heart — serves the music or the user. No "design moments" that exist to look designed.
8. **The chrome is calm so the content can shout.** Player bar, nav, settings — calm, mono, restrained. Track-art, lyrics, hero, AI DJ — loud.
9. **Negative space is paid-for territory.** It is not "waste". A track title at 180pt with 70% negative space on the card is the right answer. Treat space like a typesetter, not a UX-er.
10. **No glow.** No drop-shadows that fade to nothing. No glassmorphism. No iridescence. Shadows, if any, are *paper-on-paper* — flat, 8px offset, 4% opacity, hard.

**Exemplars of bold-and-cohesive:** [Are.na](https://www.are.na/) (fierce restraint); [Linear](https://linear.app/) (structural reference for *how* a system holds, not visual); [Teenage Engineering](https://teenage.engineering/) (irreverent color held by industrial-design discipline); [*032c*](https://032c.com/) (magazine bravado that never loses the reader); [Aesop](https://www.aesop.com/) (restraint as the brand); [Mubi](https://mubi.com/) (single-hero home, the inverse of an algorithm feed); [Bandcamp Daily](https://daily.bandcamp.com/); [NTS Radio](https://www.nts.live/).

---

## 10. References to study and forbidden patterns

### Required reading / visiting (before designing anything)
1. [Are.na](https://www.are.na/) — calm as power
2. [Mubi](https://mubi.com/) — single-hero curation
3. [*032c*](https://032c.com/) — editorial scale
4. [Bandcamp Daily](https://daily.bandcamp.com/) — music-as-art on the web
5. [NTS Radio](https://www.nts.live/) — mono-caption rhythm
6. [Teenage Engineering](https://teenage.engineering/) — color discipline
7. [Pangram Pangram specimens](https://pangrampangram.com/) — feel the type
8. [Klim Söhne specimen](https://klim.co.nz/retail-fonts/soehne/) — feel the body
9. [Vaughan Oliver retrospective](https://anthologyeditions.com/products/vaughan-oliver-archive) — the sleeve world
10. [Refik Anadol *Unsupervised*](https://www.moma.org/calendar/exhibitions/5535) — generative depth

### Forbidden patterns
1. **No purple-blue AI gradient.** The "Anthropic-Pinkish / OpenAI-Greenish / Generic-Aurora" gradient is banned. If we need an AI moment, we use `--acid-lime` or `--cobalt` flat, with editorial type.
2. **No glassmorphism.** No `backdrop-filter: blur()` as the primary surface treatment. Reserved only for: the mini-player when it overlays a full-bleed image, and even then it's a *paper-translucency* effect (a 6% noise composited on a 92% opacity solid), not Big Sur.
3. **No neumorphism.** Soft-extruded buttons are banned. Buttons are flat with confident type.
4. **No default Inter at 16px on grey card.** This is the *failure mode*. If a screen feels like this, restart.
5. **No "Glassmorphic Dark Mode Music App" Dribbble layout.** The sidebar-nav + center-list + bottom-player-bar copy of Spotify is banned. We will design a structurally different shell (see VISION).
6. **No 3D rendered glassy spheres / iridescent metal / liquid-metal-blob marketing imagery.** Marketing uses real photography and real type.
7. **No confetti, no rocket emoji, no toast notifications with sparkles.** Celebrations are quiet — a single hand-drawn ink stamp at most.
8. **No "Made for You" wall of 12 identical squares.** Editorial home, single hero.
9. **No infinite-scroll algorithmic feed as the home tab.** We have a Home. It has a top. It has a bottom. It's a magazine cover, not a feed.
10. **No emoji in system copy.** (User-generated content is theirs.)
11. **No "v1.0 dot dot dot loading" spinners.** Loading is a slow halftone-dot fade-in of the cover, then the rest.
12. **No skeumorphic record-player / VU-meter / cassette-tape kitsch as a primary device.** A vinyl needle as an unlocked cursor is fine. A turntable as the player UI is not.

---

## If this document had to be tattooed on a wrist

**Make the app the sleeve.**
