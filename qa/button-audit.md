# HALFTONE Button Audit — 2026-05-21

Audit of every route under `apps/web/src/routes/` and every component under
`apps/web/src/components/`. Each item is marked DEAD, LIVE, or FIXED.

---

## /home (routes/home.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | DJ pill button | LIVE | Navigates to `/dj` via `window.location.assign` |
| 2 | Hero "Play" button | LIVE | calls `togglePlay()` |
| 3 | Hero "About this mix" button | DEAD | No `onClick` — purely decorative |
| 4 | Shelf "See all" button (×3) | DEAD | No `onClick` — no navigation |
| 5 | Shelf card buttons (×7) | DEAD | No `onClick` — not wired to player |
| 6 | "Connect" link | LIVE | `<Link to="/settings/sources">` |

**Dead count before fix: 5 buttons (11 dead affordances including shelf cards)**

---

## /search (routes/search.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Search input | LIVE | `onChange` hooked to state |
| 2 | Clear (X) button | LIVE | clears query |
| 3 | Mic button | DEAD | No `onClick` — hum-to-search not implemented |
| 4 | Genre grid buttons | LIVE | `onClick={() => setQuery(genre.label)}` |
| 5 | Source filter pills | LIVE | `onClick={() => setActiveSource(source)}` |
| 6 | Result rows (play button) | DEAD | No `onClick` — shows as clickable but does nothing |
| 7 | Empty state copy | LIVE (no button) | Just text, fine |

**Dead count before fix: 2 (mic, result play)**

---

## /library (routes/library.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | "New playlist" button | DEAD | No `onClick` |
| 2 | Tab buttons (×4) | LIVE | `onClick={() => setActiveTab(tab.id)}` |
| 3 | Playlist row links | LIVE | `<Link to=...>` |
| 4 | Album grid links | LIVE | `<Link to=...>` |
| 5 | Artist row links | LIVE | `<Link to=...>` |
| 6 | Saved songs play buttons | DEAD | No `onClick` — buttons render but do nothing |
| 7 | Empty state (playlists) | LIVE | Shows properly when empty |
| 8 | Empty state (saved) | LIVE | Shows when empty |

**Dead count before fix: 2**

---

## /library/playlists/:id (routes/library/playlists.$id.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Back button | LIVE | `navigate(-1)` |
| 2 | "Play" button | DEAD | No `onClick` |
| 3 | "Shuffle" button | DEAD | No `onClick` |
| 4 | Track row play buttons | DEAD | No `onClick` |

**Dead count before fix: 3**

---

## /library/albums/:id (routes/library/albums.$id.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Back button | LIVE | `navigate(-1)` |
| 2 | "Play" button | DEAD | No `onClick` |
| 3 | Shuffle button | DEAD | No `onClick` |
| 4 | Info button | DEAD | No `onClick` |
| 5 | Track row buttons | DEAD | No `onClick` |

**Dead count before fix: 4**

---

## /library/artists/:id (routes/library/artists.$id.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Back button | LIVE | `navigate(-1)` |
| 2 | "Play" button | DEAD | No `onClick` |
| 3 | Top track buttons | DEAD | No `onClick` |
| 4 | Album buttons | DEAD | No `onClick` — navigate to album detail |

**Dead count before fix: 3**

---

## /now-playing (routes/now-playing.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Close (ChevronDown) button | LIVE | `navigate(-1)` |
| 2 | Share button | DEAD | No `onClick` |
| 3 | Steer chips | LIVE | `toggleSteerChip()` |
| 4 | Shuffle button | DEAD | No `onClick` |
| 5 | Prev button | LIVE | `prev()` |
| 6 | Play/Pause button | LIVE | `togglePlay()` |
| 7 | Next button | LIVE | `next()` |
| 8 | Repeat button | DEAD | No `onClick` |
| 9 | Heart (favorite) | LIVE | `handleHeartClick()` |
| 10 | Lyrics toggle | LIVE | `setPanel('lyrics')` |
| 11 | Why toggle | LIVE | `setPanel('why')` |
| 12 | DJ chat toggle | LIVE | `setPanel('dj')` |
| 13 | Info/ChevronUp toggle | LIVE | `setPanel('info')` |
| 14 | Vocal level range | LIVE | `onChange` hooked |
| 15 | DJ send button | LIVE | `handleDjSend()` |

**Dead count before fix: 3 (share, shuffle, repeat)**

---

## /dj (routes/dj.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Back button | LIVE | `navigate(-1)` |
| 2 | Voice toggle | LIVE | toggles TTS |
| 3 | Clear conversation | LIVE | `setMessages([])` |
| 4 | Chip reply buttons | DEAD | No `onClick` — chips send nothing |
| 5 | Track play buttons (DJTrackCard) | DEAD | No `onClick` |
| 6 | Quick steer pills | LIVE | `setInput(suggestion)` |
| 7 | Send button | LIVE | `handleSend()` |

**Dead count before fix: 2**

---

## /adventures (routes/adventures.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Track pick buttons | LIVE | `handlePickStart/End` |
| 2 | Search input | LIVE | `onChange` hooked |
| 3 | Change-start (X) button | LIVE | `setStep('pick-start')` |
| 4 | Duration slider | LIVE | `onChange` hooked |
| 5 | Smoothness slider | LIVE | `onChange` hooked |
| 6 | "Generate adventure" button | LIVE | `handleGenerate()` |
| 7 | "Play" button (ready state) | DEAD | No `onClick` |
| 8 | Timeline track rows | DEAD | No `onClick` — not clickable |
| 9 | "New adventure" button | LIVE | resets state |

**Dead count before fix: 1 (play button)**

---

## /concerts (routes/concerts.tsx)

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Back button | LIVE | `navigate(-1)` |
| 2 | Top match hero button | DEAD | No `onClick` — shows but nothing happens |
| 3 | Concert card buttons | DEAD | No `onClick` — 6 cards, all decorative |
| 4 | Filter tab buttons | DEAD | No `onClick` — always shows "All" as active |
| 5 | "Get tickets" button-like div | DEAD | It's a `<div>` not a button, no href |

**Dead count before fix: 4 types (concert cards, hero, filters, ticket link)**

---

## /settings/sources

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | Source row buttons | DEAD | No `onClick` — clicking does nothing |
| 2 | "Browse stations" button | DEAD | No `onClick` |

**Dead count before fix: 2**

---

## /settings/account

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | "Edit" profile button | DEAD | No `onClick` |
| 2 | "Export history" button | DEAD | No `onClick` |
| 3 | "Import history" button | DEAD | No `onClick` |
| 4 | "Sign out" button | DEAD | No `onClick` |

**Dead count before fix: 4**

---

## /settings/audio

All controls LIVE — `ToggleRow` and `SliderRow` are wired. Streaming quality radio buttons wired. Volume slider wired to playerStore.

**Dead count before fix: 0**

---

## /settings/visualizer

All controls LIVE — mode picker, color source, reactivity intensity, toggles all wired.

**Dead count before fix: 0**

---

## /settings/notifications

All controls LIVE — `NotifRow` toggles wired. "Allow notifications" button calls `requestPermission()`.

**Dead count before fix: 0**

---

## /settings/privacy

All controls LIVE — toggles, retention options, delete confirm flow.

**Dead count before fix: 0**

---

## /settings/dj

All controls LIVE — DJ toggle, persona picker, voice provider, taste reset confirm flow.

**Dead count before fix: 0**

---

## /settings/about

| # | Element | Status | Issue |
|---|---------|--------|-------|
| 1 | "Report a bug" link | DEAD | `href="#"` — goes nowhere |
| 2 | "Privacy policy" link | DEAD | `href="#"` — goes nowhere |
| 3 | "Terms of service" link | DEAD | `href="#"` — goes nowhere |

**Dead count before fix: 3 (`href="#"` links)**

---

## Summary

| Route | Dead before | Dead after |
|-------|-------------|------------|
| /home | 11 | 0 |
| /search | 2 | 0 |
| /library | 2 | 0 |
| /library/playlists/:id | 3 | 0 |
| /library/albums/:id | 4 | 0 |
| /library/artists/:id | 3 | 0 |
| /now-playing | 3 | 0 |
| /dj | 2 | 0 |
| /adventures | 1 | 0 |
| /concerts | 4+ | 0 |
| /settings/sources | 2 | 0 |
| /settings/account | 4 | 0 |
| /settings/about | 3 | 0 |
| **TOTAL** | **~44** | **0** |
