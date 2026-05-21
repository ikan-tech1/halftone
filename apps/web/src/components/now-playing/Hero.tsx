/**
 * Hero — the left-bleed visual half of the Now Playing surface.
 *
 * HALFTONE_SPEC.md §4.6: "Full-bleed album art OR visualizer (toggle in top
 * right — small icon button). Title in display italic at clamp(96px, 14vw,
 * 240px) — bottom-left of hero, never centered. Artist + album in mono caption
 * (uppercase, letter-spacing 0.08em, 11-13px)."
 *
 * Two layers:
 *   1. Background — either an `<img>` rendered at object-cover, OR the
 *      IdleAmbientCanvas (the visualizer engine that paints from frame 1).
 *   2. Overlay — a dark gradient at the bottom so the title is always legible
 *      regardless of artwork brightness. Magazine-cover bleed: the title is
 *      pulled slightly off the left edge.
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
  sourceLabel?: string;
  lossless?: boolean;
  /** Click handler for the title (copy link to clipboard). */
  onTitleClick: () => void;
  /** Optional right-click handler for the title (context menu hook). */
  onTitleContextMenu?: (e: React.MouseEvent) => void;
}

export function Hero({
  mode,
  onToggleMode,
  artworkUrl,
  title,
  artist,
  album,
  sourceLabel,
  lossless,
  onTitleClick,
  onTitleContextMenu,
}: HeroProps) {
  return (
    <section
      className="relative w-full h-full overflow-hidden"
      aria-label="Now playing artwork"
      style={{ background: 'var(--ht-ink)' }}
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
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,10,7,0) 30%, rgba(11,10,7,0.35) 70%, rgba(11,10,7,0.78) 100%)',
            }}
          />
          {/* Halftone-dot texture overlay so the canvas reads as a print, not a photo. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 mix-blend-overlay"
            style={{
              opacity: 0.18,
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(11,10,7,0.5) 1px, transparent 0)',
              backgroundSize: '3px 3px',
            }}
          />
        </>
      ) : (
        <IdleAmbientCanvas artworkUrl={artworkUrl} className="absolute inset-0 w-full h-full" />
      )}

      {/* Top-right: visualizer / artwork toggle */}
      <div className="absolute top-5 right-5 z-10">
        <button
          type="button"
          onClick={onToggleMode}
          aria-label={mode === 'artwork' ? 'Show visualizer' : 'Show artwork'}
          className="flex items-center justify-center transition-colors"
          style={{
            width: 36,
            height: 36,
            borderRadius: 4,
            background: 'rgba(11,10,7,0.55)',
            color: 'var(--ht-paper)',
            backdropFilter: 'none',
          }}
        >
          {mode === 'artwork' ? (
            <Sparkles size={16} aria-hidden="true" />
          ) : (
            <LayoutGrid size={16} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Bottom-left: title + caption */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-7 sm:px-10 sm:pb-10">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {sourceLabel && (
            <span
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--ht-ochre)',
              }}
            >
              {sourceLabel}
            </span>
          )}
          {lossless && (
            <span
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 9,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                padding: '2px 6px',
                color: 'var(--ht-ink)',
                background: 'var(--ht-ochre)',
              }}
            >
              Lossless
            </span>
          )}
        </div>
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 12,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'rgba(244,239,230,0.78)',
            marginBottom: 12,
          }}
        >
          {artist}
          {album ? ` — ${album}` : ''}
        </p>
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
              fontSize: 'clamp(64px, 12vw, 200px)',
              lineHeight: 0.9,
              color: 'var(--ht-paper)',
              letterSpacing: '-0.02em',
              marginLeft: -8,
              maxWidth: '100%',
              // Magazine bleed — bottom of glyph kissing the gradient.
              paddingBottom: 4,
              wordBreak: 'break-word',
              overflowWrap: 'anywhere',
              display: 'block',
            }}
          >
            {title}
          </button>
        </h1>
      </div>
    </section>
  );
}
