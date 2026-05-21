import type { NowPlayingMetadata, Station } from '@halftone/state';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

/**
 * Render a station share card to a Blob. Uses the same gradient + art logic
 * as the in-app station tiles so the social preview reads as "the same".
 */
export async function generateShareCard(
  station: Station,
  nowPlaying: NowPlayingMetadata | null,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Base dark background
  ctx.fillStyle = '#030305';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Diagonal gradient using the station color
  const grad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  grad.addColorStop(0, station.color);
  grad.addColorStop(0.55, '#0a0a10');
  grad.addColorStop(1, '#030305');
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.globalAlpha = 1;

  // Soft radial bloom in the corner
  const bloom = ctx.createRadialGradient(CARD_WIDTH - 200, 140, 20, CARD_WIDTH - 200, 140, 480);
  bloom.addColorStop(0, hexWithAlpha(station.color, 0.7));
  bloom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Halftone dot scatter — the riso-mark mood
  drawStars(ctx, station.color);

  // Glass card panel
  const cardX = 80;
  const cardY = 80;
  const cardW = CARD_WIDTH - 160;
  const cardH = CARD_HEIGHT - 160;
  ctx.fillStyle = 'rgba(8, 8, 14, 0.55)';
  roundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Tile + icon
  const tileSize = 220;
  const tileX = cardX + 60;
  const tileY = cardY + 80;
  const tileGrad = ctx.createLinearGradient(tileX, tileY, tileX + tileSize, tileY + tileSize);
  tileGrad.addColorStop(0, station.color);
  tileGrad.addColorStop(1, shadeColor(station.color, -40));
  ctx.fillStyle = tileGrad;
  roundedRect(ctx, tileX, tileY, tileSize, tileSize, 36);
  ctx.fill();

  // Tile inner glow
  ctx.shadowColor = station.color;
  ctx.shadowBlur = 60;
  ctx.strokeStyle = hexWithAlpha(station.color, 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Station icon (emoji) centered in tile
  ctx.font = '120px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(station.icon, tileX + tileSize / 2, tileY + tileSize / 2 + 8);

  // Text block
  const textX = tileX + tileSize + 50;
  const textTop = tileY + 6;

  // "Listening to" eyebrow
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = hexWithAlpha(station.color, 1);
  ctx.fillText('NOW PLAYING ON EASHAN RADIO', textX, textTop);

  // Station name
  const stationY = textTop + 42;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 64px "Space Grotesk", "Helvetica Neue", sans-serif';
  ctx.fillText(truncate(station.name, 22), textX, stationY);

  // Genre / track
  const subtitleY = stationY + 86;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '500 30px "Inter", "Helvetica Neue", sans-serif';
  ctx.fillText(truncate(station.genre, 36), textX, subtitleY);

  if (nowPlaying?.title) {
    const trackY = subtitleY + 50;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '400 22px "Inter", "Helvetica Neue", sans-serif';
    const trackText = nowPlaying.artist
      ? `♪ ${truncate(`${nowPlaying.title} · ${nowPlaying.artist}`, 48)}`
      : `♪ ${truncate(nowPlaying.title, 48)}`;
    ctx.fillText(trackText, textX, trackY);
  }

  // Footer chips: bitrate + source
  const chipY = cardY + cardH - 90;
  drawChip(ctx, cardX + 60, chipY, `${station.bitrate} kbps`, station.color);
  drawChip(
    ctx,
    cardX + 60 + 180,
    chipY,
    sourceLabel(station.source),
    'rgba(255,255,255,0.15)',
    'rgba(255,255,255,0.85)',
  );

  // Brand mark in bottom-right
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 24px "Space Grotesk", sans-serif';
  ctx.fillText('✦ EASHAN RADIO', cardX + cardW - 50, cardY + cardH - 40);

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

function drawStars(ctx: CanvasRenderingContext2D, accent: string): void {
  ctx.fillStyle = hexWithAlpha(accent, 0.5);
  for (let i = 0; i < 60; i += 1) {
    const x = Math.random() * CARD_WIDTH;
    const y = Math.random() * CARD_HEIGHT;
    const r = Math.random() * 1.8 + 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 30; i += 1) {
    const x = Math.random() * CARD_WIDTH;
    const y = Math.random() * CARD_HEIGHT;
    ctx.fillRect(x, y, 1.2, 1.2);
  }
}

function drawChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bgColor: string,
  textColor = '#fff',
): void {
  ctx.font = '600 22px "JetBrains Mono", monospace';
  const padding = 22;
  const width = ctx.measureText(text).width + padding * 2;
  const height = 44;
  ctx.fillStyle = isHex(bgColor) ? hexWithAlpha(bgColor, 0.18) : bgColor;
  roundedRect(ctx, x, y, width, height, height / 2);
  ctx.fill();
  ctx.strokeStyle = isHex(bgColor) ? hexWithAlpha(bgColor, 0.45) : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isHex(bgColor) ? bgColor : textColor;
  ctx.fillText(text, x + padding, y + height / 2 + 1);
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function sourceLabel(source: Station['source']): string {
  switch (source) {
    case 'somafm':
      return 'SOMAFM';
    case 'rp':
      return 'RADIO PARADISE';
    case 'lainon':
      return 'LAINON';
    default:
      return 'INDEPENDENT';
  }
}

function isHex(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function hexWithAlpha(hex: string, alpha: number): string {
  if (!isHex(hex)) return hex;
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function shadeColor(hex: string, percent: number): string {
  if (!isHex(hex)) return hex;
  const num = Number.parseInt(hex.slice(1), 16);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const R = (num >> 16) & 0xff;
  const G = (num >> 8) & 0xff;
  const B = num & 0xff;
  const r = Math.round((t - R) * p) + R;
  const g = Math.round((t - G) * p) + G;
  const b = Math.round((t - B) * p) + B;
  return `rgb(${r},${g},${b})`;
}

/**
 * Trigger a browser download of the share card PNG. Returns true on success.
 */
export async function downloadShareCard(
  station: Station,
  nowPlaying: NowPlayingMetadata | null,
): Promise<boolean> {
  const blob = await generateShareCard(station, nowPlaying);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = station.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.download = `halftone-${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

/**
 * Try to share the card as an image via the Web Share API. Falls back to
 * download when navigator.share can't accept files.
 */
export async function shareCardImage(
  station: Station,
  nowPlaying: NowPlayingMetadata | null,
  url: string,
  text: string,
): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await generateShareCard(station, nowPlaying);
  if (!blob) return 'failed';

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function'
  ) {
    try {
      const file = new File([blob], `halftone-${station.id}.png`, {
        type: 'image/png',
      });
      const data = { files: [file], title: station.name, text, url };
      if (navigator.canShare(data)) {
        await navigator.share(data);
        return 'shared';
      }
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return 'shared';
      // fall through to download
    }
  }

  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  const safeName = station.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.download = `halftone-${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
  return 'downloaded';
}
