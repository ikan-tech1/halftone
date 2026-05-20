import type { Station } from '@halftone/state';
import { useSwipe } from '@halftone/util';
import { motion } from 'framer-motion';
import { Heart, Pause, Play, Plus, Share2 } from 'lucide-react';
import { Star } from 'lucide-react';
import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useRatingsStore } from '../../stores/ratingsStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { shareStation } from '../../utils/share';

interface StationCardProps {
  station: Station;
  size?: 'sm' | 'md' | 'lg';
  showActions?: boolean;
  /** Show a NEW pill in the top-left corner for recently added stations. */
  isNew?: boolean;
}

const SIZE_CONFIG = {
  sm: { card: 'aspect-square h-auto min-h-[180px]', icon: 'text-4xl', radius: 'rounded-[20px]' },
  md: { card: 'aspect-square h-auto min-h-[240px]', icon: 'text-5xl', radius: 'rounded-[22px]' },
  lg: { card: 'aspect-square h-auto min-h-[280px]', icon: 'text-6xl', radius: 'rounded-[24px]' },
} as const;

function PlayingEqualizer({ color }: { color: string }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3" aria-label="Now playing" role="img">
      {[0.12, 0.24, 0.18].map((delay, i) => (
        <span
          key={i}
          className="block w-[3px] rounded-full origin-bottom"
          style={{
            height: '100%',
            background: color,
            animation: `equalizer-bar 0.9s ease-in-out ${delay}s infinite`,
          }}
        />
      ))}
    </span>
  );
}

function StationCardImpl({
  station,
  size = 'md',
  showActions = true,
  isNew = false,
}: StationCardProps) {
  const currentId = usePlayerStore((s) => s.currentStation?.id ?? null);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const setStation = usePlayerStore((s) => s.setStation);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const isFav = useLibraryStore((s) => s.favorites.includes(station.id));
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const setShowDetail = useUIStore((s) => s.setShowDetail);
  const pushToast = useUIStore((s) => s.pushToast);
  const rating = useRatingsStore((s) => s.ratings[station.id] ?? 0);

  const isCurrent = currentId === station.id;
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Touch swipe gestures (mobile): swipe-right queues the station,
  // swipe-left toggles favorite. Both no-ops on desktop.
  useSwipe(cardRef as React.RefObject<HTMLDivElement | null>, {
    onSwipeRight: () => {
      addToQueue(station);
      pushToast({
        message: `Queued ${station.name}`,
        tone: 'success',
      });
    },
    onSwipeLeft: () => {
      toggleFavorite(station.id);
    },
    threshold: 60,
    ignoreSelector: 'button',
  });
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [shinePos, setShinePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [hovered, setHovered] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (px - 0.5) * 2, y: (py - 0.5) * 2 });
    setShinePos({ x: px * 100, y: py * 100 });
  };

  const handleMouseEnter = (): void => setHovered(true);
  const handleMouseLeave = (): void => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
    setShinePos({ x: 50, y: 50 });
  };

  const handlePlay = useCallback((): void => {
    if (isCurrent) {
      togglePlay();
    } else {
      setStation(station);
      setShowDetail(true);
    }
  }, [isCurrent, togglePlay, setStation, station, setShowDetail]);

  const sizes = SIZE_CONFIG;

  const artworkUrl = useMemo(() => generateStationArtURL(station), [station]);

  const tiltStyle = hovered
    ? {
        transform: `perspective(900px) rotateX(${tilt.y * -6}deg) rotateY(${tilt.x * 6}deg) scale(1.08)`,
      }
    : { transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)' };

  return (
    <motion.div
      ref={cardRef}
      layout
      whileTap={{ scale: 0.98 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative overflow-hidden cursor-pointer border-2 transition-[border-color,box-shadow] duration-300 animate-slide-up',
        sizes[size].card,
        sizes[size].radius,
        isCurrent ? 'shadow-2xl' : 'hover:border-[var(--border-hover)]',
      )}
      style={{
        backgroundColor: '#0a0a10',
        borderColor: isCurrent ? station.color : 'transparent',
        boxShadow: isCurrent
          ? `var(--shadow-lg), 0 16px 60px -20px ${station.color}aa, 0 0 30px ${station.color}66`
          : hovered
            ? `var(--shadow-lg), 0 8px 32px -8px ${station.color}88, 0 0 24px ${station.color}66`
            : 'var(--shadow-sm)',
        ...tiltStyle,
        transition: hovered
          ? 'transform 0.12s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s ease'
          : 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s ease',
      }}
      onClick={handlePlay}
      role="button"
      tabIndex={0}
      aria-label={`Play ${station.name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
      }}
    >
      {/* Animated gradient border ring — visible when current or hovered. */}
      <span
        className={cn(
          'pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-[2]',
          isCurrent || hovered ? 'opacity-100' : 'opacity-0',
        )}
        style={{
          padding: '1px',
          background: `conic-gradient(from 0deg, ${station.color}, ${station.color}55, ${station.color}, ${station.color}88, ${station.color})`,
          backgroundSize: '200% 200%',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          animation: 'gradient-border 6s linear infinite',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-cover bg-center scale-110 group-hover:scale-[1.18] transition-transform duration-700"
        style={{
          backgroundImage: `url("${artworkUrl}")`,
          transform: hovered
            ? `translate3d(${tilt.x * 6}px, ${tilt.y * 6}px, 0) scale(1.18)`
            : 'scale(1.1)',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        aria-hidden="true"
      />
      {/* Stronger bottom gradient overlay so text always reads cleanly. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.78) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Color-tinted overlay on hover — wraps the artwork in the station color. */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered && !isCurrent ? 0.45 : 0,
          background: `linear-gradient(135deg, ${station.color}88 0%, ${station.color}33 60%, transparent 100%)`,
          mixBlendMode: 'overlay',
        }}
        aria-hidden="true"
      />

      {/* Shine / reflection sweep that follows the cursor on hover. */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(circle at ${shinePos.x}% ${shinePos.y}%, rgba(255,255,255,0.18), transparent 45%)`,
          mixBlendMode: 'screen',
        }}
        aria-hidden="true"
      />

      {/* Color-bleed glow at the hovered edge. */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 0.55 : 0,
          background: `radial-gradient(circle at ${shinePos.x}% ${shinePos.y}%, ${station.color}55, transparent 55%)`,
          mixBlendMode: 'screen',
        }}
        aria-hidden="true"
      />

      {/* Centered hover play overlay (56px) */}
      <span
        className={cn(
          'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center rounded-full transition-all duration-300',
          hovered && !isCurrent ? 'opacity-100 scale-100' : 'opacity-0 scale-75',
        )}
        style={{
          width: 56,
          height: 56,
          background: `radial-gradient(circle at 30% 30%, ${station.color}, ${station.color}cc 70%)`,
          color: '#fff',
          boxShadow: `var(--shadow-xl), 0 0 0 6px ${station.color}33, 0 0 32px ${station.color}cc`,
        }}
        aria-hidden="true"
      >
        <Play size={22} fill="currentColor" className="ml-0.5" />
      </span>

      {/* Genre badge — top-left pill. */}
      <span
        className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider backdrop-blur-md"
        style={{
          background: 'rgba(0,0,0,0.4)',
          color: 'rgba(255,255,255,0.85)',
          border: `1px solid ${station.color}55`,
        }}
        aria-hidden="true"
      >
        {station.genre.split(/[·•]/)[0].trim().slice(0, 14)}
      </span>

      {/* NEW badge — gradient pill that pops in on mount. */}
      {isNew && (
        <span
          className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider text-white animate-badge-pop"
          style={{
            background: 'var(--gradient-warm)',
            boxShadow: '0 4px 14px -2px rgba(244, 114, 182, 0.6)',
            letterSpacing: '0.12em',
          }}
          aria-label="New station"
        >
          NEW
        </span>
      )}

      {/* Playing equalizer indicator. */}
      {isCurrent && isPlaying && (
        <span
          className="absolute top-2 right-2 z-10 px-2 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-md"
          style={{ background: 'rgba(0,0,0,0.4)' }}
        >
          <PlayingEqualizer color={station.color} />
        </span>
      )}

      <div className="relative h-full flex flex-col justify-between p-4">
        <div className="flex items-start justify-between pt-5">
          <div
            className={cn('flex items-center justify-center drop-shadow-lg', sizes[size].icon)}
            aria-hidden="true"
          >
            {station.icon}
          </div>
          {showActions && (
            <div
              className={cn(
                'flex items-center gap-1 transition-opacity duration-200',
                hovered || isCurrent ? 'opacity-100' : 'opacity-0',
              )}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(station.id);
                }}
                aria-label={isFav ? `Unfavorite ${station.name}` : `Favorite ${station.name}`}
                className={cn(
                  'p-1.5 rounded-full backdrop-blur-md transition-all',
                  isFav
                    ? 'text-[var(--accent-pink)] bg-black/30'
                    : 'text-white/70 hover:text-white bg-black/30',
                )}
              >
                <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addToQueue(station);
                }}
                aria-label={`Add ${station.name} to queue`}
                className="p-1.5 rounded-full text-white/70 hover:text-white bg-black/30 backdrop-blur-md transition-colors"
              >
                <Plus size={14} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void shareStation(station);
                }}
                aria-label={`Share ${station.name}`}
                className="p-1.5 rounded-full text-white/70 hover:text-white bg-black/30 backdrop-blur-md transition-colors"
              >
                <Share2 size={14} />
              </button>
            </div>
          )}
        </div>

        <div>
          <p
            className="font-display text-base font-bold mb-0.5 line-clamp-1 transition-colors duration-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
            style={{
              color: hovered ? station.color : 'rgba(255,255,255,0.96)',
              letterSpacing: '-0.01em',
            }}
          >
            {station.name}
          </p>
          <p className="text-[12px] text-white/85 line-clamp-1 font-medium drop-shadow">
            {station.genre}
          </p>
        </div>

        {/* Bitrate + rating indicator (subtle, bottom-left). */}
        <span
          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5"
          aria-hidden="true"
        >
          <span className="font-mono text-[9px] tracking-wider text-white/45">
            {station.bitrate}k
          </span>
          {rating > 0 && (
            <span
              className="inline-flex items-center gap-0.5 text-[9px] font-mono"
              style={{ color: '#fbbf24' }}
              aria-label={`Rated ${rating} of 5 stars`}
            >
              <Star size={9} strokeWidth={1.5} fill="currentColor" />
              {rating}
            </span>
          )}
        </span>

        <span
          className={cn(
            'absolute bottom-3 right-3 flex items-center justify-center rounded-full transition-all duration-300',
            hovered ? 'w-11 h-11' : 'w-9 h-9',
          )}
          style={{
            background: station.color,
            color: '#fff',
            boxShadow: hovered
              ? `0 10px 28px -6px ${station.color}, 0 0 0 4px ${station.color}22`
              : `0 6px 20px -8px ${station.color}`,
            opacity: hovered || isCurrent ? 1 : 0.85,
          }}
          aria-hidden="true"
        >
          {isCurrent && isPlaying ? (
            <Pause size={hovered ? 16 : 14} fill="currentColor" />
          ) : (
            <Play size={hovered ? 16 : 14} fill="currentColor" className="ml-0.5" />
          )}
        </span>
      </div>
    </motion.div>
  );
}

export const StationCard = memo(StationCardImpl);

interface StationCardSkeletonProps {
  size?: 'sm' | 'md' | 'lg';
}

export function StationCardSkeleton({ size = 'md' }: StationCardSkeletonProps) {
  const config = SIZE_CONFIG[size];
  return (
    <div
      className={cn(
        'relative overflow-hidden border border-[var(--border-strong)]',
        config.card,
        config.radius,
      )}
      aria-hidden="true"
    >
      <div className="absolute inset-0 animate-shimmer" />
      <div className="relative h-full flex flex-col justify-between p-4">
        <div className="w-10 h-10 rounded-full bg-white/5" />
        <div className="space-y-1.5">
          <div className="h-2.5 w-3/5 rounded bg-white/10" />
          <div className="h-2 w-2/5 rounded bg-white/5" />
        </div>
      </div>
    </div>
  );
}
