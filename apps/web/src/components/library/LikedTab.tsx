/**
 * LikedTab — virtualized track list of everything the user has liked.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Renders in pages (PAGE_SIZE rows at a time) to keep large libraries snappy
 * without adding a virtualization dependency. Filter chips narrow by source,
 * decade, and duration bucket; a sort dropdown reorders the list.
 */

import type { Track } from '@halftone/state';
import { motion } from 'framer-motion';
import { Filter, Heart, Music, Play } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/formatTime';

const PAGE_SIZE = 80;

type SortKey = 'recent' | 'title' | 'artist' | 'played';
type SourceFilter = 'all' | 'youtube' | 'archive' | 'library' | 'local';
type DecadeFilter = 'all' | '1960s' | '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';

interface LikedRowProps {
  track: Track;
  index: number;
  onUnlike: () => void;
}

function LikedRow({ track, index, onUnlike }: LikedRowProps): ReactNode {
  const [hovered, setHovered] = useState(false);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const navigate = useNavigate();

  const sourceLabel = track.sources[0]?.provider.toUpperCase() ?? 'LIBRARY';

  function handlePlay(): void {
    if (!track.sources[0]?.uri) return;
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
      transition={{ delay: Math.min(index * 0.005, 0.3), duration: 0.22 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`liked-row-${track.id}`}
      className="group"
    >
      <div
        className="grid items-center gap-4 px-3 sm:px-4 py-2 transition-colors"
        style={{
          gridTemplateColumns: '40px 1fr minmax(140px, 220px) 64px 80px 28px',
          background: hovered ? 'var(--ht-surface-sunk)' : 'transparent',
        }}
      >
        {/* Cover button */}
        <button
          type="button"
          aria-label={`Play ${track.title} by ${track.artist}`}
          onClick={handlePlay}
          className="relative overflow-hidden focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-1"
          style={{ width: 40, height: 40 }}
        >
          {track.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: track.accentColor ?? 'var(--ht-surface-sunk)',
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

        {/* Title + artist */}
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
            {track.title}
          </p>
          <p
            className="truncate mt-0.5"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--ht-text-muted)',
            }}
          >
            {track.artist || 'Unknown artist'}
          </p>
        </div>

        {/* Album */}
        <p
          className="truncate hidden sm:block"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: '13px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {track.album}
        </p>

        {/* Source badge */}
        <span
          className="uppercase justify-self-start px-1.5 py-0.5 hidden md:inline-block"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '9px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
            border: '1px solid var(--ht-rule)',
          }}
        >
          {sourceLabel}
        </span>

        {/* Duration */}
        <span
          className="justify-self-end tabular-nums"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            color: 'var(--ht-text-muted)',
          }}
        >
          {formatDuration(track.durationMs / 1000)}
        </span>

        {/* Like (always-on, filled) */}
        <button
          type="button"
          aria-label={`Unlike ${track.title}`}
          onClick={onUnlike}
          className="focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-1"
        >
          <Heart
            size={16}
            fill="currentColor"
            aria-hidden="true"
            style={{ color: 'var(--ht-like)' }}
          />
        </button>
      </div>
    </motion.li>
  );
}

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function FilterChip({ label, active, onClick }: FilterChipProps): ReactNode {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center px-3 py-1.5 transition-colors',
        'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2',
      )}
      style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: '10px',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        background: active ? 'var(--ht-ink)' : 'transparent',
        color: active ? 'var(--ht-paper)' : 'var(--ht-text-muted)',
        border: active ? '1px solid var(--ht-ink)' : '1px solid var(--ht-rule)',
      }}
    >
      {label}
    </button>
  );
}

function decadeFor(year?: number): DecadeFilter {
  if (!year || !Number.isFinite(year)) return 'all';
  if (year < 1970) return '1960s';
  if (year < 1980) return '1970s';
  if (year < 1990) return '1980s';
  if (year < 2000) return '1990s';
  if (year < 2010) return '2000s';
  if (year < 2020) return '2010s';
  return '2020s';
}

function bucketFor(durationMs: number): DurationFilter {
  const s = durationMs / 1000;
  if (s < 180) return 'short';
  if (s > 420) return 'long';
  return 'medium';
}

interface TrackWithYear extends Track {
  year?: number;
}

function sourceCategoryFor(track: Track): SourceFilter {
  const provider = track.sources[0]?.provider;
  if (provider === 'archive') return 'archive';
  if (provider === 'local') return 'local';
  if (provider === 'apple' || provider === 'subsonic' || provider === 'cc') return 'library';
  // YouTube tracks live under provider 'cc'/'archive' depending on adapter; if id starts with yt- we know.
  if (track.id.startsWith('yt-')) return 'youtube';
  return 'library';
}

function EmptyLiked(): ReactNode {
  return (
    <div
      className="relative mx-auto px-4 sm:px-6 md:px-8 pb-24"
      data-testid="liked-empty"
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
            <Heart size={12} aria-hidden="true" />
            Nothing loved yet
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
            Save a track. <br />
            Try the search.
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
            Tap the heart on anything playing and it lands here in the order you saved it. The list
            is honest, not algorithmic.
          </p>
        </div>

        {/* Decorative heart-halftone */}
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
                id="heart-dots"
                x="0"
                y="0"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3" cy="3" r="0.9" fill="var(--ht-ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="200" height="150" fill="url(#heart-dots)" />
            {/* Stylised oversized heart, riso-orange */}
            <path
              d="M100 120 L52 70 a22 22 0 0 1 32 -32 L100 56 L116 38 a22 22 0 0 1 32 32 Z"
              fill="var(--ht-hot-coral)"
              opacity="0.85"
            />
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
          Halftone Library · Liked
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
          Honest · not algorithmic
        </p>
      </footer>
    </div>
  );
}

export function LikedTab(): ReactNode {
  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const likedIds = useLibraryStore((s) => s.likedIds);
  const unlikeTrack = useLibraryStore((s) => s.unlikeTrack);

  const [sortKey, setSortKey] = useState<SortKey>('recent');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilter>('all');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [page, setPage] = useState(1);

  const likedTracks = useMemo<TrackWithYear[]>(() => {
    const list: TrackWithYear[] = [];
    for (const id of likedIds) {
      const t = tracksCache.get(id);
      if (t) list.push(t as TrackWithYear);
    }
    return list;
  }, [likedIds, tracksCache]);

  const filtered = useMemo(() => {
    const filt = likedTracks.filter((t) => {
      if (sourceFilter !== 'all' && sourceCategoryFor(t) !== sourceFilter) return false;
      if (decadeFilter !== 'all' && decadeFor(t.year) !== decadeFilter) return false;
      if (durationFilter !== 'all' && bucketFor(t.durationMs) !== durationFilter) return false;
      return true;
    });
    switch (sortKey) {
      case 'title':
        filt.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'artist':
        filt.sort((a, b) => a.artist.localeCompare(b.artist));
        break;
      case 'played':
        // We don't have per-track play count surfaced; use duration as a stable secondary sort.
        filt.sort((a, b) => b.durationMs - a.durationMs);
        break;
      default:
        // Recent — keep insertion order (newest likes first in the Set).
        filt.reverse();
        break;
    }
    return filt;
  }, [likedTracks, sourceFilter, decadeFilter, durationFilter, sortKey]);

  // Pagination — render first PAGE_SIZE * page items.
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = filtered.length > visible.length;

  if (likedTracks.length === 0) {
    return (
      <div role="tabpanel" aria-label="Liked tracks">
        <EmptyLiked />
      </div>
    );
  }

  return (
    <div role="tabpanel" aria-label="Liked tracks" className="px-4 sm:px-6 md:px-8 pb-32">
      {/* Section header */}
      <div className="flex items-baseline justify-between flex-wrap gap-3 mb-4">
        <h2
          className="leading-tight tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(28px, 4vw, 48px)',
            color: 'var(--ht-text)',
          }}
        >
          Liked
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
          {filtered.length.toLocaleString()} of {likedTracks.length.toLocaleString()}
        </p>
      </div>

      {/* Filter row + sort */}
      <div className="flex items-start gap-6 flex-wrap mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={12} aria-hidden="true" style={{ color: 'var(--ht-text-muted)' }} />
          <FilterChip
            label="All sources"
            active={sourceFilter === 'all'}
            onClick={() => setSourceFilter('all')}
          />
          <FilterChip
            label="YouTube"
            active={sourceFilter === 'youtube'}
            onClick={() => setSourceFilter('youtube')}
          />
          <FilterChip
            label="Archive"
            active={sourceFilter === 'archive'}
            onClick={() => setSourceFilter('archive')}
          />
          <FilterChip
            label="Library"
            active={sourceFilter === 'library'}
            onClick={() => setSourceFilter('library')}
          />
          <FilterChip
            label="Local"
            active={sourceFilter === 'local'}
            onClick={() => setSourceFilter('local')}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <FilterChip
            label="Any year"
            active={decadeFilter === 'all'}
            onClick={() => setDecadeFilter('all')}
          />
          {(['2020s', '2010s', '2000s', '1990s', '1980s', '1970s', '1960s'] as const).map((d) => (
            <FilterChip
              key={d}
              label={d}
              active={decadeFilter === d}
              onClick={() => setDecadeFilter(d)}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <FilterChip
            label="Any length"
            active={durationFilter === 'all'}
            onClick={() => setDurationFilter('all')}
          />
          <FilterChip
            label="< 3 min"
            active={durationFilter === 'short'}
            onClick={() => setDurationFilter('short')}
          />
          <FilterChip
            label="3 – 7 min"
            active={durationFilter === 'medium'}
            onClick={() => setDurationFilter('medium')}
          />
          <FilterChip
            label="> 7 min"
            active={durationFilter === 'long'}
            onClick={() => setDurationFilter('long')}
          />
        </div>
      </div>

      {/* Sort row */}
      <div
        className="flex items-center justify-between mb-2 py-2 border-y"
        style={{ borderColor: 'var(--ht-rule)' }}
      >
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Sort
        </p>
        <div className="flex items-center gap-3">
          {(
            [
              ['recent', 'Recently added'],
              ['artist', 'Artist A–Z'],
              ['title', 'Title A–Z'],
              ['played', 'Longest'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortKey(key)}
              className="uppercase transition-colors"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.12em',
                color: sortKey === key ? 'var(--ht-accent)' : 'var(--ht-text-muted)',
                textDecoration: sortKey === key ? 'underline' : 'none',
                textUnderlineOffset: '4px',
                textDecorationThickness: '2px',
              }}
              aria-pressed={sortKey === key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Track list */}
      {filtered.length === 0 ? (
        <p
          className="py-12 text-center"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: '20px',
            color: 'var(--ht-text-muted)',
          }}
        >
          No tracks match those filters.
        </p>
      ) : (
        <>
          <ul
            className="divide-y"
            style={{ borderColor: 'var(--ht-rule)' }}
            data-testid="liked-list"
          >
            {visible.map((track, i) => (
              <LikedRow
                key={track.id}
                track={track}
                index={i}
                onUnlike={() => unlikeTrack(track.id)}
              />
            ))}
          </ul>

          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 uppercase transition-colors"
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.14em',
                  color: 'var(--ht-accent)',
                  border: '1px solid var(--ht-rule-strong)',
                }}
              >
                Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
