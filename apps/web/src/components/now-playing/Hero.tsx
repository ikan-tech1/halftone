/**
 * Hero — the left half of the Now Playing surface (artwork + title + caption).
 *
 * HALFTONE_SPEC.md §4.6: "Full-bleed album art OR visualizer (toggle in top
 * right). Title in display italic. Artist + album in mono caption (uppercase,
 * letter-spacing 0.08em, 11-13px)."
 *
 * Layout — Option A (2-column on desktop):
 *   ┌──────────────┬──────────────┐
 *   │              │  CAPTION ROW │  ← TRACK · ALBUM · YEAR · LOSSLESS · VIA …
 *   │   ARTWORK    │  TITLE       │  ← clamp(72px, 10vw, 180px), italic display
 *   │   (square)   │  ARTIST      │  ← mono caption
 *   │              │  ALBUM       │  ← mono caption
 *   └──────────────┴──────────────┘
 *
 * - Artwork is a foreground card, never bled-through by typography.
 * - Title sits to the right, never overlapping the art.
 * - Mobile (<lg): stacks vertically — artwork above text.
 */

import { LayoutGrid, Sparkles } from 'lucide-react';
import { IdleAmbientCanvas } from '../visualizer/IdleAmbientCanvas';

export type HeroMode = 'artwork' | 'visualizer';

export interface HeroProps {
  mode: HeroMode;
  onToggleMode: () => void;
  artworkUrl: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  sourceLabel?: string;
  lossless?: boolean;
  /** Click handler for the title (copy link to clipboard). */
  onTitleClick: () => void;
  /** Optional right-click handler for the title (context menu hook). */
  onTitleContextMenu?: (e: React.MouseEvent) => void;
}

/** Strip catalog numbers like " (CA484)" or " [PRG003]" from end of album. */
function cleanAlbum(album?: string): string | undefined {
  if (!album) return undefined;
  return album.replace(/\s*[(\[][A-Z0-9_-]{2,10}[)\]]\s*$/i, '').trim();
}

/** Split off the artist prefix from an Internet-Archive style album. */
function albumWithoutArtist(album: string, artist: string): string {
  const al = album.trim();
  const a = artist.trim();
  const lower = al.toLowerCase();
  const aLower = a.toLowerCase();
  if (lower.startsWith(aLower)) {
    // Drop the leading "Artist - " or "Artist — " prefix
    const rest = al.slice(a.length).replace(/^\s*[-—]\s*/, '').trim();
    return rest || al;
  }
  return al;
}

export function Hero({
  mode,
  onToggleMode,
  artworkUrl,
  title,
  artist,
  album,
  year,
  sourceLabel,
  lossless,
  onTitleClick,
  onTitleContextMenu,
}: HeroProps) {
  // Normalize album: strip the artist prefix + the catalog number tag.
  const normalizedAlbum = album ? cleanAlbum(albumWithoutArtist(album, artist)) : undefined;

  // Build the mono caption row above the title.
  const captionBits: string[] = [];
  if (year != null) captionBits.push(String(year));
  if (lossless) captionBits.push('Lossless');
  if (sourceLabel) captionBits.push(sourceLabel);
  const caption = captionBits.join(' · ');

  return (
    <section
      className="ht-np-hero relative w-full h-full overflow-hidden grid"
      aria-label="Now playing artwork"
      style={{ background: 'var(--ht-surface)' }}
    >
      <style>{`
        .ht-np-hero {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto 1fr;
        }
        .ht-np-art {
          aspect-ratio: 1 / 1;
          max-height: 42vh;
        }
        .ht-np-text {
          border-top: 1px solid var(--ht-rule);
          border-left: none;
          min-height: 0;
        }
        @media (min-width: 1024px) {
          .ht-np-hero {
            grid-template-columns: minmax(0, 6fr) minmax(0, 4fr);
            grid-template-rows: minmax(0, 1fr);
          }
          .ht-np-art {
            aspect-ratio: auto;
            max-height: none;
            height: 100%;
          }
          .ht-np-text {
            border-top: none;
            border-left: 1px solid var(--ht-rule);
          }
        }
      `}</style>
      {/* LEFT — artwork (or visualizer) */}
      <div
        className="ht-np-art relative w-full overflow-hidden flex items-center justify-center"
        style={{
          background: 'var(--ht-ink)',
        }}
      >
        {mode === 'artwork' ? (
          <>
            <img
              src={artworkUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: 'saturate(1.08)' }}
              draggable={false}
            />
            {/* Subtle vignette so the artwork frames itself against the panel. */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(11,10,7,0) 55%, rgba(11,10,7,0.32) 100%)',
              }}
            />
            {/* Halftone-dot texture overlay — reads as print, not a photo. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 mix-blend-overlay"
              style={{
                opacity: 0.16,
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(11,10,7,0.5) 1px, transparent 0)',
                backgroundSize: '3px 3px',
              }}
            />
          </>
        ) : (
          <IdleAmbientCanvas artworkUrl={artworkUrl} className="absolute inset-0 w-full h-full" />
        )}

        {/* Top-right: visualizer / artwork toggle (lives inside the art half) */}
        <div className="absolute top-5 right-5 z-10">
          <button
            type="button"
            onClick={onToggleMode}
            aria-label={mode === 'artwork' ? 'Show visualizer' : 'Show artwork'}
            className="flex items-center justify-center transition-colors hover:opacity-90"
            style={{
              width: 36,
              height: 36,
              borderRadius: 4,
              background: 'rgba(11,10,7,0.55)',
              color: 'var(--ht-paper)',
            }}
          >
            {mode === 'artwork' ? (
              <Sparkles size={16} aria-hidden="true" />
            ) : (
              <LayoutGrid size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* RIGHT — caption + title + artist + album */}
      <div
        className="ht-np-text relative w-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-6 sm:py-8 lg:py-10"
      >
        {/* Caption row — single line, mono, uppercase, bullet-separated */}
        {caption && (
          <p
            className="mb-5 lg:mb-7"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--ht-ochre)',
              lineHeight: 1.3,
              // truncate at the second line on tight widths so the title isn't pushed down
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {caption}
          </p>
        )}

        {/* Title — display italic, but smaller than full hero scale since it
            sits next to the artwork. */}
        <h1 className="m-0">
          <button
            type="button"
            onClick={onTitleClick}
            onContextMenu={onTitleContextMenu}
            aria-label={`Copy link to ${title}`}
            title="Click to copy link"
            className="cursor-pointer select-none text-left bg-transparent border-0 p-0"
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontWeight: 500,
              // Sized to fit the ~40% right column inside the Hero. Smaller than
              // a full-bleed hero title (the spec's 14vw) because the artwork
              // takes the other 60%. We use container-aware bounds: 4.6vw fits
              // "Machinery" cleanly in a ~330px column at 1440 viewport.
              fontSize: 'clamp(40px, 4.6vw, 96px)',
              lineHeight: 0.98,
              color: 'var(--ht-text)',
              letterSpacing: '-0.02em',
              maxWidth: '100%',
              paddingBottom: 4,
              wordBreak: 'normal',
              overflowWrap: 'break-word',
              hyphens: 'auto',
              display: 'block',
            }}
          >
            {title}
          </button>
        </h1>

        {/* Artist + album — two stacked lines below the title */}
        <div className="mt-5 lg:mt-7 flex flex-col gap-1.5">
          <p
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(20px, 1.8vw, 28px)',
              lineHeight: 1.15,
              color: 'var(--ht-text)',
              letterSpacing: '-0.01em',
              margin: 0,
            }}
          >
            {artist}
          </p>
          {normalizedAlbum && (
            <p
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
                margin: 0,
              }}
            >
              {normalizedAlbum}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
