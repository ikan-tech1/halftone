import type { HistoryEntry } from '@halftone/state';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { cn } from '../../utils/cn';
import { getRelativeTime } from '../../utils/relativeTime';

type Range = 'day' | 'week' | 'month';

const RANGES: Array<{
  id: Range;
  label: string;
  ms: number;
  ticks: number;
  tickLabel: (i: number) => string;
}> = [
  {
    id: 'day',
    label: 'Day',
    ms: 24 * 60 * 60 * 1000,
    ticks: 12,
    tickLabel: (i) => `${i * 2}:00`,
  },
  {
    id: 'week',
    label: 'Week',
    ms: 7 * 24 * 60 * 60 * 1000,
    ticks: 7,
    tickLabel: (i) => {
      const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
      return d.toLocaleDateString(undefined, { weekday: 'short' });
    },
  },
  {
    id: 'month',
    label: 'Month',
    ms: 30 * 24 * 60 * 60 * 1000,
    ticks: 6,
    tickLabel: (i) => {
      const d = new Date(Date.now() - (5 - i) * 5 * 24 * 60 * 60 * 1000);
      return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    },
  },
];

interface PositionedEntry {
  entry: HistoryEntry;
  xPct: number;
  yPct: number;
  color: string;
  icon: string;
}

function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ListeningTimeline() {
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const setStation = usePlayerStore((s) => s.setStation);
  const [rangeId, setRangeId] = useState<Range>('week');
  const [hovered, setHovered] = useState<HistoryEntry | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[1];

  const data = useMemo(() => {
    const start = now - range.ms;
    const stationOrder: string[] = [];
    const filtered = recentlyPlayed.filter((entry) => entry.timestamp >= start);
    for (const entry of filtered) {
      if (!stationOrder.includes(entry.stationId)) stationOrder.push(entry.stationId);
    }
    // Cap to 8 station tracks for readability
    const visibleOrder = stationOrder.slice(0, 8);
    const stationCount = Math.max(1, visibleOrder.length);

    const positioned: PositionedEntry[] = filtered
      .filter((entry) => visibleOrder.includes(entry.stationId))
      .map((entry) => {
        const xPct = ((entry.timestamp - start) / range.ms) * 100;
        const yIndex = visibleOrder.indexOf(entry.stationId);
        const yPct = ((yIndex + 0.5) / stationCount) * 100;
        return {
          entry,
          xPct,
          yPct,
          color: entry.color,
          icon: entry.icon,
        };
      });

    return { positioned, visibleOrder, stationCount, totalSessions: filtered.length };
  }, [recentlyPlayed, range, now]);

  // "On this day" — sessions from one year ago today (best-effort).
  const onThisDay = useMemo(() => {
    const today = new Date(now);
    const lastYear = new Date(today);
    lastYear.setFullYear(lastYear.getFullYear() - 1);
    const start = lastYear.getTime() - 12 * 60 * 60 * 1000;
    const end = lastYear.getTime() + 12 * 60 * 60 * 1000;
    return recentlyPlayed.filter((e) => e.timestamp >= start && e.timestamp <= end);
  }, [recentlyPlayed, now]);

  if (recentlyPlayed.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-3xl mb-3" aria-hidden="true">
          📅
        </p>
        <h3 className="font-display text-lg text-[var(--text-primary)] mb-1">No timeline yet</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Play some stations and your sessions will appear here.
        </p>
      </div>
    );
  }

  const stationById = new Map(STATIONS.map((s) => [s.id, s]));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-xs text-[var(--text-secondary)]">
          <span className="font-mono">{data.totalSessions}</span> session
          {data.totalSessions === 1 ? '' : 's'} · last {range.label.toLowerCase()}
        </p>
        <div className="flex gap-1 rounded-full p-0.5 bg-[var(--bg-surface)] border border-[var(--border-strong)]">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRangeId(r.id)}
              aria-pressed={rangeId === r.id}
              className={cn(
                'px-3 py-1 rounded-full text-[11px] font-medium transition-colors',
                rangeId === r.id
                  ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="grid grid-cols-[88px_1fr] min-h-[260px]">
          <div className="flex flex-col justify-around py-3 border-r border-[var(--border)] text-[10px] uppercase tracking-wider font-mono text-[var(--text-tertiary)]">
            {data.visibleOrder.length === 0 ? (
              <span className="px-3">No data</span>
            ) : (
              data.visibleOrder.map((id) => {
                const s = stationById.get(id);
                return (
                  <div key={id} className="px-3 flex items-center gap-1.5 truncate">
                    <span
                      className="w-4 h-4 rounded-md flex items-center justify-center text-[10px] shrink-0"
                      style={{ background: `${s?.color ?? '#444'}55` }}
                      aria-hidden="true"
                    >
                      {s?.icon ?? '?'}
                    </span>
                    <span className="truncate text-[var(--text-secondary)] normal-case">
                      {s?.name ?? id}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="relative">
            {/* X-axis tick lines */}
            {Array.from({ length: range.ticks + 1 }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-6 w-px bg-[var(--border)]"
                style={{ left: `${(i / range.ticks) * 100}%` }}
                aria-hidden="true"
              />
            ))}
            {/* X-axis labels */}
            <div className="absolute left-0 right-0 bottom-1 h-5 flex">
              {Array.from({ length: range.ticks }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 text-center font-mono text-[9px] text-[var(--text-tertiary)]"
                >
                  {range.tickLabel(i)}
                </div>
              ))}
            </div>

            {/* Dots */}
            <div className="absolute inset-0 pb-6">
              {data.positioned.map((p, i) => (
                <motion.button
                  type="button"
                  key={`${p.entry.stationId}-${p.entry.timestamp}-${i}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.005, duration: 0.2 }}
                  onMouseEnter={() => setHovered(p.entry)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => {
                    const s = stationById.get(p.entry.stationId);
                    if (s) setStation(s);
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
                  style={{
                    left: `${p.xPct}%`,
                    top: `${p.yPct}%`,
                    width: 10,
                    height: 10,
                    background: p.color,
                    boxShadow: `0 0 12px ${p.color}88`,
                  }}
                  aria-label={`Played ${stationById.get(p.entry.stationId)?.name ?? p.entry.stationId} at ${formatDate(p.entry.timestamp)}`}
                />
              ))}
            </div>

            {hovered && (
              <div
                className="absolute z-10 px-2.5 py-2 rounded-[10px] glass-surface border border-[var(--border-hover)] text-[11px] text-[var(--text-primary)] whitespace-nowrap pointer-events-none"
                style={{
                  left: `min(${((hovered.timestamp - (now - range.ms)) / range.ms) * 100}%, calc(100% - 180px))`,
                  top: '8px',
                }}
              >
                <p className="font-display font-semibold">{hovered.stationName}</p>
                <p className="text-[var(--text-tertiary)] font-mono">
                  {getRelativeTime(hovered.timestamp, now)} · {formatDate(hovered.timestamp)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {onThisDay.length > 0 && (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10px] uppercase tracking-[0.2em] font-mono text-[var(--text-tertiary)] mb-2">
            On this day · a year ago
          </p>
          <ul className="flex flex-wrap gap-2">
            {onThisDay.slice(0, 6).map((entry, i) => (
              <li key={`${entry.stationId}-${i}`}>
                <button
                  type="button"
                  onClick={() => {
                    const s = stationById.get(entry.stationId);
                    if (s) setStation(s);
                  }}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] border border-[var(--border-strong)] hover:border-[var(--border-hover)]"
                >
                  <span aria-hidden="true">{entry.icon}</span>
                  {entry.stationName}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
