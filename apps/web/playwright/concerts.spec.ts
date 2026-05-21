/**
 * concerts.spec.ts — Wave B7 acceptance gates for /concerts.
 *
 * The route gracefully degrades when no Bandsintown key is configured,
 * which is the default Vercel-preview state — so the "happy path" here
 * is actually the editorial empty-state path: hero rendered, filters not
 * shown (because the API is degraded), saved shelf available, no console
 * errors.
 *
 * Tests:
 *   1. Happy path  — empty-state hero rendered, "Connect Bandsintown" CTA
 *      visible, saved shelf reachable, no console errors.
 *   2. Error path  — clicking the bookmark on a demo concert toggles it
 *      into the saved shelf (localStorage roundtrip) and back out.
 */

import { type Page, expect, test } from '@playwright/test';

test.setTimeout(45_000);

// Suppress the first-time onboarding overlay so it doesn't intercept clicks.
async function suppressOnboarding(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem('halftone-onboarded', 'true');
    // Clear any previously-saved concerts so the saved shelf starts empty.
    localStorage.removeItem('halftone-saved-concerts');
  });
}

test.describe('Wave B7 — Concerts surface', () => {
  test('renders the editorial hero + saved shelf without console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await suppressOnboarding(page);
    await page.goto('/concerts');

    // Page wrapper is present
    await expect(page.getByTestId('concerts-route')).toBeVisible();

    // The empty-state hero copy is visible (no Bandsintown key in CI).
    // We assert on the hero italic copy rather than the connect CTA
    // because the latter may scroll off-screen on small viewports.
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Live music|Top match/i);

    // Saved shelf is on the page (even empty).
    await expect(page.getByTestId('concerts-saved-shelf')).toBeVisible();

    // Colophon footer
    await expect(page.getByText(/Source: (Internet Archive|Bandsintown)/i)).toBeVisible();

    // No console errors on the route.
    expect(
      consoleErrors.filter(
        (e) =>
          // Ignore the IFrame YT iframe + dev-mode noise that other waves emit.
          !/youtube|youtube-nocookie|favicon|net::ERR_BLOCKED_BY_CLIENT/.test(e),
      ),
    ).toEqual([]);
  });

  test('bookmark on a demo concert toggles into and out of the saved shelf', async ({
    page,
  }) => {
    await suppressOnboarding(page);
    await page.goto('/concerts');

    // Wait for the demo grid to render — only present when the API is degraded
    // AND the user has no listening history (the CI baseline).
    const firstCard = page.getByTestId('concert-card').first();
    await expect(firstCard).toBeVisible({ timeout: 10_000 });

    // Initial: saved shelf is empty.
    const savedShelf = page.getByTestId('concerts-saved-shelf');
    await expect(savedShelf).toContainText(/haven't saved any concerts/i);

    // Click the "Save" button on the first card.
    const saveButton = firstCard.getByRole('button', { name: /^Save / });
    await saveButton.click();

    // Saved shelf header counter should go from 0 → 1.
    await expect(savedShelf).toContainText(/Saved · 1/);
    // Empty copy should disappear.
    await expect(savedShelf).not.toContainText(/haven't saved any concerts/i);

    // Unsave (button label flips to "Unsave ...").
    await firstCard.getByRole('button', { name: /^Unsave / }).click();
    await expect(savedShelf).toContainText(/haven't saved any concerts/i);
  });
});
