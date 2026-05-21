/**
 * Palette extractor — node-vibrant v4 running in a Web Worker.
 *
 * Computes the per-track VibrantPalette from album art and caches the result
 * in IndexedDB by track id. Re-uses cached palettes without recomputing.
 *
 * Usage:
 *   const { palette } = await extractPalette(trackId, artUrl);
 *
 * The album art must be loaded with crossOrigin='anonymous' (or provided as a
 * Blob URL) — otherwise node-vibrant's canvas getImageData call will be
 * rejected by the browser due to taint. See 03-visualizers.md §1.10.
 */

import { Vibrant } from 'node-vibrant/browser';
import type { VibrantPalette } from '../types.ts';

const DB_NAME = 'halftone-palette-cache';
const STORE_NAME = 'palettes';
const DB_VERSION = 1;

let _db: IDBDatabase | null = null;

async function openDb(): Promise<IDBDatabase> {
  if (_db) return _db;
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'trackId' });
      }
    };
    req.onsuccess = (e) => {
      _db = (e.target as IDBOpenDBRequest).result;
      resolve(_db);
    };
    req.onerror = () => reject(req.error);
  });
}

async function getCached(trackId: string): Promise<VibrantPalette | null> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(trackId);
      req.onsuccess = () => {
        const record = req.result as { trackId: string; palette: VibrantPalette } | undefined;
        resolve(record?.palette ?? null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setCached(trackId: string, palette: VibrantPalette): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({ trackId, palette });
  } catch {
    // Cache write failure is non-fatal.
  }
}

/**
 * Extract a VibrantPalette from album art URL.
 * Results are cached in IndexedDB keyed by trackId.
 * Returns FALLBACK_PALETTE on any failure.
 */
export async function extractPalette(trackId: string, artUrl: string): Promise<VibrantPalette> {
  if (!artUrl) {
    return defaultPalette();
  }

  // Check cache first.
  const cached = await getCached(trackId);
  if (cached) return cached;

  try {
    const v = new Vibrant(artUrl, {
      colorCount: 64,
      quality: 3,
    });
    const swatches = await v.getPalette();

    // Fallbacks are the eight named house colors per DESIGN_MANIFESTO §3,
    // NEVER Tailwind indigo / generic dark-mode greys. When the extractor
    // misses a swatch, the chrome lands on Riso orange / Press Black /
    // Newsprint — the four-color minimum the brand guarantees.
    const vibrant = swatches.Vibrant?.hex ?? '#FF4D2E'; // Risograph Orange
    const muted = swatches.Muted?.hex ?? '#E2A93B'; // Mustard Ochre
    const dark = swatches.DarkVibrant?.hex ?? swatches.DarkMuted?.hex ?? '#0B0A07'; // Press Black
    const light = swatches.LightVibrant?.hex ?? swatches.LightMuted?.hex ?? '#F4EFE6'; // Newsprint

    // Accent = most saturated swatch.
    const vPop = swatches.Vibrant?.population ?? 0;
    const mPop = swatches.Muted?.population ?? 0;
    const accent = vPop >= mPop ? vibrant : muted;

    const palette: VibrantPalette = { vibrant, muted, dark, light, accent };
    await setCached(trackId, palette);
    return palette;
  } catch {
    // Tainted canvas, network failure, parse error — return fallback.
    return defaultPalette();
  }
}

function defaultPalette(): VibrantPalette {
  // House colors only — see DESIGN_MANIFESTO §3. Risograph Orange leads,
  // Press Black sits behind it, Newsprint is the lifted layer, Mustard
  // Ochre fills the muted slot. Never Tailwind indigo / aurora purple.
  return {
    vibrant: '#FF4D2E', // Risograph Orange
    muted: '#E2A93B', // Mustard Ochre
    dark: '#0B0A07', // Press Black
    light: '#F4EFE6', // Newsprint
    accent: '#FF4D2E',
  };
}
