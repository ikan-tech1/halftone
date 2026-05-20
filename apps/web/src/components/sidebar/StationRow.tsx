import type { Station } from '@halftone/state';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Heart,
  Info,
  ListMusic,
  Loader2,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { Tooltip } from '../shared/Tooltip';

interface StationRowProps {
  station: Station;
}

interface ContextMenuPos {
  x: number;
  y: number;
}

function StationRowImpl({ station }: StationRowProps) {
  const currentId = usePlayerStore((s) => s.currentStation?.id ?? null);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const setStation = usePlayerStore((s) => s.setStation);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const isFavorite = useLibraryStore((s) => s.favorites.includes(station.id));
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const addSavedSong = useLibraryStore((s) => s.addSavedSong);
  const playlists = useLibraryStore((s) => s.playlists);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const setShowDetail = useUIStore((s) => s.setShowDetail);
  const openPanel = useUIStore((s) => s.openPanel);

  const [menuPos, setMenuPos] = useState<ContextMenuPos | null>(null);
  const [heartPop, setHeartPop] = useState<boolean>(false);
  const [clickFlash, setClickFlash] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const isCurrent = currentId === station.id;
  const showLoading = isCurrent && isBuffering;
  const showPlaying = isCurrent && isPlaying && !isBuffering;

  useEffect(() => {
    if (!menuPos) return;
    const close = (): void => setMenuPos(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [menuPos]);

  const handlePlay = (e?: React.MouseEvent | React.KeyboardEvent): void => {
    if (e && 'button' in e && e.button !== 0) return;
    setClickFlash(true);
    window.setTimeout(() => setClickFlash(false), 350);
    if (isCurrent) {
      togglePlay();
    } else {
      setStation(station);
    }
  };

  const handleContextMenu = (e: React.MouseEvent): void => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  const handleMoreClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
    setMenuPos({ x: rect.right, y: rect.bottom });
  };

  const handleOpenDetail = (): void => {
    if (!isCurrent) setStation(station);
    setShowDetail(true);
  };

  const handleFavoriteClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setHeartPop(true);
    toggleFavorite(station.id);
    window.setTimeout(() => setHeartPop(false), 450);
  };

  return (
    <>
      <div
        className={cn(
          'group relative flex items-center gap-3.5 mx-2 my-1 px-3.5 py-2.5 min-h-[72px] rounded-[var(--radius)] cursor-pointer transition-all duration-300 overflow-hidden',
          isCurrent
            ? 'border border-[var(--border-hover)] bg-[var(--bg-surface-hover)]'
            : 'border border-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:scale-[1.01]',
        )}
        onClick={(e) => handlePlay(e)}
        onContextMenu={handleContextMenu}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePlay(e);
            return;
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            const parent = (e.currentTarget as HTMLElement).parentElement;
            if (!parent) return;
            const items = Array.from(
              parent.querySelectorAll<HTMLElement>('[role="button"][tabindex="0"]'),
            );
            const idx = items.indexOf(e.currentTarget as HTMLElement);
            if (idx < 0) return;
            e.preventDefault();
            const next = e.key === 'ArrowDown' ? idx + 1 : idx - 1;
            const target = items[Math.max(0, Math.min(items.length - 1, next))];
            target?.focus();
            return;
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        aria-label={`Play ${station.name}`}
        aria-current={isCurrent ? 'true' : undefined}
        style={{
          boxShadow: isCurrent
            ? `inset 0 0 24px ${station.color}1c, inset 3px 0 0 ${station.color}`
            : undefined,
        }}
      >
        {/* Click flash for visual feedback */}
        <span
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-300',
            clickFlash ? 'opacity-100' : 'opacity-0',
          )}
          style={{
            background: `radial-gradient(circle at 30% 50%, ${station.color}55, transparent 70%)`,
          }}
          aria-hidden="true"
        />
        {/* Gradient hover background that shifts in. */}
        <span
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, ${station.color}1f 0%, var(--bg-surface) 60%, transparent 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Left accent border in station color (always for current, on hover otherwise). */}
        <span
          className={cn(
            'pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full transition-all duration-300',
            isCurrent ? 'h-7 opacity-100' : 'h-0 opacity-0 group-hover:h-7 group-hover:opacity-100',
          )}
          style={{
            background: station.color,
            boxShadow: `0 0 12px ${station.color}99`,
          }}
          aria-hidden="true"
        />

        <div
          className={cn(
            'relative w-14 h-14 rounded-[12px] shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-110 border border-[var(--border-strong)]',
            showPlaying && 'ring-2 ring-offset-0',
          )}
          style={{
            backgroundColor: '#0a0a10',
            boxShadow: showPlaying
              ? `0 0 0 2px ${station.color}, 0 0 18px 2px ${station.color}66, inset 0 0 20px ${station.color}22`
              : isCurrent
                ? `var(--shadow-sm), 0 6px 18px -6px ${station.color}88`
                : 'var(--shadow-sm)',
          }}
          aria-hidden="true"
        >
          <span
            className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
            style={{ backgroundImage: `url("${generateStationArtURL(station)}")` }}
          />
          <span
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)',
            }}
          />
          <span
            className={cn(
              'absolute bottom-0.5 right-0.5 text-[11px] leading-none drop-shadow-md transition-transform',
              showPlaying && 'animate-pulse-soft',
            )}
          >
            {station.icon}
          </span>
          {showPlaying && (
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${station.color}55, transparent 65%)`,
              }}
            />
          )}
          {showLoading && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
              <Loader2 size={14} className="text-white animate-spin" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div
            className={cn(
              'font-display text-[14px] truncate transition-colors flex items-center gap-2',
              isCurrent ? 'font-semibold' : 'font-semibold text-[var(--text-primary)]',
            )}
            style={
              isCurrent
                ? { color: station.color, letterSpacing: '-0.005em' }
                : { letterSpacing: '-0.005em' }
            }
          >
            <span className="truncate">{station.name}</span>
            {showPlaying && (
              <span
                className="inline-flex items-end gap-[2px] h-3 shrink-0"
                aria-hidden="true"
                style={{ color: station.color }}
              >
                <span
                  className="mini-eq-bar"
                  style={{ background: 'currentColor', animationDelay: '0ms' }}
                />
                <span
                  className="mini-eq-bar"
                  style={{ background: 'currentColor', animationDelay: '150ms' }}
                />
                <span
                  className="mini-eq-bar"
                  style={{ background: 'currentColor', animationDelay: '300ms' }}
                />
              </span>
            )}
          </div>
          <div className="text-[12px] text-[var(--text-secondary)] truncate flex items-center gap-1.5 mt-[2px]">
            <span className="truncate">{station.genre}</span>
            <span
              className="quality-badge shrink-0"
              style={{
                color:
                  station.bitrate >= 256
                    ? 'var(--accent-cyan)'
                    : station.bitrate >= 128
                      ? 'var(--accent-green)'
                      : 'var(--accent-yellow)',
                opacity: 0.95,
                fontWeight: 500,
              }}
            >
              {station.bitrate >= 256 ? 'HD' : station.bitrate >= 128 ? 'SD' : 'LO'}
            </span>
          </div>
        </div>

        <div className="relative flex items-center gap-1 shrink-0">
          <Tooltip content="Add to queue">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addToQueue(station);
              }}
              aria-label={`Add ${station.name} to queue`}
              className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out hover:bg-[var(--bg-surface-hover)]"
              style={{ transitionDelay: '40ms' }}
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip content={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
            <button
              type="button"
              onClick={handleFavoriteClick}
              aria-label={
                isFavorite ? `Remove ${station.name} from favorites` : `Favorite ${station.name}`
              }
              aria-pressed={isFavorite}
              className={cn(
                'relative p-1.5 rounded-full hover:bg-[var(--bg-surface-hover)] transition-all duration-200 ease-out',
                isFavorite
                  ? 'text-[var(--accent-pink)] opacity-100 translate-x-0'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0',
                heartPop && 'animate-heart-pop',
              )}
              style={isFavorite ? undefined : { transitionDelay: '80ms' }}
            >
              <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
              {heartPop && isFavorite && (
                <span
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  {Array.from({ length: 4 }).map((_, i) => {
                    const angle = (i / 4) * Math.PI * 2;
                    const dx = Math.cos(angle) * 14;
                    const dy = Math.sin(angle) * 14;
                    return (
                      <motion.span
                        key={i}
                        initial={{ opacity: 1, x: 0, y: 0, scale: 0.8 }}
                        animate={{ opacity: 0, x: dx, y: dy, scale: 0.2 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="absolute w-1 h-1 rounded-full"
                        style={{
                          background: 'var(--accent-pink)',
                          boxShadow: '0 0 4px var(--accent-pink)',
                        }}
                      />
                    );
                  })}
                </span>
              )}
            </button>
          </Tooltip>
          <Tooltip content="More actions">
            <button
              type="button"
              onClick={handleMoreClick}
              aria-label={`More actions for ${station.name}`}
              aria-haspopup="menu"
              className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out hover:bg-[var(--bg-surface-hover)]"
              style={{ transitionDelay: '120ms' }}
            >
              <MoreHorizontal size={14} aria-hidden="true" />
            </button>
          </Tooltip>

          {isCurrent && (
            <span
              className="flex items-center justify-center w-7 h-7 rounded-full"
              style={{ background: station.color }}
              aria-hidden="true"
            >
              {showLoading ? (
                <Loader2 size={12} className="text-white animate-spin" />
              ) : isPlaying ? (
                <Pause size={12} className="text-white" fill="currentColor" />
              ) : (
                <Play size={12} className="text-white" fill="currentColor" />
              )}
            </span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {menuPos && (
          <motion.div
            ref={menuRef}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
            animate={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.12 }}
            style={{ top: menuPos.y, left: menuPos.x }}
            className="fixed z-50 min-w-[180px] glass-surface rounded-[var(--radius)] border border-[var(--border-strong)] py-1 shadow-2xl"
            role="menu"
            aria-label={`${station.name} actions`}
            onClick={(e) => e.stopPropagation()}
          >
            <MenuItem
              icon={<Play size={12} />}
              label="Play now"
              onClick={() => {
                setStation(station);
                setMenuPos(null);
              }}
            />
            <MenuItem
              icon={<Info size={12} />}
              label="Show details"
              onClick={() => {
                handleOpenDetail();
                setMenuPos(null);
              }}
            />
            <MenuItem
              icon={<Plus size={12} />}
              label="Add to queue"
              onClick={() => {
                addToQueue(station);
                openPanel('queue');
                setMenuPos(null);
              }}
            />
            <MenuItem
              icon={
                <Heart
                  size={12}
                  fill={isFavorite ? 'currentColor' : 'none'}
                  className={isFavorite ? 'text-[var(--accent-pink)]' : ''}
                />
              }
              label={isFavorite ? 'Unfavorite' : 'Favorite'}
              onClick={() => {
                toggleFavorite(station.id);
                setMenuPos(null);
              }}
            />
            <MenuItem
              icon={<Bookmark size={12} />}
              label="Save song"
              onClick={() => {
                addSavedSong({
                  stationName: station.name,
                  genre: station.genre,
                  icon: station.icon,
                  color: station.color,
                });
                setMenuPos(null);
              }}
            />
            {playlists.length > 0 && (
              <div className="border-t border-[var(--border-strong)] my-1 pt-1">
                <p className="px-3 pb-1 text-[9px] uppercase tracking-wider font-mono text-[var(--text-tertiary)]">
                  Add to playlist
                </p>
                {playlists.map((p) => (
                  <MenuItem
                    key={p.id}
                    icon={<ListMusic size={11} />}
                    label={p.name}
                    onClick={() => {
                      addToPlaylist(p.id, station.id);
                      setMenuPos(null);
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="menuitem"
      className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors text-left"
    >
      <span className="text-[var(--text-secondary)]">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
    </button>
  );
}

export const StationRow = memo(StationRowImpl);
