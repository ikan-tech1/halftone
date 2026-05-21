#!/usr/bin/env node
/**
 * check-fonts.mjs — CI guard that fails if required licensed font files
 * are missing from apps/mobile/assets/fonts/.
 *
 * Usage: node apps/mobile/scripts/check-fonts.mjs
 *
 * Exit codes:
 *   0 — all fonts present
 *   1 — one or more fonts missing (hard fail unless SKIP_FONT_CHECK=true)
 *
 * In CI this is wired as a step that runs before EAS Build.
 * Set the GitHub secret SKIP_FONT_CHECK=true to downgrade to a warning
 * while font licenses are being purchased.
 */

import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const FONTS_DIR = resolve(__dirname, '../assets/fonts');

const REQUIRED_FONTS = [
  'PPEditorialNew-Italic.otf',
  'PPNeueMachina-Ultrabold.otf',
  'Soehne-Buch.otf',
  'PPFraktionMono-Regular.otf',
];

const skip = process.env.SKIP_FONT_CHECK === 'true';

let allPresent = true;
const missing = [];

for (const font of REQUIRED_FONTS) {
  const full = resolve(FONTS_DIR, font);
  if (!existsSync(full)) {
    missing.push(font);
    allPresent = false;
  }
}

if (allPresent) {
  console.log(`[check-fonts] All ${REQUIRED_FONTS.length} required fonts present. OK.`);
  process.exit(0);
}

const msg = [
  `[check-fonts] Missing ${missing.length} required licensed font(s):`,
  ...missing.map((f) => `  - ${f}`),
  '',
  'Drop the licensed .otf files into apps/mobile/assets/fonts/ and re-run.',
  'Font licenses required from:',
  '  - PP Editorial New / PP Neue Machina / PP Fraktion Mono: https://pangrampangram.com',
  '  - Söhne: https://klim.co.nz',
].join('\n');

if (skip) {
  console.warn('[check-fonts] WARNING — SKIP_FONT_CHECK=true, continuing anyway.');
  console.warn(msg);
  process.exit(0);
} else {
  console.error('[check-fonts] FAIL — set SKIP_FONT_CHECK=true to bypass (warning only).');
  console.error(msg);
  process.exit(1);
}
