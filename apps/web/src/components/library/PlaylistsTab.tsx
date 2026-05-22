/**
 * PlaylistsTab — magazine grid of playlists.
 *
 * Wave B3 (HALFTONE_SPEC.md §4.5).
 * The first (most-recent) playlist is a hero card — double-width on >= md,
 * with an AI procedural cover. Subsequent playlists are standard cards in a
 * 2/3/4-up grid that wraps around the hero. Each card hovers to reveal play
 * + delete affordances. Empty state is editorial — bold italic prompt + a
 * Risograph Orange plus button.
 */

import { motion } from 'framer-motion';
import { Heart, Play, Plus, Trash2 } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { type HalftonePlaylist, useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

// ── Procedural cover (per-playlist deterministic) ────────────────────────────

const COVER_PALETTES: Array<[string, string, string]> = [
  ['#1E3FFF', '#C8FF00', '#0B0A07'],
  ['#FF4D2E', '#E2A93B', '#0B0A07'],
  ['#3B0F4A', '#FF5B5B', '#F4EFE6'],
  ['#0B0A07', '#FF4D2E', '#F4EFE6'],
  ['#E2A93B', '#1E3FFF', '#0B0A07'],
  ['#FF5B5B', '#3B0F4A', '#F4EFE6'],
];

const COMPOSITIONS: Array<'crescent' | 'split' | 'orb' | 'stack'> = [
  'crescent',
  'split',
  'orb',
  'stack',
];

function playlistVisual(id: string): {
  palette: [string, string, string];
  composition: 'crescent' | 'split' | 'orb' | 'stack';
  dotSize: number;
} {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const palette = COVER_PALETTES[hash % COVER_PALETTES.length] ?? COVER_PALETTES[0];
  const composition = COMPOSITIONS[(hash >> 3) % COMPOSITIONS.length] ?? 'crescent';
  const dotSize = 5 + ((hash >> 5) % 4);
  return {
    palette: palette as [string, string, string],
    composition,
    dotSize,
  };
}

function ProceduralCover({
  spec,
  badge,
}: {
  spec: ReturnType<typeof playlistVisual>;
  badge?: string;
}): ReactNode {
  const [bg, mid, fg] = spec.palette;
  const patternId = `pl-cover-${spec.composition}-${spec.dotSize}-${bg.slice(1)}`;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label={`Playlist cover · ${spec.composition}`}
    >
      <rect width="100" height="100" fill={bg} />
      {spec.composition === 'crescent' && (
        <>
          <circle cx="70" cy="40" r="40" fill={mid} />
          <circle cx="86" cy="32" r="36" fill={bg} />
        </>
      )}
      {spec.composition === 'split' && (
        <>
          <rect x="0" y="0" width="50" height="100" fill={mid} />
          <rect x="50" y="50" width="50" height="50" fill={fg} />
          <rect x="0" y="80" width="50" height="20" fill={fg} opacity="0.85" />
        </>
      )}
      {spec.composition === 'orb' && (
        <>
          <circle cx="50" cy="58" r="32" fill={mid} />
          <circle cx="38" cy="48" r="7" fill={fg} opacity="0.85" />
          <rect x="6" y="6" width="22" height="3" fill={fg} opacity="0.6" />
        </>
      )}
      {spec.composition === 'stack' && (
        <>
          <rect x="6" y="14" width="88" height="40" fill={mid} />
          <rect x="6" y="62" width="88" height="6" fill={fg} />
          <rect x="6" y="72" width="60" height="6" fill={fg} />
          <rect x="6" y="82" width="40" height="6" fill={mid} />
        </>
      )}
      <defs>
        <pattern
          id={patternId}
          x="0"
          y="0"
          width={spec.dotSize}
          height={spec.dotSize}
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx={spec.dotSize / 2}
            cy={spec.dotSize / 2}
            r={spec.dotSize / 4}
            fill={fg}
            opacity="0.2"
          />
        </pattern>
      </defs>
      <rect width="100" height="100" fill={`url(#${patternId})`} />
      {badge && (
        <text
          x="6"
          y="13"
          fill={fg}
          opacity="0.8"
          fontFamily='"PP Fraktion Mono", "JetBrains Mono", monospace'
          fontSize="3.2"
          letterSpacing="0.18em"
        >
          {badge}
        </text>
      )}
    </svg>
  );
}

// ── Cards ────────────────────────────────────────────────────────────────────

interface PlaylistCardProps {
  playlist: HalftonePlaylist;
  hero?: boolean;
  trackCount: number;
  onDelete: (playlist: HalftonePlaylist) => void;
  onTogglePin?: (playlist: HalftonePlaylist) => void;
  pinned?: boolean;
  delayIndex: number;
}

function PlaylistCard({
  playlist,
  hero = false,
  trackCount,
  onDelete,
  delayIndex,
}: PlaylistCardProps): ReactNode {
  const spec = playlistVisual(playlist.id);
  const [hovered, setHovered] = useState(false);

  const updated = new Date(playlist.updatedAt);
  const updatedLabel = `${updated.getDate()} ${updated.toLocaleString('en', {
    month: 'short',
  })}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(delayIndex * 0.04, 0.32),
        duration: 0.42,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`playlist-card-${playlist.id}`}
    >
      <Link
        to={`/library/playlists/${playlist.id}`}
        className="block focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ht-focus)] focus-visible:outline-offset-2"
        aria-label={`Open playlist: ${playlist.name} (${trackCount} tracks)`}
      >
        <div
          className="relative w-full overflow-hidden transition-transform duration-[var(--ht-dur-standard)]"
          style={{
            aspectRatio: '1 / 1',
            transitionTimingFunction: 'var(--ht-ease-poster)',
            transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
            boxShadow: hovered ? '6px 6px 0 var(--ht-ink)' : '4px 4px 0 var(--ht-rule-strong)',
          }}
        >
          <ProceduralCover
            spec={spec}
            badge={
              hero ? 'TOP MIX · LATEST' : `PLAYLIST · ${trackCount.toString().padStart(2, '0')}`
            }
          />

          {/* Hover affordances overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col justify-end pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(11,10,7,0.65) 0%, rgba(11,10,7,0.0) 55%)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity var(--ht-dur-micro) var(--ht-ease-poster)',
            }}
          />

          {/* Top-right delete (X) */}
          <button
            type="button"
            aria-label={`Delete playlist ${playlist.name}`}
            data-testid={`delete-playlist-${playlist.id}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(playlist);
            }}
            className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center transition-opacity"
            style={{
              background: 'var(--ht-paper)',
              color: 'var(--ht-ink)',
              border: '1px solid var(--ht-ink)',
              opacity: hovered ? 1 : 0,
              pointerEvents: hovered ? 'auto' : 'none',
            }}
          >
            <Trash2 size={12} aria-hidden="true" />
          </button>
        </div>

        {/* Title beneath the cover (newspaper byline) */}
        <div className="mt-3">
          <p
            className="truncate"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: hero ? '22px' : '17px',
              lineHeight: 1.15,
              color: 'var(--ht-text)',
            }}
          >
            {playlist.name}
          </p>
          <p
            className="mt-1 uppercase"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'var(--ht-text-muted)',
            }}
          >
            {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
            <span style={{ margin: '0 6px', color: 'var(--ht-rule-strong)' }}>·</span>
            updated {updatedLabel}
          </p>
        </div>
      </Link>

      {/* Floating "play first" affordance (hero only) */}
      {hero && (
        <button
          type="button"
          aria-label={`Play ${playlist.name}`}
          className="absolute bottom-[64px] left-3 flex items-center justify-center transition-transform"
          style={{
            width: 56,
            height: 56,
            background: 'var(--ht-accent)',
            color: 'var(--ht-accent-text)',
            borderRadius: '50%',
            boxShadow: '0 6px 0 var(--ht-ink)',
            opacity: hovered ? 1 : 0.92,
            transform: hovered ? 'scale(1.06)' : 'scale(1)',
            transitionTimingFunction: 'var(--ht-ease-poster)',
            transitionDuration: 'var(--ht-dur-micro)',
            pointerEvents: hovered ? 'auto' : 'auto',
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Hero play delegates to the playlist detail page for actual playback.
            window.location.href = `/library/playlists/${playlist.id}?autoplay=1`;
          }}
        >
          <Play size={20} fill="currentColor" aria-hidden="true" />
        </button>
      )}
    </motion.article>
  );
}

// ── New Playlist button (magazine-style hard rectangle, ink shadow) ──────────

/**
 * Risograph poster pill — hard rectangle, italic display label, Plus icon,
 * inked shadow on hover. This replaced both the unstyled mono "+ NEW PLAYLIST"
 * tab affordance and the redundant floating "+" disc that fought the canvas
 * picker chip in the top nav (QA-Wave-B feedback).
 */
export function NewPlaylistButton({
  onClick,
  disabled,
  size = 'md',
  testId = 'new-playlist-btn',
  label = 'New playlist',
}: {
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  testId?: string;
  label?: string;
}): ReactNode {
  const padY = size === 'lg' ? 14 : size === 'sm' ? 10 : 12;
  const padX = size === 'lg' ? 26 : size === 'sm' ? 18 : 22;
  const fontSize = size === 'lg' ? '20px' : size === 'sm' ? '15px' : '17px';
  const iconSize = size === 'lg' ? 18 : size === 'sm' ? 14 : 16;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Create new playlist"
      data-testid={testId}
      className="inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        background: 'var(--ht-accent)',
        color: 'var(--ht-accent-text)',
        fontFamily: 'var(--ht-font-display)',
        fontStyle: 'italic',
        fontWeight: 500,
        fontSize,
        letterSpacing: '-0.01em',
        padding: `${padY}px ${padX}px`,
        border: 0,
        borderRadius: 0,
        boxShadow: '4px 4px 0 var(--ht-ink)',
        transition: 'transform 120ms var(--ht-ease-poster), box-shadow 120ms var(--ht-ease-poster)',
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translate(-2px, -2px)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '6px 6px 0 var(--ht-ink)';
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translate(0, 0)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '4px 4px 0 var(--ht-ink)';
      }}
      onMouseDown={(e) => {
        if (disabled) return;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translate(0, 0)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '2px 2px 0 var(--ht-ink)';
      }}
      onMouseUp={(e) => {
        if (disabled) return;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translate(-2px, -2px)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '6px 6px 0 var(--ht-ink)';
      }}
    >
      <Plus size={iconSize} strokeWidth={2.4} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

// ── Editor example cards (shown in empty state to fill the page) ─────────────

interface ExamplePlaylist {
  title: string;
  caption: string;
  trackCount: number;
  spec: ReturnType<typeof playlistVisual>;
}

const EDITOR_EXAMPLES: Array<{ title: string; caption: string; trackCount: number; seed: string }> =
  [
    { title: 'Late-night drive', caption: '01:00 – 04:00 · low BPM', trackCount: 18, seed: 'ex-1' },
    { title: 'Crate diggers', caption: 'B-sides · rarities', trackCount: 24, seed: 'ex-2' },
    {
      title: 'Sunday slow morning',
      caption: 'Coffee · soft acoustics',
      trackCount: 12,
      seed: 'ex-3',
    },
  ];

function ExampleCard({ ex }: { ex: ExamplePlaylist }): ReactNode {
  return (
    <article
      className="relative"
      aria-hidden="true"
      data-testid={`example-card-${ex.title.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: '1 / 1',
          boxShadow: '4px 4px 0 var(--ht-rule-strong)',
          opacity: 0.78,
        }}
      >
        <ProceduralCover spec={ex.spec} badge="EXAMPLE" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'repeating-linear-gradient(135deg, transparent 0 10px, color-mix(in oklab, var(--ht-paper) 22%, transparent) 10px 12px)',
            mixBlendMode: 'normal',
          }}
        />
      </div>
      <div className="mt-3">
        <p
          className="truncate"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: '17px',
            lineHeight: 1.15,
            color: 'var(--ht-text)',
            opacity: 0.78,
          }}
        >
          {ex.title}
        </p>
        <p
          className="mt-1 uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.1em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {ex.caption}
          <span style={{ margin: '0 6px', color: 'var(--ht-rule-strong)' }}>·</span>
          {ex.trackCount} tracks
        </p>
      </div>
    </article>
  );
}

// ── Recently-played shelf (when there IS history but no playlists) ───────────

function MaybePlayShelf(): ReactNode {
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const playTrack = usePlayerStore((s) => s.playTrack);

  if (recentlyPlayed.length === 0) return null;

  // De-dupe by track id, keep the first (most recent) occurrence, cap at 6.
  const seen = new Set<string>();
  const shelf: Array<{
    id: string;
    title: string;
    artist: string;
    artwork?: string;
    accent?: string;
  }> = [];
  for (const entry of recentlyPlayed) {
    if (seen.has(entry.stationId)) continue;
    seen.add(entry.stationId);
    const t = tracksCache.get(entry.stationId);
    if (!t) continue;
    shelf.push({
      id: t.id,
      title: t.title,
      artist: t.artist,
      artwork: t.artworkUrl,
      accent: t.accentColor ?? entry.color,
    });
    if (shelf.length >= 6) break;
  }
  if (shelf.length === 0) return null;

  return (
    <section
      aria-label="Recently played — maybe make a playlist from these"
      data-testid="playlists-recent-shelf"
      className="mt-16 sm:mt-20"
    >
      <div
        className="flex items-baseline justify-between flex-wrap gap-3 pb-3 mb-5 border-b"
        style={{ borderColor: 'var(--ht-rule)' }}
      >
        <h3
          className="leading-tight tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(22px, 3vw, 32px)',
            color: 'var(--ht-text)',
          }}
        >
          Maybe play these?
        </h3>
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-text-muted)',
          }}
        >
          From your history
        </p>
      </div>
      <ul
        className="grid gap-3"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
      >
        {shelf.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => {
                const cached = tracksCache.get(t.id);
                if (!cached?.sources[0]?.uri) return;
                playTrack({
                  id: cached.id,
                  iaIdentifier: cached.id,
                  title: cached.title,
                  artist: cached.artist,
                  album: cached.album,
                  genre: cached.genre ?? '',
                  durationMs: cached.durationMs,
                  streamUrl: cached.sources[0].uri,
                  artworkUrl: cached.artworkUrl ?? '',
                  accentColor: cached.accentColor,
                });
              }}
              className="w-full flex items-center gap-3 p-2 text-left transition-colors"
              style={{
                background: 'var(--ht-surface-lift)',
                border: '1px solid var(--ht-rule)',
              }}
              aria-label={`Play ${t.title} by ${t.artist}`}
            >
              <span
                aria-hidden="true"
                className="relative flex-shrink-0 overflow-hidden"
                style={{ width: 44, height: 44, background: t.accent ?? 'var(--ht-surface-sunk)' }}
              >
                {t.artwork ? (
                  <img
                    src={t.artwork}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Play size={16} fill="currentColor" style={{ color: 'var(--ht-paper)' }} />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate"
                  style={{
                    fontFamily: 'var(--ht-font-display)',
                    fontStyle: 'italic',
                    fontSize: '15px',
                    color: 'var(--ht-text)',
                  }}
                >
                  {t.title}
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
                  {t.artist}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Magazine colophon (always sits at the bottom of the empty state) ────────

function MagazineColophon(): ReactNode {
  return (
    <footer
      className="mt-16 sm:mt-20 pt-6 border-t"
      style={{ borderColor: 'var(--ht-rule)' }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p
          className="uppercase"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'var(--ht-text-muted)',
          }}
        >
          Halftone Library · Issue 04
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
          Printed on paper · Stored on device
        </p>
      </div>
    </footer>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────

function EmptyPlaylists({ onCreate }: { onCreate: () => void }): ReactNode {
  // Build examples once (deterministic by seed).
  const examples: ExamplePlaylist[] = EDITOR_EXAMPLES.map((e) => ({
    title: e.title,
    caption: e.caption,
    trackCount: e.trackCount,
    spec: playlistVisual(e.seed),
  }));

  return (
    <div
      className="relative mx-auto px-4 sm:px-6 md:px-8 pb-24"
      data-testid="playlists-empty"
      style={{ maxWidth: '1100px' }}
    >
      {/* Editorial hero block — the prompt */}
      <div className="grid items-end gap-6 sm:gap-10 grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7">
          <p
            className="uppercase mb-4"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.14em',
              color: 'var(--ht-caption)',
            }}
          >
            Build a sound
          </p>
          <h2
            className="tracking-[-0.02em]"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(36px, 6vw, 72px)',
              lineHeight: 0.98,
              color: 'var(--ht-text)',
            }}
          >
            Make your first playlist.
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
            A title, a few tracks, and a feeling. We&rsquo;ll suggest a cover after five.
          </p>
          <div className="mt-8">
            <NewPlaylistButton
              onClick={onCreate}
              testId="empty-create-playlist"
              size="lg"
              label="New playlist"
            />
          </div>
        </div>

        {/* Decorative halftone dot panel — fills the right side, paper texture */}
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
              <pattern
                id="empty-dots-large"
                x="0"
                y="0"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="7" cy="7" r="2.6" fill="var(--ht-risograph-orange)" opacity="0.45" />
              </pattern>
              <pattern
                id="empty-dots-small"
                x="0"
                y="0"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3" cy="3" r="0.9" fill="var(--ht-ink)" opacity="0.16" />
              </pattern>
            </defs>
            <rect width="200" height="150" fill="url(#empty-dots-small)" />
            <circle cx="140" cy="60" r="60" fill="url(#empty-dots-large)" />
            <rect x="14" y="14" width="56" height="3" fill="var(--ht-ink)" opacity="0.5" />
            <rect x="14" y="22" width="34" height="3" fill="var(--ht-ink)" opacity="0.3" />
          </svg>
        </div>
      </div>

      {/* FROM THE EDITOR — example cards showing what playlists can be */}
      <section
        className="mt-16 sm:mt-20"
        aria-label="Example playlists from the editor"
        data-testid="playlists-examples"
      >
        <div
          className="flex items-baseline justify-between flex-wrap gap-3 pb-3 mb-5 border-b"
          style={{ borderColor: 'var(--ht-rule)' }}
        >
          <h3
            className="leading-tight tracking-[-0.02em]"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(22px, 3vw, 32px)',
              color: 'var(--ht-text)',
            }}
          >
            From the editor
          </h3>
          <p
            className="uppercase"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.12em',
              color: 'var(--ht-text-muted)',
            }}
          >
            These are what yours could look like
          </p>
        </div>
        <div
          className="grid gap-5 sm:gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}
        >
          {examples.map((ex) => (
            <ExampleCard key={ex.title} ex={ex} />
          ))}
        </div>
      </section>

      {/* Recently-played shelf — only renders if the user has any history */}
      <MaybePlayShelf />

      <MagazineColophon />
    </div>
  );
}

// ── New Playlist sheet (inline editorial card, not a modal) ──────────────────

interface NewPlaylistSheetProps {
  onClose: () => void;
}

function NewPlaylistSheet({ onClose }: NewPlaylistSheetProps): ReactNode {
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const pushToast = useUIStore((s) => s.pushToast);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the title input when the sheet opens — managed focus, not autoFocus.
    inputRef.current?.focus();
  }, []);

  async function handleCreate(): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const id = await createPlaylist(trimmed);
      pushToast({ message: `${trimmed} created`, tone: 'success' });
      onClose();
      window.location.href = `/library/playlists/${id}`;
    } catch {
      pushToast({ message: 'Could not create that playlist.', tone: 'error' });
      setCreating(false);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }}
      aria-label="Create new playlist"
      data-testid="new-playlist-sheet"
      className="mx-4 sm:mx-6 md:mx-8 mb-6"
      style={{
        background: 'var(--ht-surface-lift)',
        border: '1px solid var(--ht-rule-strong)',
        boxShadow: '6px 6px 0 var(--ht-rule-strong)',
      }}
    >
      <div className="p-5 sm:p-6">
        <p
          className="uppercase mb-2"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--ht-caption)',
          }}
        >
          New playlist
        </p>
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void handleCreate();
            if (e.key === 'Escape') onClose();
          }}
          placeholder="Untitled mix"
          data-testid="playlist-name-input"
          className="w-full bg-transparent border-0 focus:outline-none px-0 py-2"
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(28px, 4vw, 40px)',
            color: 'var(--ht-text)',
            letterSpacing: '-0.02em',
            borderBottom: '1px solid var(--ht-rule-strong)',
          }}
        />
        <div className="flex items-center gap-3 mt-5">
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={!name.trim() || creating}
            data-testid="create-playlist-submit"
            className="inline-flex items-center gap-2 px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed transition-transform"
            style={{
              background: 'var(--ht-ink)',
              color: 'var(--ht-paper)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            <Plus size={12} aria-hidden="true" />
            {creating ? 'Creating' : 'Create'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center px-3 py-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </motion.section>
  );
}

// ── PlaylistsTab root ────────────────────────────────────────────────────────

interface PlaylistsTabProps {
  showCreateSheet: boolean;
  onOpenCreate: () => void;
  onCloseCreate: () => void;
}

export function PlaylistsTab({
  showCreateSheet,
  onOpenCreate,
  onCloseCreate,
}: PlaylistsTabProps): ReactNode {
  const htPlaylists = useLibraryStore((s) => s.htPlaylists);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const pushToast = useUIStore((s) => s.pushToast);

  // Sort: most recently updated first (used to derive the hero card).
  const sorted = [...htPlaylists].sort((a, b) => b.updatedAt - a.updatedAt);

  function handleDelete(p: HalftonePlaylist): void {
    deletePlaylist(p.id);
    pushToast({ message: `${p.name} deleted`, tone: 'info' });
  }

  if (sorted.length === 0) {
    return (
      <div role="tabpanel" aria-label="Playlists">
        {showCreateSheet && <NewPlaylistSheet onClose={onCloseCreate} />}
        <EmptyPlaylists onCreate={onOpenCreate} />
      </div>
    );
  }

  const [hero, ...rest] = sorted;

  return (
    <div role="tabpanel" aria-label="Playlists" className="px-4 sm:px-6 md:px-8 pb-32">
      {showCreateSheet && (
        <div className="-mx-4 sm:-mx-6 md:-mx-8">
          <NewPlaylistSheet onClose={onCloseCreate} />
        </div>
      )}

      {/* Editorial section header */}
      <div className="flex items-end justify-between mb-5 flex-wrap gap-4">
        <div className="min-w-0 flex-1">
          <h2
            className="leading-tight tracking-[-0.02em]"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(28px, 4vw, 48px)',
              color: 'var(--ht-text)',
            }}
          >
            {sorted.length === 1 ? 'One playlist.' : `${sorted.length} playlists.`}
          </h2>
          <p
            className="uppercase mt-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: '10px',
              letterSpacing: '0.12em',
              color: 'var(--ht-text-muted)',
            }}
          >
            Most recent first
          </p>
        </div>
        <div className="flex-shrink-0">
          <NewPlaylistButton
            onClick={onOpenCreate}
            disabled={showCreateSheet}
            size="md"
            testId="new-playlist-btn"
            label="New playlist"
          />
        </div>
      </div>

      {/* Magazine grid:
          - Hero card spans 2 columns on >= md
          - The rest fill standard 2/3/4-col grid
       */}
      <div
        className="grid gap-5 sm:gap-6"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        }}
      >
        {hero && (
          <div className="col-span-2 sm:col-span-2 lg:col-span-2" style={{ gridColumn: 'span 2' }}>
            <PlaylistCard
              playlist={hero}
              hero
              trackCount={hero.trackIds.length}
              onDelete={handleDelete}
              delayIndex={0}
            />
          </div>
        )}
        {rest.map((p, i) => (
          <PlaylistCard
            key={p.id}
            playlist={p}
            trackCount={p.trackIds.length}
            onDelete={handleDelete}
            delayIndex={i + 1}
          />
        ))}
      </div>
    </div>
  );
}

// Re-export for shared use elsewhere
export { Heart };
