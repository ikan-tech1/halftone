import { useSwipe } from '@halftone/util';
import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlarmClock as AlarmIcon,
  BarChart3,
  Gauge,
  Minimize2,
  PictureInPicture2,
  Waves,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getNextAlarm } from '../../hooks/useAlarm';
import { useAlarmStore } from '../../stores/alarmStore';
import { useAmbientStore } from '../../stores/ambientStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { generateStationArtURL } from '../../utils/generateStationArt';
import { MiniVisualizer } from '../shared/MiniVisualizer';
import { Tooltip } from '../shared/Tooltip';
import { Controls } from './Controls';
import { RecordButton } from './RecordButton';
import { SleepTimer } from './SleepTimer';
import { VolumeSlider } from './VolumeSlider';

export function PlayerBar() {
  const station = usePlayerStore((s) => s.currentStation);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const trackPositionMs = usePlayerStore((s) => s.trackPositionMs);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const fallbackNotice = usePlayerStore((s) => s.fallbackNotice);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const sleepTimerRemaining = usePlayerStore((s) => s.sleepTimerRemaining);

  // Track mode: show catalog track info instead of station info.
  const isTrackMode = !!currentTrack && !station;
  const volumeNormalization = usePlayerStore((s) => s.volumeNormalizationEnabled);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const openPanel = useUIStore((s) => s.openPanel);
  const miniMode = useUIStore((s) => s.miniMode);
  const setMiniMode = useUIStore((s) => s.setMiniMode);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const setShowDetail = useUIStore((s) => s.setShowDetail);
  const togglePanel = useUIStore((s) => s.togglePanel);
  const setNowPlayingExpanded = useUIStore((s) => s.setNowPlayingExpanded);
  const ambientEnabled = useAmbientStore((s) => s.enabled);
  const alarms = useAlarmStore((s) => s.alarms);
  const nextAlarm = useMemo(() => getNextAlarm(alarms), [alarms]);
  const prefersReduced = usePrefersReducedMotion();

  const footerRef = useRef<HTMLElement | null>(null);
  // Track elapsed seconds since the current stream started playing.
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const stationIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!station || !isPlaying || isBuffering) {
      return;
    }
    if (stationIdRef.current !== station.id) {
      stationIdRef.current = station.id;
      setElapsedSeconds(0);
    }
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [station, isPlaying, isBuffering]);
  useEffect(() => {
    if (!station) {
      setElapsedSeconds(0);
      stationIdRef.current = null;
    } else if (stationIdRef.current !== station.id) {
      setElapsedSeconds(0);
      stationIdRef.current = station.id;
    }
  }, [station]);

  const formatElapsed = (s: number): string => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    const h = Math.floor(m / 60);
    const min = m % 60;
    if (h > 0) return `${h}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    return `${min}:${String(sec).padStart(2, '0')}`;
  };
  // Mobile gestures: swipe left/right = skip station, swipe up = expand to detail.
  useSwipe(footerRef as React.RefObject<HTMLElement | null>, {
    onSwipeLeft: () => {
      if (station) next();
    },
    onSwipeRight: () => {
      if (station) prev();
    },
    onSwipeUp: () => {
      if (!station) return;
      setActiveSection('stations');
      setShowDetail(true);
      setNowPlayingExpanded(true);
    },
    ignoreSelector: 'button, input, a, [role="button"], [role="slider"]',
    threshold: 50,
  });

  const fadeActive =
    sleepTimerRemaining !== null && sleepTimerRemaining <= 30 && sleepTimerRemaining > 0;

  const statusLabel = isTrackMode
    ? isPlaying
      ? (currentTrack.genre ?? 'Playing')
      : 'Paused'
    : !station
      ? 'Ready'
      : fallbackNotice
        ? fallbackNotice
        : isBuffering
          ? 'Buffering'
          : isPlaying
            ? 'Live'
            : 'Paused';

  const statusColor = isTrackMode
    ? isPlaying
      ? 'var(--ht-acid-lime)'
      : 'var(--text-secondary)'
    : !station
      ? 'var(--text-tertiary)'
      : isBuffering
        ? 'var(--ht-ochre)'
        : isPlaying
          ? 'var(--ht-acid-lime)'
          : 'var(--text-secondary)';

  const qualityTier = !station
    ? null
    : station.bitrate >= 256
      ? { label: 'HD', color: 'var(--ht-cobalt)', tip: `Hi-fi · ${station.bitrate} kbps` }
      : station.bitrate >= 128
        ? { label: 'SD', color: 'var(--ht-acid-lime)', tip: `Standard · ${station.bitrate} kbps` }
        : {
            label: 'LO',
            color: 'var(--ht-ochre)',
            tip: `Low quality · ${station.bitrate} kbps`,
          };

  // Format mm:ss for track progress
  function formatMs(ms: number): string {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  if (miniMode) return null;

  const showAnimatedBorder = !!station && isPlaying && !isBuffering;

  return (
    <footer
      ref={footerRef}
      className=" noise relative min-h-20 sm:h-[96px] px-3 sm:px-6 flex items-center gap-3 sm:gap-6 border-t border-[var(--border-strong)] safe-pad-bottom touch-pan-y overflow-hidden"
      style={{
        background: station
          ? `linear-gradient(180deg, ${station.color}12, rgba(14,14,22,0.94))`
          : 'rgba(14,14,22,0.92)',
        backdropFilter: 'blur(20px) saturate(150%)',
        WebkitBackdropFilter: 'blur(20px) saturate(150%)',
      }}
      role="region"
      aria-label="Now playing controls"
    >
      {/* Color wash that subtly tints the player bar with the station color. */}
      {station && (
        <span
          className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-700"
          style={{
            background: `linear-gradient(90deg, ${station.color}14 0%, transparent 35%, transparent 65%, ${station.color}10 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {/* Full-width visualizer strip behind the controls. Subtle, audio-reactive. */}
      {station && (
        <span
          className="pointer-events-none absolute left-0 right-0 bottom-0 h-[36px] opacity-25"
          aria-hidden="true"
          style={{
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 100%)',
          }}
        >
          <MiniVisualizer
            width={1600}
            height={36}
            color={station.color}
            mode="spectrum"
            className="w-full h-full"
          />
        </span>
      )}
      {/* Live progress/pulse bar — a 3px gradient at the top that scrolls
          left-to-right continuously to signal the stream is live. */}
      {showAnimatedBorder && (
        <span
          className="live-pulse-bar"
          aria-hidden="true"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${station.color}88 20%, ${station.color} 50%, ${station.color}88 80%, transparent 100%)`,
            boxShadow: `0 0 12px ${station.color}aa, 0 0 24px ${station.color}55`,
          }}
        />
      )}
      <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1 sm:flex-[2]">
        {isTrackMode ? (
          /* ── Catalog track mode ── */
          <>
            <button
              type="button"
              onClick={() => setNowPlayingExpanded(true)}
              className="relative w-16 h-16 shrink-0 overflow-hidden"
              style={{ background: '#0a0a10' }}
              aria-label={`Open ${currentTrack.title}`}
            >
              {currentTrack.artworkUrl && (
                <img
                  src={currentTrack.artworkUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
            </button>
            <div className="min-w-0 flex-1">
              <div
                className="font-display text-[16px] font-semibold text-[var(--text-primary)] truncate"
                aria-live="polite"
                aria-atomic="true"
                style={{ letterSpacing: '-0.015em' }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentTrack.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="block truncate"
                  >
                    {currentTrack.title}
                    <span className="text-[var(--text-secondary)] font-normal">
                      {' · '}
                      {currentTrack.artist}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ background: statusColor }}
                  aria-hidden="true"
                />
                <span
                  className="text-[12px] text-[var(--text-secondary)] truncate hidden sm:block"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {currentTrack.genre ?? statusLabel}
                </span>
                {currentTrack.durationMs > 0 && (
                  <span
                    className="ht-mono text-[var(--text-tertiary)] flex-shrink-0"
                    style={{ fontSize: '11px' }}
                    aria-label={`${formatMs(trackPositionMs)} of ${formatMs(currentTrack.durationMs)}`}
                  >
                    {formatMs(trackPositionMs)} / {formatMs(currentTrack.durationMs)}
                  </span>
                )}
              </div>
              {currentTrack.durationMs > 0 && (
                <div
                  className="mt-1 w-full h-0.5 bg-[var(--border-strong)] overflow-hidden"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((trackPositionMs / currentTrack.durationMs) * 100)}
                >
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(100, (trackPositionMs / currentTrack.durationMs) * 100)}%`,
                      background: 'var(--text-primary)',
                      transition: 'width 0.25s linear',
                    }}
                  />
                </div>
              )}
            </div>
          </>
        ) : station ? (
          <>
            <div className="relative shrink-0">
              {/* Pulsing glow ring when playing — station-colored. */}
              {isPlaying && !isBuffering && !prefersReduced && (
                <span
                  className="absolute -inset-1 rounded-2xl pointer-events-none animate-ping"
                  style={{
                    border: `2px solid ${station.color}33`,
                    animationDuration: '2.6s',
                  }}
                  aria-hidden="true"
                />
              )}
              <Tooltip content={`${station.name} · ${station.genre.split(/[·•]/)[0].trim()}`}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('stations');
                    setShowDetail(true);
                    setNowPlayingExpanded(true);
                  }}
                  className={cn(
                    'group relative w-16 h-16 rounded-xl shrink-0 overflow-hidden transition-all duration-300 hover:scale-[1.08] cursor-pointer',
                  )}
                  style={{
                    backgroundColor: '#0a0a10',
                    boxShadow:
                      isPlaying && !isBuffering
                        ? `var(--shadow-lg), 0 0 0 1px ${station.color}55, 0 0 24px ${station.color}40`
                        : `var(--shadow-md), 0 0 0 1px ${station.color}33`,
                  }}
                  aria-label={`Open ${station.name}`}
                >
                  <span
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url("${generateStationArtURL(station)}")` }}
                  />
                  <span
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to bottom, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)',
                    }}
                  />
                  <span
                    className={cn(
                      'absolute bottom-0.5 right-1 text-sm leading-none drop-shadow-md',
                      isPlaying && !isBuffering && 'animate-pulse-soft',
                    )}
                  >
                    {station.icon}
                  </span>
                  {isPlaying && !isBuffering && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at 35% 35%, ${station.color}55, transparent 70%)`,
                      }}
                    />
                  )}
                </button>
              </Tooltip>
            </div>
            <div
              className="hidden sm:flex flex-col items-start justify-center shrink-0 px-1"
              aria-hidden="true"
            >
              <MiniVisualizer width={60} height={22} color={station.color} mode="auto" />
              <span
                className="mt-1 font-mono text-[10px] text-[var(--text-tertiary)] tabular-nums tracking-wider"
                aria-label={`Elapsed time ${formatElapsed(elapsedSeconds)}`}
              >
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="font-display text-[16px] font-semibold text-[var(--text-primary)] truncate"
                aria-live="polite"
                aria-atomic="true"
                style={{ letterSpacing: '-0.015em' }}
              >
                <AnimatePresence mode="wait">
                  {nowPlaying?.title ? (
                    <motion.span
                      key={`${nowPlaying.title}-${nowPlaying.artist ?? ''}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={prefersReduced ? { duration: 0 } : { duration: 0.2 }}
                      className="block truncate"
                    >
                      {nowPlaying.title}
                      {nowPlaying.artist ? (
                        <span className="text-[var(--text-secondary)] font-normal">
                          {' · '}
                          {nowPlaying.artist}
                        </span>
                      ) : null}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="station-name"
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={prefersReduced ? { duration: 0 } : { duration: 0.2 }}
                      className="block truncate"
                    >
                      {station.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div
                className="text-[13px] text-[var(--text-secondary)] truncate flex items-center gap-1.5 mt-0.5"
                title={`${station.bitrate} kbps · ${station.source.toUpperCase()} · ${station.genre}`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {isPlaying && !isBuffering ? (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[11px] uppercase tracking-wider"
                    style={{
                      background: 'var(--ht-hot-coral)',
                      color: '#fff',
                      fontWeight: 700,
                      boxShadow: '0 0 14px var(--ht-hot-coral), 0 1px 3px rgba(0,0,0,0.45)',
                      textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                    }}
                    aria-label="Live"
                  >
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse-soft"
                      aria-hidden="true"
                    />
                    LIVE
                  </span>
                ) : (
                  <>
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full"
                      style={{ background: statusColor }}
                      aria-hidden="true"
                    />
                    <span>{statusLabel}</span>
                  </>
                )}
                {qualityTier && (
                  <Tooltip content={qualityTier.tip}>
                    <button
                      type="button"
                      onClick={() => openPanel('settings')}
                      aria-label={`Audio quality: ${qualityTier.tip}`}
                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors hover:scale-[1.05]"
                      style={{
                        color: qualityTier.color,
                        borderColor: `${qualityTier.color}88`,
                        background: `${qualityTier.color}22`,
                      }}
                    >
                      <BarChart3 size={10} aria-hidden="true" />
                      {qualityTier.label}
                      <span className="opacity-100 ml-0.5">{station.bitrate}k</span>
                    </button>
                  </Tooltip>
                )}
                {volumeNormalization && (
                  <Tooltip content="Volume normalization is enabled">
                    <button
                      type="button"
                      onClick={() => openPanel('settings')}
                      aria-label="Volume normalization active"
                      className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-mono text-[9px] font-semibold uppercase tracking-wider border transition-colors hover:scale-[1.05]"
                      style={{
                        color: 'var(--ht-accent)',
                        borderColor: 'var(--ht-accent)',
                        background: 'var(--ht-accent)',
                      }}
                    >
                      <Gauge size={9} aria-hidden="true" />
                      NORM
                    </button>
                  </Tooltip>
                )}
                <span className="opacity-50 hidden sm:inline">·</span>
                <span className="truncate hidden sm:inline">
                  {nowPlaying?.title ? station.name : station.genre}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-xs text-[var(--text-tertiary)] font-mono uppercase tracking-[0.2em]">
            <span
              className="inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle"
              style={{ background: statusColor }}
              aria-hidden="true"
            />
            Ready · choose a station
          </div>
        )}
      </div>

      <div className="relative z-10 flex-1 flex justify-center">
        <Controls />
      </div>

      <div className="relative z-10 flex items-center gap-3 sm:gap-4 justify-end flex-1 sm:flex-[2]">
        <RecordButton />
        <Tooltip content={ambientEnabled ? 'Ambient mixer (on)' : 'Ambient mixer'}>
          <button
            type="button"
            onClick={() => togglePanel('ambient')}
            aria-label="Open ambient mixer"
            aria-pressed={ambientEnabled}
            className={cn(
              'hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors',
              ambientEnabled
                ? 'text-[var(--ht-cobalt)] bg-[var(--ht-cobalt)]/10'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
            )}
          >
            <Waves size={14} aria-hidden="true" />
          </button>
        </Tooltip>
        <Tooltip content={nextAlarm ? `Next alarm at ${nextAlarm.time}` : 'Alarms'}>
          <button
            type="button"
            onClick={() => togglePanel('alarm')}
            aria-label={nextAlarm ? `Next alarm at ${nextAlarm.time}` : 'Open alarms'}
            className={cn(
              'hidden sm:inline-flex items-center justify-center gap-1.5 h-8 rounded-full px-2.5 transition-colors',
              nextAlarm
                ? 'text-[var(--ht-ochre)] bg-[var(--ht-ochre)]/10 border border-[var(--ht-ochre)]/30'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
            )}
          >
            <AlarmIcon size={13} aria-hidden="true" />
            {nextAlarm && (
              <span className="font-mono text-[11px] tabular-nums">{nextAlarm.time}</span>
            )}
          </button>
        </Tooltip>
        <SleepTimer />
        <VolumeSlider />
        <Tooltip content="Mini player">
          <button
            type="button"
            onClick={() => setMiniMode(true)}
            aria-label="Minimize to floating player"
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <Minimize2 size={14} aria-hidden="true" />
          </button>
        </Tooltip>
        {/* PiP visualizer button — Tauri desktop only */}
        {typeof window !== 'undefined' &&
          Boolean(
            (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ ||
              (window as unknown as Record<string, unknown>).__TAURI__,
          ) && (
            <Tooltip content="Pop out visualizer">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const { invoke } = await import('@tauri-apps/api/core');
                    await invoke('open_pip_window');
                  } catch (err) {
                    console.warn('[PlayerBar] Could not open PiP window:', err);
                  }
                }}
                aria-label="Open Picture-in-Picture visualizer"
                className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <PictureInPicture2 size={14} aria-hidden="true" />
              </button>
            </Tooltip>
          )}
      </div>
      {fadeActive && (
        <div
          className="absolute left-0 right-0 bottom-0 h-0.5 overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full transition-[width] duration-1000 ease-linear"
            style={{
              width: `${Math.max(0, ((sleepTimerRemaining ?? 0) / 30) * 100)}%`,
              background: 'linear-gradient(90deg, var(--ht-accent), var(--ht-hot-coral))',
              opacity: 0.85,
            }}
          />
        </div>
      )}
      {/* Buffering shimmer line at the bottom edge — moves a bright gradient
          slice across the player bar while the stream is loading. */}
      {station && isBuffering && (
        <div
          className="absolute left-0 right-0 bottom-0 h-[2px] overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full w-1/3"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${station.color} 50%, transparent 100%)`,
              animation: 'shimmer-slide 1.4s linear infinite',
              opacity: 0.85,
            }}
          />
        </div>
      )}
    </footer>
  );
}
