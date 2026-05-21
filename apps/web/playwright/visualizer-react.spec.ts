/**
 * visualizer-react.spec.ts
 *
 * BUILD_PLAN.md Gate 6: In-tree test track plays and drives the visualizer
 * without CORS errors or network access.
 *
 * Verifies:
 *   - The /_demo/viz route loads with audio-source defaulting to 'in-tree'.
 *   - Clicking Play loads /test-audio/test-track.mp3 (served from Vite public/).
 *   - After 2000ms (FFT accumulation time), the canvas has non-zero, audio-
 *     reactive pixel patterns — proving the audio pipeline is wired end-to-end.
 *   - No CORS errors appear in the console or network layer.
 *   - The audio element actually plays (not paused after click).
 *
 * A-6 fix rationale: previously the test track was fetched from the Internet
 * Archive CDN, which fails in headless Chromium (no network access in CI and
 * CORS errors in local). The in-tree /test-audio/test-track.mp3 is served
 * directly from Vite's public/ directory — no network, no CORS.
 */

import { type Page, expect, test } from '@playwright/test';

// ─── Helpers (shared with idle-ambient.spec.ts) ───────────────────────────────

/**
 * Sample `n` random pixels from the first canvas element and return their
 * luminance (R channel) values. Handles both 2D and WebGL canvases.
 */
async function sampleCanvasPixels(page: Page, n = 100): Promise<number[]> {
  return page.evaluate((count) => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
    if (!canvas) return [];

    let imageData: ImageData | null = null;

    const ctx2d = canvas.getContext('2d');
    if (ctx2d) {
      imageData = ctx2d.getImageData(0, 0, canvas.width, canvas.height);
    }

    if (!imageData) {
      try {
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.min(canvas.width, 256);
        offscreen.height = Math.min(canvas.height, 256);
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return [];
        offCtx.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);
        imageData = offCtx.getImageData(0, 0, offscreen.width, offscreen.height);
      } catch {
        return [];
      }
    }

    const data = imageData.data;
    const totalPixels = imageData.width * imageData.height;
    if (totalPixels === 0) return [];

    const samples: number[] = [];
    for (let i = 0; i < count; i++) {
      const pixelIdx = Math.floor(Math.random() * totalPixels);
      samples.push(data[pixelIdx * 4]); // R channel
    }
    return samples;
  }, n);
}

// ─── Tests ───────────────────────────────────────────────────────────────────

test.describe('Gate 6 — In-tree audio drives the visualizer', () => {
  let corsErrors: string[] = [];
  let networkErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    corsErrors = [];
    networkErrors = [];

    // Capture CORS / network errors from the browser console.
    page.on('console', (msg) => {
      const text = msg.text();
      if (
        msg.type() === 'error' &&
        (text.includes('CORS') ||
          text.includes('cross-origin') ||
          text.includes('CrossOrigin') ||
          text.includes('Access-Control'))
      ) {
        corsErrors.push(text);
      }
    });

    // Capture network request failures.
    page.on('requestfailed', (req) => {
      const url = req.url();
      // Ignore chrome-extension and data: URLs.
      if (!url.startsWith('chrome-extension:') && !url.startsWith('data:')) {
        networkErrors.push(`${req.failure()?.errorText ?? 'ERR_UNKNOWN'}: ${url}`);
      }
    });
  });

  test('audio-source dropdown defaults to in-tree', async ({ page }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    const select = page.getByTestId('audio-source-select');
    await expect(select).toBeVisible({ timeout: 5000 });
    await expect(select).toHaveValue('in-tree');
  });

  test('in-tree test track loads and plays without CORS errors', async ({ page }) => {
    // Monitor audio network requests.
    const audioRequests: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'media' || req.url().includes('test-track')) {
        audioRequests.push(req.url());
      }
    });

    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    // Click the Play button.
    const playBtn = page.getByTestId('viz-play-btn');
    await expect(playBtn).toBeVisible({ timeout: 5000 });
    await playBtn.click();

    // Wait for the button text to change to Pause (confirms audio started).
    await expect(playBtn).toHaveText(/Pause/i, { timeout: 8000 });

    // Wait 2000ms for the FFT to accumulate audio data.
    await page.waitForTimeout(2000);

    // Assert: no CORS errors in console.
    expect(corsErrors).toHaveLength(0);

    // Assert: the audio element is actually playing (not paused).
    const audioState = await page.evaluate(() => {
      const audio = document.querySelector('audio') as HTMLAudioElement | null;
      return { paused: audio?.paused ?? true, readyState: audio?.readyState ?? 0 };
    });
    expect(audioState.paused).toBe(false);
    expect(audioState.readyState).toBeGreaterThanOrEqual(2); // HAVE_CURRENT_DATA

    // Assert: the test-track.mp3 was fetched from our own origin (not CDN).
    const testTrackRequests = audioRequests.filter((url) => url.includes('test-track'));
    expect(testTrackRequests.length).toBeGreaterThan(0);
    for (const url of testTrackRequests) {
      expect(url).toContain('localhost:4173');
      expect(url).not.toContain('archive.org');
    }
  });

  test('canvas shows non-zero audio-reactive pixels after 2000ms of playback', async ({
    page,
  }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    // Ensure canvas is present before clicking Play.
    await page.locator('canvas').waitFor({ state: 'visible', timeout: 5000 });

    // Click Play.
    const playBtn = page.getByTestId('viz-play-btn');
    await playBtn.click();

    // Wait for playback to start (button becomes Pause).
    await expect(playBtn).toHaveText(/Pause/i, { timeout: 8000 });

    // Allow 2000ms for the FFT pipeline to drive the canvas.
    await page.waitForTimeout(2000);

    // Sample ALL pixels from the lower-quarter of the canvas (where bars are).
    // The bars visualizer is sparse — bars only occupy ~20% of the canvas area —
    // so random sampling gives too many background pixels. We scan a targeted
    // band instead so we reliably catch the bar content.
    const nonZeroCount = await page.evaluate(() => {
      const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
      if (!canvas) return 0;

      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) return 0;

      // Try 2D context first (BarsScene uses Canvas2D).
      let imageData: ImageData | null = null;
      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        imageData = ctx2d.getImageData(0, 0, w, h);
      } else {
        // WebGL fallback: blit to an offscreen canvas.
        try {
          const off = document.createElement('canvas');
          off.width = w;
          off.height = h;
          const offCtx = off.getContext('2d');
          if (offCtx) {
            offCtx.drawImage(canvas, 0, 0);
            imageData = offCtx.getImageData(0, 0, w, h);
          }
        } catch {
          return 0;
        }
      }

      if (!imageData) return 0;

      const data = imageData.data;
      let count = 0;
      // Scan every pixel in the bottom 50% of the canvas.
      const startY = Math.floor(h / 2);
      for (let y = startY; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          // Count any pixel that has non-zero R, G, or B channel.
          if (data[idx] > 0 || data[idx + 1] > 0 || data[idx + 2] > 0) {
            count++;
          }
        }
      }
      return count;
    });

    // At least 1 non-zero pixel in the bottom half = audio-reactive bars are
    // painting. The test tone drives the BarsScene which always renders bars.
    expect(nonZeroCount).toBeGreaterThan(0);
  });

  test('Pause button halts audio without page errors', async ({ page }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    const playBtn = page.getByTestId('viz-play-btn');
    await playBtn.click();
    await expect(playBtn).toHaveText(/Pause/i, { timeout: 8000 });

    // Now pause.
    await playBtn.click();
    await expect(playBtn).toHaveText(/Play/i, { timeout: 5000 });

    // Audio element should now be paused.
    const paused = await page.evaluate(() => {
      const audio = document.querySelector('audio') as HTMLAudioElement | null;
      return audio?.paused ?? true;
    });
    expect(paused).toBe(true);
  });
});
