import type { Station } from '@halftone/state';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value;
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 0xff,
    g: (num >> 8) & 0xff,
    b: num & 0xff,
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number): number => Math.max(0, Math.min(255, Math.round(v)));
  const hex = (v: number): string => clamp(v).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const segment: readonly [number, number, number] =
    hh < 1
      ? [c, x, 0]
      : hh < 2
        ? [x, c, 0]
        : hh < 3
          ? [0, c, x]
          : hh < 4
            ? [0, x, c]
            : hh < 5
              ? [x, 0, c]
              : [c, 0, x];
  const m = l - c / 2;
  return {
    r: (segment[0] + m) * 255,
    g: (segment[1] + m) * 255,
    b: (segment[2] + m) * 255,
  };
}

function rotateHue(hex: string, deg: number, lightness?: number, saturation?: number): string {
  const hsl = rgbToHsl(hexToRgb(hex));
  const newL = lightness ?? hsl.l;
  const newS = saturation ?? hsl.s;
  return rgbToHex(
    hslToRgb(hsl.h + deg, Math.min(1, Math.max(0, newS)), Math.min(0.95, Math.max(0.05, newL))),
  );
}

function hashStringToFloat(str: string, salt = 0): number {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const u = (hash >>> 0) / 0xffffffff;
  return u;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function escapeForSvg(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generate a 400x400 SVG markup for a station. Pattern is deterministic from
 * the station id so the same station always renders identically.
 */
export function generateStationArtSVG(station: Station): string {
  const seed = Math.floor(hashStringToFloat(station.id) * 1e9);
  const rand = mulberry32(seed);

  const c0 = station.color;
  const c1 = rotateHue(c0, 35, undefined, undefined);
  const c2 = rotateHue(c0, -45, 0.35, 0.7);
  const c3 = rotateHue(c0, 180, 0.18, 0.55);

  const variant = Math.floor(rand() * 4);
  const ringCount = 3 + Math.floor(rand() * 3);
  const orbCount = 6 + Math.floor(rand() * 5);

  const rings: string[] = [];
  for (let i = 0; i < ringCount; i++) {
    const r = 90 + i * (40 + rand() * 30);
    const cx = 200 + (rand() - 0.5) * 60;
    const cy = 200 + (rand() - 0.5) * 60;
    const strokeOpacity = 0.06 + rand() * 0.18;
    const strokeWidth = 0.8 + rand() * 1.6;
    rings.push(
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${c1}" stroke-opacity="${strokeOpacity.toFixed(2)}" stroke-width="${strokeWidth.toFixed(2)}"/>`,
    );
  }

  const orbs: string[] = [];
  for (let i = 0; i < orbCount; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 70 + rand() * 130;
    const ox = 200 + Math.cos(angle) * dist;
    const oy = 200 + Math.sin(angle) * dist;
    const orbR = 6 + rand() * 28;
    const fillColor = i % 2 === 0 ? c1 : c2;
    const opacity = 0.12 + rand() * 0.22;
    orbs.push(
      `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${orbR.toFixed(1)}" fill="${fillColor}" fill-opacity="${opacity.toFixed(2)}"/>`,
    );
  }

  const waves: string[] = [];
  const waveCount = 3 + Math.floor(rand() * 2);
  for (let i = 0; i < waveCount; i++) {
    const baseY = 60 + i * (90 + rand() * 30);
    const amp = 10 + rand() * 22;
    const freq = 0.012 + rand() * 0.02;
    const phase = rand() * Math.PI * 2;
    const points: string[] = [];
    for (let x = 0; x <= 400; x += 8) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      points.push(`${x},${y.toFixed(1)}`);
    }
    const wo = 0.06 + rand() * 0.12;
    waves.push(
      `<polyline points="${points.join(' ')}" fill="none" stroke="${c1}" stroke-opacity="${wo.toFixed(2)}" stroke-width="${(1 + rand() * 1.5).toFixed(2)}" stroke-linecap="round"/>`,
    );
  }

  const lines: string[] = [];
  if (variant === 1) {
    const lineCount = 8 + Math.floor(rand() * 6);
    for (let i = 0; i < lineCount; i++) {
      const a = rand() * Math.PI * 2;
      const r1 = 60 + rand() * 40;
      const r2 = 140 + rand() * 80;
      const x1 = 200 + Math.cos(a) * r1;
      const y1 = 200 + Math.sin(a) * r1;
      const x2 = 200 + Math.cos(a) * r2;
      const y2 = 200 + Math.sin(a) * r2;
      lines.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c1}" stroke-opacity="${(0.08 + rand() * 0.15).toFixed(2)}" stroke-width="${(0.7 + rand() * 1.4).toFixed(2)}" stroke-linecap="round"/>`,
      );
    }
  }

  const polygons: string[] = [];
  if (variant === 2) {
    const polyCount = 2 + Math.floor(rand() * 2);
    for (let i = 0; i < polyCount; i++) {
      const sides = 3 + Math.floor(rand() * 5);
      const cx = 200 + (rand() - 0.5) * 120;
      const cy = 200 + (rand() - 0.5) * 120;
      const radius = 50 + rand() * 90;
      const rot = rand() * Math.PI * 2;
      const pts: string[] = [];
      for (let s = 0; s < sides; s++) {
        const ang = rot + (s / sides) * Math.PI * 2;
        pts.push(
          `${(cx + Math.cos(ang) * radius).toFixed(1)},${(cy + Math.sin(ang) * radius).toFixed(1)}`,
        );
      }
      polygons.push(
        `<polygon points="${pts.join(' ')}" fill="none" stroke="${c1}" stroke-opacity="${(0.08 + rand() * 0.18).toFixed(2)}" stroke-width="${(0.8 + rand() * 1.4).toFixed(2)}"/>`,
      );
    }
  }

  const grainSpots: string[] = [];
  const grainCount = 26;
  for (let i = 0; i < grainCount; i++) {
    const x = rand() * 400;
    const y = rand() * 400;
    const r = 0.7 + rand() * 1.4;
    grainSpots.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#ffffff" fill-opacity="${(0.05 + rand() * 0.08).toFixed(2)}"/>`,
    );
  }

  const icon = escapeForSvg(station.icon);

  const gradientAngle = Math.floor(rand() * 360);
  const gx2 = Math.cos((gradientAngle * Math.PI) / 180);
  const gy2 = Math.sin((gradientAngle * Math.PI) / 180);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bg-${station.id}" x1="0" y1="0" x2="${gx2.toFixed(3)}" y2="${gy2.toFixed(3)}">
      <stop offset="0%" stop-color="${c0}" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="${c2}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0.9"/>
    </linearGradient>
    <radialGradient id="glow-${station.id}" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="${c0}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
    </radialGradient>
    <filter id="blur-${station.id}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>
  <rect width="400" height="400" fill="url(#bg-${station.id})"/>
  <rect width="400" height="400" fill="url(#glow-${station.id})"/>
  <g filter="url(#blur-${station.id})">${orbs.join('')}</g>
  ${rings.join('')}
  ${waves.join('')}
  ${lines.join('')}
  ${polygons.join('')}
  ${grainSpots.join('')}
  <text x="200" y="230" text-anchor="middle" font-size="180" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" fill="#ffffff" fill-opacity="0.18">${icon}</text>
</svg>`;
}

function utf8ToBase64(str: string): string {
  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    // Encode UTF-8 first so emojis don't break btoa.
    const encoded = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < encoded.length; i++) {
      binary += String.fromCharCode(encoded[i]);
    }
    return window.btoa(binary);
  }
  return '';
}

const urlCache = new Map<string, string>();

export function generateStationArtURL(station: Station): string {
  const cached = urlCache.get(station.id);
  if (cached) return cached;
  const svg = generateStationArtSVG(station);
  const b64 = utf8ToBase64(svg);
  const url = b64
    ? `data:image/svg+xml;base64,${b64}`
    : `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  urlCache.set(station.id, url);
  return url;
}
