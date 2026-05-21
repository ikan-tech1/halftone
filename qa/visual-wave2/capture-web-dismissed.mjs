/**
 * Second-pass capture of web app routes, with the onboarding modal pre-dismissed
 * via localStorage. The first pass found that every route at every viewport is
 * gated by an unskippable modal that hides the actual UI behind it.
 *
 * The OnboardingFlow component reads localStorage['halftone-onboarded']; if it
 * matches version '3', '2', or '1' the modal does not render. We seed the key
 * before navigation by initializing it in an init script.
 */

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const OUT = __dirname;
const WEB_BASE = 'http://localhost:5173';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 375, height: 812 },
};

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

async function capture(page, url, fileTag, viewportKey, log) {
  const viewport = VIEWPORTS[viewportKey];
  await page.setViewportSize(viewport);

  const consoleErrors = [];
  const pageErrors = [];
  const networkFailures = [];

  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (err) => pageErrors.push(String(err.message ?? err)));
  page.on('requestfailed', (req) =>
    networkFailures.push({ url: req.url(), failure: req.failure()?.errorText ?? '' }),
  );

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
  } catch (err) {
    pageErrors.push(`goto failed: ${String(err.message ?? err)}`);
  }
  await page.waitForTimeout(2000);

  if (url.endsWith('/_demo/viz')) {
    const playButton = page.locator('button:has-text("Play"), button:has-text("▶")');
    if (await playButton.count()) {
      await playButton.first().click({ timeout: 2000 }).catch(() => {});
    }
    await page.waitForTimeout(3000);
  }

  let diag = {};
  try {
    diag = await page.evaluate(() => {
      const bs = document.body ? window.getComputedStyle(document.body) : null;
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
      const text = document.body ? document.body.innerText.slice(0, 1200) : '';
      const looksLikeRouterError =
        /Unexpected Application Error|Error Boundary|TypeError:/.test(text);
      const onboardingVisible = /personal radio room|Skip tour/.test(text);
      const canvases = Array.from(document.querySelectorAll('canvas')).map((c) => ({
        w: c.width,
        h: c.height,
        cw: c.clientWidth,
        ch: c.clientHeight,
      }));
      return {
        title: document.title,
        bodyBg: bs ? bs.backgroundColor : '',
        bodyColor: bs ? bs.color : '',
        bodyFontFamily: bs ? bs.fontFamily : '',
        fontsLoaded,
        fontsLoadedItalic,
        innerTextSample: text,
        looksLikeRouterError,
        onboardingVisible,
        canvases,
      };
    });
  } catch (err) {
    diag = { error: String(err.message ?? err) };
  }

  const screenshotPath = resolve(
    OUT,
    `${fileTag}-${viewportKey === 'desktop' ? '1440x900' : '375x812'}.png`,
  );
  try {
    await page.screenshot({ path: screenshotPath, fullPage: false });
  } catch (err) {
    pageErrors.push(`screenshot failed: ${String(err.message ?? err)}`);
  }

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
  console.log(
    `[${viewportKey}] ${fileTag} bg=${diag.bodyBg} onb=${diag.onboardingVisible} canvases=${(diag.canvases ?? []).length} errs=${consoleErrors.length} pe=${pageErrors.length}`,
  );
}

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
  // Pre-dismiss the onboarding modal everywhere.
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem('halftone-onboarded', '3');
    } catch (_) {}
  });

  const log = [];
  for (const [tag, path] of webRoutes) {
    for (const vp of ['desktop', 'mobile']) {
      const page = await context.newPage();
      await capture(page, `${WEB_BASE}${path}`, `webd-${tag}`, vp, log);
      await page.close();
    }
  }
  await browser.close();
  await writeFile(resolve(OUT, '_capture-log-webd.json'), JSON.stringify(log, null, 2));
  console.log(`\nDismissed-tour captures complete (${log.length})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
