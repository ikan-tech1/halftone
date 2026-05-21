/**
 * Album detail route — /library/albums/:id
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Tracks are derived live from the saved-tracks cache by matching
 * albumKey(album, artist) === :id (same key the AlbumsTab uses to build
 * the cover-wall). Hero band matches the playlist detail page: cover left,
 * title right, full action row underneath.
 */

import { motion } from 'framer-motion';
import { ChevronLeft, Music, Play, Shuffle } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { formatDuration } from '../../utils/formatTime';

function albumKey(album: string, artist: string): string {
  return `${album.toLowerCase().trim()}|${artist.toLowerCase().trim()}`
    .replace(/[^a-z0-9|]+/g, '-')
    .slice(0, 96);
}

const HERO_PALETTES: Array<readonly [string, string]> = [
  ['#1E3FFF', '#E2A93B'],
  ['#FF4D2E', '#0B0A07'],
  ['#3B0F4A', '#FF5B5B'],
  ['#0B0A07', '#C8FF00'],
  ['#E2A93B', '#3B0F4A'],
  ['#FF5B5B', '#1E3FFF'],
];

function heroPalette(seed: string): readonly [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return HERO_PALETTES[hash % HERO_PALETTES.length] ?? HERO_PALETTES[0];
}

export default function AlbumDetailRoute(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);

  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  const album = useMemo(() => {
    if (!id) return null;
    const matches: Array<{
      id: string;
      title: string;
      artist: string;
      album: string;
      durationMs: number;
      artworkUrl?: string;
      accentColor?: string;
      streamUrl: string;
    }> = [];
    for (const track of tracksCache.values()) {
      if (!track.album) continue;
      if (albumKey(track.album, track.artist) !== id) continue;
      matches.push({
        id: track.id,
        title: track.title,
        artist: track.artist,
        album: track.album,
        durationMs: track.durationMs,
        artworkUrl: track.artworkUrl,
        accentColor: track.accentColor,
        streamUrl: track.sources[0]?.uri ?? '',
      });
    }
    if (matches.length === 0) return null;
    return {
      id,
      title: matches[0]?.album ?? id,
      artist: matches[0]?.artist ?? '',
      artworkUrl: matches[0]?.artworkUrl,
      accentColor: matches[0]?.accentColor,
      tracks: matches,
    };
  }, [id, tracksCache]);

  if (!album) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center px-6 gap-6"
        style={{ background: 'var(--ht-surface)' }}
      >
        <p
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(40px, 6vw, 72px)',
            color: 'var(--ht-text)',
          }}
        >
          Album not in library.
        </p>
        <p
          className="text-center max-w-md"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: '15px',
            color: 'var(--ht-text-muted)',
          }}
        >
          Save a track from this album from Search and it will appear here.
        </p>
        <button
          type="button"
          onClick={() => navigate('/library/albums')}
          className="inline-flex items-center gap-2 px-4 py-2 uppercase"
          style={{
            background: 'var(--ht-ink)',
            color: 'var(--ht-paper)',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
          }}
        >
          <ChevronLeft size={12} aria-hidden="true" />
          Albums
        </button>
      </div>
    );
  }

  const a = album;
  const [bg, mid] = heroPalette(a.id);
  const totalDurationMs = a.tracks.reduce((acc, t) => acc + t.durationMs, 0);

  function asCatalog(t: (typeof a.tracks)[number]): CatalogTrack | null {
    if (!t.streamUrl) return null;
    return {
      id: t.id,
      iaIdentifier: t.id,
      title: t.title,
      artist: t.artist,
      album: t.album,
      genre: '',
      durationMs: t.durationMs,
      streamUrl: t.streamUrl,
      artworkUrl: t.artworkUrl ?? '',
      accentColor: t.accentColor,
    };
  }

  function handlePlay(): void {
    const queue: CatalogTrack[] = [];
    for (const t of a.tracks) {
      const ct = asCatalog(t);
      if (ct) queue.push(ct);
    }
    const [head, ...rest] = queue;
    if (!head) {
      pushToast({ message: 'No playable tracks in this album yet.', tone: 'info' });
      return;
    }
    playTrack(head, { queue: rest });
    navigate('/now-playing');
  }

  function handleShuffle(): void {
    const queue: CatalogTrack[] = [];
    for (const t of a.tracks) {
      const ct = asCatalog(t);
      if (ct) queue.push(ct);
    }
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = queue[i];
      const swap = queue[j];
      if (tmp && swap) {
        queue[i] = swap;
        queue[j] = tmp;
      }
    }
    const [head, ...rest] = queue;
    if (!head) return;
    playTrack(head, { queue: rest });
    navigate('/now-playing');
  }

  function handlePlayTrack(t: (typeof a.tracks)[number]): void {
    const ct = asCatalog(t);
    if (!ct) return;
    playTrack(ct);
    navigate('/now-playing');
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto" style={{ background: 'var(--ht-surface)' }}>
      {/* Hero band */}
      <header
        className="relative"
        style={{
          background: `linear-gradient(180deg, ${bg}22 0%, var(--ht-surface) 100%)`,
          borderBottom: '1px solid var(--ht-rule)',
        }}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="inline-flex items-center gap-1 uppercase"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.12em',
              color: 'var(--ht-text-muted)',
            }}
          >
            <ChevronLeft size={12} aria-hidden="true" />
            Library
          </button>
        </div>

        <div
          className="grid items-end gap-6 sm:gap-10 px-4 sm:px-6 md:px-8 pt-6 pb-8"
          style={{ gridTemplateColumns: 'minmax(140px, 220px) 1fr' }}
        >
          <div
            className="relative w-full overflow-hidden"
            style={{ aspectRatio: '1 / 1', boxShadow: '6px 6px 0 var(--ht-ink)' }}
          >
            {album.artworkUrl ? (
              <img
                src={album.artworkUrl}
                alt={`${album.title} cover`}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label={`Procedural cover for ${album.title}`}
              >
                <rect width="100" height="100" fill={bg} />
                <circle cx="38" cy="50" r="34" fill={mid} />
                <circle cx="38" cy="50" r="6" fill={bg} />
                <defs>
                  <pattern
                    id="album-dot"
                    x="0"
                    y="0"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="3" cy="3" r="1.3" fill={mid} opacity="0.22" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#album-dot)" />
              </svg>
            )}
          </div>

          <div className="min-w-0">
            <p
              className="uppercase mb-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
                color: 'var(--ht-caption)',
              }}
            >
              Album
            </p>
            <h1
              className="leading-[0.88] tracking-[-0.02em]"
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(36px, 6vw, 80px)',
                color: 'var(--ht-text)',
              }}
            >
              {album.title}
            </h1>
            <p
              className="mt-4 uppercase"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.12em',
                color: 'var(--ht-text-muted)',
              }}
            >
              {album.artist}
              <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
              {album.tracks.length} {album.tracks.length === 1 ? 'track' : 'tracks'}
              <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
              {formatDuration(totalDurationMs / 1000)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 sm:px-6 md:px-8 pb-6 flex-wrap">
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${album.title}`}
            className="inline-flex items-center gap-2 px-5 py-3 uppercase transition-transform"
            style={{
              background: 'var(--ht-accent)',
              color: 'var(--ht-accent-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              boxShadow: '4px 4px 0 var(--ht-ink)',
              transitionDuration: 'var(--ht-dur-micro)',
              transitionTimingFunction: 'var(--ht-ease-poster)',
            }}
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle album"
            className="inline-flex items-center gap-2 px-4 py-3 uppercase"
            style={{
              background: 'transparent',
              color: 'var(--ht-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              border: '1px solid var(--ht-ink)',
            }}
          >
            <Shuffle size={14} aria-hidden="true" />
            Shuffle
          </button>
        </div>
      </header>

      {/* Track list */}
      <section className="px-4 sm:px-6 md:px-8 pt-6 pb-32" aria-label="Album tracks">
        <ul className="divide-y" style={{ borderColor: 'var(--ht-rule)' }}>
          {album.tracks.map((track, i) => {
            const isPlaying = currentTrack?.id === track.id;
            return (
              <motion.li
                key={track.id}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.025, 0.3), duration: 0.28 }}
              >
                <button
                  type="button"
                  onClick={() => handlePlayTrack(track)}
                  className="w-full grid items-center gap-3 px-3 sm:px-4 py-2 transition-colors group"
                  style={{
                    gridTemplateColumns: '24px 40px 1fr 64px',
                    background: isPlaying ? 'var(--ht-surface-sunk)' : 'transparent',
                  }}
                  aria-label={`Play ${track.title}`}
                >
                  <span
                    className="tabular-nums text-right group-hover:hidden"
                    style={{
                      fontFamily: 'var(--ht-font-mono)',
                      fontSize: '11px',
                      color: isPlaying ? 'var(--ht-accent)' : 'var(--ht-text-muted)',
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden group-hover:flex items-center justify-center"
                    style={{ color: 'var(--ht-text)' }}
                  >
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div
                    aria-hidden="true"
                    className="relative overflow-hidden"
                    style={{ width: 40, height: 40 }}
                  >
                    {track.artworkUrl ? (
                      <img
                        src={track.artworkUrl}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ background: track.accentColor ?? 'var(--ht-surface-sunk)' }}
                      >
                        <Music size={14} aria-hidden="true" style={{ color: 'var(--ht-paper)' }} />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 text-left">
                    <p
                      className="truncate"
                      style={{
                        fontFamily: 'var(--ht-font-display)',
                        fontStyle: 'italic',
                        fontSize: '16px',
                        lineHeight: 1.2,
                        color: 'var(--ht-text)',
                      }}
                    >
                      {track.title}
                    </p>
                  </div>
                  <span
                    className="justify-self-end tabular-nums"
                    style={{
                      fontFamily: 'var(--ht-font-mono)',
                      fontSize: '11px',
                      color: 'var(--ht-text-muted)',
                    }}
                  >
                    {formatDuration(track.durationMs / 1000)}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
