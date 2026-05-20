import type { Station } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  CalendarClock,
  Clock,
  Heart,
  ImageDown,
  Loader2,
  Pause,
  Play,
  Plus,
  Radio,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStationSchedule } from '../../hooks/useStationSchedule';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useRatingsStore } from '../../stores/ratingsStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { getSimilarStations } from '../../utils/recommendations';
import { shareStation } from '../../utils/share';
import { shareCardImage } from '../../utils/shareCard';
import { SongCard } from '../shared/SongCard';
import { StarRating } from '../shared/StarRating';
import { Tooltip } from '../shared/Tooltip';

const SOURCE_LABELS: Record<Station['source'], string> = {
  somafm: 'SomaFM',
  rp: 'Radio Paradise',
  lainon: 'Lainon Life',
  other: 'Independent',
};

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 768px)');
    const handler = (e: MediaQueryListEvent): void => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return isMobile;
}

export function StationDetail() {
  const showDetail = useUIStore((s) => s.showDetail);
  const setShowDetail = useUIStore((s) => s.setShowDetail);
  const pushToast = useUIStore((s) => s.pushToast);
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const setStation = usePlayerStore((s) => s.setStation);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const [generatingCard, setGeneratingCard] = useState<boolean>(false);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const isFavorite = useLibraryStore((s) => (station ? s.favorites.includes(station.id) : false));
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const rating = useRatingsStore((s) => (station ? (s.ratings[station.id] ?? 0) : 0));
  const setRating = useRatingsStore((s) => s.setRating);
  const isMobile = useIsMobile();
  const prefersReduced = usePrefersReducedMotion();

  const similar = useMemo<Station[]>(() => {
    if (!station) return [];
    return getSimilarStations(station.id, 5);
  }, [station]);

  const {
    entries: scheduleEntries,
    loading: scheduleLoading,
    unavailable: scheduleUnavailable,
  } = useStationSchedule(showDetail ? station : null);

  const playCount = useMemo<number>(() => {
    if (!station) return 0;
    return recentlyPlayed.filter((h) => h.stationId === station.id).length;
  }, [recentlyPlayed, station]);

  const lastPlayed = useMemo<number | null>(() => {
    if (!station) return null;
    const entry = recentlyPlayed.find((h) => h.stationId === station.id);
    return entry?.timestamp ?? null;
  }, [recentlyPlayed, station]);

  const handlePlaySimilar = (): void => {
    if (similar.length === 0) return;
    const pick = similar[Math.floor(Math.random() * similar.length)];
    setStation(pick);
  };

  const handleShare = async (): Promise<void> => {
    if (!station) return;
    await shareStation(station);
  };

  const handleShareCard = async (): Promise<void> => {
    if (!station || generatingCard) return;
    setGeneratingCard(true);
    try {
      const url =
        typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}#station=${station.id}`
          : `#station=${station.id}`;
      const text = `${station.name} — ${station.genre} on Halftone`;
      const result = await shareCardImage(station, nowPlaying, url, text);
      if (result === 'downloaded') {
        pushToast({
          message: 'Share card saved',
          description: `${station.name}.png is in your downloads.`,
          tone: 'success',
        });
      } else if (result === 'failed') {
        pushToast({
          message: 'Could not create share card',
          description: 'Try a different browser.',
          tone: 'error',
        });
      }
    } catch (err) {
      console.error('[StationDetail] Failed to generate share card', err);
      pushToast({
        message: 'Could not create share card',
        description: err instanceof Error ? err.message : 'Unexpected error.',
        tone: 'error',
      });
    } finally {
      setGeneratingCard(false);
    }
  };

  if (!station) return null;

  const artworkUrl = generateStationArtURL(station);

  const panelClass = isMobile
    ? 'fixed inset-0 z-50 flex flex-col bg-[var(--bg-secondary)] overflow-y-auto safe-pad-top safe-pad-bottom'
    : 'absolute top-6 bottom-6 right-6 z-30 w-[420px] max-w-[calc(100vw-3rem)] flex flex-col glass-surface rounded-[var(--radius-xl)] overflow-hidden shadow-2xl';

  return (
    <AnimatePresence>
      {showDetail && (
        <>
          <motion.button
            type="button"
            aria-label="Close detail"
            onClick={() => setShowDetail(false)}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={prefersReduced ? { opacity: isMobile ? 0 : 1 } : { opacity: isMobile ? 0 : 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={prefersReduced ? { duration: 0 } : undefined}
            className={cn(
              isMobile
                ? 'fixed inset-0 z-40 bg-transparent'
                : 'absolute inset-0 z-20 bg-black/40 backdrop-blur-sm cursor-default',
            )}
          />
          <motion.div
            initial={
              prefersReduced ? false : isMobile ? { opacity: 0, y: '100%' } : { opacity: 0, x: 60 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : isMobile
                  ? { opacity: 1, y: 0 }
                  : { opacity: 1, x: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : isMobile
                  ? { opacity: 0, y: '100%' }
                  : { opacity: 0, x: 60 }
            }
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.35, ease: [0.4, 0, 0.2, 1] }
            }
            className={panelClass}
            style={
              isMobile
                ? undefined
                : { boxShadow: `0 30px 80px -20px ${station.color}66, var(--shadow-glow)` }
            }
            role="dialog"
            aria-modal={isMobile ? 'true' : undefined}
            aria-label={`${station.name} details`}
            onClick={(e) => e.stopPropagation()}
          >
            <Tooltip content="Close (Esc)" position="left">
              <button
                type="button"
                onClick={() => setShowDetail(false)}
                aria-label="Close detail"
                className="absolute top-3 right-3 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[var(--text-primary)] bg-black/30 backdrop-blur-md hover:bg-black/50 transition-colors"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </Tooltip>

            {/* Large artwork header */}
            <div
              className={cn(
                'relative w-full overflow-hidden shrink-0',
                isMobile ? 'aspect-square' : 'h-60',
              )}
            >
              <div
                className="absolute inset-0 bg-cover bg-center animate-art-fade-in"
                style={{ backgroundImage: `url("${artworkUrl}")`, transform: 'scale(1.04)' }}
                aria-hidden="true"
              />
              {/* Vivid color bloom in the top corner. */}
              <div
                className="absolute -top-20 -right-20 w-[300px] h-[300px] rounded-full blur-[100px] opacity-55 mix-blend-screen pointer-events-none"
                style={{ background: station.color }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0.85) 100%)',
                }}
                aria-hidden="true"
              />
              <div className="absolute left-5 right-5 bottom-4 z-10 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/70 mb-1">
                    {SOURCE_LABELS[station.source]} · {station.bitrate} kbps
                  </p>
                  <h2
                    className="font-display font-extrabold text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)] truncate"
                    style={{ fontSize: 'clamp(28px, 5vw, 40px)', letterSpacing: '-0.02em' }}
                  >
                    {station.name}
                  </h2>
                  <p className="font-display text-xs uppercase tracking-[0.15em] text-white/80 mt-1 truncate">
                    {station.genre}
                  </p>
                </div>
                <Tooltip content={isPlaying ? 'Pause' : 'Play'} position="left">
                  <button
                    type="button"
                    onClick={() => {
                      togglePlay();
                      setShowDetail(false);
                    }}
                    className={cn(
                      'shrink-0 flex items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full text-white transition-transform hover:scale-105 active:scale-95',
                      isPlaying && 'animate-pulse-soft',
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${station.color}, ${station.color}cc)`,
                      boxShadow: `0 14px 42px -10px ${station.color}, 0 0 0 4px ${station.color}33`,
                    }}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause size={28} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <Play
                        size={28}
                        fill="currentColor"
                        className="translate-x-[1px]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </Tooltip>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <SongCard compact />
              {/* Quick action buttons */}
              <div className="flex items-center gap-2">
                <Tooltip content="Add to queue">
                  <button
                    type="button"
                    onClick={() => addToQueue(station)}
                    aria-label="Add to queue"
                    className="flex-1 flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    <Plus size={14} aria-hidden="true" />
                    Queue
                  </button>
                </Tooltip>
                <Tooltip content={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(station.id)}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    aria-pressed={isFavorite}
                    className={cn(
                      'min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[var(--radius)] border transition-all',
                      isFavorite
                        ? 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)]/40 text-[var(--accent-pink)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    <Heart
                      size={14}
                      fill={isFavorite ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </Tooltip>
                <Tooltip content="Share station">
                  <button
                    type="button"
                    onClick={() => {
                      void handleShare();
                    }}
                    aria-label="Share station"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    <Share2 size={14} aria-hidden="true" />
                  </button>
                </Tooltip>
                <Tooltip content="Generate share card">
                  <button
                    type="button"
                    onClick={() => {
                      void handleShareCard();
                    }}
                    disabled={generatingCard}
                    aria-label="Generate share card image"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all disabled:opacity-50"
                  >
                    {generatingCard ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <ImageDown size={14} aria-hidden="true" />
                    )}
                  </button>
                </Tooltip>
              </div>

              {/* Rating */}
              <section
                aria-label="Your rating"
                className="rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-1">
                    Your rating
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {rating > 0 ? `Rated ${rating} of 5` : 'Tap a star to rate'}
                  </p>
                </div>
                <StarRating value={rating} onChange={(v) => setRating(station.id, v)} size={20} />
              </section>

              {/* Station Info */}
              <section aria-label="Station information">
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-2">
                  About
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-3">
                  {station.description}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <InfoTile
                    icon={<Radio size={11} />}
                    label="Source"
                    value={SOURCE_LABELS[station.source]}
                  />
                  <InfoTile
                    icon={<Activity size={11} />}
                    label="Bitrate"
                    value={`${station.bitrate}k`}
                  />
                  <InfoTile
                    icon={<Clock size={11} />}
                    label="Plays"
                    value={playCount > 0 ? String(playCount) : '—'}
                    title={
                      lastPlayed ? `Last: ${new Date(lastPlayed).toLocaleString()}` : undefined
                    }
                  />
                </div>
              </section>

              {/* Tags */}
              <section aria-label="Tags">
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-2">
                  Tags
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {station.moods.map((m) => (
                    <span
                      key={`mood-${m}`}
                      className="px-2.5 py-1 rounded-full text-[11px] capitalize transition-transform duration-200 hover:scale-110 cursor-default"
                      style={{
                        background: `${station.color}22`,
                        color: station.color,
                        border: `1px solid ${station.color}55`,
                      }}
                    >
                      {m}
                    </span>
                  ))}
                  {station.tags.map((tag) => (
                    <span
                      key={`tag-${tag}`}
                      className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] transition-transform duration-200 hover:scale-110 hover:text-[var(--text-secondary)] cursor-default"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>

              {/* Schedule / Show info */}
              {(scheduleEntries.length > 0 || scheduleLoading || scheduleUnavailable) && (
                <section aria-label="Schedule">
                  <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-2 flex items-center gap-1.5">
                    <CalendarClock size={10} />
                    On the air
                  </p>
                  {scheduleLoading && scheduleEntries.length === 0 ? (
                    <div
                      className="flex items-center gap-2 px-3 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] text-[var(--text-tertiary)] text-xs"
                      style={{ background: 'var(--bg-surface)' }}
                    >
                      <Loader2 size={11} className="animate-spin" />
                      Loading schedule…
                    </div>
                  ) : scheduleUnavailable && scheduleEntries.length === 0 ? (
                    <div
                      className="px-3 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] text-[var(--text-tertiary)] text-xs"
                      style={{ background: 'var(--bg-surface)' }}
                    >
                      Schedule unavailable for this station.
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-1.5">
                      {scheduleEntries.map((e) => (
                        <li
                          key={e.id}
                          className="flex items-start gap-2.5 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)]"
                          style={{ background: 'var(--bg-surface)' }}
                        >
                          <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-tertiary)] shrink-0 mt-0.5 min-w-[60px]">
                            {e.time}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs text-[var(--text-primary)] truncate">
                              {e.title}
                            </span>
                            {e.description && (
                              <span className="block text-[10px] text-[var(--text-tertiary)] truncate">
                                {e.description}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {/* Similar Stations */}
              {similar.length > 0 && (
                <section aria-label="Similar stations">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[var(--text-tertiary)]">
                      Similar vibes
                    </p>
                    <button
                      type="button"
                      onClick={handlePlaySimilar}
                      className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Sparkles size={10} />
                      Surprise me
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {similar.map((s) => {
                      const sArt = generateStationArtURL(s);
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => setStation(s)}
                            className="w-full flex items-center gap-3 min-h-[44px] p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] transition-colors text-left"
                            aria-label={`Play ${s.name}`}
                          >
                            <span
                              className="w-9 h-9 rounded-md shrink-0 bg-cover bg-center"
                              style={{ backgroundImage: `url("${sArt}")` }}
                              aria-hidden="true"
                            />
                            <span className="flex-1 min-w-0">
                              <span className="block text-xs text-[var(--text-primary)] truncate">
                                {s.name}
                              </span>
                              <span className="block text-[10px] text-[var(--text-tertiary)] truncate">
                                {s.genre}
                              </span>
                            </span>
                            <Play
                              size={12}
                              className="text-[var(--text-tertiary)]"
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface InfoTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  title?: string;
}

function InfoTile({ icon, label, value, title }: InfoTileProps) {
  return (
    <div
      className="rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)] px-2.5 py-2"
      title={title}
    >
      <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-0.5">
        {icon}
        {label}
      </div>
      <div className="font-display text-xs text-[var(--text-primary)] truncate">{value}</div>
    </div>
  );
}
