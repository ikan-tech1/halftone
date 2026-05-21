import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { Tooltip } from '../shared/Tooltip';

const MINI_WIDTH = 300;
const MINI_HEIGHT = 60;
const EDGE_PADDING = 12;

function clampPosition(x: number, y: number): { x: number; y: number } {
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - MINI_WIDTH - EDGE_PADDING);
  const maxY = Math.max(EDGE_PADDING, window.innerHeight - MINI_HEIGHT - EDGE_PADDING);
  return {
    x: Math.min(maxX, Math.max(EDGE_PADDING, x)),
    y: Math.min(maxY, Math.max(EDGE_PADDING, y)),
  };
}

export function MiniPlayer() {
  const navigate = useNavigate();
  const miniMode = useUIStore((s) => s.miniMode);
  const setMiniMode = useUIStore((s) => s.setMiniMode);
  const miniPosition = useUIStore((s) => s.miniPosition);
  const setMiniPosition = useUIStore((s) => s.setMiniPosition);

  const station = usePlayerStore((s) => s.currentStation);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const isMuted = usePlayerStore((s) => s.isMuted);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);

  // True if anything is loaded in the player
  const hasContent = !!(station || currentTrack);

  const dragOriginRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!miniMode) return;
    const initial = clampPosition(
      window.innerWidth - MINI_WIDTH - EDGE_PADDING * 2,
      window.innerHeight - MINI_HEIGHT - EDGE_PADDING * 6,
    );
    // Only re-center if the persisted position is invalid (offscreen on resize).
    const clamped = clampPosition(miniPosition.x, miniPosition.y);
    if (clamped.x !== miniPosition.x || clamped.y !== miniPosition.y) {
      setMiniPosition(miniPosition.x === 24 && miniPosition.y === 24 ? initial : clamped);
    }
  }, [miniMode, miniPosition.x, miniPosition.y, setMiniPosition]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent): void => {
      const origin = dragOriginRef.current;
      if (!origin) return;
      const dx = e.clientX - origin.startX;
      const dy = e.clientY - origin.startY;
      const next = clampPosition(origin.x + dx, origin.y + dy);
      setMiniPosition(next);
    };
    const onUp = (): void => {
      setDragging(false);
      dragOriginRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragging, setMiniPosition]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    if ((e.target as HTMLElement).closest('[data-no-drag]')) return;
    dragOriginRef.current = {
      x: miniPosition.x,
      y: miniPosition.y,
      startX: e.clientX,
      startY: e.clientY,
    };
    setDragging(true);
  };

  return (
    <AnimatePresence>
      {miniMode && (
        <motion.div
          key="mini-player"
          initial={prefersReduced ? false : { opacity: 0, scale: 0.85, y: 20 }}
          animate={prefersReduced ? { opacity: 1, scale: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 20 }}
          transition={
            prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.16, 1.04, 0.32, 1.02] }
          }
          onPointerDown={handlePointerDown}
          className={cn(
            'fixed z-50 select-none cursor-grab active:cursor-grabbing',
            ' flex items-center gap-2 px-2.5 rounded-[var(--radius-lg)] border border-[var(--border-hover)] shadow-2xl',
          )}
          style={{
            left: miniPosition.x,
            top: miniPosition.y,
            width: MINI_WIDTH,
            height: MINI_HEIGHT,
            boxShadow: station
              ? `0 18px 60px -20px ${station.color}99, 0 0 0 1px ${station.color}33`
              : '0 18px 60px -20px rgba(0,0,0,0.6)',
          }}
          role="region"
          aria-label="Mini player"
        >
          {currentTrack ? (
            <>
              {currentTrack.artworkUrl ? (
                <img
                  src={currentTrack.artworkUrl}
                  alt={currentTrack.title}
                  className="w-10 h-10 object-cover rounded shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <div
                  className="relative w-10 h-10 rounded flex items-center justify-center text-xl shrink-0"
                  style={{ background: 'var(--bg-inset)' }}
                  aria-hidden="true"
                >
                  ♪
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                  {currentTrack.title}
                </p>
                <p className="text-[10px] text-[var(--text-secondary)] truncate">
                  {isBuffering ? 'Buffering…' : currentTrack.artist}
                </p>
              </div>
            </>
          ) : station ? (
            <>
              <div
                className="relative w-10 h-10 rounded-[10px] flex items-center justify-center text-xl shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${station.color}66, ${station.color}22)`,
                  border: `1px solid ${station.color}55`,
                }}
                aria-hidden="true"
              >
                {station.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                  {station.name}
                </p>
                <p className="text-[10px] text-[var(--text-secondary)] truncate">
                  {isBuffering ? 'Buffering…' : isPlaying ? 'Live · drag to move' : 'Paused'}
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 text-[11px] text-[var(--text-tertiary)] font-mono uppercase tracking-wider px-2">
              Ready · pick a track
            </div>
          )}
          <div className="flex items-center gap-0.5" data-no-drag>
            <Tooltip content={isPlaying ? 'Pause' : 'Play'}>
              <button
                type="button"
                onClick={togglePlay}
                disabled={!hasContent}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors disabled:opacity-40"
              >
                {isBuffering ? (
                  <Loader2 size={14} className="animate-spin-slow" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause size={14} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play size={14} fill="currentColor" className="ml-0.5" aria-hidden="true" />
                )}
              </button>
            </Tooltip>
            <Tooltip content={isMuted ? 'Unmute' : 'Mute'}>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                aria-pressed={isMuted}
                className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                {isMuted ? (
                  <VolumeX size={12} aria-hidden="true" />
                ) : (
                  <Volume2 size={12} aria-hidden="true" />
                )}
              </button>
            </Tooltip>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((isMuted ? 0 : volume) * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label="Mini player volume"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((isMuted ? 0 : volume) * 100)}
              className="hidden xl:block w-16 mr-1"
            />
            <Tooltip content="Expand player">
              <button
                type="button"
                onClick={() => {
                  setMiniMode(false);
                  navigate('/now-playing');
                }}
                aria-label="Expand player"
                className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <Maximize2 size={12} aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content="Close mini player">
              <button
                type="button"
                onClick={() => setMiniMode(false)}
                aria-label="Close mini player"
                className="w-7 h-7 flex items-center justify-center rounded-full text-[var(--text-tertiary)] hover:text-[var(--ht-hot-coral)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <X size={11} aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
