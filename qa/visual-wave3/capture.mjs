/**
 * Wave-3 Visual QA capture script.
 *
 * Validates the gates that Wave 2 flagged:
 *   - Brand font cascade (Editorial / Machina / Söhne / Fraktion via Google fallbacks)
 *   - Top-nav (NOT a left sidebar Spotify shell)
 *   - Idle ambient canvas mounted on /now-playing
 *   - Editorial three-step onboarding (no retired Eashan-Radio copy)
 *   - Mobile settings panels render
 *   - /search no longer 8 identical squares
 *   - /dj header "The DJ" in italic display
 *   - No 🔥 / 🛰️ / 📣 / 🚀 emoji in chrome
 *
 * For each route: screenshot at 1440x900 (desktop) and 375x812 (mobile),
 * plus deep DOM/font diagnostics.
 *
 * Output: qa/visual-wave3/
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

const SB_BASE = 'http://localhost:6006';
const WEB_BASE = 'http://localhost:5173';

const sbStory = (id) =>
  `${SB_BASE}/iframe.html?viewMode=story&id=${id}&singleStory=true`;

const anchorStories = [
  ['nowplaying', 'anchor-screens-now-playing--default'],
  ['home', 'anchor-screens-home--default'],
  ['search', 'anchor-screens-search--default'],
  ['library', 'anchor-screens-library--default'],
  ['settings', 'anchor-screens-settings--default'],
];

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

const BANNED_EMOJI = ['🔥', '🛰️', '🛰', '📣', '🚀', '✨'];
const BANNED_COPY = [
  'AI DJ',
  'personal radio room',
  '40 hand-picked',
  'Tune in',
  'cosmic',
  'Built for late nights',
];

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
    networkFailures.push({
      url: req.url(),
      failure: req.failure()?.errorText ?? '',
    });

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('requestfailed', onRequestFailed);

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
  } catch (err) {
    pageErrors.push(`goto failed: ${String(err.message ?? err)}`);
  }

  // Give fonts/network/transitions a chance to settle
  await page.waitForTimeout(opts.waitMs ?? 2200);

  if (opts.beforeScreenshot) {
    try {
      await opts.beforeScreenshot(page);
    } catch (err) {
      pageErrors.push(`beforeScreenshot: ${String(err.message ?? err)}`);
    }
    await page.waitForTimeout(opts.afterShotWaitMs ?? 1800);
  }

  // Diagnostics
  let diag = {};
  try {
    diag = await page.evaluate(
      ({ bannedEmoji, bannedCopy }) => {
        const bs = document.body
          ? window.getComputedStyle(document.body)
          : null;
        const rootStyle = window.getComputedStyle(document.documentElement);
        const families = [
          'PP Editorial New',
          'PP Neue Machina',
          'Söhne',
          'PP Fraktion Mono',
        ];
        const fontsLoaded = {};
        const fontsLoadedItalic = {};
        for (const fam of families) {
          try {
            fontsLoaded[fam] = document.fonts.check(`1em "${fam}"`);
            fontsLoadedItalic[fam] = document.fonts.check(
              `italic 1em "${fam}"`,
            );
          } catch (_) {
            fontsLoaded[fam] = false;
            fontsLoadedItalic[fam] = false;
          }
        }

        const cssVar = (name) =>
          rootStyle.getPropertyValue(name).trim() ||
          (document.body &&
            window.getComputedStyle(document.body).getPropertyValue(name).trim());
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
        const text = document.body
          ? document.body.innerText.slice(0, 4000)
          : '';
        const fullText = document.body ? document.body.innerText : '';
        const looksLikeRouterError =
          /Unexpected Application Error|Error Boundary|TypeError:|Cannot read properties/.test(
            text,
          );

        // Emoji audit
        const emojiHits = {};
        for (const e of bannedEmoji) {
          const idx = fullText.indexOf(e);
          if (idx >= 0) {
            emojiHits[e] = fullText.slice(
              Math.max(0, idx - 24),
              idx + 24,
            );
          }
        }

        // Copy audit
        const copyHits = {};
        for (const c of bannedCopy) {
          const idx = fullText.indexOf(c);
          if (idx >= 0) {
            copyHits[c] = fullText.slice(Math.max(0, idx - 24), idx + 32);
          }
        }

        // Sidebar audit — is there a left rail that runs the full height?
        const aside = document.querySelector('aside');
        let leftSidebarLikely = false;
        let leftSidebarRect = null;
        if (aside) {
          const r = aside.getBoundingClientRect();
          leftSidebarRect = {
            top: Math.round(r.top),
            left: Math.round(r.left),
            width: Math.round(r.width),
            height: Math.round(r.height),
          };
          if (
            r.left < 80 &&
            r.height > window.innerHeight * 0.7 &&
            r.width > 120 &&
            r.width < 360
          ) {
            leftSidebarLikely = true;
          }
        }

        // Top nav audit: any role=banner/nav element with width > 60% viewport in top 120px?
        const topNavElems = Array.from(
          document.querySelectorAll(
            'header, nav, [role="banner"], [role="navigation"]',
          ),
        );
        let hasTopNav = false;
        let topNavInfo = null;
        for (const el of topNavElems) {
          const r = el.getBoundingClientRect();
          if (
            r.top < 60 &&
            r.height < 180 &&
            r.width > window.innerWidth * 0.55
          ) {
            hasTopNav = true;
            topNavInfo = {
              tag: el.tagName,
              top: Math.round(r.top),
              height: Math.round(r.height),
              width: Math.round(r.width),
            };
            break;
          }
        }

        // Search-page square detection — find any element whose width and height are
        // both within 10% of each other AND there are 6+ siblings with the same dims.
        const possibleCards = Array.from(
          document.querySelectorAll(
            'article, li, [class*="card"], [class*="tile"], [class*="grid"] > *',
          ),
        );
        const dimsMap = new Map();
        for (const el of possibleCards) {
          const r = el.getBoundingClientRect();
          if (r.width < 50 || r.height < 50) continue;
          const ratio = r.width / r.height;
          if (ratio < 0.85 || ratio > 1.15) continue; // square-ish only
          const key = `${Math.round(r.width / 10) * 10}x${Math.round(r.height / 10) * 10}`;
          dimsMap.set(key, (dimsMap.get(key) || 0) + 1);
        }
        let identicalSquareCount = 0;
        let identicalSquareKey = null;
        for (const [k, v] of dimsMap.entries()) {
          if (v > identicalSquareCount) {
            identicalSquareCount = v;
            identicalSquareKey = k;
          }
        }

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
          emojiHits,
          copyHits,
          leftSidebarLikely,
          leftSidebarRect,
          hasTopNav,
          topNavInfo,
          identicalSquareCount,
          identicalSquareKey,
        };
      },
      { bannedEmoji: BANNED_EMOJI, bannedCopy: BANNED_COPY },
    );
  } catch (err) {
    diag = { error: String(err.message ?? err) };
  }

  // Probe canvas non-uniformity for /now-playing idle test (sample N pixels)
  let canvasInfo = null;
  if (fileTag === 'web-nowplaying') {
    try {
      canvasInfo = await page.evaluate(() => {
        const canvases = Array.from(document.querySelectorAll('canvas'));
        const out = [];
        for (const c of canvases) {
          try {
            const w = c.width || c.clientWidth;
            const h = c.height || c.clientHeight;
            const r = c.getBoundingClientRect();
            // Try webgl readback first
            const gl =
              c.getContext('webgl2', { preserveDrawingBuffer: true }) ||
              c.getContext('webgl', { preserveDrawingBuffer: true });
            let nonUniform = null;
            let sampledPixels = null;
            if (gl) {
              const sw = Math.min(w, 64);
              const sh = Math.min(h, 64);
              const px = new Uint8Array(sw * sh * 4);
              try {
                gl.readPixels(0, 0, sw, sh, gl.RGBA, gl.UNSIGNED_BYTE, px);
                const unique = new Set();
                for (let i = 0; i < px.length; i += 4) {
                  unique.add(`${px[i]},${px[i + 1]},${px[i + 2]}`);
                  if (unique.size > 8) break;
                }
                nonUniform = unique.size > 1;
                sampledPixels = unique.size;
              } catch (e) {
                nonUniform = 'readPixels-failed';
              }
            } else {
              const ctx = c.getContext('2d');
              if (ctx) {
                try {
                  const sw = Math.min(c.width || 64, 64);
                  const sh = Math.min(c.height || 64, 64);
                  const img = ctx.getImageData(0, 0, sw, sh);
                  const data = img.data;
                  const unique = new Set();
                  for (let i = 0; i < data.length; i += 4) {
                    unique.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
                    if (unique.size > 8) break;
                  }
                  nonUniform = unique.size > 1;
                  sampledPixels = unique.size;
                } catch (e) {
                  nonUniform = '2d-getImageData-failed';
                }
              }
            }
            out.push({
              w,
              h,
              rect: {
                left: Math.round(r.left),
                top: Math.round(r.top),
                width: Math.round(r.width),
                height: Math.round(r.height),
              },
              nonUniform,
              sampledPixels,
            });
          } catch (e) {
            out.push({ err: String(e.message ?? e) });
          }
        }
        return out;
      });
    } catch (err) {
      canvasInfo = [{ err: String(err.message ?? err) }];
    }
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
    canvasInfo,
  };
  log.push(entry);

  const fontStr = Object.entries(diag.fontsLoaded ?? {})
    .map(([k, v]) => `${k.split(' ')[0]}=${v ? 'Y' : 'N'}`)
    .join(' ');
  const emojiStr = Object.keys(diag.emojiHits ?? {}).join(',') || 'none';
  console.log(
    `[${viewportKey}] ${fileTag} bg=${diag.bodyBg ?? '?'} fonts(${fontStr}) topNav=${diag.hasTopNav ?? '?'} sidebar=${diag.leftSidebarLikely ?? '?'} squares=${diag.identicalSquareCount ?? '?'} emoji=${emojiStr} errs=${consoleErrors.length}`,
  );

  return entry;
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
  const log = [];

  // 1) Storybook anchors at both viewports
  for (const [tag, id] of anchorStories) {
    for (const vp of ['desktop', 'mobile']) {
      const page = await context.newPage();
      await capture(page, sbStory(id), `sb-${tag}`, vp, log);
      await page.close();
    }
  }

  // 2) Web app routes at both viewports
  for (const [tag, path] of webRoutes) {
    for (const vp of ['desktop', 'mobile']) {
      const page = await context.newPage();
      let opts = {};
      if (path === '/_demo/viz') {
        opts = {
          waitMs: 2200,
          beforeScreenshot: async (page) => {
            const playButton = page.locator(
              'button:has-text("Play"), button:has-text("▶")',
            );
            if (await playButton.count()) {
              await playButton
                .first()
                .click({ timeout: 2000 })
                .catch(() => {});
            }
          },
          afterShotWaitMs: 3000,
        };
      }
      // /now-playing — DO NOT start audio; we want the idle-ambient state
      await capture(page, `${WEB_BASE}${path}`, `web-${tag}`, vp, log, opts);
      await page.close();
    }
  }

  await browser.close();

  await writeFile(
    resolve(OUT, '_capture-log.json'),
    JSON.stringify(log, null, 2),
  );
  console.log(`\nCaptured ${log.length} screenshots → ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
