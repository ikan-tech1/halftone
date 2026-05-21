import { usePrefersReducedMotion } from '@halftone/util';
import { useSwipe } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Heart, Loader2, Maximize2, Play, Plus, Radio, Share2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { shareTrack } from '../../utils/share';
import { MiniVisualizer } from '../shared/MiniVisualizer';
import { Tooltip } from '../shared/Tooltip';

const VISUALIZER_LABELS: Record<string, string> = {
  waveform: 'Waveform',
  spectrum: 'Spectrum',
  circular: 'Circular',
  particles: 'Particles',
  'webgl-galaxy': 'Galaxy',
  'webgl-tunnel': 'Tunnel',
  minimal: 'Minimal',
  off: 'Off',
};

export function NowPlaying() {
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const cycleVisualizer = usePlayerStore((s) => s.cycleVisualizer);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const swipeRootRef = useRef<HTMLDivElement | null>(null);
  const [hapticPulse, setHapticPulse] = useState<'left' | 'right' | null>(null);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [heartBurst, setHeartBurst] = useState<number>(0);
  const prefersReduced = usePrefersReducedMotion();
  // Skeleton mirrors the real buffering signal so switches feel responsive
  // without inventing a fake timer.
  const showSkeleton = isBuffering;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    // Skip on coarse pointers (touch). Mouse-only parallax.
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  const handleMouseLeave = (): void => setParallax({ x: 0, y: 0 });

  const triggerHaptic = (dir: 'left' | 'right'): void => {
    setHapticPulse(dir);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate?.(20);
      } catch {
        // ignore
      }
    }
    window.setTimeout(() => setHapticPulse(null), 350);
  };

  useSwipe(swipeRootRef, {
    onSwipeLeft: () => {
      triggerHaptic('left');
      next();
    },
    onSwipeRight: () => {
      triggerHaptic('right');
      prev();
    },
    ignoreSelector: 'button, input, a',
  });
  const isFavorite = useLibraryStore((s) => (station ? s.favorites.includes(station.id) : false));
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const addSavedSong = useLibraryStore((s) => s.addSavedSong);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const openPanel = useUIStore((s) => s.openPanel);
  const setNowPlayingExpanded = useUIStore((s) => s.setNowPlayingExpanded);

  if (!station) {
    return <EmptyState />;
  }

  const handleSaveSong = (): void => {
    addSavedSong({
      stationName: station.name,
      genre: station.genre,
      icon: station.icon,
      color: station.color,
    });
  };

  const handleHeartClick = (): void => {
    if (!isFavorite) setHeartBurst((n) => n + 1);
    toggleFavorite(station.id);
  };

  const artworkUrl = generateStationArtURL(station);

  // Stagger order: bitrate badge, then moods.
  const allBadges: Array<{ key: string; node: React.ReactNode }> = [
    {
      key: 'bitrate',
      node: (
        <span
          className="px-3 py-1 rounded-full text-xs font-mono font-medium"
          style={{
            background: `${station.color}22`,
            color: station.color,
            border: `1px solid ${station.color}33`,
          }}
        >
          {station.bitrate} kbps
        </span>
      ),
    },
    ...station.moods.map((m) => ({
      key: `mood-${m}`,
      node: (
        <span className="px-3 py-1 rounded-full text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] capitalize">
          {m}
        </span>
      ),
    })),
  ];

  return (
    <div
      ref={swipeRootRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="flex-1 flex flex-col items-center justify-center px-6 py-10 relative z-10 touch-pan-y"
    >
      {/* Vivid colored aura behind the artwork — picks up the station color. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-start justify-center"
      >
        <span
          className="w-[640px] h-[640px] max-w-[140%] rounded-full blur-[120px] opacity-40 animate-ambient-drift"
          style={{
            background: `radial-gradient(circle, ${station.color} 0%, ${station.color}55 35%, transparent 70%)`,
            transform: `translate3d(${parallax.x * 18}px, ${-60 + parallax.y * 18}px, 0)`,
            transition: 'transform 0.4s var(--ht-ease-poster), background 1s var(--ease)',
          }}
        />
      </span>
      <AnimatePresence>
        {hapticPulse && (
          <motion.div
            key={hapticPulse}
            initial={{ opacity: 0.6, scale: 0.6 }}
            animate={{ opacity: 0, scale: 1.4 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute top-1/2 -translate-y-1/2 w-24 h-24 rounded-full pointer-events-none"
            style={{
              [hapticPulse === 'left' ? 'right' : 'left']: '8%',
              background: 'radial-gradient(circle, var(--ht-accent)55, transparent 70%)',
            }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        <motion.div
          key={station.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: [0.16, 1.04, 0.32, 1.02] }}
          className="relative z-10 flex flex-col items-center text-center max-w-2xl"
        >
          <motion.button
            type="button"
            layoutId={`station-art-${station.id}`}
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${station.name}` : `Play ${station.name}`}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className={cn(
              'relative w-72 h-72 sm:w-80 sm:h-80 lg:w-[360px] lg:h-[360px] rounded-[44px] flex items-center justify-center mb-8 overflow-hidden shadow-2xl',
              isPlaying && !isBuffering && 'animate-float-y',
            )}
            style={{
              boxShadow: `0 30px 90px -20px ${station.color}88, inset 0 0 60px ${station.color}33`,
              transform: `perspective(800px) rotateX(${parallax.y * -4}deg) rotateY(${parallax.x * 4}deg)`,
              transition: 'transform 0.18s var(--ht-ease-poster)',
            }}
          >
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url("${artworkUrl}")`,
                transform: `translate3d(${parallax.x * 10}px, ${parallax.y * 10}px, 0) scale(1.08)`,
                transition: 'transform 0.18s var(--ht-ease-poster)',
              }}
              aria-hidden="true"
            />
            <span
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(135deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.35) 100%)',
              }}
              aria-hidden="true"
            />
            {showSkeleton && (
              <span className="absolute inset-0 animate-shimmer" aria-hidden="true" />
            )}
            <span
              className={cn(
                'relative z-10 text-7xl sm:text-8xl drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)] transition-transform',
                isPlaying && !isBuffering && 'animate-pulse-soft',
              )}
              style={{ transform: `translate3d(${parallax.x * -6}px, ${parallax.y * -6}px, 0)` }}
            >
              {station.icon}
            </span>
            {isBuffering && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40 z-20">
                <Loader2 className="animate-spin-slow text-white" size={36} />
              </span>
            )}
          </motion.button>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05, type: 'spring', stiffness: 140, damping: 18 }}
            className="text-[10px] uppercase tracking-[0.3em] font-mono text-[var(--text-tertiary)] mb-2"
          >
            {isBuffering ? 'Connecting' : isPlaying ? 'Now playing' : 'Paused'}
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, type: 'spring', stiffness: 130, damping: 16 }}
            className="font-display text-[32px] sm:text-[40px] font-extrabold text-[var(--text-primary)] leading-[1.05] mb-3"
            style={{ letterSpacing: '-0.02em' }}
          >
            {station.name}
          </motion.h2>

          {/* Full-width visualizer strip beneath the station name — bigger,
              station-colored, with a subtle gradient mask at the edges. */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1.04, 0.32, 1.02] }}
            className="mb-4 w-full max-w-2xl mx-auto"
            aria-hidden="true"
            style={{
              maskImage:
                'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
            }}
          >
            <MiniVisualizer
              width={720}
              height={96}
              color={station.color}
              mode="spectrum"
              className="w-full"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
            className="font-display text-sm uppercase tracking-[0.15em] text-[var(--text-secondary)] mb-4"
          >
            {station.genre}
          </motion.p>

          <AnimatePresence mode="wait">
            {nowPlaying?.title ? (
              <motion.div
                key={`${nowPlaying.title}-${nowPlaying.artist ?? ''}`}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={prefersReduced ? { duration: 0 } : { duration: 0.25 }}
                className="flex flex-col items-center mb-6"
                aria-live="polite"
                aria-atomic="true"
              >
                <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-1">
                  Now spinning
                </p>
                <p className="font-display text-lg sm:text-xl font-semibold text-[var(--text-primary)] max-w-md leading-snug">
                  {nowPlaying.title}
                </p>
                {nowPlaying.artist && (
                  <p className="text-base text-[var(--text-secondary)] mt-1 font-display">
                    {nowPlaying.artist}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.p
                key="description"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="text-[var(--text-secondary)] text-sm sm:text-base max-w-md mb-6 leading-relaxed"
              >
                <span className="block text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-1">
                  Live stream
                </span>
                {station.description}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {allBadges.map((b, i) => (
              <motion.span
                key={b.key}
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: 0.25 + i * 0.05,
                  duration: 0.3,
                  ease: [0.16, 1.04, 0.32, 1.02],
                }}
              >
                {b.node}
              </motion.span>
            ))}
          </div>

          <SimilarStationsRow station={station} />

          <div className="flex items-center gap-3 flex-wrap justify-center">
            <Tooltip content={isFavorite ? 'Remove from favorites' : 'Add to favorites (F)'}>
              <button
                type="button"
                onClick={handleHeartClick}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={isFavorite}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2 rounded-full text-sm border transition-all hover:scale-[1.03]',
                  isFavorite
                    ? 'bg-[var(--ht-hot-coral)]/15 border-[var(--ht-hot-coral)]/40 text-[var(--ht-hot-coral)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)]',
                )}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Heart
                    size={14}
                    fill={isFavorite ? 'currentColor' : 'none'}
                    className={isFavorite ? 'animate-heart-pop' : undefined}
                    aria-hidden="true"
                  />
                  <AnimatePresence>
                    {heartBurst > 0 && isFavorite && (
                      <HeartBurst key={heartBurst} color="var(--ht-hot-coral)" />
                    )}
                  </AnimatePresence>
                </span>
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
            </Tooltip>
            <Tooltip content="Save current song (S)">
              <button
                type="button"
                onClick={handleSaveSong}
                aria-label="Save current song"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all hover:scale-[1.03]"
              >
                <Bookmark size={14} aria-hidden="true" />
                Save song
              </button>
            </Tooltip>
            <Tooltip content="Add to queue">
              <button
                type="button"
                onClick={() => {
                  addToQueue(station);
                  openPanel('queue');
                }}
                aria-label="Add to queue"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all hover:scale-[1.03]"
              >
                <Plus size={14} aria-hidden="true" />
                Queue
              </button>
            </Tooltip>
            <Tooltip content="Share current track">
              <button
                type="button"
                onClick={() => {
                  void shareTrack(station, nowPlaying);
                }}
                aria-label="Share current track"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all hover:scale-[1.03]"
              >
                <Share2 size={14} aria-hidden="true" />
                Share
              </button>
            </Tooltip>
            <Tooltip content="Expand to full-screen">
              <button
                type="button"
                onClick={() => setNowPlayingExpanded(true)}
                aria-label="Expand to full-screen now playing"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all hover:scale-[1.03]"
              >
                <Maximize2 size={14} aria-hidden="true" />
                Expand
              </button>
            </Tooltip>
            <Tooltip content="Cycle visualizer mode (T)">
              <button
                type="button"
                onClick={cycleVisualizer}
                aria-label={`Cycle visualizer mode. Current: ${VISUALIZER_LABELS[visualizerMode] ?? visualizerMode}`}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all hover:scale-[1.03]"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {VISUALIZER_LABELS[visualizerMode] ?? visualizerMode}
                </span>
              </button>
            </Tooltip>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function EmptyState() {
  const setStation = usePlayerStore((s) => s.setStation);
  const featured = useMemo(() => {
    // Pick a varied, visually rich set of stations for the carousel.
    const ids = [
      'dronezone',
      'spacestation',
      'suburbsofgoa',
      'rpmain',
      'lainonsynthwave',
      'defcon',
      'thetrip',
      'fluid',
    ];
    return ids
      .map((id) => STATIONS.find((s) => s.id === id))
      .filter((s): s is (typeof STATIONS)[number] => Boolean(s));
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center relative z-10 overflow-hidden">
      {/* Animated gradient background — not just black. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 30% 20%, var(--ht-accent) 0%, transparent 55%), radial-gradient(ellipse at 70% 80%, var(--ht-cobalt) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, var(--ht-cobalt) 0%, transparent 60%)',
        }}
      />
      {/* Soft moving aura behind the logo. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span
          className="w-[640px] h-[640px] rounded-full blur-[140px] opacity-50 animate-ambient-drift"
          style={{ background: 'var(--ht-accent)' }}
        />
      </span>

      <motion.div
        initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.7, type: 'spring', stiffness: 140, damping: 14 }}
        className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-[44px] mb-8 flex items-center justify-center text-6xl shadow-2xl animate-float-y z-10"
        style={{
          background: 'var(--ht-accent)',
          boxShadow: '0 0 120px var(--ht-accent), 0 30px 90px -20px var(--ht-accent)',
        }}
        aria-hidden="true"
      >
        <span className="relative z-10">✦</span>
        <span
          className="absolute inset-0 rounded-[44px] animate-pulse-soft"
          style={{ boxShadow: 'inset 0 0 60px rgba(255,255,255,0.3)' }}
        />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="font-display text-5xl sm:text-6xl font-extrabold mb-4 z-10 relative"
        style={{
          letterSpacing: '-0.02em',
          lineHeight: '1.05',
          color: 'var(--text-primary)',
          textShadow: '0 0 40px var(--ht-accent), 0 0 80px var(--ht-accent)',
        }}
      >
        Halftone
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.18 }}
        className="text-base sm:text-lg text-[var(--text-secondary)] max-w-md mb-6 z-10 relative"
      >
        Pick a station to begin. Or press{' '}
        <kbd className="font-mono text-sm px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)]">
          R
        </kbd>{' '}
        for a random pick.
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.28 }}
        className="flex items-center gap-2 text-xs text-[var(--text-secondary)] font-mono uppercase tracking-[0.2em] mb-10 z-10 relative"
      >
        <Radio size={12} />
        {`${STATIONS.length} stations · 24/7`}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1.04, 0.32, 1.02] }}
        className="w-full max-w-5xl z-10 relative"
      >
        <p className="text-xs uppercase tracking-[0.25em] font-mono text-[var(--text-secondary)] mb-4 font-semibold">
          Featured stations
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.slice(0, 8).map((s, i) => {
            const art = generateStationArtURL(s);
            return (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: 0.4 + i * 0.04,
                  duration: 0.35,
                  ease: [0.16, 1.04, 0.32, 1.02],
                }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setStation(s)}
                aria-label={`Play ${s.name}`}
                className="relative w-full aspect-square rounded-[20px] overflow-hidden group cursor-pointer border border-[var(--border-strong)] hover:border-[var(--border-hover)] transition-colors"
                style={{
                  boxShadow: `0 16px 40px -16px ${s.color}aa, 0 0 0 1px ${s.color}33`,
                }}
              >
                <span
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url("${art}")` }}
                  aria-hidden="true"
                />
                <span
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to bottom, rgba(0,0,0,0.05) 25%, rgba(0,0,0,0.85) 100%)',
                  }}
                  aria-hidden="true"
                />
                <span className="absolute bottom-4 left-4 right-4 text-left" aria-hidden="true">
                  <span className="block font-display text-base font-bold text-white drop-shadow-lg truncate">
                    {s.name}
                  </span>
                  <span className="block text-xs text-white/80 truncate mt-0.5">
                    {s.genre.split(/[·•]/)[0].trim()}
                  </span>
                </span>
                <span
                  className="absolute top-4 right-4 flex items-center justify-center w-11 h-11 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 scale-90 group-hover:scale-100"
                  style={{
                    background: s.color,
                    boxShadow: `0 12px 32px -6px ${s.color}, 0 0 24px ${s.color}88`,
                  }}
                  aria-hidden="true"
                >
                  <Play size={16} fill="currentColor" className="text-white ml-0.5" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function SimilarStationsRow({ station }: { station: (typeof STATIONS)[number] }) {
  const setStation = usePlayerStore((s) => s.setStation);

  const similar = useMemo(() => {
    const others = STATIONS.filter((s) => s.id !== station.id);
    const scored = others.map((s) => {
      const sharedMoods = s.moods.filter((m) => station.moods.includes(m)).length;
      const sharedTags = s.tags.filter((t) => station.tags.includes(t)).length;
      const sameSource = s.source === station.source ? 1 : 0;
      return { s, score: sharedMoods * 2 + sharedTags + sameSource };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map((x) => x.s);
  }, [station]);

  if (similar.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.4, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="w-full max-w-3xl mb-8"
      aria-label="Similar stations"
    >
      <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-3 text-center">
        Similar stations
      </p>
      <div
        className="flex gap-3 overflow-x-auto pb-2 px-1 scroll-fade-mask justify-start"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {similar.map((s, i) => {
          const art = generateStationArtURL(s);
          return (
            <motion.button
              key={s.id}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.04, duration: 0.3 }}
              whileHover={{ scale: 1.06, y: -2 }}
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => setStation(s)}
              aria-label={`Play ${s.name}`}
              className="relative shrink-0 w-[120px] h-[120px] rounded-[16px] overflow-hidden group cursor-pointer"
              style={{
                scrollSnapAlign: 'start',
                boxShadow: `0 10px 24px -10px ${s.color}aa, 0 0 0 1px ${s.color}33`,
              }}
            >
              <span
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url("${art}")` }}
                aria-hidden="true"
              />
              <span
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.75) 100%)',
                }}
                aria-hidden="true"
              />
              <span className="absolute bottom-2 left-2 right-2 text-left" aria-hidden="true">
                <span className="block font-display text-[11px] font-bold text-white truncate drop-shadow">
                  {s.name}
                </span>
                <span className="block text-[9px] text-white/70 truncate">
                  {s.genre.split(/[·•]/)[0].trim()}
                </span>
              </span>
              <span
                className="absolute top-2 right-2 flex items-center justify-center w-7 h-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{
                  background: s.color,
                  boxShadow: `0 6px 18px -4px ${s.color}`,
                }}
                aria-hidden="true"
              >
                <Play size={11} fill="currentColor" className="text-white ml-0.5" />
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

function HeartBurst({ color }: { color: string }) {
  const particles = Array.from({ length: 8 });
  return (
    <span
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      aria-hidden="true"
    >
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dx = Math.cos(angle) * 22;
        const dy = Math.sin(angle) * 22;
        return (
          <motion.span
            key={i}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.8 }}
            animate={{ opacity: 0, x: dx, y: dy, scale: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ background: color, boxShadow: `0 0 6px ${color}` }}
          />
        );
      })}
    </span>
  );
}
