import type { Station } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Heart,
  Loader2,
  Pause,
  Play,
  Plus,
  Share2,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { fadeInUp, springSnappy } from '../../utils/animations';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { getSimilarStations } from '../../utils/recommendations';
import { shareTrack } from '../../utils/share';
import { RecordButton } from '../player/RecordButton';
import { SleepTimer } from '../player/SleepTimer';
import { Tooltip } from '../shared/Tooltip';
import { VisualizerCanvas } from '../visualizer/VisualizerCanvas';

interface OrbConfig {
  size: number;
  x: number;
  y: number;
  duration: number;
  delay: number;
  color: string;
}

function buildOrbs(accent: string): OrbConfig[] {
  return [
    { size: 520, x: -10, y: -10, duration: 26, delay: 0, color: accent },
    { size: 460, x: 70, y: 5, duration: 32, delay: -8, color: 'var(--accent-cyan)' },
    { size: 480, x: 20, y: 75, duration: 28, delay: -4, color: 'var(--accent-pink)' },
    { size: 380, x: 80, y: 70, duration: 36, delay: -16, color: 'var(--accent-indigo)' },
  ];
}

export function NowPlayingView() {
  const expanded = useUIStore((s) => s.nowPlayingExpanded);
  const setExpanded = useUIStore((s) => s.setNowPlayingExpanded);
  const openPanel = useUIStore((s) => s.openPanel);
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const setStation = usePlayerStore((s) => s.setStation);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const isFavorite = useLibraryStore((s) => (station ? s.favorites.includes(station.id) : false));
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const addSavedSong = useLibraryStore((s) => s.addSavedSong);

  const [dragY, setDragY] = useState<number>(0);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartY = useRef<number | null>(null);
  const isDragging = useRef<boolean>(false);
  const prefersReduced = usePrefersReducedMotion();

  const orbs = useMemo(() => buildOrbs(station?.color ?? 'var(--accent-purple)'), [station?.color]);

  const similar = useMemo<Station[]>(
    () => (station ? getSimilarStations(station.id, 8) : []),
    [station],
  );

  useEffect(() => {
    if (!expanded) return;
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [expanded, setExpanded]);

  // Lock background scroll while expanded.
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [expanded]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
    if (!expanded) return;
    const touch = e.touches[0];
    if (!touch) return;
    dragStartY.current = touch.clientY;
    isDragging.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>): void => {
    if (!isDragging.current || dragStartY.current === null) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dy = touch.clientY - dragStartY.current;
    if (dy > 0) {
      setDragY(Math.min(dy, 320));
    }
  };

  const handleTouchEnd = (): void => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (dragY > 120) {
      setExpanded(false);
    }
    setDragY(0);
    dragStartY.current = null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / rect.width;
    const dy = (e.clientY - cy) / rect.height;
    setParallax({ x: dx * 18, y: dy * 18 });
  };

  if (!station) return null;

  const artworkUrl = generateStationArtURL(station);
  const accent = station.color;

  return (
    <AnimatePresence>
      {expanded && (
        <motion.div
          key="now-playing-overlay"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.25 }}
          className="fixed inset-0 z-[80] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Now playing — ${station.name}`}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ background: 'var(--bg-primary)' }}
        >
          {/* Layer 0: dark base */}
          <div
            className="absolute inset-0"
            style={{ background: 'var(--bg-primary)' }}
            aria-hidden="true"
          />

          {/* Layer 0.5: blurred station artwork backdrop */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              backgroundImage: `url("${generateStationArtURL(station)}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(80px)',
              opacity: 0.15,
              transform: 'scale(1.15)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, rgba(3,3,5,0.35) 0%, rgba(3,3,5,0.6) 60%, var(--bg-primary) 100%)',
            }}
          />

          {/* Layer 1: animated gradient orbs (z-0) */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {orbs.map((orb, i) => (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: orb.size,
                  height: orb.size,
                  left: `${orb.x}%`,
                  top: `${orb.y}%`,
                  background: orb.color,
                  filter: 'blur(140px)',
                  opacity: 0.45,
                  mixBlendMode: 'screen',
                  transition: 'background 1s var(--ease)',
                  animation: `float-orb ${orb.duration}s ease-in-out ${orb.delay}s infinite`,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            ))}
          </div>

          {/* Layer 2: visualizer (behind art) */}
          <div className="absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true">
            <VisualizerCanvas />
          </div>

          {/* Layer 3: foreground content */}
          <motion.div
            initial={prefersReduced ? false : { y: 60 }}
            animate={prefersReduced ? { y: 0 } : { y: dragY }}
            exit={prefersReduced ? { opacity: 0 } : { y: 80 }}
            transition={
              prefersReduced ? { duration: 0 } : dragY > 0 ? { duration: 0 } : springSnappy
            }
            className="relative z-10 flex flex-col flex-1 min-h-0"
            style={{
              touchAction: 'pan-y',
              opacity: dragY > 0 ? Math.max(0.5, 1 - dragY / 480) : 1,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setParallax({ x: 0, y: 0 })}
          >
            {/* Header — drag handle + close */}
            <header className="flex items-center justify-between px-6 sm:px-10 pt-6 safe-pad-top">
              <div className="flex flex-col items-start">
                <span className="text-[10px] uppercase tracking-[0.35em] font-mono text-[var(--text-tertiary)]">
                  Now playing
                </span>
                <span className="font-display text-sm text-[var(--text-secondary)] mt-0.5">
                  {station.name}
                </span>
              </div>
              <div
                className="absolute left-1/2 top-2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/15"
                aria-hidden="true"
              />
              <Tooltip content="Minimize (Esc)" position="left">
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Minimize now playing"
                  className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors"
                >
                  <ChevronDown size={20} aria-hidden="true" />
                </button>
              </Tooltip>
            </header>

            <div className="flex-1 min-h-0 overflow-y-auto">
              <div className="max-w-3xl mx-auto w-full px-6 sm:px-10 pb-6 pt-4 flex flex-col items-center text-center">
                {/* Station art with parallax */}
                <motion.div
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  className="relative w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-[20px] overflow-hidden mb-8 transition-transform duration-300 ease-out"
                  style={{
                    boxShadow: `var(--shadow-xl), 0 40px 110px -22px ${accent}aa, inset 0 0 80px ${accent}33`,
                    transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                  }}
                >
                  <img
                    src={artworkUrl}
                    alt={`${station.name} artwork`}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(160deg, transparent 30%, rgba(0,0,0,0.45) 100%)',
                    }}
                    aria-hidden="true"
                  />
                  {isBuffering && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                      <Loader2 className="animate-spin-slow text-white" size={42} />
                    </span>
                  )}
                  <span
                    className={cn(
                      'absolute inset-0 flex items-center justify-center text-8xl sm:text-9xl drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)]',
                      isPlaying && !isBuffering && 'animate-pulse-soft',
                    )}
                    aria-hidden="true"
                  >
                    {station.icon}
                  </span>
                </motion.div>

                {/* Title block: ICY metadata or station name */}
                <AnimatePresence mode="wait">
                  {nowPlaying?.title ? (
                    <motion.div
                      key={`${nowPlaying.title}-${nowPlaying.artist ?? ''}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center mb-2"
                    >
                      <h1
                        className="font-display text-4xl sm:text-5xl font-extrabold text-[var(--text-primary)] leading-tight mb-1 max-w-2xl"
                        style={{ letterSpacing: '-0.02em' }}
                      >
                        {nowPlaying.title}
                      </h1>
                      {nowPlaying.artist && (
                        <p className="font-display text-lg text-[var(--text-secondary)] max-w-xl">
                          {nowPlaying.artist}
                        </p>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="station-title"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center mb-2"
                    >
                      <h1
                        className="font-display text-4xl sm:text-5xl font-extrabold text-[var(--text-primary)] leading-tight mb-1"
                        style={{ letterSpacing: '-0.02em' }}
                      >
                        {station.name}
                      </h1>
                      <p className="font-display text-sm uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        Live stream
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="text-xs font-mono uppercase tracking-[0.22em] text-[var(--text-tertiary)] mb-4">
                  {station.genre}
                </p>

                {/* Controls row */}
                <div className="flex items-center justify-center gap-4 mb-6">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous station"
                    className="p-3 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all"
                  >
                    <SkipBack size={22} fill="currentColor" />
                  </button>
                  <motion.button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-2xl"
                    style={{
                      background: `linear-gradient(135deg, ${accent}, var(--accent-indigo))`,
                      boxShadow: `0 18px 48px -12px ${accent}cc`,
                    }}
                  >
                    {isBuffering ? (
                      <Loader2 size={26} className="animate-spin-slow" />
                    ) : isPlaying ? (
                      <Pause size={26} fill="currentColor" />
                    ) : (
                      <Play size={26} fill="currentColor" className="ml-1" />
                    )}
                  </motion.button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next station"
                    className="p-3 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all"
                  >
                    <SkipForward size={22} fill="currentColor" />
                  </button>
                </div>

                {/* Action row: favorite, save, queue, share, sleep timer, record */}
                <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(station.id)}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2 rounded-full text-xs border transition-all hover:scale-[1.03]',
                      isFavorite
                        ? 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)]/40 text-[var(--accent-pink)]'
                        : 'bg-white/5 border-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
                    {isFavorite ? 'Favorited' : 'Favorite'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addSavedSong({
                        stationName: station.name,
                        genre: station.genre,
                        icon: station.icon,
                        color: station.color,
                      })
                    }
                    aria-label="Save current song"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs border bg-white/5 border-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:scale-[1.03]"
                  >
                    <Bookmark size={14} />
                    Save song
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToQueue(station);
                      openPanel('queue');
                    }}
                    aria-label="Add to queue"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs border bg-white/5 border-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:scale-[1.03]"
                  >
                    <Plus size={14} />
                    Queue
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void shareTrack(station, nowPlaying);
                    }}
                    aria-label="Share current track"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs border bg-white/5 border-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:scale-[1.03]"
                  >
                    <Share2 size={14} />
                    Share
                  </button>
                  <div className="hidden sm:inline-flex">
                    <SleepTimer />
                  </div>
                  <RecordButton />
                </div>

                {/* Description */}
                <motion.p
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  className="font-display text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-10"
                >
                  {station.description}
                </motion.p>

                {/* Similar stations carousel */}
                {similar.length > 0 && (
                  <section className="w-full" aria-label="Similar stations">
                    <div className="flex items-center justify-between mb-3 max-w-2xl mx-auto px-1">
                      <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)]">
                        Similar stations
                      </h3>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        {similar.length}
                      </span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-3 px-1 snap-x snap-mandatory">
                      {similar.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setStation(s)}
                          aria-label={`Play ${s.name}`}
                          className="relative shrink-0 w-40 h-40 rounded-[20px] overflow-hidden border border-white/10 group snap-start"
                          style={{
                            boxShadow: `0 14px 40px -16px ${s.color}99`,
                          }}
                        >
                          <span
                            className="absolute inset-0 bg-cover bg-center scale-110 group-hover:scale-125 transition-transform duration-500"
                            style={{
                              backgroundImage: `url("${generateStationArtURL(s)}")`,
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.7) 100%)',
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="absolute inset-0 flex items-center justify-center text-4xl drop-shadow"
                            aria-hidden="true"
                          >
                            {s.icon}
                          </span>
                          <div className="absolute bottom-0 left-0 right-0 p-2.5 text-left">
                            <p className="font-display text-xs font-semibold text-white truncate">
                              {s.name}
                            </p>
                            <p className="text-[10px] text-white/65 truncate">{s.genre}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
