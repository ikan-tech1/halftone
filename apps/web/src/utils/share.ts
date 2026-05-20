import type { Station } from '@halftone/state';
import { useUIStore } from '../stores/uiStore';

export interface TrackInfo {
  title: string | null;
  artist: string | null;
}

function buildStationUrl(station: Station): string {
  if (typeof window === 'undefined') return `#station=${station.id}`;
  return `${window.location.origin}${window.location.pathname}#station=${station.id}`;
}

async function fallbackToClipboard(text: string, successMessage: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      useUIStore.getState().pushToast({
        message: successMessage,
        description: 'Copied to clipboard',
        tone: 'success',
      });
      return;
    } catch (err) {
      console.warn('[share] Clipboard write failed', err);
    }
  }
  useUIStore.getState().pushToast({
    message: 'Sharing unavailable',
    description: 'Your browser blocked both the share dialog and clipboard access.',
    tone: 'warning',
  });
}

/** Share a station via the Web Share API; fall back to clipboard with a toast. */
export async function shareStation(station: Station): Promise<void> {
  const url = buildStationUrl(station);
  const text = `Listening to ${station.name} — ${station.genre} on Halftone`;
  const data: ShareData = {
    title: `${station.name} · Halftone`,
    text,
    url,
  };
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (typeof navigator.canShare !== 'function' || navigator.canShare(data)) {
        await navigator.share(data);
        return;
      }
    } catch (err) {
      // AbortError = user cancelled, treat as no-op
      if ((err as { name?: string }).name === 'AbortError') return;
      // otherwise fall through to clipboard
    }
  }
  await fallbackToClipboard(`${text}\n${url}`, `Shared "${station.name}"`);
}

/** Share what's currently spinning, prefixed with the track title when known. */
export async function shareTrack(station: Station, trackInfo: TrackInfo | null): Promise<void> {
  const url = buildStationUrl(station);
  const trackLine =
    trackInfo?.title && trackInfo.artist
      ? `Listening to ${trackInfo.title} by ${trackInfo.artist}`
      : trackInfo?.title
        ? `Listening to ${trackInfo.title}`
        : `Listening to ${station.name}`;
  const text = `${trackLine} on ${station.name} (${station.genre}) · Halftone`;
  const data: ShareData = {
    title: `${trackInfo?.title ?? station.name} · Halftone`,
    text,
    url,
  };
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (typeof navigator.canShare !== 'function' || navigator.canShare(data)) {
        await navigator.share(data);
        return;
      }
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return;
    }
  }
  await fallbackToClipboard(`${text}\n${url}`, 'Shared current track');
}
