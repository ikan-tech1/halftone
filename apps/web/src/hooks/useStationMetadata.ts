import type { Station } from '@halftone/state';
import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';

const POLL_INTERVAL_MS = 30_000;

const RP_CHAN_BY_ID: Record<string, number> = {
  rpmain: 0,
  rpmellow: 1,
  rprock: 2,
};

interface RemoteMeta {
  title: string | null;
  artist: string | null;
}

async function fetchSomaFmMeta(stationId: string): Promise<RemoteMeta | null> {
  try {
    const res = await fetch(`https://somafm.com/songs/${stationId}.json`, {
      mode: 'cors',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { songs?: Array<{ title?: string; artist?: string }> };
    const current = data.songs?.[0];
    if (!current) return null;
    return {
      title: current.title?.trim() || null,
      artist: current.artist?.trim() || null,
    };
  } catch {
    return null;
  }
}

async function fetchRadioParadiseMeta(channel: number): Promise<RemoteMeta | null> {
  try {
    const res = await fetch(`https://api.radioparadise.com/api/now_playing?chan=${channel}`, {
      mode: 'cors',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; artist?: string };
    return {
      title: data.title?.trim() || null,
      artist: data.artist?.trim() || null,
    };
  } catch {
    return null;
  }
}

async function fetchMetadata(station: Station): Promise<RemoteMeta | null> {
  if (station.source === 'somafm') return fetchSomaFmMeta(station.id);
  if (station.source === 'rp') {
    const channel = RP_CHAN_BY_ID[station.id];
    if (channel !== undefined) return fetchRadioParadiseMeta(channel);
  }
  return null;
}

export function useStationMetadata(): void {
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const setNowPlaying = usePlayerStore((s) => s.setNowPlaying);

  useEffect(() => {
    if (!station) {
      setNowPlaying(null);
      return;
    }

    let cancelled = false;

    const update = async (): Promise<void> => {
      const meta = await fetchMetadata(station);
      if (cancelled) return;
      if (meta && (meta.title || meta.artist)) {
        setNowPlaying({
          title: meta.title,
          artist: meta.artist,
          fetchedAt: Date.now(),
        });
      } else {
        setNowPlaying(null);
      }
    };

    void update();
    const interval = window.setInterval(() => {
      if (isPlaying) void update();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [station, isPlaying, setNowPlaying]);
}
