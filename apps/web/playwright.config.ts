/**
 * Playwright configuration for @halftone/web acceptance tests.
 *
 * Tests run against a vite preview build so they always hit the production
 * bundle — same code the user ships. The preview server starts on port 4173
 * (Vite's default) and is managed by the globalSetup / webServer option.
 *
 * Chromium only: audio/canvas tests rely on Blink-specific Web Audio APIs.
 * We run headed: false but with --use-fake-ui-for-media-stream so AudioContext
 * works without a real microphone grant.
 *
 * Gates covered:
 *   Gate 4 — idle-ambient canvas is non-empty (non-uniform) from frame 1
 *   Gate 6 — in-tree test-track.mp3 loads + drives visualizer without CORS error
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './playwright',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://localhost:4173',
    headless: true,
    launchOptions: {
      args: [
        '--use-fake-ui-for-media-stream',
        '--use-fake-device-for-media-stream',
        '--autoplay-policy=no-user-gesture-required',
        '--disable-web-security',
        '--allow-file-access-from-files',
      ],
    },
    screenshot: 'only-on-failure',
    video: 'off',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /**
   * Start vite preview before tests, stop after.
   * The `build` command must have been run first (handled by CI or manually).
   * For local runs: `pnpm --filter @halftone/web build && pnpm playwright test`
   */
  webServer: {
    command: 'pnpm --filter @halftone/web preview --port 4173',
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
