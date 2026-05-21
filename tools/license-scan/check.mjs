#!/usr/bin/env node
/**
 * License scanner — rejects GPL and AGPL dependencies.
 * Per OPERATING_PRINCIPLES.md §11: No GPL/AGPL code in our repo.
 * Permissive only: MIT, BSD, Apache 2.0, ISC, MPL 2.0, LGPL (dynamic-link only).
 *
 * Run: node tools/license-scan/check.mjs
 */

import { existsSync, readFileSync, readdirSync } from 'fs';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..');

const FORBIDDEN_PATTERNS = [
  /\bGPL\b(?!.*LGPL)/i, // GPL but not LGPL
  /\bGPLv[23]\b/i,
  /GNU General Public License/i,
  /\bAGPL\b/i,
  /GNU Affero General Public License/i,
];

const ALLOWED_EXCEPTIONS = new Set([
  // LGPL is allowed with dynamic linking (which npm dependencies are)
]);

const violations = [];
const scanned = new Set();

function scanPackageJson(pkgPath) {
  if (scanned.has(pkgPath)) return;
  scanned.add(pkgPath);

  if (!existsSync(pkgPath)) return;

  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  } catch {
    return;
  }

  const name = pkg.name || pkgPath;
  const license = pkg.license || '';

  if (ALLOWED_EXCEPTIONS.has(name)) return;

  const licenseStr =
    typeof license === 'string'
      ? license
      : typeof license === 'object' && license.type
        ? license.type
        : String(license);

  // SPDX OR expressions (e.g. "(BSD-3-Clause OR GPL-2.0)") mean the user can choose
  // any of the listed licenses. If at least one option is permissive, we accept it.
  // We only block packages where GPL/AGPL is the ONLY option.
  const isSpdxOr = /^\(.*\bOR\b.*\)$/.test(licenseStr.trim());
  if (isSpdxOr) {
    // Check if any alternative in the OR expression is permissive (not GPL/AGPL).
    const parts = licenseStr.replace(/[()]/g, '').split(/\s+OR\s+/i);
    const hasPermissiveOption = parts.some(
      (part) => !FORBIDDEN_PATTERNS.some((p) => p.test(part.trim())),
    );
    if (hasPermissiveOption) return; // acceptable — we use the permissive option
  }

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(licenseStr)) {
      violations.push({ name, license: licenseStr, path: pkgPath });
      break;
    }
  }
}

function walkNodeModules(dir) {
  if (!existsSync(dir)) return;

  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const name = entry.name;
    if (name.startsWith('.')) continue;

    const pkgDir = join(dir, name);

    if (name.startsWith('@')) {
      // scoped package — recurse one more level
      let scopedEntries;
      try {
        scopedEntries = readdirSync(pkgDir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const scopedEntry of scopedEntries) {
        if (!scopedEntry.isDirectory()) continue;
        scanPackageJson(join(pkgDir, scopedEntry.name, 'package.json'));
      }
    } else {
      scanPackageJson(join(pkgDir, 'package.json'));
    }
  }
}

// Scan all node_modules in workspace packages
const workspaceDirs = [
  join(ROOT, 'node_modules'),
  join(ROOT, 'apps/web/node_modules'),
  join(ROOT, 'apps/desktop/node_modules'),
  join(ROOT, 'packages/util/node_modules'),
  join(ROOT, 'packages/state/node_modules'),
  join(ROOT, 'packages/audio/node_modules'),
  join(ROOT, 'packages/visualizer/node_modules'),
  join(ROOT, 'packages/ai/node_modules'),
  join(ROOT, 'packages/catalog/node_modules'),
  join(ROOT, 'packages/data/node_modules'),
  join(ROOT, 'packages/ui/node_modules'),
];

for (const dir of workspaceDirs) {
  walkNodeModules(dir);
}

if (violations.length > 0) {
  console.error('\n[license-scan] FORBIDDEN licenses detected:\n');
  for (const v of violations) {
    console.error(`  ${v.name}: ${v.license}`);
    console.error(`    at ${v.path}\n`);
  }
  console.error(`\n${violations.length} violation(s) found. Build blocked.\n`);
  process.exit(1);
} else {
  console.log(`[license-scan] OK — scanned ${scanned.size} packages, no GPL/AGPL found.`);
  process.exit(0);
}
