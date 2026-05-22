/**
 * ArtistsTab — portrait grid of every artist represented in the user's library.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * Derived live from the saved-tracks cache; sorted by track count. Each portrait
 * is a circular mark with the artist's monogram (we don't have artist photos
 * locally), framed like a magazine contributor index.
 */

import { motion } from 'framer-motion';
import { Mic2, Play } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';

interface ArtistGroup {
  id: string;
  name: string;
  trackCount: number;
  /** Albums seen for this artist (first 3 used in the card). */
  albums: string[];
  artworkUrl?: string;
  accentColor?: string;
}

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

const PORTRAIT_PALETTES = [
  ['#1E3FFF', '#F4EFE6'],
  ['#FF4D2E', '#F4EFE6'],
  ['#3B0F4A', '#FF5B5B'],
  ['#0B0A07', '#C8FF00'],
  ['#E2A93B', '#0B0A07'],
  ['#FF5B5B', '#3B0F4A'],
] as const;

function paletteFor(seed: string): readonly [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PORTRAIT_PALETTES[hash % PORTRAIT_PALETTES.length] ?? PORTRAIT_PALETTES[0];
}

interface ArtistCardProps {
  artist: ArtistGroup;
  rank: number;
  delayIndex: number;
}

function ArtistCard({ artist, rank, delayIndex }: ArtistCardProps): ReactNode {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [bg, fg] = paletteFor(artist.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(delayIndex * 0.035, 0.35),
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`artist-card-${artist.id}`}
      className="text-center"
    >
      <button
        type="button"
        onClick={() => navigate(`/library/artists/${artist.id}`)}
        aria-label={`Open artist: ${artist.name} (${artist.trackCount} tracks)`}
        className="block w-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2"
      >
        <div className="relative mx-auto" style={{ width: '78%', aspectRatio: '1 / 1' }}>
          {/* Circular portrait */}
          <div
            aria-hidden="true"
            className="relative w-full h-full overflow-hidden transition-transform"
            style={{
              borderRadius: '50%',
              background: bg,
              clipPath: 'circle(50% at 50% 50%)',
              transitionDuration: 'var(--ht-dur-standard)',
              transitionTimingFunction: 'var(--ht-ease-poster)',
              transform: hovered ? 'scale(1.04)' : 'scale(1)',
            }}
          >
            {artist.artworkUrl ? (
              <img
                src={artist.artworkUrl}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label={`${artist.name} portrait`}
              >
                <title>{`${artist.name} monogram`}</title>
                <rect width="100" height="100" fill={bg} />
                <defs>
                  <pattern
                    id={`portrait-dot-${artist.id}`}
                    x="0"
                    y="0"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="3" cy="3" r="1.4" fill={fg} opacity="0.18" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill={`url(#portrait-dot-${artist.id})`} />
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
            )}

            {/* Hover "LISTEN" overlay */}
            <div
              className="absolute inset-0 flex items-center justify-center flex-col gap-2"
              style={{
                background: 'rgba(11,10,7,0.78)',
                opacity: hovered ? 1 : 0,
                transition: 'opacity var(--ht-dur-micro) var(--ht-ease-poster)',
              }}
            >
              <span
                className="flex items-center justify-center"
                style={{
                  width: 48,
                  height: 48,
                  background: 'var(--ht-accent)',
                  color: 'var(--ht-accent-text)',
                  borderRadius: '50%',
                }}
              >
                <Play size={18} fill="currentColor" aria-hidden="true" />
              </span>
              <span
                className="uppercase"
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.16em',
                  color: 'var(--ht-paper)',
                }}
              >
                {artist.trackCount} {artist.trackCount === 1 ? 'track' : 'tracks'}
              </span>
            </div>
          </div>

          {/* Rank badge */}
          <span
            aria-hidden="true"
            className="absolute -top-1 -left-1 flex items-center justify-center"
            style={{
              width: 28,
              height: 28,
              background: 'var(--ht-paper)',
              color: 'var(--ht-ink)',
              border: '1px solid var(--ht-ink)',
              borderRadius: '50%',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.04em',
            }}
          >
            {String(rank).padStart(2, '0')}
          </span>
        </div>

        <p
          className="mt-3 truncate"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: '18px',
            lineHeight: 1.15,
            color: 'var(--ht-text)',
          }}
        >
          {artist.name}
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
          {artist.albums.length} {artist.albums.length === 1 ? 'album' : 'albums'}
        </p>
      </button>
    </motion.article>
  );
}

function EmptyArtists(): ReactNode {
  return (
    <div
      className="relative mx-auto px-4 sm:px-6 md:px-8 pb-24"
      data-testid="artists-empty"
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
            <Mic2 size={12} aria-hidden="true" />
            Contributor index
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
            No artists yet.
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
            Save tracks from search and the people behind them appear here, ranked by how often you
            listen. Try the search above to discover artists.
          </p>
        </div>

        {/* Decorative portrait constellation */}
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
              <pattern id="art-dots" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="0.9" fill="var(--ht-ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="200" height="150" fill="url(#art-dots)" />
            <circle cx="60" cy="60" r="30" fill="var(--ht-cobalt)" opacity="0.7" />
            <circle cx="130" cy="50" r="22" fill="var(--ht-risograph-orange)" opacity="0.85" />
            <circle cx="150" cy="100" r="28" fill="var(--ht-bruise)" opacity="0.75" />
            <text
              x="60"
              y="68"
              fill="var(--ht-paper)"
              fontFamily='"PP Editorial New", "Playfair Display", serif'
              fontStyle="italic"
              fontSize="22"
              textAnchor="middle"
              fontWeight={500}
            >
              A
            </text>
            <text
              x="130"
              y="58"
              fill="var(--ht-paper)"
              fontFamily='"PP Editorial New", "Playfair Display", serif'
              fontStyle="italic"
              fontSize="18"
              textAnchor="middle"
              fontWeight={500}
            >
              B
            </text>
            <text
              x="150"
              y="108"
              fill="var(--ht-paper)"
              fontFamily='"PP Editorial New", "Playfair Display", serif'
              fontStyle="italic"
              fontSize="20"
              textAnchor="middle"
              fontWeight={500}
            >
              C
            </text>
          </svg>
        </div>
      </div>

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
          Halftone Library · Artists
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
          Ranked by listen count
        </p>
      </footer>
    </div>
  );
}

export function ArtistsTab(): ReactNode {
  const tracksCache = useLibraryStore((s) => s.tracksCache);

  const artists = useMemo<ArtistGroup[]>(() => {
    const map = new Map<string, ArtistGroup>();
    for (const track of tracksCache.values()) {
      if (!track.artist) continue;
      const id = artistId(track.artist);
      const existing = map.get(id);
      if (existing) {
        existing.trackCount += 1;
        if (track.album && !existing.albums.includes(track.album)) {
          existing.albums.push(track.album);
        }
        if (!existing.artworkUrl && track.artworkUrl) {
          existing.artworkUrl = track.artworkUrl;
        }
      } else {
        map.set(id, {
          id,
          name: track.artist,
          trackCount: 1,
          albums: track.album ? [track.album] : [],
          artworkUrl: track.artworkUrl,
          accentColor: track.accentColor,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.trackCount - a.trackCount);
  }, [tracksCache]);

  if (artists.length === 0) {
    return (
      <div role="tabpanel" aria-label="Artists">
        <EmptyArtists />
      </div>
    );
  }

  return (
    <div role="tabpanel" aria-label="Artists" className="px-4 sm:px-6 md:px-8 pb-32">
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
          {artists.length === 1 ? 'One artist.' : `${artists.length} artists.`}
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
          Ranked by listen count
        </p>
      </div>

      <div
        className="grid gap-6 sm:gap-7"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}
      >
        {artists.map((artist, i) => (
          <ArtistCard key={artist.id} artist={artist} rank={i + 1} delayIndex={i} />
        ))}
      </div>
    </div>
  );
}
