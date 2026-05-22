/**
 * RecentTab — listening history grouped by day with magazine-style headers.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Each day group leads with a display-italic date header ("TODAY", "YESTERDAY",
 * "MON 12 MAR"), then a track list using the same row design as Liked. Groups
 * with > MAX_PER_GROUP rows collapse a "Show more" button at the bottom.
 */

import { motion } from 'framer-motion';
import { Clock, Music, Play } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { formatDuration, formatRelativeTime } from '../../utils/formatTime';

const MAX_PER_GROUP = 50;

interface HistoryRow {
  trackId: string;
  stationName: string;
  timestamp: number;
  accentColor?: string;
  artworkUrl?: string;
  artist?: string;
  duration?: number;
  title: string;
}

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

interface RowProps {
  entry: HistoryRow;
  index: number;
}

function Row({ entry, index }: RowProps): ReactNode {
  const [hovered, setHovered] = useState(false);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const navigate = useNavigate();
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  function handlePlay(): void {
    const track = tracksCache.get(entry.trackId);
    if (!track?.sources[0]?.uri) return;
    const catalogTrack: CatalogTrack = {
      id: track.id,
      iaIdentifier: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      genre: track.genre ?? '',
      durationMs: track.durationMs,
      streamUrl: track.sources[0].uri,
      artworkUrl: track.artworkUrl ?? '',
      accentColor: track.accentColor,
    };
    playTrack(catalogTrack);
    navigate('/now-playing');
  }

  return (
    <motion.li
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.008, 0.24), duration: 0.22 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`recent-row-${entry.trackId}-${entry.timestamp}`}
    >
      <div
        className="grid items-center gap-4 px-3 sm:px-4 py-2 transition-colors"
        style={{
          gridTemplateColumns: '40px 1fr 96px 64px',
          background: hovered ? 'var(--ht-surface-sunk)' : 'transparent',
        }}
      >
        <button
          type="button"
          aria-label={`Play ${entry.title}`}
          onClick={handlePlay}
          className="relative overflow-hidden focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-1"
          style={{ width: 40, height: 40 }}
        >
          {entry.artworkUrl ? (
            <img
              src={entry.artworkUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: entry.accentColor ?? 'var(--ht-surface-sunk)',
                color: 'var(--ht-paper)',
              }}
            >
              <Music size={14} aria-hidden="true" />
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: 'rgba(11,10,7,0.55)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity var(--ht-dur-micro) var(--ht-ease-poster)',
            }}
          >
            <Play size={14} fill="currentColor" style={{ color: 'var(--ht-paper)' }} />
          </span>
        </button>

        <div className="min-w-0">
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: '16px',
              lineHeight: 1.2,
              color: 'var(--ht-text)',
            }}
          >
            {entry.title}
          </p>
          {entry.artist && (
            <p
              className="truncate mt-0.5"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.08em',
                color: 'var(--ht-text-muted)',
              }}
            >
              {entry.artist}
            </p>
          )}
        </div>

        <span
          className="justify-self-end tabular-nums uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.08em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {formatRelativeTime(entry.timestamp)}
        </span>

        <span
          className="justify-self-end tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {entry.duration ? formatDuration(entry.duration) : '—'}
        </span>
      </div>
    </motion.li>
  );
}

function EmptyRecent(): ReactNode {
  return (
    <div
      className="relative mx-auto px-4 sm:px-6 md:px-8 pb-24"
      data-testid="recent-empty"
      style={{ maxWidth: '1100px' }}
    >
      <div className="grid items-end gap-6 sm:gap-10 grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7">
          <p
            className="uppercase mb-4 inline-flex items-center gap-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              color: 'var(--ht-caption)',
            }}
          >
            <Clock size={12} aria-hidden="true" />
            Quiet so far
          </p>
          <h2
            className="tracking-[-0.02em]"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(34px, 5vw, 64px)',
              lineHeight: 0.98,
              color: 'var(--ht-text)',
            }}
          >
            No listening history yet. <br />
            Play something.
          </h2>
          <p
            className="mt-5 max-w-lg"
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: '16px',
              lineHeight: 1.55,
              color: 'var(--ht-text-muted)',
            }}
          >
            Press play on anything and it lands here, grouped by day. We don&rsquo;t recommend based
            on it — we just keep an honest log.
          </p>
        </div>

        {/* Decorative chronograph dial */}
        <div
          aria-hidden="true"
          className="hidden md:block md:col-span-5"
          style={{
            position: 'relative',
            aspectRatio: '4 / 3',
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule)',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 200 150"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
            role="presentation"
          >
            <defs>
              <pattern
                id="clock-dots"
                x="0"
                y="0"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3" cy="3" r="0.9" fill="var(--ht-ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="200" height="150" fill="url(#clock-dots)" />
            <circle
              cx="100"
              cy="75"
              r="48"
              fill="none"
              stroke="var(--ht-ink)"
              strokeWidth="2"
              opacity="0.65"
            />
            <line
              x1="100"
              y1="75"
              x2="100"
              y2="35"
              stroke="var(--ht-risograph-orange)"
              strokeWidth="3"
            />
            <line x1="100" y1="75" x2="128" y2="80" stroke="var(--ht-ink)" strokeWidth="3" />
            <circle cx="100" cy="75" r="4" fill="var(--ht-ink)" />
          </svg>
        </div>
      </div>

      <footer
        className="mt-16 sm:mt-20 pt-6 border-t flex items-center justify-between flex-wrap gap-4"
        style={{ borderColor: 'var(--ht-rule)' }}
        aria-hidden="true"
      >
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Halftone Library · Recent
        </p>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Grouped by day
        </p>
      </footer>
    </div>
  );
}

interface DayGroupProps {
  label: string;
  entries: HistoryRow[];
  initialOffset: number;
}

function DayGroup({ label, entries, initialOffset }: DayGroupProps): ReactNode {
  const [showAll, setShowAll] = useState(entries.length <= MAX_PER_GROUP);
  const visible = showAll ? entries : entries.slice(0, MAX_PER_GROUP);

  return (
    <section
      aria-label={`${label} listening`}
      data-testid={`history-day-${label.replace(/\s+/g, '-')}`}
      className="mb-10"
    >
      <div
        className="flex items-baseline justify-between mb-3 pb-2 border-b"
        style={{ borderColor: 'var(--ht-rule)' }}
      >
        <h3
          className="leading-tight tracking-[-0.02em] uppercase"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(22px, 3vw, 32px)',
            color: 'var(--ht-text)',
          }}
        >
          {label}
        </h3>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {entries.length} {entries.length === 1 ? 'play' : 'plays'}
        </p>
      </div>
      <ul className="divide-y" style={{ borderColor: 'var(--ht-rule)' }}>
        {visible.map((entry, i) => (
          <Row
            key={`${entry.trackId}-${entry.timestamp}-${i}`}
            entry={entry}
            index={initialOffset + i}
          />
        ))}
      </ul>
      {!showAll && (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="uppercase px-3 py-1.5 transition-colors"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.14em',
              color: 'var(--ht-accent)',
              border: '1px solid var(--ht-rule-strong)',
            }}
          >
            Show {entries.length - MAX_PER_GROUP} more
          </button>
        </div>
      )}
    </section>
  );
}

export function RecentTab(): ReactNode {
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  const grouped = useMemo<Array<{ label: string; entries: HistoryRow[] }>>(() => {
    const groups = new Map<string, { label: string; entries: HistoryRow[] }>();
    for (const entry of recentlyPlayed) {
      const key = dayKey(entry.timestamp);
      const cachedTrack = tracksCache.get(entry.stationId);
      const row: HistoryRow = {
        trackId: entry.stationId,
        stationName: entry.stationName,
        timestamp: entry.timestamp,
        accentColor: entry.color,
        artworkUrl: cachedTrack?.artworkUrl,
        artist: cachedTrack?.artist,
        duration: entry.duration,
        title: cachedTrack?.title ?? entry.stationName,
      };
      const existing = groups.get(key);
      if (existing) {
        existing.entries.push(row);
      } else {
        groups.set(key, { label: dayLabel(entry.timestamp), entries: [row] });
      }
    }
    return Array.from(groups.values());
  }, [recentlyPlayed, tracksCache]);

  if (grouped.length === 0) {
    return (
      <div role="tabpanel" aria-label="Recent">
        <EmptyRecent />
      </div>
    );
  }

  let offset = 0;
  return (
    <div role="tabpanel" aria-label="Recent" className="px-4 sm:px-6 md:px-8 pb-32">
      <div className="flex items-baseline justify-between mb-5 flex-wrap gap-3">
        <h2
          className="leading-tight tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(28px, 4vw, 48px)',
            color: 'var(--ht-text)',
          }}
        >
          Recent
        </h2>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {recentlyPlayed.length.toLocaleString()} plays · grouped by day
        </p>
      </div>
      {grouped.map((group) => {
        const node = (
          <DayGroup
            key={group.label + group.entries[0]?.timestamp}
            label={group.label}
            entries={group.entries}
            initialOffset={offset}
          />
        );
        offset += group.entries.length;
        return node;
      })}
    </div>
  );
}
