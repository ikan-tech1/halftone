/**
 * AlbumsTab — cover-wall of every album represented in the user's library.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Albums are derived live from the saved-tracks cache (grouped by track.album).
 * The most-tracks album is the biggest tile (hero); others fall into a
 * varied-cell grid so it reads like an LP wall, not a stockphoto matrix.
 */

import { motion } from 'framer-motion';
import { Disc3, Play } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { type CatalogTrack, usePlayerStore } from '../../stores/playerStore';

interface AlbumGroup {
  /** URL-safe id derived from album + artist string. */
  id: string;
  title: string;
  artist: string;
  /** Cover URL — first track with artwork wins. */
  artworkUrl?: string;
  trackCount: number;
  /** First track to play when the cover is clicked. */
  firstTrackId?: string;
  /** Accent color for procedural fallback. */
  accentColor?: string;
}

const PROCEDURAL_PALETTE = [
  ['#1E3FFF', '#E2A93B'],
  ['#FF4D2E', '#0B0A07'],
  ['#3B0F4A', '#FF5B5B'],
  ['#0B0A07', '#C8FF00'],
  ['#E2A93B', '#3B0F4A'],
  ['#FF5B5B', '#1E3FFF'],
] as const;

function paletteFor(seed: string): readonly [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PROCEDURAL_PALETTE[hash % PROCEDURAL_PALETTE.length] ?? PROCEDURAL_PALETTE[0];
}

function albumKey(album: string, artist: string): string {
  return `${album.toLowerCase().trim()}|${artist.toLowerCase().trim()}`
    .replace(/[^a-z0-9|]+/g, '-')
    .slice(0, 96);
}

interface AlbumTileProps {
  album: AlbumGroup;
  size: 'hero' | 'large' | 'medium' | 'small';
  delayIndex: number;
}

function AlbumTile({ album, size, delayIndex }: AlbumTileProps): ReactNode {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const [bg, mid] = paletteFor(album.id);
  const titleSize =
    size === 'hero' ? '26px' : size === 'large' ? '20px' : size === 'medium' ? '16px' : '14px';

  function handlePlayFirst(): void {
    const track = album.firstTrackId ? tracksCache.get(album.firstTrackId) : undefined;
    if (!track) return;
    const catalogTrack: CatalogTrack = {
      id: track.id,
      iaIdentifier: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      genre: track.genre ?? '',
      durationMs: track.durationMs,
      streamUrl: track.sources[0]?.uri ?? '',
      artworkUrl: track.artworkUrl ?? '',
      accentColor: track.accentColor,
    };
    if (!catalogTrack.streamUrl) return;
    playTrack(catalogTrack);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(delayIndex * 0.025, 0.4),
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`album-tile-${album.id}`}
    >
      <button
        type="button"
        onClick={() => navigate(`/library/albums/${album.id}`)}
        aria-label={`Open album: ${album.title} by ${album.artist}`}
        className="block w-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2"
      >
        <div
          className="relative w-full overflow-hidden transition-transform"
          style={{
            aspectRatio: '1 / 1',
            transitionDuration: 'var(--ht-dur-standard)',
            transitionTimingFunction: 'var(--ht-ease-poster)',
            transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
            boxShadow: hovered ? '5px 5px 0 var(--ht-ink)' : '3px 3px 0 var(--ht-rule-strong)',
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
            <ProceduralAlbumArt bg={bg} mid={mid} title={album.title} />
          )}

          {/* Halftone dot pattern overlay for unity */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.08) 1px, transparent 1px)',
              backgroundSize: '10px 10px',
              mixBlendMode: 'multiply',
              opacity: album.artworkUrl ? 0.45 : 0,
            }}
          />

          {/* Hover play affordance */}
          {album.firstTrackId && (
            <button
              type="button"
              aria-label={`Play first track of ${album.title}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePlayFirst();
              }}
              className="absolute inset-0 flex items-end justify-end p-3 transition-opacity"
              style={{
                opacity: hovered ? 1 : 0,
                pointerEvents: hovered ? 'auto' : 'none',
                background: 'linear-gradient(to top, rgba(11,10,7,0.55) 0%, rgba(11,10,7,0) 50%)',
              }}
            >
              <span
                className="flex items-center justify-center"
                style={{
                  width: 44,
                  height: 44,
                  background: 'var(--ht-accent)',
                  color: 'var(--ht-accent-text)',
                  borderRadius: '50%',
                  boxShadow: '0 4px 0 var(--ht-ink)',
                }}
              >
                <Play size={16} fill="currentColor" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>

        {/* Caption strip */}
        <div className="mt-2.5 text-left">
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: titleSize,
              lineHeight: 1.15,
              color: 'var(--ht-text)',
            }}
          >
            {album.title}
          </p>
          <p
            className="truncate mt-1"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            {album.artist}
            <span style={{ margin: '0 6px', color: 'var(--ht-rule-strong)' }}>·</span>
            {album.trackCount} {album.trackCount === 1 ? 'track' : 'tracks'}
          </p>
        </div>
      </button>
    </motion.article>
  );
}

function ProceduralAlbumArt({
  bg,
  mid,
  title,
}: {
  bg: string;
  mid: string;
  title: string;
}): ReactNode {
  // Deterministic initial-grid composition — feels like a screen-printed sleeve.
  const initial = title.charAt(0).toUpperCase() || '·';
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label="Procedural album art"
    >
      <rect width="100" height="100" fill={bg} />
      <circle cx="38" cy="50" r="34" fill={mid} />
      <circle cx="38" cy="50" r="6" fill={bg} />
      <text
        x="78"
        y="84"
        fill={mid}
        opacity="0.72"
        fontFamily='"PP Editorial New", "Playfair Display", serif'
        fontStyle="italic"
        fontSize="42"
        textAnchor="middle"
      >
        {initial}
      </text>
    </svg>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────

function EmptyAlbums(): ReactNode {
  return (
    <div
      className="relative mx-auto px-4 sm:px-6 md:px-8 pb-24"
      data-testid="albums-empty"
      style={{ maxWidth: '1100px' }}
    >
      <div className="grid items-end gap-6 sm:gap-10 grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7">
          <p
            className="uppercase mb-4 inline-flex items-center gap-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              color: 'var(--ht-caption)',
            }}
          >
            <Disc3 size={12} aria-hidden="true" />
            Stack the shelf
          </p>
          <h2
            className="tracking-[-0.02em]"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(34px, 5vw, 64px)',
              lineHeight: 0.98,
              color: 'var(--ht-text)',
            }}
          >
            Save a track. <br />
            Get an album.
          </h2>
          <p
            className="mt-5 max-w-lg"
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: '16px',
              lineHeight: 1.55,
              color: 'var(--ht-text-muted)',
            }}
          >
            Whatever you save lands here, grouped by album. Like a vinyl wall, only quieter.
            <span style={{ color: 'var(--ht-text-muted)' }}>
              {' '}
              Search for some music to get started.
            </span>
          </p>
        </div>

        {/* Decorative LP-stack panel */}
        <div
          aria-hidden="true"
          className="hidden md:block md:col-span-5"
          style={{
            position: 'relative',
            aspectRatio: '4 / 3',
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule)',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 200 150"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
            role="presentation"
          >
            <defs>
              <pattern id="lp-dots" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="0.9" fill="var(--ht-ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="200" height="150" fill="url(#lp-dots)" />
            {/* Stack of three LP sleeves */}
            <rect x="38" y="42" width="80" height="80" fill="var(--ht-cobalt)" opacity="0.7" />
            <circle cx="78" cy="82" r="32" fill="var(--ht-ochre)" opacity="0.9" />
            <circle cx="78" cy="82" r="6" fill="var(--ht-ink)" />
            <rect
              x="64"
              y="22"
              width="80"
              height="80"
              fill="var(--ht-risograph-orange)"
              opacity="0.85"
            />
            <circle cx="104" cy="62" r="32" fill="var(--ht-paper)" />
            <circle cx="104" cy="62" r="6" fill="var(--ht-ink)" />
          </svg>
        </div>
      </div>

      {/* Quiet footer rule */}
      <footer
        className="mt-16 sm:mt-20 pt-6 border-t flex items-center justify-between flex-wrap gap-4"
        style={{ borderColor: 'var(--ht-rule)' }}
        aria-hidden="true"
      >
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Halftone Library · Albums
        </p>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Grouped automatically
        </p>
      </footer>
    </div>
  );
}

// ── AlbumsTab root ───────────────────────────────────────────────────────────

export function AlbumsTab(): ReactNode {
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  const albums = useMemo<AlbumGroup[]>(() => {
    const map = new Map<string, AlbumGroup>();
    for (const track of tracksCache.values()) {
      if (!track.album) continue;
      const id = albumKey(track.album, track.artist);
      const existing = map.get(id);
      if (existing) {
        existing.trackCount += 1;
        if (!existing.artworkUrl && track.artworkUrl) {
          existing.artworkUrl = track.artworkUrl;
        }
        if (!existing.accentColor && track.accentColor) {
          existing.accentColor = track.accentColor;
        }
      } else {
        map.set(id, {
          id,
          title: track.album,
          artist: track.artist,
          artworkUrl: track.artworkUrl,
          trackCount: 1,
          firstTrackId: track.id,
          accentColor: track.accentColor,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.trackCount - a.trackCount);
  }, [tracksCache]);

  if (albums.length === 0) {
    return (
      <div role="tabpanel" aria-label="Albums">
        <EmptyAlbums />
      </div>
    );
  }

  const totalTracks = albums.reduce((acc, a) => acc + a.trackCount, 0);

  return (
    <div role="tabpanel" aria-label="Albums" className="px-4 sm:px-6 md:px-8 pb-32">
      <div className="flex items-baseline justify-between mb-5 flex-wrap gap-3">
        <h2
          className="leading-tight tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(28px, 4vw, 48px)',
            color: 'var(--ht-text)',
          }}
        >
          {albums.length === 1 ? 'One album.' : `${albums.length} albums.`}
        </h2>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {totalTracks} {totalTracks === 1 ? 'track' : 'tracks'} on the wall
        </p>
      </div>

      {/* Cover wall — varied tile sizes via grid-auto-flow + span hint */}
      <div
        className="grid gap-4 sm:gap-5"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
        }}
      >
        {albums.map((album, i) => {
          // Hero / large / medium / small distribution.
          const size: AlbumTileProps['size'] =
            i === 0 ? 'hero' : i < 3 ? 'large' : i < 9 ? 'medium' : 'small';
          const span =
            size === 'hero' ? 'span 2 / span 2' : size === 'large' ? 'span 2 / span 1' : 'auto';
          return (
            <div
              key={album.id}
              style={{
                gridColumn: size === 'hero' ? 'span 2' : 'span 1',
                gridRow: span,
              }}
            >
              <AlbumTile album={album} size={size} delayIndex={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
