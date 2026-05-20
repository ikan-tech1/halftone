import type { Station } from '@halftone/state';
import { useEffect, useState } from 'react';

export interface ScheduleEntry {
  id: string;
  time: string;
  title: string;
  dj: string | null;
  description: string | null;
}

interface SomaFmChannelsResponse {
  channels?: Array<{
    id?: string;
    title?: string;
    description?: string;
    dj?: string;
    djmail?: string;
    genre?: string;
    image?: string;
    lastPlaying?: string;
    listeners?: string;
    playlists?: Array<{ url: string; format: string; quality: string }>;
  }>;
}

interface RpScheduleResponse {
  current_show?: {
    name?: string;
    time_str?: string;
    description?: string;
  };
  schedule?: Array<{
    name?: string;
    time_str?: string;
    description?: string;
  }>;
}

const cache = new Map<string, { fetchedAt: number; entries: ScheduleEntry[] }>();
const TTL_MS = 5 * 60 * 1000;

async function fetchSomaFmSchedule(station: Station): Promise<ScheduleEntry[]> {
  // SomaFM doesn't publish per-station show schedules, but the channels.json
  // endpoint has current-show metadata (DJ, listeners, last-playing track).
  try {
    const res = await fetch('https://somafm.com/channels.json', {
      mode: 'cors',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as SomaFmChannelsResponse;
    const channel = data.channels?.find((c) => c.id === station.id);
    if (!channel) return [];

    const entries: ScheduleEntry[] = [];
    if (channel.dj) {
      entries.push({
        id: 'dj',
        time: 'On air',
        title: channel.dj,
        dj: channel.dj,
        description: channel.description ?? null,
      });
    }
    if (channel.lastPlaying) {
      entries.push({
        id: 'last',
        time: 'Now playing',
        title: channel.lastPlaying,
        dj: null,
        description: channel.listeners ? `${channel.listeners} listeners` : null,
      });
    }
    if (channel.genre) {
      entries.push({
        id: 'genre',
        time: 'Programming',
        title: channel.genre,
        dj: null,
        description: 'All day, all night',
      });
    }
    return entries;
  } catch {
    return [];
  }
}

async function fetchRpSchedule(station: Station): Promise<ScheduleEntry[]> {
  // Radio Paradise's schedule is per-channel; chan id is encoded in station id.
  const chanMap: Record<string, number> = {
    rpmain: 0,
    rpmellow: 1,
    rprock: 2,
  };
  const chan = chanMap[station.id];
  if (chan === undefined) return [];

  try {
    const res = await fetch(`https://api.radioparadise.com/api/schedule?chan=${chan}`, {
      mode: 'cors',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as RpScheduleResponse;
    const entries: ScheduleEntry[] = [];
    if (data.current_show?.name) {
      entries.push({
        id: 'current',
        time: data.current_show.time_str ?? 'On air',
        title: data.current_show.name,
        dj: null,
        description: data.current_show.description ?? null,
      });
    }
    (data.schedule ?? []).slice(0, 4).forEach((show, idx) => {
      if (!show.name) return;
      entries.push({
        id: `upcoming-${idx}`,
        time: show.time_str ?? '—',
        title: show.name,
        dj: null,
        description: show.description ?? null,
      });
    });
    return entries;
  } catch {
    return [];
  }
}

export function useStationSchedule(station: Station | null): {
  entries: ScheduleEntry[];
  loading: boolean;
  unavailable: boolean;
} {
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [unavailable, setUnavailable] = useState<boolean>(false);

  useEffect(() => {
    if (!station) {
      setEntries([]);
      setLoading(false);
      setUnavailable(false);
      return;
    }
    if (station.source !== 'somafm' && station.source !== 'rp') {
      setEntries([]);
      setLoading(false);
      setUnavailable(true);
      return;
    }
    setUnavailable(false);

    let cancelled = false;
    const fetcher = station.source === 'somafm' ? fetchSomaFmSchedule : fetchRpSchedule;

    const load = async (force = false): Promise<void> => {
      const cached = cache.get(station.id);
      if (!force && cached && Date.now() - cached.fetchedAt < TTL_MS) {
        if (!cancelled) {
          setEntries(cached.entries);
          setLoading(false);
        }
        return;
      }
      if (!cancelled) setLoading(true);
      const result = await fetcher(station);
      if (cancelled) return;
      cache.set(station.id, { fetchedAt: Date.now(), entries: result });
      setEntries(result);
      setLoading(false);
      if (result.length === 0) setUnavailable(true);
    };

    void load(false);
    // Auto-refresh every 5 minutes while the consumer is mounted.
    const intervalId = window.setInterval(() => void load(true), TTL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [station]);

  return { entries, loading, unavailable };
}
