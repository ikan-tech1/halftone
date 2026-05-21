/**
 * Search route — unified catalog search + federated live search.
 *
 * DESIGN_MANIFESTO:
 * - Bold source badges (ARCHIVE / FMA / LIVE) — risograph chip style
 * - Result list flies in with 40ms stagger
 * - Source filter pill row at top
 * - No dead-end empty states — always show catalog fallback
 *
 * Wedge: federated live search hits IA, FMA, and etree in parallel.
 * Any result row is immediately playable via playTrack().
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Pause, Play, Radio, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog';
import { type YouTubeHit, useYouTubeSearch } from '../hooks/useYouTubeSearch';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';
import {
  type SearchHit,
  type SearchSource,
  useFederatedSearch,
} from '../utils/use-federated-search';

/** Convert a YouTube search hit to a CatalogTrack for the player. */
function ytHitToTrack(hit: YouTubeHit): CatalogTrack {
  return {
    id: `yt-${hit.videoId}`,
    iaIdentifier: hit.videoId,
    title: hit.title,
    artist: hit.channel,
    album: '',
    genre: 'YouTube',
    durationMs: hit.durationSec * 1000,
    streamUrl: '',
    artworkUrl: hit.thumbnailUrl,
    source: 'youtube',
    youtubeVideoId: hit.videoId,
  };
}

// ---------------------------------------------------------------------------
// Genre browse data
// ---------------------------------------------------------------------------

const GENRE_BROWSE = [
  { id: 'grateful dead', label: 'Grateful Dead', color: '#3B0F4A' },
  { id: 'jazz', label: 'Jazz', color: '#E2A93B' },
  { id: 'ambient', label: 'Ambient', color: '#1E3FFF' },
  { id: 'folk', label: 'Folk', color: '#5B1A1A' },
  { id: 'electronic', label: 'Electronic', color: '#FF4D2E' },
  { id: 'classical', label: 'Classical', color: '#1a3a1a' },
  { id: 'post-rock', label: 'Post-rock', color: '#0B0A07' },
  { id: 'lofi', label: 'Lo-fi', color: '#2d2560' },
];

// ---------------------------------------------------------------------------
// Source metadata
// ---------------------------------------------------------------------------

const SOURCE_META: Record<
  SearchSource,
  { label: string; badge: string; color: string; filterLabel: string }
> = {
  archive: {
    label: 'Internet Archive',
    badge: 'ARCHIVE',
    color: 'var(--cobalt)',
    filterLabel: 'Archive',
  },
  fma: {
    label: 'Free Music Archive',
    badge: 'FMA',
    color: '#2a7a2a',
    filterLabel: 'FMA',
  },
  etree: {
    label: 'Live Recording',
    badge: 'LIVE',
    color: '#b34000',
    filterLabel: 'Live',
  },
  local: {
    label: 'Your Library',
    badge: 'LOCAL',
    color: 'var(--text-secondary)',
    filterLabel: 'Library',
  },
  radio: {
    label: 'Radio',
    badge: 'RADIO',
    color: 'var(--risograph-orange)',
    filterLabel: 'Radio',
  },
};

type SourceFilter = 'all' | SearchSource;

const SOURCE_FILTERS: SourceFilter[] = ['all', 'archive', 'fma', 'etree'];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert a SearchHit into a CatalogTrack for playback via playerStore. */
function hitToTrack(hit: SearchHit): CatalogTrack {
  return {
    id: hit.id,
    iaIdentifier: hit.id.split(':')[1] ?? hit.id,
    title: hit.title,
    artist: hit.artist,
    album: hit.album ?? '',
    genre:
      hit.source === 'etree'
        ? 'Live Recording'
        : hit.source === 'fma'
          ? 'Free Music Archive'
          : 'Internet Archive',
    durationMs: hit.durationMs ?? 0,
    streamUrl: hit.streamUrl,
    artworkUrl: hit.artworkUrl ?? '',
    year: hit.year,
    license: hit.license,
  };
}

function formatDuration(ms?: number): string {
  if (!ms || ms < 1000) return '';
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function SearchRoute() {
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut — '/' focuses search from anywhere
  useEffect(() => {
    const handler = () => inputRef.current?.focus();
    window.addEventListener('halftone:focus-search', handler);
    return () => window.removeEventListener('halftone:focus-search', handler);
  }, []);

  // Catalog-based local search — always available, instant
  const catalog = useCatalog(query);

  function handlePlayCatalogTrack(track: CatalogTrack, allTracks: CatalogTrack[]) {
    const queue = allTracks.filter((t) => t.id !== track.id).slice(0, 50);
    playTrack(track, { queue });
    navigate('/now-playing');
  }

  // YouTube fallback — reads toggle from localStorage
  const ytEnabled = useMemo(() => {
    try {
      const stored = localStorage.getItem('halftone-yt-fallback');
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  }, []);

  const yt = useYouTubeSearch(query, ytEnabled);

  function handlePlayYouTubeHit(hit: YouTubeHit, allHits: YouTubeHit[]) {
    const track = ytHitToTrack(hit);
    const queue = allHits
      .filter((h) => h.videoId !== hit.videoId)
      .map(ytHitToTrack)
      .slice(0, 20);
    playTrack(track, { queue });
    navigate('/now-playing');
  }

  // Federated live search — hits IA + FMA + etree in parallel
  const fed = useFederatedSearch(query, {
    limit: 30,
    debounceMs: 350,
    source: sourceFilter === 'all' ? 'all' : sourceFilter,
  });

  // Filter fed results by active source (client-side if 'all' was queried)
  const fedResults = useMemo<SearchHit[]>(() => {
    if (sourceFilter === 'all') return fed.results;
    return fed.results.filter((r) => r.source === sourceFilter);
  }, [fed.results, sourceFilter]);

  // Total hits across sources for tab display
  const totalSourceHits = useMemo(
    () => Object.values(fed.sources).reduce((a, b) => a + b, 0),
    [fed.sources],
  );

  function handlePlayHit(hit: SearchHit, allHits: SearchHit[]) {
    const track = hitToTrack(hit);
    const queue = allHits
      .filter((h) => h.id !== hit.id)
      .map(hitToTrack)
      .slice(0, 30);
    playTrack(track, { queue });
    navigate('/now-playing');
  }

  const hasQuery = query.trim().length > 0;
  const showFedResults = hasQuery && (fed.loading || fedResults.length > 0 || fed.error !== null);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Sticky search bar + controls */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] border-b border-[var(--border)] px-4 md:px-6 py-4">
        {/* Input */}
        <div className="relative max-w-2xl">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search — try 'grateful dead', 'ambient', 'bach', 'kexp'…"
            className={cn(
              'w-full pl-9 pr-10 py-3',
              'bg-[var(--bg-inset)] border border-[var(--border-strong)]',
              'text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'focus:outline-none focus:border-[var(--cobalt)]',
              'transition-colors',
            )}
            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
            aria-label="Search music catalog"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="absolute right-10 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              pushToast({
                message: 'Voice search coming soon',
                description: 'Hum-to-search will be available in the next release.',
                tone: 'info',
              });
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--risograph-orange)] transition-colors p-1"
            aria-label="Hum to search"
          >
            <Mic size={14} aria-hidden="true" />
          </button>
        </div>

        {/* Live search status */}
        {hasQuery && (
          <p
            className="ht-mono text-[var(--text-tertiary)] mt-2"
            style={{ fontSize: '11px', letterSpacing: '0.04em' }}
            aria-live="polite"
          >
            {fed.loading
              ? 'Searching Archive · FMA · Live recordings…'
              : fed.error
                ? `Search error: ${fed.error}`
                : totalSourceHits > 0
                  ? `${totalSourceHits} live results · ${fed.latencyMs}ms${fed.timedOut?.length ? ` · ${fed.timedOut.join(', ')} timed out` : ''}`
                  : fed.results.length === 0 && !fed.loading
                    ? 'No live results — try a different term'
                    : ''}
          </p>
        )}

        {/* Source filter pills */}
        {hasQuery && (
          <div
            className="flex gap-2 mt-3 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Filter by source"
          >
            {SOURCE_FILTERS.map((src) => {
              const count =
                src === 'all' ? totalSourceHits : (fed.sources[src as SearchSource] ?? 0);
              const meta = src === 'all' ? null : SOURCE_META[src as SearchSource];
              return (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={sourceFilter === src}
                  onClick={() => setSourceFilter(src)}
                  className={cn(
                    'flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1 border text-xs font-medium transition-colors',
                    sourceFilter === src
                      ? 'bg-[var(--text-primary)] text-[var(--bg)] border-[var(--text-primary)]'
                      : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-strong)] hover:border-[var(--text-secondary)]',
                  )}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  {meta && (
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: sourceFilter === src ? 'var(--bg)' : meta.color }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{src === 'all' ? 'All' : (meta?.filterLabel ?? src)}</span>
                  {count > 0 && (
                    <span
                      style={{
                        opacity: 0.6,
                        fontSize: '10px',
                      }}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-4 md:px-6 py-6">
        {/* Browse by genre — only when no query */}
        {!hasQuery && (
          <section aria-label="Browse by genre">
            <h2
              className="font-semibold text-[var(--text-primary)] mb-4"
              style={{ fontFamily: 'var(--font-body)', fontSize: '15px', letterSpacing: '-0.01em' }}
            >
              Browse
            </h2>
            <div className="hidden md:grid md:grid-cols-12 md:grid-rows-2 gap-2">
              {GENRE_BROWSE.map((genre, i) => {
                const layout = [
                  'md:col-span-6 md:row-span-2',
                  'md:col-span-3 md:row-span-2',
                  'md:col-span-3 md:row-span-2',
                ];
                const span = layout[i] ?? '';
                const heroSize = i === 0 ? 32 : i < 3 ? 24 : 18;
                return (
                  <motion.button
                    key={genre.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.38, ease: [0.16, 1.04, 0.32, 1.02] }}
                    className={`relative overflow-hidden text-left p-4 hover:opacity-90 transition-opacity ${span}`}
                    style={{ background: genre.color, minHeight: i === 0 ? 220 : 100 }}
                    aria-label={`Browse ${genre.label}`}
                    onClick={() => setQuery(genre.label)}
                  >
                    <div
                      className="absolute inset-0"
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                        backgroundSize: i === 0 ? '22px 22px' : '14px 14px',
                      }}
                    />
                    <span
                      className="relative italic block text-[var(--paper)]"
                      style={{
                        fontFamily:
                          'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                        fontSize: `${heroSize}px`,
                        lineHeight: 0.95,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {genre.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <ul className="md:hidden divide-y" style={{ borderColor: 'var(--ht-border)' }}>
              {GENRE_BROWSE.map((genre, i) => (
                <motion.li
                  key={genre.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.32, ease: [0.16, 1.04, 0.32, 1.02] }}
                >
                  <button
                    type="button"
                    className="w-full flex items-baseline gap-3 py-3.5 text-left hover:opacity-80 transition-opacity"
                    aria-label={`Browse ${genre.label}`}
                    onClick={() => setQuery(genre.label)}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block flex-shrink-0"
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: genre.color,
                        marginTop: 6,
                      }}
                    />
                    <span
                      className="italic text-[var(--text-primary)]"
                      style={{
                        fontFamily:
                          'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                        fontSize: '26px',
                        lineHeight: 1.05,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {genre.label}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
        )}

        {/* Catalog local search results */}
        {hasQuery && (
          <section aria-label="Local catalog results" className="mb-8">
            {catalog.loading && <SkeletonRows count={3} />}

            {!catalog.loading && catalog.tracks.length > 0 && (
              <>
                <SectionHeader
                  label={`${Math.min(catalog.tracks.length, 40)} local · Internet Archive CC`}
                  badge="LOCAL CATALOG"
                  badgeColor="var(--text-tertiary)"
                />
                <ul className="divide-y divide-[var(--border)]">
                  {catalog.tracks.slice(0, 40).map((track, i) => {
                    const isActive = currentTrack?.id === track.id;
                    return (
                      <TrackRow
                        key={track.id}
                        index={i}
                        title={track.title}
                        artist={track.artist}
                        album={track.album}
                        artworkUrl={track.artworkUrl}
                        duration={formatDuration(track.durationMs)}
                        isActive={isActive}
                        isPlaying={isActive && isPlaying}
                        badge={null}
                        badgeColor=""
                        onPlay={() => handlePlayCatalogTrack(track, catalog.tracks)}
                      />
                    );
                  })}
                </ul>
              </>
            )}

            {!catalog.loading && hasQuery && catalog.tracks.length === 0 && (
              <p className="ht-mono text-[var(--text-tertiary)] mt-2" style={{ fontSize: '12px' }}>
                No local catalog matches — see live results below
              </p>
            )}
          </section>
        )}

        {/* YouTube fallback results */}
        {hasQuery && ytEnabled && (
          <section aria-label="YouTube results" className="mb-8">
            <div className="flex items-center gap-2 mb-3 mt-1">
              <span
                className="ht-mono px-1.5 py-0.5 border"
                style={{
                  fontSize: '9px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#FF4444',
                  borderColor: '#FF444440',
                }}
              >
                YT
              </span>
              <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                {yt.loading
                  ? 'Searching YouTube…'
                  : yt.hits.length > 0
                    ? `${yt.hits.length} results · From YouTube (audio only)`
                    : yt.error
                      ? `YouTube unavailable — ${yt.error}`
                      : 'No YouTube results'}
                {yt.source === 'invidious' && ' · via Invidious'}
              </p>
            </div>

            {yt.loading && <SkeletonRows count={3} />}

            {!yt.loading && yt.hits.length > 0 && (
              <ul className="divide-y divide-[var(--border)]">
                {yt.hits.map((hit, i) => {
                  const trackId = `yt-${hit.videoId}`;
                  const isActive = currentTrack?.id === trackId;
                  const duration =
                    hit.durationSec > 0
                      ? `${Math.floor(hit.durationSec / 60)}:${String(hit.durationSec % 60).padStart(2, '0')}`
                      : '';
                  return (
                    <TrackRow
                      key={hit.videoId}
                      index={i}
                      title={hit.title}
                      artist={hit.channel}
                      artworkUrl={hit.thumbnailUrl}
                      duration={duration}
                      isActive={isActive}
                      isPlaying={isActive && isPlaying}
                      badge="YT"
                      badgeColor="#FF4444"
                      onPlay={() => handlePlayYouTubeHit(hit, yt.hits)}
                    />
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* Federated live search results */}
        <AnimatePresence mode="wait">
          {showFedResults && fed.loading && (
            <motion.div
              key="fed-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <SkeletonRows count={5} />
            </motion.div>
          )}

          {!fed.loading && fedResults.length > 0 && (
            <motion.section
              key={`fed-results-${sourceFilter}`}
              aria-label="Live search results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <SectionHeader
                label={`${fedResults.length} live results from ${
                  sourceFilter === 'all'
                    ? 'Archive + FMA + Live'
                    : (SOURCE_META[sourceFilter as SearchSource]?.label ?? sourceFilter)
                }`}
                badge="LIVE"
                badgeColor="var(--risograph-orange)"
              />
              <ul className="divide-y divide-[var(--border)]">
                {fedResults.map((hit, i) => {
                  const meta = SOURCE_META[hit.source];
                  const isActive = currentTrack?.id === hit.id;
                  return (
                    <TrackRow
                      key={hit.id}
                      index={i}
                      title={hit.title}
                      artist={hit.artist}
                      album={hit.album}
                      artworkUrl={hit.artworkUrl}
                      duration={formatDuration(hit.durationMs)}
                      isActive={isActive}
                      isPlaying={isActive && isPlaying}
                      badge={meta?.badge ?? null}
                      badgeColor={meta?.color ?? 'var(--text-tertiary)'}
                      onPlay={() => handlePlayHit(hit, fedResults)}
                    />
                  );
                })}
              </ul>
            </motion.section>
          )}

          {!fed.loading &&
            hasQuery &&
            fedResults.length === 0 &&
            catalog.tracks.length === 0 &&
            !fed.error && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center pt-16"
              >
                <p
                  className="ht-display font-bold text-[var(--text-tertiary)]"
                  style={{ fontSize: '18px' }}
                >
                  Nothing found for &ldquo;{query}&rdquo;
                </p>
                <p
                  className="text-[var(--text-tertiary)] mt-2"
                  style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
                >
                  Try an artist name, genre, or &ldquo;grateful dead 1977&rdquo;
                </p>
              </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SectionHeader({
  label,
  badge,
  badgeColor,
}: {
  label: string;
  badge: string;
  badgeColor: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-3 mt-1">
      <span
        className="ht-mono px-1.5 py-0.5 border"
        style={{
          fontSize: '9px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: badgeColor,
          borderColor: badgeColor,
        }}
      >
        {badge}
      </span>
      <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
        {label}
      </p>
    </div>
  );
}

interface TrackRowProps {
  index: number;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  duration: string;
  isActive: boolean;
  isPlaying: boolean;
  badge: string | null;
  badgeColor: string;
  onPlay: () => void;
}

function TrackRow({
  index,
  title,
  artist,
  album,
  artworkUrl,
  duration,
  isActive,
  isPlaying,
  badge,
  badgeColor,
  onPlay,
}: TrackRowProps) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.025, 0.5),
        duration: 0.28,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
    >
      <button
        type="button"
        onClick={onPlay}
        className={cn(
          'w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors text-left -mx-2 px-2 group',
          isActive && 'bg-[var(--bg-inset)]',
        )}
        aria-label={`Play ${title} by ${artist}`}
        data-track-id={`${artist}--${title}`}
      >
        {/* Artwork / fallback */}
        <div
          className="w-10 h-10 flex-shrink-0 relative overflow-hidden bg-[var(--bg-inset)]"
          aria-hidden="true"
        >
          {artworkUrl ? (
            <img
              src={artworkUrl}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.opacity = '0';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {badge === 'LIVE' ? (
                <Radio size={14} className="text-[var(--text-tertiary)]" />
              ) : (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  {index + 1}
                </span>
              )}
            </div>
          )}
          {/* Play overlay */}
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity',
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
            )}
          >
            {isActive && isPlaying ? (
              <Pause size={12} fill="white" className="text-white" />
            ) : (
              <Play size={12} fill="white" className="text-white ml-0.5" />
            )}
          </div>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'truncate font-medium',
              isActive ? 'text-[var(--risograph-orange)]' : 'text-[var(--text-primary)]',
            )}
            style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
          >
            {title}
          </p>
          <p
            className="ht-mono text-[var(--text-tertiary)] mt-0.5 truncate"
            style={{ fontSize: '11px' }}
          >
            {artist}
            {album && album !== title ? ` · ${album}` : ''}
          </p>
        </div>

        {/* Right side: badge + duration */}
        <div className="flex-shrink-0 flex items-center gap-2">
          {badge && (
            <span
              className="ht-mono px-1 border hidden sm:inline-block"
              style={{
                fontSize: '9px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: badgeColor,
                borderColor: badgeColor,
              }}
            >
              {badge}
            </span>
          )}
          {duration && (
            <span
              className="ht-mono text-[var(--text-tertiary)] hidden sm:block"
              style={{ fontSize: '10px' }}
            >
              {duration}
            </span>
          )}
        </div>
      </button>
    </motion.li>
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <div className="space-y-3 mt-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          <div className="ht-skeleton w-10 h-10 flex-shrink-0" style={{ height: '40px' }} />
          <div className="flex-1 space-y-2">
            <div className="ht-skeleton h-3 w-48" style={{ height: '12px' }} />
            <div className="ht-skeleton h-3 w-32" style={{ height: '12px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
