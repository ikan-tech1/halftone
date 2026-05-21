/**
 * idle-ambient.spec.ts
 *
 * BUILD_PLAN.md Gate 4: "Idle is not empty" (DESIGN_MANIFESTO §6).
 *
 * Verifies that the visualizer canvas is non-empty and displays non-uniform
 * pixel content even BEFORE the user presses Play — i.e., the IdleAmbientScene
 * is painting from frame 1 on mount.
 *
 * Test strategy:
 *   1. Navigate to /_demo/viz (ShaderSceneEngine with IdleAmbientScene).
 *   2. Wait 1500ms — enough for at least 45 frames at 30fps.
 *   3. Sample 100 random pixels from the canvas via page.evaluate().
 *   4. Assert ≥ 10 distinct color values exist across the sample (non-uniform).
 *   5. Assert the canvas is not purely black (background color before any paint).
 *
 * This test intentionally does NOT click Play. The idle scene must run
 * autonomously without audio input.
 *
 * IMPORTANT: This test targets /_demo/viz because now-playing requires a
 * currentStation to render the canvas (without one it shows the empty state
 * "Paused. The needle's up."). The idle scene is the same ShaderSceneEngine
 * component used in both contexts.
 */

import { type Page, expect, test } from '@playwright/test';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Sample `n` random pixels from the canvas and return their R channel values.
 * Returns empty array if no canvas found.
 */
async function sampleCanvasPixels(page: Page, n = 100): Promise<number[]> {
  return page.evaluate((count) => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
    if (!canvas) return [];

    // Canvas may be hardware-accelerated (WebGL). For 2D canvas, getContext
    // returns a CanvasRenderingContext2D; for WebGL we capture via toDataURL.
    let imageData: ImageData | null = null;

    const ctx2d = canvas.getContext('2d');
    if (ctx2d) {
      imageData = ctx2d.getImageData(0, 0, canvas.width, canvas.height);
    }

    if (!imageData) {
      // WebGL or OffscreenCanvas — draw to a 2D canvas via toDataURL.
      try {
        const offscreen = document.createElement('canvas');
        offscreen.width = canvas.width;
        offscreen.height = canvas.height;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return [];
        offCtx.drawImage(canvas, 0, 0);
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
      // R channel of the sampled pixel.
      const r = data[pixelIdx * 4];
      samples.push(r);
    }
    return samples;
  }, n);
}

/**
 * Count distinct values in an array.
 */
function distinctValues(arr: number[]): Set<number> {
  return new Set(arr);
}

// ─── Tests ───────────────────────────────────────────────────────────────────

test.describe('Gate 4 — IdleAmbientScene: idle is not empty', () => {
  test.beforeEach(async ({ page }) => {
    // Intercept console errors so we can surface them in test output.
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        // Don't throw — just log. Some errors (e.g., Web Audio not available
        // in headless) are non-fatal if the Canvas2D fallback is active.
        console.warn(`[browser console error] ${msg.text()}`);
      }
    });
  });

  test('canvas is present and painted on /_demo/viz without clicking Play', async ({ page }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    // Wait for the canvas element to exist in the DOM.
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });

    // Wait 1500ms — enough for 45+ frames at 30fps (IdleAmbientScene target FPS).
    await page.waitForTimeout(1500);

    // Sample 100 pixels.
    const samples = await sampleCanvasPixels(page, 100);
    expect(samples.length).toBeGreaterThan(0);

    // The canvas must not be completely empty (all-zero R channel = pure black).
    const nonZero = samples.filter((v) => v > 0);
    expect(nonZero.length).toBeGreaterThan(0);

    // Assert ≥ 10 distinct color values — proves the scene is painting
    // non-uniform content, not just a solid color fill.
    const distinct = distinctValues(samples);
    expect(distinct.size).toBeGreaterThanOrEqual(10);
  });

  test('canvas dimensions are non-zero', async ({ page }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });
    await page.locator('canvas').waitFor({ state: 'visible', timeout: 5000 });

    const { width, height } = await page.evaluate(() => {
      const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
      return { width: canvas?.width ?? 0, height: canvas?.height ?? 0 };
    });

    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  test('Play button exists but is not required for idle animation', async ({ page }) => {
    await page.goto('/_demo/viz', { waitUntil: 'networkidle' });

    // The play button must exist (Gate 6 also uses it).
    const playBtn = page.getByTestId('viz-play-btn');
    await expect(playBtn).toBeVisible({ timeout: 5000 });
    await expect(playBtn).toHaveText(/Play/i);

    // But the canvas must already be painted BEFORE clicking Play.
    await page.waitForTimeout(1000);
    const samples = await sampleCanvasPixels(page, 50);
    const nonZero = samples.filter((v) => v > 0);
    expect(nonZero.length).toBeGreaterThan(0);
  });
});
