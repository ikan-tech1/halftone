/**
 * FeatureCard — the double-width hero card used in the "For You" shelf.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Shelf 1: For You — 6-8 mixed cards
 * (real album art at varying sizes, 1 hero card double-width)".
 *
 * Composition:
 *  - Horizontal layout: large art on the left (square), editorial info on
 *    the right. The kicker (mono caption) sits above the title; the play
 *    CTA is a Risograph Orange disk-pill at the bottom.
 *  - Hover lifts the whole tile by 2px and reveals a 2px accent rule along
 *    the bottom — same vocabulary as TrackCard.
 *  - Context menu wires to right-click on the entire card.
 *  - Currently-playing state: a hot-coral rule + "Now playing" caption
 *    replaces the kicker so the card visibly broadcasts state.
 */
import { Headphones, Heart, Play } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import type { CatalogTrack } from '../../stores/playerStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { Artwork } from './Artwork';

interface FeatureCardProps {
  track: CatalogTrack;
  /** Kicker line above the title — e.g. "PICK OF THE DAY · POST-ROCK". */
  kicker: string;
  /** Tracks that should queue after this one. */
  queueAfter?: CatalogTrack[];
  /** Mount-stagger index for the shelf row. */
  index?: number;
}

export function FeatureCard({ track, kicker, queueAfter = [], index = 0 }: FeatureCardProps) {
  const navigate = useNavigate();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrackId = usePlayerStore((s) => s.currentTrack?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLiked = useLibraryStore((s) => s.likedIds.has(track.id));
  const likeTrack = useLibraryStore((s) => s.likeTrack);
  const unlikeTrack = useLibraryStore((s) => s.unlikeTrack);
  const pushToast = useUIStore((s) => s.pushToast);
  const [hovered, setHovered] = useState(false);

  const isCurrent = currentTrackId === track.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;

  const handlePlay = useCallback(
    (e?: React.MouseEvent): void => {
      e?.stopPropagation();
      playTrack(track, { queue: queueAfter });
    },
    [playTrack, track, queueAfter],
  );

  const handleCardClick = useCallback((): void => {
    if (isCurrent) navigate('/now-playing');
    else handlePlay();
  }, [isCurrent, navigate, handlePlay]);

  const handleHeart = useCallback(
    (e: React.MouseEvent): void => {
      e.stopPropagation();
      if (isLiked) {
        unlikeTrack(track.id);
        pushToast({ message: 'Removed from Liked', tone: 'info' });
      } else {
        likeTrack(track.id);
        pushToast({ message: 'Added to Liked', tone: 'success' });
      }
    },
    [isLiked, likeTrack, unlikeTrack, track.id, pushToast],
  );

  // Format duration as "12 MIN" (mono caption style).
  const minutes = Math.max(1, Math.round(track.durationMs / 60000));

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setHovered(false);
      }}
      style={{
        position: 'relative',
        width: 540,
        maxWidth: '90vw',
        flexShrink: 0,
        background: 'var(--ht-surface-lift)',
        border: '1px solid var(--ht-rule)',
        display: 'flex',
        animation: 'card-mount 0.42s var(--ht-ease-poster) both',
        animationDelay: `${Math.min(index * 40, 320)}ms`,
        transition:
          'transform 220ms var(--ht-ease-poster), border-color 120ms var(--ht-ease-poster)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        borderColor: hovered ? 'var(--ht-rule-strong)' : 'var(--ht-rule)',
      }}
    >
      {/* LEFT — square art that bleeds into the card */}
      <button
        type="button"
        onClick={handleCardClick}
        aria-label={
          isCurrent
            ? `Open Now Playing for ${track.title}`
            : `Play ${track.title} by ${track.artist}`
        }
        style={{
          position: 'relative',
          width: 220,
          minWidth: 220,
          aspectRatio: '1 / 1',
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          overflow: 'hidden',
        }}
      >
        <Artwork
          src={track.artworkUrl}
          alt={`${track.album || track.title} cover`}
          accentColor={track.accentColor}
          dotSize={20}
        />

        {/* Halftone-dot scrim — magazine-print depth */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.12) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
          }}
        />
      </button>

      {/* RIGHT — editorial copy block */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: isCurrentlyPlaying ? 'var(--ht-hot-coral)' : 'var(--ht-ochre)',
            }}
          >
            {isCurrentlyPlaying ? 'NOW PLAYING' : kicker}
          </p>
          <h3
            style={{
              margin: '10px 0 0',
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontSize: 'clamp(28px, 3vw, 38px)',
              lineHeight: 0.95,
              letterSpacing: '-0.01em',
              color: 'var(--ht-text)',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {track.title}
          </h3>
          <p
            style={{
              margin: '8px 0 0',
              fontFamily: 'var(--ht-font-body)',
              fontSize: 14,
              lineHeight: 1.4,
              color: 'var(--ht-text-muted)',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            <span style={{ color: 'var(--ht-text)' }}>{track.artist}</span>
            {track.album ? ` · ${track.album}` : ''}
          </p>
        </div>

        {/* Action row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${track.title} by ${track.artist}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px 10px 14px',
              background: 'var(--ht-risograph-orange)',
              color: 'var(--ht-paper)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontWeight: 600,
              fontSize: 14,
              letterSpacing: 0,
              transition:
                'transform 120ms var(--ht-ease-poster), filter 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            <Play size={14} fill="currentColor" stroke="none" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            onClick={handleHeart}
            aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
            aria-pressed={isLiked}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 14px',
              background: 'transparent',
              border: '1px solid var(--ht-rule-strong)',
              cursor: 'pointer',
              color: isLiked ? 'var(--ht-hot-coral)' : 'var(--ht-text)',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              transition:
                'border-color 120ms var(--ht-ease-poster), color 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
            }}
          >
            <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
            {isLiked ? 'Liked' : 'Save'}
          </button>
          <span
            aria-hidden="true"
            style={{
              marginLeft: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            <Headphones size={12} aria-hidden="true" />
            {minutes} MIN
          </span>
        </div>
      </div>

      {/* Bottom rule */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -1,
          height: 2,
          background: isCurrentlyPlaying ? 'var(--ht-hot-coral)' : 'var(--ht-accent)',
          transform: `scaleX(${hovered || isCurrentlyPlaying ? 1 : 0})`,
          transformOrigin: 'left center',
          transition: 'transform 220ms var(--ht-ease-poster)',
        }}
      />
    </article>
  );
}
