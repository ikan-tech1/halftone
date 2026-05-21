/**
 * Artist detail route — /library/artists/:id
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Derives tracks + albums live from the saved-tracks cache. Hero is a circular
 * portrait (procedural monogram if no image) plus an editorial display-italic
 * artist name, then a popular-tracks list and an album shelf.
 */

import { motion } from 'framer-motion';
import { ChevronLeft, Music, Play } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { formatDuration } from '../../utils/formatTime';

function artistId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60);
}

function monogram(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '·';
  if (parts.length === 1) return parts[0]?.charAt(0).toUpperCase() ?? '·';
  return `${parts[0]?.charAt(0) ?? ''}${parts[parts.length - 1]?.charAt(0) ?? ''}`.toUpperCase();
}

const PORTRAIT_PALETTES: Array<readonly [string, string]> = [
  ['#1E3FFF', '#F4EFE6'],
  ['#FF4D2E', '#F4EFE6'],
  ['#3B0F4A', '#FF5B5B'],
  ['#0B0A07', '#C8FF00'],
  ['#E2A93B', '#0B0A07'],
  ['#FF5B5B', '#3B0F4A'],
];

function paletteFor(seed: string): readonly [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PORTRAIT_PALETTES[hash % PORTRAIT_PALETTES.length] ?? PORTRAIT_PALETTES[0];
}

function albumKey(album: string, artist: string): string {
  return `${album.toLowerCase().trim()}|${artist.toLowerCase().trim()}`
    .replace(/[^a-z0-9|]+/g, '-')
    .slice(0, 96);
}

export default function ArtistDetailRoute(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);

  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrack = usePlayerStore((s) => s.currentTrack);

  const artist = useMemo(() => {
    if (!id) return null;
    const tracks: Array<{
      id: string;
      title: string;
      album: string;
      durationMs: number;
      artworkUrl?: string;
      accentColor?: string;
      streamUrl: string;
    }> = [];
    let displayName = '';
    for (const t of tracksCache.values()) {
      if (!t.artist) continue;
      if (artistId(t.artist) !== id) continue;
      displayName = t.artist;
      tracks.push({
        id: t.id,
        title: t.title,
        album: t.album,
        durationMs: t.durationMs,
        artworkUrl: t.artworkUrl,
        accentColor: t.accentColor,
        streamUrl: t.sources[0]?.uri ?? '',
      });
    }
    if (tracks.length === 0) return null;
    const albums = new Map<
      string,
      { id: string; title: string; year?: number; artworkUrl?: string; trackCount: number }
    >();
    for (const t of tracks) {
      if (!t.album) continue;
      const key = albumKey(t.album, displayName);
      const existing = albums.get(key);
      if (existing) {
        existing.trackCount += 1;
        if (!existing.artworkUrl && t.artworkUrl) existing.artworkUrl = t.artworkUrl;
      } else {
        albums.set(key, {
          id: key,
          title: t.album,
          artworkUrl: t.artworkUrl,
          trackCount: 1,
        });
      }
    }
    return {
      id,
      name: displayName || id,
      tracks: tracks.slice().sort((a, b) => b.durationMs - a.durationMs),
      albums: Array.from(albums.values()),
    };
  }, [id, tracksCache]);

  if (!artist) {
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
          No tracks from that artist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/library/artists')}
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
          Artists
        </button>
      </div>
    );
  }

  const a = artist;
  const [bg, fg] = paletteFor(a.id);

  function asCatalog(t: (typeof a.tracks)[number]): CatalogTrack | null {
    if (!t.streamUrl) return null;
    return {
      id: t.id,
      iaIdentifier: t.id,
      title: t.title,
      artist: a.name,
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
      pushToast({ message: 'No playable tracks yet.', tone: 'info' });
      return;
    }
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
          background: `linear-gradient(180deg, ${bg}26 0%, var(--ht-surface) 100%)`,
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
            style={{ aspectRatio: '1 / 1', borderRadius: '50%' }}
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label={`${artist.name} portrait`}
            >
              <rect width="100" height="100" fill={bg} />
              <defs>
                <pattern
                  id="artist-dot"
                  x="0"
                  y="0"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="3" cy="3" r="1.4" fill={fg} opacity="0.18" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#artist-dot)" />
              <text
                x="50"
                y="64"
                fill={fg}
                fontFamily='"PP Editorial New", "Playfair Display", serif'
                fontStyle="italic"
                fontSize="44"
                textAnchor="middle"
                fontWeight={500}
              >
                {monogram(artist.name)}
              </text>
            </svg>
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
              Artist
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
              {artist.name}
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
              {artist.tracks.length} {artist.tracks.length === 1 ? 'track' : 'tracks'} in library
              <span style={{ margin: '0 8px', color: 'var(--ht-rule-strong)' }}>·</span>
              {artist.albums.length} {artist.albums.length === 1 ? 'album' : 'albums'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 sm:px-6 md:px-8 pb-6 flex-wrap">
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${artist.name}`}
            className="inline-flex items-center gap-2 px-5 py-3 uppercase"
            style={{
              background: 'var(--ht-accent)',
              color: 'var(--ht-accent-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              boxShadow: '4px 4px 0 var(--ht-ink)',
            }}
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            Play
          </button>
        </div>
      </header>

      {/* Popular tracks */}
      <section className="px-4 sm:px-6 md:px-8 pt-8 pb-2" aria-label="Popular tracks">
        <h2
          className="leading-tight tracking-[-0.02em] mb-3"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(22px, 3vw, 32px)',
            color: 'var(--ht-text)',
          }}
        >
          Popular
        </h2>
        <ul className="divide-y" style={{ borderColor: 'var(--ht-rule)' }}>
          {artist.tracks.slice(0, 8).map((track, i) => {
            const isPlaying = currentTrack?.id === track.id;
            return (
              <motion.li
                key={track.id}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.28 }}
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
                    <p
                      className="truncate mt-0.5 uppercase"
                      style={{
                        fontFamily: 'var(--ht-font-mono)',
                        fontSize: '10px',
                        letterSpacing: '0.08em',
                        color: 'var(--ht-text-muted)',
                      }}
                    >
                      {track.album}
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

      {/* Albums shelf */}
      {artist.albums.length > 0 && (
        <section className="px-4 sm:px-6 md:px-8 pt-8 pb-32" aria-label="Albums">
          <h2
            className="leading-tight tracking-[-0.02em] mb-4"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(22px, 3vw, 32px)',
              color: 'var(--ht-text)',
            }}
          >
            Albums
          </h2>
          <div
            className="grid gap-4 sm:gap-5"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}
          >
            {artist.albums.map((album, i) => (
              <motion.button
                key={album.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.36 }}
                onClick={() => navigate(`/library/albums/${album.id}`)}
                aria-label={`Open album: ${album.title}`}
                className="block text-left"
              >
                <div
                  className="relative w-full overflow-hidden"
                  style={{
                    aspectRatio: '1 / 1',
                    boxShadow: '3px 3px 0 var(--ht-rule-strong)',
                  }}
                >
                  {album.artworkUrl ? (
                    <img
                      src={album.artworkUrl}
                      alt={`${album.title} cover`}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="xMidYMid slice"
                      className="absolute inset-0 w-full h-full"
                      role="img"
                      aria-label={`${album.title} sleeve`}
                    >
                      <title>{`${album.title} procedural sleeve`}</title>
                      <rect width="100" height="100" fill={bg} />
                      <circle cx="38" cy="50" r="34" fill={fg} opacity="0.8" />
                      <circle cx="38" cy="50" r="6" fill={bg} />
                    </svg>
                  )}
                </div>
                <p
                  className="mt-2 truncate"
                  style={{
                    fontFamily: 'var(--ht-font-display)',
                    fontStyle: 'italic',
                    fontSize: '16px',
                    color: 'var(--ht-text)',
                  }}
                >
                  {album.title}
                </p>
                <p
                  className="mt-1 uppercase truncate"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.12em',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {album.trackCount} {album.trackCount === 1 ? 'track' : 'tracks'}
                </p>
              </motion.button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
