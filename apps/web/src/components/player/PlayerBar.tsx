/**
 * PlayerBar — the persistent transport bar at the bottom of every page.
 *
 * Replaces the legacy eashan-radio PlayerBar (preserved as PlayerBar.legacy.tsx
 * for reference). The legacy bar was 900+ lines pulling four visual systems
 * into one strip (radio bitrate badges, normalization indicators, station
 * metadata, mood pills) and felt like a 1990s app.
 *
 * This is a clean, intentional Halftone bar: three columns (artwork+title,
 * transport, volume+position), Newsprint canvas, paper-on-ink contrast.
 * One hero affordance per region; nothing fights.
 */

import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../stores/playerStore';

function formatTime(ms: number): string {
  if (!ms || ms < 0) return '0:00';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function PlayerBar() {
  const navigate = useNavigate();
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const trackPositionMs = usePlayerStore((s) => s.trackPositionMs);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const isBuffering = usePlayerStore((s) => s.isBuffering);

  // Local muted state — restored from store volume === 0
  const [lastVolume, setLastVolume] = useState(0.75);
  const isMuted = volume === 0;
  useEffect(() => {
    if (volume > 0) setLastVolume(volume);
  }, [volume]);

  const durationMs = currentTrack?.durationMs ?? 0;
  const positionPct = durationMs > 0 ? Math.min(100, (trackPositionMs / durationMs) * 100) : 0;
  const hasTrack = currentTrack != null;

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    if (!hasTrack || durationMs === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(Math.round(pct * durationMs));
  }

  function openNowPlaying() {
    if (hasTrack) navigate('/now-playing');
  }

  return (
    <footer
      className="relative flex flex-col"
      style={{
        background: 'var(--ht-ink)',
        color: 'var(--ht-paper)',
        borderTop: '1px solid rgba(244,239,230,0.08)',
        zIndex: 40,
        // Fixed at bottom on small screens, sticky-ish on large via parent layout
      }}
      aria-label="Player controls"
    >
      {/* Progress bar — full-width, click-to-seek */}
      <div
        className="group cursor-pointer"
        style={{
          height: 4,
          background: 'rgba(244,239,230,0.08)',
          position: 'relative',
        }}
        onClick={handleSeek}
        role="slider"
        aria-label="Track progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(positionPct)}
        tabIndex={hasTrack ? 0 : -1}
      >
        <div
          style={{
            height: '100%',
            width: `${positionPct}%`,
            background: 'var(--ht-accent)',
            transition: 'width 100ms linear',
          }}
        />
        {hasTrack && (
          <div
            className="absolute opacity-0 group-hover:opacity-100 transition-opacity"
            style={{
              left: `calc(${positionPct}% - 6px)`,
              top: -4,
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: 'var(--ht-accent)',
              pointerEvents: 'none',
            }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="flex items-center gap-4 px-4 sm:px-6 py-3 min-h-[72px]">
        {/* LEFT — Now Playing chip */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {hasTrack ? (
            <button
              type="button"
              onClick={openNowPlaying}
              className="flex items-center gap-3 min-w-0 text-left hover:opacity-90 transition-opacity"
              aria-label={`Open Now Playing for ${currentTrack.title}`}
            >
              {currentTrack.artworkUrl ? (
                <img
                  src={currentTrack.artworkUrl}
                  alt=""
                  className="w-12 h-12 flex-shrink-0 object-cover"
                  style={{ background: 'rgba(244,239,230,0.06)' }}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div
                  className="w-12 h-12 flex-shrink-0"
                  style={{ background: 'var(--ht-ochre)' }}
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p
                  className="truncate"
                  style={{
                    fontFamily: 'var(--ht-font-display, "Playfair Display", Georgia, serif)',
                    fontStyle: 'italic',
                    fontSize: 15,
                    lineHeight: 1.1,
                    color: 'var(--ht-paper)',
                  }}
                >
                  {currentTrack.title}
                </p>
                <p
                  className="truncate"
                  style={{
                    fontFamily: 'var(--ht-font-mono, "JetBrains Mono", monospace)',
                    fontSize: 10,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'rgba(244,239,230,0.5)',
                    marginTop: 2,
                  }}
                >
                  {currentTrack.artist}
                  {isBuffering && ' · loading…'}
                </p>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 flex-shrink-0 flex items-center justify-center"
                style={{
                  background: 'rgba(244,239,230,0.04)',
                  border: '1px dashed rgba(244,239,230,0.15)',
                }}
                aria-hidden="true"
              >
                <span
                  style={{
                    fontFamily: 'var(--ht-font-display, "Playfair Display", Georgia, serif)',
                    fontStyle: 'italic',
                    color: 'rgba(244,239,230,0.35)',
                    fontSize: 16,
                  }}
                >
                  ·
                </span>
              </div>
              <p
                className="truncate"
                style={{
                  fontFamily: 'var(--ht-font-mono, "JetBrains Mono", monospace)',
                  fontSize: 11,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'rgba(244,239,230,0.55)',
                }}
              >
                Pick a track to begin
              </p>
            </div>
          )}
        </div>

        {/* CENTER — transport */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={prev}
            disabled={!hasTrack}
            aria-label="Previous track"
            className="w-9 h-9 flex items-center justify-center transition-opacity disabled:opacity-30 hover:opacity-80"
            style={{ color: 'var(--ht-paper)' }}
          >
            <SkipBack size={18} />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={!hasTrack}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-11 h-11 flex items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95 disabled:opacity-40"
            style={{
              background: 'var(--ht-paper)',
              color: 'var(--ht-ink)',
            }}
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
          <button
            type="button"
            onClick={next}
            disabled={!hasTrack}
            aria-label="Next track"
            className="w-9 h-9 flex items-center justify-center transition-opacity disabled:opacity-30 hover:opacity-80"
            style={{ color: 'var(--ht-paper)' }}
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* RIGHT — time + volume */}
        <div className="flex items-center gap-3 sm:gap-4 flex-1 justify-end">
          <span
            className="hidden sm:inline tabular-nums"
            style={{
              fontFamily: 'var(--ht-font-mono, "JetBrains Mono", monospace)',
              fontSize: 11,
              color: 'rgba(244,239,230,0.55)',
              letterSpacing: '0.04em',
            }}
          >
            {formatTime(trackPositionMs)} / {formatTime(durationMs)}
          </span>
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVolume(isMuted ? lastVolume : 0)}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="w-7 h-7 flex items-center justify-center hover:opacity-80 transition-opacity"
              style={{ color: 'var(--ht-paper)' }}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label="Volume"
              className="w-20 sm:w-24"
              style={{ accentColor: 'var(--ht-accent)' }}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
