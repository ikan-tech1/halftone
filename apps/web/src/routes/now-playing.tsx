/**
 * /now-playing — the room.
 *
 * HALFTONE_SPEC.md §4.6: full-bleed album art (or visualizer) on one half;
 * lyrics / queue / why / stems panel on the other half. Hero title in display
 * italic at clamp(64px, 12vw, 200px). Adaptive Vibrant palette overrides
 * `--ht-accent` only; the brand vars themselves stay sacred.
 *
 * Mobile compresses the two columns into a stack with a sticky transport.
 * Desktop runs the visual on the left ~58% and the panel dock on the right.
 *
 * Keyboard shortcuts (per spec §4.6):
 *   - Spacebar  → play/pause (when no input has focus)
 *   - Arrow ←/→ → seek -10s / +10s
 *   - M         → mute toggle
 *   - L         → toggle lyrics panel
 *   - Q         → toggle queue panel
 *
 * Scope: this file + components/now-playing/*. Player store + visualizer
 * package + lyrics edge function are read-only.
 */

import { Heart, ListMusic, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AboutPanel } from '../components/about-song/AboutPanel';
import { Hero, type HeroMode } from '../components/now-playing/Hero';
import { IdleSurface } from '../components/now-playing/IdleSurface';
import { LyricsPanel } from '../components/now-playing/LyricsPanel';
import { PanelDock } from '../components/now-playing/PanelDock';
import { ProgressBar } from '../components/now-playing/ProgressBar';
import { QueuePanel } from '../components/now-playing/QueuePanel';
import { SteerChips } from '../components/now-playing/SteerChips';
import { StemsPanel } from '../components/now-playing/StemsPanel';
import { type RepeatMode, TransportRow } from '../components/now-playing/TransportRow';
import { WhyPanel } from '../components/now-playing/WhyPanel';
import type { PanelId } from '../components/now-playing/types';
import { useCatalog } from '../hooks/useCatalog';
import { useLibraryStore } from '../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

function isEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

const SOURCE_LABEL: Record<string, string> = {
  youtube: 'via YouTube',
  archive: 'via Internet Archive',
  ia: 'via Internet Archive',
  jamendo: 'via Jamendo',
  local: 'local file',
  apple: 'via Apple Music',
  subsonic: 'via Subsonic',
};

const LOSSLESS_SOURCES = new Set(['archive', 'ia', 'local']);

export default function NowPlayingRoute() {
  const navigate = useNavigate();

  // ── Player state ────────────────────────────────────────────────────────────
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const trackPositionMs = usePlayerStore((s) => s.trackPositionMs);
  const tickTrackPosition = usePlayerStore((s) => s.tickTrackPosition);
  const trackQueue = usePlayerStore((s) => s.trackQueue);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);

  // ── Library + UI state ──────────────────────────────────────────────────────
  const favoriteId = currentTrack?.id ?? null;
  const isFavorite = useLibraryStore((s) =>
    favoriteId ? s.favorites.includes(favoriteId) : false,
  );
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const pushToast = useUIStore((s) => s.pushToast);

  // ── Local UI state ──────────────────────────────────────────────────────────
  const [heroMode, setHeroMode] = useState<HeroMode>('artwork');
  const [panel, setPanel] = useState<PanelId>('lyrics');
  const [panelOpen, setPanelOpen] = useState(true);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [steered, setSteered] = useState<Set<string>>(new Set());
  const [lastVolume, setLastVolume] = useState(volume > 0 ? volume : 0.75);

  useEffect(() => {
    if (volume > 0) setLastVolume(volume);
  }, [volume]);

  // ── Catalog fallback for idle / queue continuation ──────────────────────────
  const { tracks: catalogTracks } = useCatalog();
  const idleSuggestions = useMemo(() => {
    // Three from the seed catalog. We keep it deterministic so the surface
    // doesn't flicker between renders.
    if (catalogTracks.length === 0) return [];
    return catalogTracks.slice(0, 3);
  }, [catalogTracks]);

  // ── rAF tick for live progress bar (mirrors the legacy route's approach) ───
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!currentTrack || !isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    const tick = () => {
      tickTrackPosition();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [currentTrack, isPlaying, tickTrackPosition]);

  // ── Adaptive palette override (track.accentColor → --ht-accent) ────────────
  useEffect(() => {
    if (!currentTrack?.accentColor) return;
    const root = document.documentElement;
    const prev = root.style.getPropertyValue('--ht-accent');
    root.style.setProperty('--ht-accent', currentTrack.accentColor);
    return () => {
      if (prev) root.style.setProperty('--ht-accent', prev);
      else root.style.removeProperty('--ht-accent');
    };
  }, [currentTrack?.accentColor]);

  // ── Lock body scroll while the room is mounted ──────────────────────────────
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // ── Keyboard shortcuts ──────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditingTarget(e.target)) return;
      switch (e.key) {
        case ' ':
        case 'Spacebar':
          e.preventDefault();
          if (currentTrack) togglePlay();
          break;
        case 'ArrowRight':
          if (!e.shiftKey && currentTrack) {
            e.preventDefault();
            const max = currentTrack.durationMs ?? 0;
            seekTo(Math.min(max, trackPositionMs + 10_000));
          }
          break;
        case 'ArrowLeft':
          if (!e.shiftKey && currentTrack) {
            e.preventDefault();
            seekTo(Math.max(0, trackPositionMs - 10_000));
          }
          break;
        case 'm':
        case 'M':
          if (volume > 0) setVolume(0);
          else setVolume(lastVolume);
          break;
        case 'l':
        case 'L':
          setPanel('lyrics');
          setPanelOpen(true);
          break;
        case 'q':
        case 'Q':
          setPanel('queue');
          setPanelOpen(true);
          break;
        case 'Escape':
          if (panelOpen) {
            setPanelOpen(false);
          } else {
            navigate(-1);
          }
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    currentTrack,
    togglePlay,
    seekTo,
    trackPositionMs,
    volume,
    setVolume,
    lastVolume,
    panelOpen,
    navigate,
  ]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const onTitleClick = useCallback(() => {
    const url = window.location.href;
    void navigator.clipboard
      .writeText(url)
      .then(() => {
        pushToast({
          message: 'Link copied',
          description: currentTrack ? `${currentTrack.title} — ${currentTrack.artist}` : undefined,
          tone: 'success',
        });
      })
      .catch(() => {
        pushToast({ message: 'Could not copy link', tone: 'error' });
      });
  }, [currentTrack, pushToast]);

  const onToggleFavorite = useCallback(() => {
    if (!favoriteId) return;
    toggleFavorite(favoriteId);
  }, [favoriteId, toggleFavorite]);

  const onJumpQueue = useCallback(
    (index: number) => {
      const target = trackQueue[index];
      if (!target) return;
      const rest = trackQueue.slice(index + 1);
      playTrack(target, { queue: rest });
    },
    [trackQueue, playTrack],
  );

  const onSetQueue = useCallback((next: CatalogTrack[]) => {
    // Zustand allows external setState for non-action store mutations. We use
    // it here for drag-reorder + remove rather than modifying the store.
    usePlayerStore.setState({ trackQueue: next });
  }, []);

  const onCycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'));
  }, []);

  const onToggleSteer = useCallback((id: string) => {
    setSteered((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const onPlayIdleSuggestion = useCallback(
    (track: CatalogTrack, queue: CatalogTrack[]) => {
      playTrack(track, { queue });
    },
    [playTrack],
  );

  const onAskAboutSong = useCallback(() => {
    setPanel('about');
    setPanelOpen(true);
  }, []);

  // ── Idle (no track) ─────────────────────────────────────────────────────────
  if (!currentTrack) {
    return (
      <div
        className="fixed left-0 right-0 top-0 z-40 flex flex-col"
        style={{ background: 'var(--ht-surface)', bottom: 88 }}
        aria-label="Now playing — idle"
      >
        <IdleSurface suggestions={idleSuggestions} onPlay={onPlayIdleSuggestion} />
      </div>
    );
  }

  // ── Active surface ──────────────────────────────────────────────────────────
  const durationMs = currentTrack.durationMs ?? 0;
  const accentColor = currentTrack.accentColor;
  const sourceKey = currentTrack.source ?? 'archive';
  const sourceLabel = SOURCE_LABEL[sourceKey] ?? undefined;
  const lossless = LOSSLESS_SOURCES.has(sourceKey);
  const stemsAvailable = sourceKey === 'local';

  return (
    <div
      className="fixed left-0 right-0 top-0 z-40 flex flex-col"
      style={{ background: 'var(--ht-surface)', bottom: 88 }}
      aria-label={`Now playing — ${currentTrack.title} by ${currentTrack.artist}`}
    >
      <style>{`
        @keyframes np-panel-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT — hero (full-bleed visual + title) */}
        <div className="relative flex-shrink-0 lg:flex-1 lg:min-h-0 lg:basis-[58%] lg:max-w-[58%]">
          <Hero
            mode={heroMode}
            onToggleMode={() => setHeroMode((m) => (m === 'artwork' ? 'visualizer' : 'artwork'))}
            artworkUrl={currentTrack.artworkUrl}
            title={currentTrack.title}
            artist={currentTrack.artist}
            album={currentTrack.album}
            year={currentTrack.year}
            sourceLabel={sourceLabel}
            lossless={lossless}
            onTitleClick={onTitleClick}
          />
        </div>

        {/* RIGHT — panel dock (or panel-toggle column when closed) */}
        {panelOpen ? (
          <div className="lg:basis-[42%] lg:max-w-[42%] flex flex-col min-h-0">
            <PanelDock active={panel} onChange={setPanel}>
              {panel === 'lyrics' && (
                <LyricsPanel
                  artist={currentTrack.artist}
                  title={currentTrack.title}
                  positionMs={trackPositionMs}
                  isPlaying={isPlaying}
                  onSeek={seekTo}
                  onAskAboutSong={onAskAboutSong}
                />
              )}
              {panel === 'queue' && (
                <QueuePanel
                  currentTrack={currentTrack}
                  queue={trackQueue}
                  setQueue={onSetQueue}
                  onJump={onJumpQueue}
                />
              )}
              {panel === 'about' && (
                <AboutPanel
                  trackId={currentTrack.id}
                  title={currentTrack.title}
                  artist={currentTrack.artist}
                  album={currentTrack.album}
                  year={currentTrack.year}
                />
              )}
              {panel === 'why' && (
                <WhyPanel artist={currentTrack.artist} title={currentTrack.title} />
              )}
              {panel === 'stems' && <StemsPanel available={stemsAvailable} />}
            </PanelDock>
          </div>
        ) : (
          <div
            className="hidden lg:flex flex-col items-center justify-start gap-3 px-2 py-6"
            style={{
              width: 56,
              borderLeft: '1px solid var(--ht-rule)',
              background: 'var(--ht-surface)',
            }}
            aria-hidden="false"
          >
            <button
              type="button"
              onClick={() => {
                setPanel('lyrics');
                setPanelOpen(true);
              }}
              aria-label="Open lyrics panel"
              className="w-9 h-9 flex items-center justify-center transition-colors"
              style={{ color: 'var(--ht-text-muted)' }}
            >
              <Sparkles size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPanel('queue');
                setPanelOpen(true);
              }}
              aria-label="Open queue panel"
              className="w-9 h-9 flex items-center justify-center transition-colors"
              style={{ color: 'var(--ht-text-muted)' }}
            >
              <ListMusic size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM — transport, progress, steer chips, action row */}
      <footer
        className="flex-shrink-0 px-4 sm:px-8 py-4"
        style={{
          background: 'var(--ht-surface)',
          borderTop: '1px solid var(--ht-rule)',
        }}
      >
        <div className="max-w-[1400px] mx-auto flex flex-col gap-3">
          <ProgressBar
            positionMs={trackPositionMs}
            durationMs={durationMs}
            onSeek={seekTo}
            accentColor={accentColor}
          />
          <div className="flex items-center gap-4">
            {/* Left — like + panel toggle */}
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? 'Remove from likes' : 'Like this track'}
                className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                style={{
                  color: isFavorite ? 'var(--ht-hot-coral)' : 'var(--ht-text-muted)',
                }}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPanelOpen((o) => !o)}
                aria-pressed={panelOpen}
                aria-label={panelOpen ? 'Close side panel' : 'Open side panel'}
                className="hidden lg:flex w-10 h-10 items-center justify-center transition-transform hover:scale-105 active:scale-95"
                style={{ color: 'var(--ht-text-muted)' }}
              >
                <ListMusic size={16} aria-hidden="true" />
              </button>
            </div>

            {/* Center — transport */}
            <div className="flex-shrink-0">
              <TransportRow
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                onTogglePlay={togglePlay}
                onPrev={prev}
                onNext={next}
                shuffleOn={shuffleOn}
                onToggleShuffle={() => setShuffleOn((v) => !v)}
                repeatMode={repeatMode}
                onCycleRepeat={onCycleRepeat}
                accentColor={accentColor}
              />
            </div>

            {/* Right — placeholder symmetric counterweight (panel toggle on mobile lives here) */}
            <div className="flex items-center justify-end gap-1 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setPanelOpen((o) => !o)}
                aria-pressed={panelOpen}
                aria-label={panelOpen ? 'Close side panel' : 'Open side panel'}
                className="lg:hidden w-10 h-10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                style={{ color: 'var(--ht-text-muted)' }}
              >
                <ListMusic size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <SteerChips active={steered} onToggle={onToggleSteer} />
        </div>
      </footer>
    </div>
  );
}
