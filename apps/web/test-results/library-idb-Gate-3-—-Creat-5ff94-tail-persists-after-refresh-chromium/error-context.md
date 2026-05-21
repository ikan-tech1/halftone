# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: library-idb.spec.ts >> Gate 3 — Create Playlist >> creates a playlist, navigates to detail, persists after refresh
- Location: playwright/library-idb.spec.ts:44:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('new-playlist-btn')
    - locator resolved to <button type="button" data-testid="new-playlist-btn" aria-label="Create new playlist" class="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)] transition-colors">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <main class="flex-1 min-h-0 flex items-center px-6 sm:px-12 pb-12 pt-4 overflow-hidden">…</main> from <div role="dialog" aria-modal="true" aria-label="Welcome to Halftone" class="fixed inset-0 z-[70] flex flex-col">…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <main class="flex-1 min-h-0 flex items-center px-6 sm:px-12 pb-12 pt-4 overflow-hidden">…</main> from <div role="dialog" aria-modal="true" aria-label="Welcome to Halftone" class="fixed inset-0 z-[70] flex flex-col">…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    55 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <main class="flex-1 min-h-0 flex items-center px-6 sm:px-12 pb-12 pt-4 overflow-hidden">…</main> from <div role="dialog" aria-modal="true" aria-label="Welcome to Halftone" class="fixed inset-0 z-[70] flex flex-col">…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Skip to main content" [ref=e6] [cursor=pointer]:
        - /url: "#main-content"
      - button "Halftone — home" [ref=e7] [cursor=pointer]:
        - img "halftone" [ref=e8]
      - navigation "Primary" [ref=e9]:
        - link "Home" [ref=e10] [cursor=pointer]:
          - /url: /
          - generic [ref=e11]: Home
        - link "Search" [ref=e12] [cursor=pointer]:
          - /url: /search
          - generic [ref=e13]: Search
        - link "Library" [ref=e14] [cursor=pointer]:
          - /url: /library
          - generic [ref=e15]: Library
        - link "DJ" [ref=e17] [cursor=pointer]:
          - /url: /dj
          - generic [ref=e18]: DJ
        - link "Concerts" [ref=e19] [cursor=pointer]:
          - /url: /concerts
          - generic [ref=e20]: Concerts
      - generic [ref=e21]:
        - button "Open stations" [ref=e22] [cursor=pointer]:
          - img [ref=e23]
          - generic [ref=e29]: Stations
        - generic [ref=e31]:
          - generic [ref=e32]: 18:32
          - generic [ref=e33]: Newsprint
  - main [ref=e34]:
    - generic [ref=e36]:
      - generic [ref=e37]:
        - generic [ref=e38]:
          - generic [ref=e39]:
            - img [ref=e40]
            - heading "Your Library" [level=1] [ref=e42]
          - button "Create new playlist" [ref=e43] [cursor=pointer]:
            - img [ref=e44]
            - text: New playlist
        - tablist "Library sections" [ref=e45]:
          - tab "Playlists" [selected] [ref=e46] [cursor=pointer]:
            - img [ref=e47]
            - text: Playlists
          - tab "Albums" [ref=e49] [cursor=pointer]:
            - img [ref=e50]
            - text: Albums
          - tab "Artists" [ref=e55] [cursor=pointer]:
            - img [ref=e56]
            - text: Artists
          - tab "Liked" [ref=e59] [cursor=pointer]:
            - img [ref=e60]
            - text: Liked
          - tab "Recent" [ref=e62] [cursor=pointer]:
            - img [ref=e63]
            - text: Recent
      - tabpanel "Playlists" [ref=e67]:
        - generic [ref=e68]:
          - img [ref=e69]
          - paragraph [ref=e71]: No playlists yet.
          - paragraph [ref=e72]: Hit + New playlist to start building.
    - region "Notifications"
    - status [ref=e73]
    - dialog "Welcome to Halftone" [ref=e74]:
      - generic [ref=e75]:
        - generic [ref=e76]: halftone
        - button "Skip welcome" [ref=e82] [cursor=pointer]:
          - img [ref=e83]
      - main [ref=e86]:
        - generic [ref=e87]:
          - generic [ref=e88]:
            - paragraph [ref=e89]: Welcome
            - heading "Music, designed." [level=1] [ref=e90]:
              - text: Music,
              - text: designed.
            - paragraph [ref=e91]: Halftone reads like a magazine and sounds like the record store at the corner. Connect a source. Pick a paper. Listen.
          - complementary [ref=e92]:
            - generic [ref=e96]:
              - paragraph [ref=e97]: Today's Halftone
              - paragraph [ref=e98]: Handpicked by the room you're in.
      - generic [ref=e99]:
        - paragraph [ref=e102]: A music app, designed.
        - button "Begin" [ref=e103] [cursor=pointer]:
          - text: Begin
          - img [ref=e104]
  - region "Now playing controls" [ref=e107]:
    - generic [ref=e109]: Ready · choose a station
    - generic [ref=e112]:
      - button "Previous station" [disabled] [ref=e114] [cursor=pointer]:
        - img [ref=e115]
      - button "Play" [disabled] [ref=e119] [cursor=pointer]:
        - img [ref=e121]
      - button "Next station" [disabled] [ref=e124] [cursor=pointer]:
        - img [ref=e125]
    - generic [ref=e127]:
      - button "Record a 30 second snippet" [ref=e129] [cursor=pointer]:
        - img [ref=e130]
        - generic [ref=e133]: Rec
      - button "Open ambient mixer" [ref=e135] [cursor=pointer]:
        - img [ref=e136]
      - button "Open alarms" [ref=e141] [cursor=pointer]:
        - img [ref=e142]
      - button "Open sleep timer presets" [ref=e151] [cursor=pointer]:
        - img [ref=e152]
        - generic [ref=e154]: Sleep
        - img [ref=e155]
      - generic [ref=e157]:
        - button "Mute" [ref=e159] [cursor=pointer]:
          - img [ref=e161]
        - slider "Volume" [ref=e167]: "75"
        - generic [ref=e168]: "75"
      - button "Minimize to floating player" [ref=e170] [cursor=pointer]:
        - img [ref=e171]
```

# Test source

```ts
  1   | /**
  2   |  * library-idb.spec.ts
  3   |  *
  4   |  * Acceptance gates for IDB-backed library persistence.
  5   |  *
  6   |  * Gate 3 — Create Playlist:
  7   |  *   Click "New playlist", type "Test", submit, assert navigation to
  8   |  *   /library/playlists/{id}, refresh page, playlist still exists.
  9   |  *
  10  |  * Gate 4 — Like persistence:
  11  |  *   Like 3 tracks, refresh, all 3 still liked.
  12  |  *
  13  |  * Gate 5 — History recording:
  14  |  *   Play a track for 35s (using fake timers via page.evaluate), assert it
  15  |  *   appears in the history tab.
  16  |  *
  17  |  * Gate 6 — Drag-reorder:
  18  |  *   Seed a playlist with 3+ tracks, drag the first track to the last position,
  19  |  *   assert new order.
  20  |  *
  21  |  * Strategy:
  22  |  *   We bypass the UI for seeding liked tracks and history by calling IDB
  23  |  *   helpers directly via page.evaluate(), which avoids the need for a real
  24  |  *   audio backend. Playlist creation goes through the real UI flow.
  25  |  *
  26  |  * IMPORTANT: These tests run against a vite preview build (port 4173).
  27  |  * Run `pnpm --filter @halftone/web build` before running tests.
  28  |  */
  29  | 
  30  | import { expect, test } from '@playwright/test';
  31  | 
  32  | // ── Helpers ───────────────────────────────────────────────────────────────────
  33  | 
  34  | /** Navigate to /library and wait for it to be fully rendered. */
  35  | async function gotoLibrary(page: Parameters<typeof test>[1] extends ({ page: infer P }) ? P : never) {
  36  |   await page.goto('/library', { waitUntil: 'networkidle' });
  37  |   // Wait for the header to be visible — confirms the route rendered
  38  |   await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  39  | }
  40  | 
  41  | // ── Gate 3 — Create Playlist ──────────────────────────────────────────────────
  42  | 
  43  | test.describe('Gate 3 — Create Playlist', () => {
  44  |   test('creates a playlist, navigates to detail, persists after refresh', async ({ page }) => {
  45  |     await page.goto('/library', { waitUntil: 'networkidle' });
  46  |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  47  | 
  48  |     // Click "New playlist" button
  49  |     const newBtn = page.getByTestId('new-playlist-btn');
  50  |     await expect(newBtn).toBeVisible({ timeout: 5000 });
> 51  |     await newBtn.click();
      |                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  52  | 
  53  |     // Modal should appear
  54  |     const input = page.getByTestId('playlist-name-input');
  55  |     await expect(input).toBeVisible({ timeout: 3000 });
  56  | 
  57  |     // Type the playlist name
  58  |     await input.fill('Test');
  59  | 
  60  |     // Submit
  61  |     const submitBtn = page.getByTestId('create-playlist-submit');
  62  |     await submitBtn.click();
  63  | 
  64  |     // Should navigate to /library/playlists/{id}
  65  |     await page.waitForURL(/\/library\/playlists\/.+/, { timeout: 8000 });
  66  |     const url = page.url();
  67  |     expect(url).toMatch(/\/library\/playlists\/.+/);
  68  | 
  69  |     // Playlist detail should show the name
  70  |     const heading = page.getByTestId('playlist-detail-name');
  71  |     await expect(heading).toBeVisible({ timeout: 5000 });
  72  |     await expect(heading).toHaveText('Test');
  73  | 
  74  |     // Refresh the page
  75  |     await page.reload({ waitUntil: 'networkidle' });
  76  | 
  77  |     // Playlist should still be there (persisted in IDB)
  78  |     const headingAfterRefresh = page.getByTestId('playlist-detail-name');
  79  |     await expect(headingAfterRefresh).toBeVisible({ timeout: 8000 });
  80  |     await expect(headingAfterRefresh).toHaveText('Test');
  81  | 
  82  |     // Navigate back to library and confirm it's in the list
  83  |     await page.goto('/library', { waitUntil: 'networkidle' });
  84  |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  85  | 
  86  |     // The playlists tab should show "Test"
  87  |     const playlistEntry = page.locator('[data-testid^="playlist-item-"]').filter({ hasText: 'Test' });
  88  |     await expect(playlistEntry).toBeVisible({ timeout: 5000 });
  89  |   });
  90  | });
  91  | 
  92  | // ── Gate 4 — Like persistence ─────────────────────────────────────────────────
  93  | 
  94  | test.describe('Gate 4 — Like persistence', () => {
  95  |   test('likes 3 tracks via IDB, refreshes, all still liked', async ({ page }) => {
  96  |     await page.goto('/library', { waitUntil: 'networkidle' });
  97  |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  98  | 
  99  |     // Seed 3 likes directly into IDB (bypasses UI — no audio needed)
  100 |     const trackIds = ['track-like-1', 'track-like-2', 'track-like-3'];
  101 |     await page.evaluate(async (ids) => {
  102 |       // Open IDB directly — mirrors the idb.ts schema
  103 |       const DB_NAME = 'halftone';
  104 |       const DB_VERSION = 1;
  105 | 
  106 |       const db: IDBDatabase = await new Promise((resolve, reject) => {
  107 |         const req = indexedDB.open(DB_NAME, DB_VERSION);
  108 |         req.onsuccess = () => resolve(req.result);
  109 |         req.onerror = () => reject(req.error);
  110 |         req.onupgradeneeded = () => {
  111 |           // Should not be needed if idb.ts already opened — but handle gracefully
  112 |         };
  113 |       });
  114 | 
  115 |       const tx = db.transaction('likes', 'readwrite');
  116 |       const store = tx.objectStore('likes');
  117 |       for (const id of ids) {
  118 |         await new Promise((res, rej) => {
  119 |           const r = store.put({ trackId: id, likedAt: Date.now() });
  120 |           r.onsuccess = res;
  121 |           r.onerror = rej;
  122 |         });
  123 |       }
  124 |       await new Promise((res) => {
  125 |         tx.oncomplete = res;
  126 |       });
  127 |       db.close();
  128 |     }, trackIds);
  129 | 
  130 |     // Reload so the store re-hydrates from IDB
  131 |     await page.reload({ waitUntil: 'networkidle' });
  132 |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  133 | 
  134 |     // Check all 3 track ids are now in likedIds (read from store)
  135 |     const likedIds = await page.evaluate(async () => {
  136 |       const DB_NAME = 'halftone';
  137 |       const db: IDBDatabase = await new Promise((resolve, reject) => {
  138 |         const req = indexedDB.open(DB_NAME);
  139 |         req.onsuccess = () => resolve(req.result);
  140 |         req.onerror = () => reject(req.error);
  141 |       });
  142 | 
  143 |       const ids: string[] = await new Promise((resolve, reject) => {
  144 |         const tx = db.transaction('likes', 'readonly');
  145 |         const store = tx.objectStore('likes');
  146 |         const r = store.getAll();
  147 |         r.onsuccess = () =>
  148 |           resolve((r.result as Array<{ trackId: string }>).map((e) => e.trackId));
  149 |         r.onerror = () => reject(r.error);
  150 |       });
  151 |       db.close();
```