/**
 * ResultRow — a single search result line.
 *
 * HALFTONE_SPEC §4.4 — Cover 40×40 | Title (italic 17pt) + Artist (mono caption)
 * | Album·Year·Duration | Source badge | actions on hover.
 *
 * Whole row is a button that plays. Hover-revealed Play/+Queue/Heart/More
 * sit on the right (overlap right metadata to keep mobile clean).
 */

import { motion } from 'framer-motion';
import { Heart, MoreHorizontal, Pause, Play, Plus } from 'lucide-react';
import { useState } from 'react';

interface ResultRowProps {
  index: number;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  artworkUrl?: string;
  duration: string;
  badge: string;
  badgeColor: string;
  badgeTooltip: string;
  isActive: boolean;
  isPlaying: boolean;
  isLiked: boolean;
  onPlay: () => void;
  onQueue: () => void;
  onLike: () => void;
  onMore: () => void;
  /** Fallback halftone gradient seed when artwork is unavailable. */
  fallbackSeed?: string;
}

/** Deterministic Riso color from a string seed. */
function seedColor(seed: string): string {
  const palette = [
    'var(--ht-risograph-orange)',
    'var(--ht-cobalt)',
    'var(--ht-acid-lime)',
    'var(--ht-hot-coral)',
    'var(--ht-ochre)',
    'var(--ht-bruise)',
  ];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h << 5) - h + seed.charCodeAt(i);
  return palette[Math.abs(h) % palette.length];
}

export function ResultRow({
  index,
  title,
  artist,
  album,
  year,
  artworkUrl,
  duration,
  badge,
  badgeColor,
  badgeTooltip,
  isActive,
  isPlaying,
  isLiked,
  onPlay,
  onQueue,
  onLike,
  onMore,
  fallbackSeed,
}: ResultRowProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showArt = artworkUrl && !imgFailed;
  const fallback = fallbackSeed ?? `${artist}::${title}`;
  const accent = seedColor(fallback);

  const metaParts: string[] = [];
  if (album && album.toLowerCase() !== title.toLowerCase()) metaParts.push(album);
  if (year) metaParts.push(String(year));
  if (duration) metaParts.push(duration);

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.032, 0.45),
        duration: 0.26,
        ease: [0.16, 1.04, 0.32, 1.02],
      }}
      className="ht-result-row"
      data-active={isActive}
    >
      <button
        type="button"
        className="ht-result-row__main"
        onClick={onPlay}
        aria-label={`Play ${title} by ${artist}`}
      >
        <span className="ht-result-row__artwork" aria-hidden="true">
          {showArt ? (
            <img src={artworkUrl} alt="" loading="lazy" onError={() => setImgFailed(true)} />
          ) : (
            <span
              className="ht-result-row__fallback"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${accent} 0%, var(--ht-surface-sunk) 70%)`,
              }}
            >
              <span
                className="ht-result-row__fallback-dot"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(11,10,7,0.18) 1px, transparent 1px)',
                  backgroundSize: '6px 6px',
                }}
              />
            </span>
          )}
          <span className="ht-result-row__playhead">
            {isActive && isPlaying ? (
              <Pause size={14} fill="currentColor" />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
          </span>
        </span>

        <span className="ht-result-row__text">
          <span className="ht-result-row__title">{title}</span>
          <span className="ht-result-row__caption">
            <span className="ht-result-row__artist">{artist}</span>
            {metaParts.length > 0 && (
              <span className="ht-result-row__meta"> · {metaParts.join(' · ')}</span>
            )}
          </span>
        </span>
      </button>

      <span
        className="ht-result-row__badge"
        title={badgeTooltip}
        aria-label={badgeTooltip}
        style={{ color: badgeColor, borderColor: badgeColor }}
      >
        {badge}
      </span>

      <span className="ht-result-row__actions" role="group" aria-label="Track actions">
        <button
          type="button"
          className="ht-result-row__btn"
          onClick={onLike}
          aria-pressed={isLiked}
          aria-label={isLiked ? 'Unlike' : 'Like'}
          data-liked={isLiked}
        >
          <Heart size={16} strokeWidth={1.75} fill={isLiked ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="ht-result-row__btn"
          onClick={onQueue}
          aria-label="Add to queue"
        >
          <Plus size={16} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          className="ht-result-row__btn"
          onClick={onMore}
          aria-label="More actions"
        >
          <MoreHorizontal size={16} strokeWidth={1.75} />
        </button>
      </span>

      <style>{`
        .ht-result-row {
          position: relative;
          display: grid;
          grid-template-columns: 1fr auto auto;
          align-items: center;
          gap: 12px;
          padding: 10px 6px;
          border-bottom: 1px solid var(--ht-rule);
          transition: background-color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-result-row:hover,
        .ht-result-row:focus-within {
          background: var(--ht-surface-sunk);
        }
        .ht-result-row[data-active="true"] {
          background: var(--ht-surface-sunk);
        }
        .ht-result-row__main {
          display: grid;
          grid-template-columns: 48px minmax(0, 1fr);
          gap: 14px;
          align-items: center;
          background: transparent;
          border: 0;
          padding: 4px 6px;
          margin: -4px -6px;
          cursor: pointer;
          text-align: left;
          color: inherit;
        }
        .ht-result-row__artwork {
          position: relative;
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          overflow: hidden;
          background: var(--ht-surface-sunk);
          border-radius: var(--ht-radius-sharp);
        }
        .ht-result-row__artwork img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .ht-result-row__fallback {
          position: absolute;
          inset: 0;
        }
        .ht-result-row__fallback-dot {
          position: absolute;
          inset: 0;
          mix-blend-mode: multiply;
          opacity: 0.65;
        }
        .ht-result-row__playhead {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--ht-paper);
          background: rgba(11, 10, 7, 0.55);
          opacity: 0;
          transition: opacity var(--ht-dur-micro) var(--ht-ease-poster);
          pointer-events: none;
        }
        .ht-result-row:hover .ht-result-row__playhead,
        .ht-result-row__main:focus-visible .ht-result-row__playhead,
        .ht-result-row[data-active="true"] .ht-result-row__playhead {
          opacity: 1;
        }
        .ht-result-row__text {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .ht-result-row__title {
          font-family: var(--ht-font-display);
          font-style: italic;
          font-size: 17px;
          line-height: 1.2;
          color: var(--ht-text);
          letter-spacing: -0.005em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ht-result-row[data-active="true"] .ht-result-row__title {
          color: var(--ht-risograph-orange);
        }
        .ht-result-row__caption {
          font-family: var(--ht-font-mono);
          font-size: 11px;
          letter-spacing: 0.04em;
          color: var(--ht-text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ht-result-row__artist {
          color: var(--ht-text);
          opacity: 0.78;
        }
        .ht-result-row__meta {
          opacity: 0.7;
        }
        .ht-result-row__badge {
          font-family: var(--ht-font-mono);
          font-size: 9.5px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 3px 7px 2px;
          border: 1px solid currentColor;
          border-radius: var(--ht-radius-sharp);
          line-height: 1;
          flex-shrink: 0;
          cursor: help;
          background: transparent;
          transition: background-color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-result-row__badge:hover {
          background-color: color-mix(in srgb, currentColor 12%, transparent);
        }
        .ht-result-row__actions {
          display: inline-flex;
          gap: 2px;
          opacity: 0;
          transform: translateX(4px);
          transition:
            opacity var(--ht-dur-micro) var(--ht-ease-poster),
            transform var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-result-row:hover .ht-result-row__actions,
        .ht-result-row:focus-within .ht-result-row__actions {
          opacity: 1;
          transform: translateX(0);
        }
        .ht-result-row__btn {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: 0;
          color: var(--ht-text-muted);
          cursor: pointer;
          border-radius: var(--ht-radius-sharp);
          transition:
            color var(--ht-dur-micro) var(--ht-ease-poster),
            background-color var(--ht-dur-micro) var(--ht-ease-poster);
        }
        .ht-result-row__btn:hover {
          color: var(--ht-text);
          background: color-mix(in srgb, var(--ht-text) 7%, transparent);
        }
        .ht-result-row__btn[data-liked="true"] {
          color: var(--ht-hot-coral);
        }
        @media (max-width: 640px) {
          .ht-result-row__actions {
            opacity: 1;
            transform: none;
          }
          .ht-result-row__btn {
            width: 32px;
            height: 32px;
          }
          .ht-result-row__title {
            font-size: 16px;
          }
        }
      `}</style>
    </motion.li>
  );
}
