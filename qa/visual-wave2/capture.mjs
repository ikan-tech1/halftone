/**
 * Wave-2 Visual QA capture script.
 *
 * Drives Playwright (Chromium) against:
 *   - Storybook on http://localhost:6006/
 *   - Web app   on http://localhost:5173/
 *
 * For each target it records:
 *   - PNG screenshot at the configured viewport
 *   - Console errors / page errors
 *   - Network failures
 *   - `document.fonts` load status for the four brand families
 *   - Computed body styles (fontFamily, backgroundColor)
 *   - Optional DOM signal: visible halftone-dot, the React Router fallback, hex color of canonical surfaces
 *
 * Output is written to qa/visual-wave2/ alongside this script.
 */

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const OUT = __dirname;

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 375, height: 812 },
};

// ──────────────────────────────────────────────────────────────────────
// Targets
// ──────────────────────────────────────────────────────────────────────

const SB_BASE = 'http://localhost:6006';
const WEB_BASE = 'http://localhost:5173';

const sbStory = (id) =>
  `${SB_BASE}/iframe.html?viewMode=story&id=${id}&singleStory=true`;

// Storybook anchor screens (capture at both viewports)
const anchorStories = [
  ['nowplaying', 'anchor-screens-now-playing--default'],
  ['home', 'anchor-screens-home--default'],
  ['search', 'anchor-screens-search--default'],
  ['library', 'anchor-screens-library--default'],
  ['settings', 'anchor-screens-settings--default'],
];

// Storybook foundations (1440x900 only)
const foundationStories = [
  ['colors-house', 'foundations-colors--house-colors'],
  ['colors-roles', 'foundations-colors--role-tokens'],
  ['colors-pressblack', 'foundations-colors--press-black-roles'],
  ['colors-bruise', 'foundations-colors--bruise-roles'],
  ['type-faces', 'foundations-typography--faces'],
  ['type-scale', 'foundations-typography--scale'],
  ['motion-posterpeel', 'foundations-motion--poster-peel-demo'],
  ['motion-stagger', 'foundations-motion--stagger'],
  ['motion-breathing', 'foundations-motion--breathing'],
  ['motion-heromorph', 'foundations-motion--hero-morph-demo'],
  ['brand-wordmark', 'foundations-brand--wordmark'],
  ['brand-glyph', 'foundations-brand--glyph'],
  ['brand-lockup', 'foundations-brand--lockup'],
  ['brand-appicon', 'foundations-brand--app-icon'],
  ['brand-losslessbadges', 'foundations-brand--lossless-badges'],
];

// Web app routes (capture at both viewports)
const webRoutes = [
  ['home', '/'],
  ['viz', '/_demo/viz'],
  ['nowplaying', '/now-playing'],
  ['search', '/search'],
  ['library', '/library'],
  ['dj', '/dj'],
  ['settings-sources', '/settings/sources'],
  ['settings-dj', '/settings/dj'],
];

// ──────────────────────────────────────────────────────────────────────
// Capture helper
// ──────────────────────────────────────────────────────────────────────

async function capture(page, url, fileTag, viewportKey, log, opts = {}) {
  const viewport = VIEWPORTS[viewportKey];
  await page.setViewportSize(viewport);

  const consoleErrors = [];
  const pageErrors = [];
  const networkFailures = [];

  const onConsole = (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  };
  const onPageError = (err) => pageErrors.push(String(err.message ?? err));
  const onRequestFailed = (req) =>
    networkFailures.push({ url: req.url(), failure: req.failure()?.errorText ?? '' });

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('requestfailed', onRequestFailed);

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
  } catch (err) {
    // Continue — record even partial loads as they are signal
    pageErrors.push(`goto failed: ${String(err.message ?? err)}`);
  }

  // Wait a bit so transitions / fonts / canvas settle
  await page.waitForTimeout(opts.waitMs ?? 1800);

  // Optional: play hint for visualizer demo
  if (opts.beforeScreenshot) {
    try {
      await opts.beforeScreenshot(page);
    } catch (err) {
      pageErrors.push(`beforeScreenshot: ${String(err.message ?? err)}`);
    }
    await page.waitForTimeout(opts.afterShotWaitMs ?? 1800);
  }

  // Gather diagnostics
  let diag = {};
  try {
    diag = await page.evaluate(() => {
      const bs = document.body ? window.getComputedStyle(document.body) : null;
      const rootStyle = window.getComputedStyle(document.documentElement);
      const families = ['PP Editorial New', 'PP Neue Machina', 'Söhne', 'PP Fraktion Mono'];
      const fontsLoaded = {};
      const fontsLoadedItalic = {};
      for (const fam of families) {
        try {
          fontsLoaded[fam] = document.fonts.check(`16px "${fam}"`);
          fontsLoadedItalic[fam] = document.fonts.check(`italic 16px "${fam}"`);
        } catch (_) {
          fontsLoaded[fam] = false;
          fontsLoadedItalic[fam] = false;
        }
      }
      // Sample a few key tokens defined in tokens.css
      const cssVar = (name) =>
        rootStyle.getPropertyValue(name).trim() ||
        document.body && window.getComputedStyle(document.body).getPropertyValue(name).trim();
      const tokens = {};
      for (const v of [
        '--paper',
        '--ink',
        '--risograph-orange',
        '--acid-lime',
        '--cobalt',
        '--bruise',
        '--hot-coral',
        '--ochre',
        '--ease-poster',
        '--ease-confident',
      ]) {
        tokens[v] = cssVar(v);
      }
      const text = document.body ? document.body.innerText.slice(0, 1200) : '';
      const looksLikeRouterError =
        /Unexpected Application Error|Error Boundary|TypeError:|Cannot read properties/.test(
          text,
        );
      return {
        title: document.title,
        bodyBg: bs ? bs.backgroundColor : '',
        bodyColor: bs ? bs.color : '',
        bodyFontFamily: bs ? bs.fontFamily : '',
        fontsLoaded,
        fontsLoadedItalic,
        tokens,
        innerTextSample: text,
        looksLikeRouterError,
        hasCanvas: !!document.querySelector('canvas'),
        canvasCount: document.querySelectorAll('canvas').length,
      };
    });
  } catch (err) {
    diag = { error: String(err.message ?? err) };
  }

  const screenshotPath = resolve(OUT, `${fileTag}-${viewportKey === 'desktop' ? '1440x900' : '375x812'}.png`);
  try {
    await page.screenshot({ path: screenshotPath, fullPage: false });
  } catch (err) {
    pageErrors.push(`screenshot failed: ${String(err.message ?? err)}`);
  }

  page.off('console', onConsole);
  page.off('pageerror', onPageError);
  page.off('requestfailed', onRequestFailed);

  const entry = {
    tag: fileTag,
    viewport: viewportKey,
    url,
    screenshotPath,
    consoleErrors,
    pageErrors,
    networkFailures,
    diag,
  };
  log.push(entry);
  const fontStr = Object.entries(diag.fontsLoaded ?? {})
    .map(([k, v]) => `${k.split(' ')[0]}=${v ? 'Y' : 'N'}`)
    .join(' ');
  console.log(
    `[${viewportKey}] ${fileTag} bg=${diag.bodyBg ?? '?'} fonts(${fontStr}) errs=${consoleErrors.length} pe=${pageErrors.length} routerErr=${diag.looksLikeRouterError ?? false}`,
  );
}

// ──────────────────────────────────────────────────────────────────────
// Main
// ──────────────────────────────────────────────────────────────────────

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--autoplay-policy=no-user-gesture-required',
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--disable-web-security',
    ],
  });
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    viewport: VIEWPORTS.desktop,
    ignoreHTTPSErrors: true,
  });
  const log = [];

  // 1) Storybook anchors at both viewports
  for (const [tag, id] of anchorStories) {
    for (const vp of ['desktop', 'mobile']) {
      const page = await context.newPage();
      await capture(page, sbStory(id), `sb-${tag}`, vp, log);
      await page.close();
    }
  }

  // 2) Storybook foundations at desktop only
  for (const [tag, id] of foundationStories) {
    const page = await context.newPage();
    await capture(page, sbStory(id), `fdn-${tag}`, 'desktop', log);
    await page.close();
  }

  // 3) Web app routes at both viewports
  for (const [tag, path] of webRoutes) {
    for (const vp of ['desktop', 'mobile']) {
      const page = await context.newPage();
      // Special-case the visualizer demo: try to click Play and wait for FFT
      let opts = {};
      if (path === '/_demo/viz') {
        opts = {
          waitMs: 2000,
          beforeScreenshot: async (page) => {
            const playButton = page.locator('button:has-text("Play"), button:has-text("▶")');
            if (await playButton.count()) {
              await playButton.first().click({ timeout: 2000 }).catch(() => {});
            }
          },
          afterShotWaitMs: 3000,
        };
      }
      // /now-playing at desktop & mobile — explicitly do NOT start audio (idle-ambient test)
      await capture(page, `${WEB_BASE}${path}`, `web-${tag}`, vp, log, opts);
      await page.close();
    }
  }

  await browser.close();

  await writeFile(resolve(OUT, '_capture-log.json'), JSON.stringify(log, null, 2));
  console.log(`\nCaptured ${log.length} screenshots → ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
