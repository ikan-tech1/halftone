# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: library-idb.spec.ts >> Gate 5 — History recording >> seeded history entry appears in library after refresh
- Location: playwright/library-idb.spec.ts:164:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('tab', { name: /Recent/i })
    - locator resolved to <button role="tab" type="button" aria-selected="false" class="flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-colors flex-shrink-0 border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">…</button>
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
    50 × waiting for element to be visible, enabled and stable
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
  152 |       return ids;
  153 |     });
  154 | 
  155 |     expect(likedIds).toContain('track-like-1');
  156 |     expect(likedIds).toContain('track-like-2');
  157 |     expect(likedIds).toContain('track-like-3');
  158 |   });
  159 | });
  160 | 
  161 | // ── Gate 5 — History recording ────────────────────────────────────────────────
  162 | 
  163 | test.describe('Gate 5 — History recording', () => {
  164 |   test('seeded history entry appears in library after refresh', async ({ page }) => {
  165 |     await page.goto('/library', { waitUntil: 'networkidle' });
  166 |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  167 | 
  168 |     // Seed a history entry directly into IDB (simulating 35s play)
  169 |     await page.evaluate(async () => {
  170 |       const DB_NAME = 'halftone';
  171 |       const db: IDBDatabase = await new Promise((resolve, reject) => {
  172 |         const req = indexedDB.open(DB_NAME);
  173 |         req.onsuccess = () => resolve(req.result);
  174 |         req.onerror = () => reject(req.error);
  175 |       });
  176 | 
  177 |       const tx = db.transaction('history', 'readwrite');
  178 |       const store = tx.objectStore('history');
  179 |       await new Promise((res, rej) => {
  180 |         const r = store.add({
  181 |           trackId: 'history-test-track',
  182 |           playedAt: Date.now(),
  183 |           durationListenedMs: 35_000,
  184 |         });
  185 |         r.onsuccess = res;
  186 |         r.onerror = rej;
  187 |       });
  188 |       await new Promise((res) => {
  189 |         tx.oncomplete = res;
  190 |       });
  191 |       db.close();
  192 |     });
  193 | 
  194 |     // Reload so recentlyPlayed gets the new entry
  195 |     await page.reload({ waitUntil: 'networkidle' });
  196 |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  197 | 
  198 |     // Navigate to Recent tab
  199 |     const recentTab = page.getByRole('tab', { name: /Recent/i });
> 200 |     await recentTab.click();
      |                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  201 | 
  202 |     // The history entry should appear (it may show as track id since no cache)
  203 |     const historyList = page.locator('[data-testid^="history-day-"]').first();
  204 |     // Allow some time for rendering
  205 |     await expect(historyList).toBeVisible({ timeout: 5000 });
  206 |   });
  207 | });
  208 | 
  209 | // ── Gate 6 — Drag-reorder ─────────────────────────────────────────────────────
  210 | 
  211 | test.describe('Gate 6 — Drag-reorder', () => {
  212 |   test('creates playlist, seeds tracks, drag-reorders', async ({ page }) => {
  213 |     // Create a playlist first
  214 |     await page.goto('/library', { waitUntil: 'networkidle' });
  215 |     await page.locator('h1:has-text("Your Library")').waitFor({ state: 'visible', timeout: 8000 });
  216 | 
  217 |     const newBtn = page.getByTestId('new-playlist-btn');
  218 |     await newBtn.click();
  219 |     const input = page.getByTestId('playlist-name-input');
  220 |     await input.fill('DnD Test Playlist');
  221 |     await page.getByTestId('create-playlist-submit').click();
  222 | 
  223 |     await page.waitForURL(/\/library\/playlists\/.+/, { timeout: 8000 });
  224 |     const url = page.url();
  225 |     const playlistId = url.split('/').pop() ?? '';
  226 |     expect(playlistId).toBeTruthy();
  227 | 
  228 |     // Seed 3 tracks directly into IDB
  229 |     const trackIds = ['dnd-track-1', 'dnd-track-2', 'dnd-track-3'];
  230 |     await page.evaluate(
  231 |       async ({ pid, tids }: { pid: string; tids: string[] }) => {
  232 |         const DB_NAME = 'halftone';
  233 |         const db: IDBDatabase = await new Promise((resolve, reject) => {
  234 |           const req = indexedDB.open(DB_NAME);
  235 |           req.onsuccess = () => resolve(req.result);
  236 |           req.onerror = () => reject(req.error);
  237 |         });
  238 | 
  239 |         // Update playlist trackIds
  240 |         const tx = db.transaction('playlists', 'readwrite');
  241 |         const store = tx.objectStore('playlists');
  242 |         const existing: { id: string; name: string; description: string; coverUrl: string; trackIds: string[]; createdAt: number; updatedAt: number } | undefined =
  243 |           await new Promise((res, rej) => {
  244 |             const r = store.get(pid);
  245 |             r.onsuccess = () => res(r.result as typeof existing);
  246 |             r.onerror = () => rej(r.error);
  247 |           });
  248 |         if (existing) {
  249 |           await new Promise((res, rej) => {
  250 |             const r = store.put({ ...existing, trackIds: tids, updatedAt: Date.now() });
  251 |             r.onsuccess = res;
  252 |             r.onerror = rej;
  253 |           });
  254 |         }
  255 |         await new Promise((res) => {
  256 |           tx.oncomplete = res;
  257 |         });
  258 |         db.close();
  259 |       },
  260 |       { pid: playlistId, tids: trackIds },
  261 |     );
  262 | 
  263 |     // Reload to show the seeded tracks
  264 |     await page.reload({ waitUntil: 'networkidle' });
  265 | 
  266 |     // Wait for track rows to appear
  267 |     const firstRow = page.getByTestId(`track-row-${trackIds[0]}`);
  268 |     const lastRow = page.getByTestId(`track-row-${trackIds[2]}`);
  269 |     await expect(firstRow).toBeVisible({ timeout: 8000 });
  270 |     await expect(lastRow).toBeVisible({ timeout: 5000 });
  271 | 
  272 |     // Get bounding boxes for drag
  273 |     const firstBox = await firstRow.boundingBox();
  274 |     const lastBox = await lastRow.boundingBox();
  275 | 
  276 |     expect(firstBox).not.toBeNull();
  277 |     expect(lastBox).not.toBeNull();
  278 | 
  279 |     if (firstBox && lastBox) {
  280 |       // Drag the first track row to the position of the last track row
  281 |       const startX = firstBox.x + firstBox.width / 2;
  282 |       const startY = firstBox.y + firstBox.height / 2;
  283 |       const endX = lastBox.x + lastBox.width / 2;
  284 |       const endY = lastBox.y + lastBox.height * 0.8;
  285 | 
  286 |       await page.mouse.move(startX, startY);
  287 |       await page.mouse.down();
  288 |       await page.waitForTimeout(100); // Brief pause for DnD to activate
  289 |       await page.mouse.move(endX, endY, { steps: 20 });
  290 |       await page.mouse.up();
  291 | 
  292 |       // Give the store time to update
  293 |       await page.waitForTimeout(500);
  294 | 
  295 |       // Verify the order changed in IDB
  296 |       const newOrder = await page.evaluate(async (pid: string) => {
  297 |         const DB_NAME = 'halftone';
  298 |         const db: IDBDatabase = await new Promise((resolve, reject) => {
  299 |           const req = indexedDB.open(DB_NAME);
  300 |           req.onsuccess = () => resolve(req.result);
```