import type { Station } from '@halftone/state';
import { STATIONS } from '../data/stations';

interface ParsedEntry {
  title?: string;
  url: string;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Match a parsed playlist entry to an existing station. Tries URL match first,
 * then a normalized title match against station name / id.
 */
function matchStation(entry: ParsedEntry): Station | null {
  const urlMatch = STATIONS.find((s) => s.urls.includes(entry.url));
  if (urlMatch) return urlMatch;
  // Some streams share a base host; loose match on URL substring.
  const looseUrl = STATIONS.find((s) =>
    s.urls.some((u) => u.includes(entry.url) || entry.url.includes(u)),
  );
  if (looseUrl) return looseUrl;
  if (entry.title) {
    const norm = normalize(entry.title);
    return (
      STATIONS.find((s) => normalize(s.name) === norm) ??
      STATIONS.find((s) => normalize(s.name).includes(norm) || norm.includes(normalize(s.name))) ??
      STATIONS.find((s) => s.id === norm) ??
      null
    );
  }
  return null;
}

export function parseM3U(content: string): Station[] {
  const lines = content.split(/\r?\n/);
  const entries: ParsedEntry[] = [];
  let pendingTitle: string | undefined;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      // "#EXTINF:duration,Title" — capture the title portion.
      const commaIdx = line.indexOf(',');
      pendingTitle = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : undefined;
      continue;
    }
    if (line.startsWith('#')) continue;
    entries.push({ title: pendingTitle, url: line });
    pendingTitle = undefined;
  }
  const matched: Station[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const station = matchStation(entry);
    if (station && !seen.has(station.id)) {
      matched.push(station);
      seen.add(station.id);
    }
  }
  return matched;
}

export function parsePLS(content: string): Station[] {
  // PLS files are INI-flavored: File1=url, Title1=name, Length1=…
  const files = new Map<string, string>();
  const titles = new Map<string, string>();
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('[') || line.startsWith(';')) continue;
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    const fileMatch = /^File(\d+)$/i.exec(key);
    const titleMatch = /^Title(\d+)$/i.exec(key);
    if (fileMatch) files.set(fileMatch[1], value);
    else if (titleMatch) titles.set(titleMatch[1], value);
  }
  const matched: Station[] = [];
  const seen = new Set<string>();
  const sortedIds = Array.from(files.keys()).sort((a, b) => Number(a) - Number(b));
  for (const id of sortedIds) {
    const station = matchStation({ url: files.get(id) ?? '', title: titles.get(id) });
    if (station && !seen.has(station.id)) {
      matched.push(station);
      seen.add(station.id);
    }
  }
  return matched;
}

export function exportM3U(stations: Station[]): string {
  const lines = ['#EXTM3U', `# Halftone export · ${new Date().toISOString()}`];
  for (const s of stations) {
    const primary = s.urls[0];
    if (!primary) continue;
    lines.push(`#EXTINF:-1,${s.name}`);
    lines.push(primary);
  }
  return `${lines.join('\n')}\n`;
}

export function exportPLS(stations: Station[]): string {
  const lines: string[] = ['[playlist]'];
  let count = 0;
  stations.forEach((s) => {
    const primary = s.urls[0];
    if (!primary) return;
    count += 1;
    lines.push(`File${count}=${primary}`);
    lines.push(`Title${count}=${s.name}`);
    lines.push(`Length${count}=-1`);
  });
  lines.push(`NumberOfEntries=${count}`);
  lines.push('Version=2');
  return `${lines.join('\n')}\n`;
}
