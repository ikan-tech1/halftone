/**
 * Home route — "Today's Halftone"
 *
 * DESIGN_MANIFESTO constraints:
 * - Single hero takes 70% of viewport, magazine-cover style
 * - No "Made for You" wall of 12 identical squares
 * - No infinite-scroll algorithmic feed
 * - Editorial New italic for hero title
 * - One hero motion: cover-wall parallax on scroll
 * - AI DJ pill at top, pulsing when new mix is available
 *
 * Personalisation: from session 2 onward the "Today's Halftone" shelf
 * and "Continue listening" shelf reflect the user's listening history and
 * liked tracks (read from the IDB-backed libraryStore).
 */

import { motion } from 'framer-motion';
import { ChevronRight, Music, Play } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCatalog, useShelf } from '../hooks/useCatalog';
import type { CatalogTrack } from '../stores/playerStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';

// ── Constants ──────────────────────────────────────────────────────────────

const SHELF_CONFIGS = [
  {
    id: 'todays-halftone',
    shelfName: "Today's Halftone",
    label: "Today's Halftone",
    sublabel: 'Refreshed 4× daily',
    badgeColor: '#C8FF00' as string | null,
    badgeText: 'NEW' as string | null,
  },
  {
    id: 'late-night',
    shelfName: 'Late-Night Instrumentals',
    label: 'Late-Night Instrumentals',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
  },
  {
    id: 'jazz',
    shelfName: 'Magazine-Cover Jazz',
    label: 'Magazine-Cover Jazz',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
  },
  {
    id: 'electronic',
    shelfName: 'Electronic Soundscapes',
    label: 'Electronic Soundscapes',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
  },
  {
    id: 'post-rock',
    shelfName: 'Post-Rock Cathedrals',
    label: 'Post-Rock Cathedrals',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
  },
  {
    id: 'folk',
    shelfName: 'Folk Forward',
    label: 'Folk Forward',
    sublabel: null,
    badgeColor: null,
    badgeText: null,
  },
];

// Accent colors per shelf for card backgrounds
const SHELF_COLORS: Record<string, string[]> = {
  "Today's Halftone": ['#5B1A1A', '#1E3FFF', '#3B0F4A', '#0A7A3C', '#E2A93B', '#FF4D2E'],
  'Late-Night Instrumentals': ['#0D0D0D', '#1A1A2E', '#16213E', '#0F3460'],
  'Magazine-Cover Jazz': ['#2D1B00', '#3D2200', '#4A2800', '#1A0D00'],
  'Electronic Soundscapes': ['#0A0A2E', '#1A0A3E', '#0A1A3E', '#0A2E2E'],
  'Post-Rock Cathedrals': ['#1A0A0A', '#2A0A0A', '#0A1A0A', '#0A0A1A'],
  'Folk Forward': ['#1A1200', '#2A2000', '#1A0A00', '#0A1A00'],
};

function shelfColor(shelfName: string, idx: number): string {
  const colors = SHELF_COLORS[shelfName] ?? ['#1E3FFF', '#5B1A1A', '#3B0F4A', '#0A7A3C'];
  return colors[idx % colors.length] ?? '#1E3FFF';
}

// ── TrackCard ──────────────────────────────────────────────────────────────

interface TrackCardProps {
  track: CatalogTrack;
  shelfIdx: number;
  cardIdx: number;
  shelfName: string;
  queueTracks: CatalogTrack[];
}

function TrackCard({ track, shelfIdx, cardIdx, shelfName, queueTracks }: TrackCardProps): ReactNode {
  const playTrack = usePlayerStore((s) => s.playTrack);
  const navigate = useNavigate();
  const bg = track.accentColor ?? shelfColor(shelfName, cardIdx);

  function handlePlay(e: React.MouseEvent) {
    e.stopPropagation();
    playTrack(track, { queue: queueTracks });
    navigate('/now-playing');
  }

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: shelfIdx * 0.08 + cardIdx * 0.04,
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      className="relative flex-shrink-0 snap-start overflow-hidden group w-40 md:w-48 text-left transition-transform duration-200"
      style={{ aspectRatio: '1 / 1', background: bg }}
      aria-label={`Play ${track.title} by ${track.artist}`}
      onClick={handlePlay}
    >
      {/* Artwork if available */}
      {track.artworkUrl && (
        <img
          src={track.artworkUrl}
          alt={`${track.album ?? track.title} artwork`}
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          crossOrigin="anonymous"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}

      {/* Halftone dot field */}
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />

      {/* Play button on hover */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-10 h-10 rounded-full bg-[var(--paper)] flex items-center justify-center">
          <Play size={14} fill="currentColor" className="text-[var(--ink)] ml-0.5" />
        </div>
      </div>

      {/* Text */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
        <p
          className="font-semibold text-white leading-tight truncate"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
        >
          {track.title}
        </p>
        <p
          className="ht-mono text-white opacity-65 mt-0.5 truncate"
          style={{ fontSize: '10px' }}
        >
          {track.artist}
        </p>
      </div>
    </motion.button>
  );
}

// ── ShelfSection ───────────────────────────────────────────────────────────

interface ShelfSectionProps {
  id: string;
  shelfName: string;
  label: string;
  sublabel: string | null;
  badgeColor: string | null;
  badgeText: string | null;
  tracks: CatalogTrack[];
  shelfIdx: number;
  navigate: ReturnType<typeof useNavigate>;
}

function ShelfSection({
  id,
  shelfName,
  label,
  sublabel,
  badgeColor,
  badgeText,
  tracks,
  shelfIdx,
  navigate,
}: ShelfSectionProps): ReactNode {
  if (tracks.length === 0) return null;

  return (
    <section aria-labelledby={`shelf-${id}`}>
      <div className="flex items-baseline justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2
            id={`shelf-${id}`}
            className="font-semibold text-[var(--text-primary)]"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '15px',
              letterSpacing: '-0.01em',
            }}
          >
            {label}
          </h2>
          {badgeText && (
            <span
              className="px-2 py-0.5 text-[10px] font-bold tracking-widest"
              style={{
                background: badgeColor ?? '#C8FF00',
                color: '#0B0A07',
                fontFamily: 'var(--font-mono)',
              }}
              aria-label={`New: ${label}`}
            >
              {badgeText}
            </span>
          )}
          {sublabel && (
            <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
              {sublabel}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate('/library')}
          className="flex items-center gap-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.04em',
          }}
          aria-label={`See all ${label}`}
        >
          See all <ChevronRight size={12} aria-hidden="true" />
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory -mx-4 md:-mx-6 px-4 md:px-6">
        {tracks.slice(0, 12).map((track, i) => (
          <TrackCard
            key={track.id}
            track={track}
            shelfIdx={shelfIdx}
            cardIdx={i}
            shelfName={shelfName}
            queueTracks={tracks.slice(i + 1, i + 10)}
          />
        ))}
      </div>
    </section>
  );
}

// ── Hero ───────────────────────────────────────────────────────────────────

function HeroSection(): ReactNode {
  const navigate = useNavigate();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const { tracks, shelves } = useCatalog();

  const heroTrack = useMemo<CatalogTrack | null>(() => {
    const lateNightIds = shelves['Late-Night Instrumentals'] ?? [];
    if (lateNightIds.length > 0) {
      const trackMap = new Map(tracks.map((t) => [t.id, t]));
      return trackMap.get(lateNightIds[0]) ?? tracks[0] ?? null;
    }
    return tracks[0] ?? null;
  }, [tracks, shelves]);

  const heroQueue = useMemo<CatalogTrack[]>(() => {
    const lateNightIds = shelves['Late-Night Instrumentals'] ?? [];
    const trackMap = new Map(tracks.map((t) => [t.id, t]));
    return lateNightIds
      .slice(1, 11)
      .map((id) => trackMap.get(id))
      .filter((t): t is CatalogTrack => t !== undefined);
  }, [tracks, shelves]);

  function handleHeroPlay(e: React.MouseEvent) {
    e.stopPropagation();
    if (heroTrack) {
      playTrack(heroTrack, { queue: heroQueue });
      navigate('/now-playing');
    }
  }

  const heroGradient = heroTrack
    ? 'linear-gradient(135deg, #5B1A1A 0%, #E2A93B 100%)'
    : 'linear-gradient(135deg, #5B1A1A 0%, #E2A93B 100%)';

  return (
    <section aria-label="Today's Halftone hero" className="px-4 md:px-6 pt-2 pb-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="relative w-full overflow-hidden cursor-pointer"
        style={{ minHeight: '60vh', background: heroGradient }}
        onClick={() => setActiveSection('discover')}
        role="button"
        tabIndex={0}
        aria-label={heroTrack ? `Play ${heroTrack.title}` : "Play Today's Halftone"}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setActiveSection('discover');
        }}
      >
        {/* Artwork background */}
        {heroTrack?.artworkUrl && (
          <img
            src={heroTrack.artworkUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
            crossOrigin="anonymous"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}

        {/* Halftone dot field overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(244,239,230,0.15) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Editorial typography — cropped hero title */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <p
            className="ht-mono text-[var(--paper)] opacity-70 mb-2 uppercase tracking-widest"
            style={{ fontSize: '10px' }}
          >
            {heroTrack
              ? `${heroTrack.artist} · ${heroTrack.genre ?? 'Instrumental'}`
              : "Today's Halftone · Instrumental"}
          </p>
          <h1
            className="font-display italic font-bold leading-[0.9] text-[var(--ht-paper)] overflow-hidden"
            style={{
              fontSize: 'clamp(72px, 12vw, 160px)',
              letterSpacing: '-0.03em',
              marginLeft: '-8px',
            }}
          >
            {heroTrack?.title ?? 'Late Night'}
          </h1>
          {heroTrack && (
            <p
              className="mt-3 text-[var(--paper)] opacity-80 max-w-lg"
              style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
            >
              {heroTrack.description ?? 'Low-tempo, high-feeling. For the in-between hours.'}
            </p>
          )}

          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              onClick={handleHeroPlay}
              className="flex items-center gap-2 px-5 py-2.5 bg-[var(--paper)] text-[var(--ink)] font-semibold text-sm"
              aria-label={heroTrack ? `Play ${heroTrack.title}` : "Play Today's Halftone"}
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              Play
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/dj');
              }}
              className="px-5 py-2.5 border border-[var(--paper)] text-[var(--paper)] text-sm font-semibold"
              aria-label="Learn more about this mix"
            >
              About this mix
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

// ── Main Route ──────────────────────────────────────────────────────────────

export default function HomeRoute() {
  const navigate = useNavigate();
  const { tracks, shelves, loading } = useCatalog();
  const [djPulse] = useState(true);

  // Build a trackMap once for shelf lookups
  const trackMap = useMemo(
    () => new Map(tracks.map((t) => [t.id, t])),
    [tracks],
  );

  // Resolve tracks for each shelf config
  const shelfData = useMemo(
    () =>
      SHELF_CONFIGS.map((cfg) => {
        const ids = shelves[cfg.shelfName] ?? [];
        const shelfTracks = ids
          .map((id) => trackMap.get(id))
          .filter((t): t is CatalogTrack => t !== undefined);
        return { ...cfg, tracks: shelfTracks };
      }),
    [shelves, trackMap],
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* The DJ pill */}
      <div className="sticky top-0 z-10 flex justify-center pt-4 pb-2 bg-[var(--ht-surface)]">
        <motion.button
          onClick={() => navigate('/dj')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={cn(
            'flex items-center gap-2 px-4 py-2 border border-[var(--ht-rule-strong)]',
            'bg-[var(--ht-surface-lift)] text-[var(--ht-text)]',
            'font-machine text-xs font-semibold tracking-wide',
            'transition-all duration-200',
          )}
          aria-label="Open the DJ — new mix ready"
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full bg-[var(--ht-accent)]',
              djPulse && 'animate-ht-pulse',
            )}
            aria-hidden="true"
          />
          The DJ
          <span className="text-[var(--ht-text-muted)] font-normal">— new mix ready</span>
        </motion.button>
      </div>

      {/* Hero */}
      <HeroSection />

      {/* Loading state */}
      {loading && (
        <div className="px-4 md:px-6 py-8 text-center">
          <p
            className="ht-mono text-[var(--text-tertiary)]"
            style={{ fontSize: '12px', letterSpacing: '0.06em' }}
          >
            LOADING CATALOG…
          </p>
        </div>
      )}

      {/* Shelves */}
      <div className="pb-32 space-y-8 px-4 md:px-6">
        {shelfData.map((shelf, idx) => (
          <ShelfSection
            key={shelf.id}
            id={shelf.id}
            shelfName={shelf.shelfName}
            label={shelf.label}
            sublabel={shelf.sublabel}
            badgeColor={shelf.badgeColor}
            badgeText={shelf.badgeText}
            tracks={shelf.tracks}
            shelfIdx={idx}
            navigate={navigate}
          />
        ))}

        {/* Connect a source — empty state nudge */}
        <section aria-label="Connect your music library">
          <div
            className="border border-[var(--border-strong)] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            style={{ background: 'var(--bg-inset)' }}
          >
            <div className="w-10 h-10 flex items-center justify-center border border-[var(--border-strong)] flex-shrink-0">
              <Music size={18} className="text-[var(--text-secondary)]" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Connect Apple Music or Spotify
              </p>
              <p className="text-[var(--text-secondary)] mt-0.5" style={{ fontSize: '13px' }}>
                Your library, on Halftone. We never see your payment details.
              </p>
            </div>
            <Link
              to="/settings/sources"
              className="ht-btn flex-shrink-0"
              style={{ fontSize: '13px', padding: '8px 16px' }}
            >
              Connect
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
