/**
 * Hero — the "Today's Halftone" magazine cover at the top of the route.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Hero band — full-width, 60vh. Editorial
 * italic title at clamp(96px, 14vw, 240px). Cropped album art bleed-right
 * with adaptive Vibrant palette running into the canvas. Single Risograph
 * Orange play button. Mono caption: TODAY'S HALFTONE · MON 21 MAY · 28
 * TRACKS · 1H 52M."
 *
 * Implementation:
 *  - The hero block is a paper canvas (`--ht-surface`) with a halftone-dot
 *    field layered subtly across it. The dot field opacity is gentle so the
 *    canvas still feels like paper, never like noise.
 *  - Album art bleeds the right ~40% on desktop, then transitions through a
 *    soft gradient into the canvas. The track's accent color (if present)
 *    drives a duotone tint so the bleed feels printed, not stock.
 *  - The italic title is cropped intentionally — `overflow: hidden` with a
 *    negative left margin lets descenders kiss the edge. Editorial scale
 *    follows `clamp(72px, 12vw, 200px)` so it never overruns mobile.
 *  - The play CTA is the single Risograph Orange disk-pill from the spec —
 *    no glow, no shadow, just a sharp stroke.
 *  - Parallax: artwork translates -20% to +20% as the user scrolls past
 *    (light, lazy listener; falls back to a slow gradient drift when
 *    `prefers-reduced-motion` is set).
 *  - Empty-state variant: when `track` is null, the hero renders the
 *    "Welcome. Start listening." copy + 3 sample-track chips below.
 */
import { Headphones, Play, Search, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CatalogTrack } from '../../stores/playerStore';
import { usePlayerStore } from '../../stores/playerStore';

interface HeroProps {
  /** Today's curated track to feature. Null → empty-state. */
  track: CatalogTrack | null;
  /** Tracks that should queue after the hero track. */
  queue: CatalogTrack[];
  /** Sample tracks to surface in the empty state (3 max). */
  sampleTracks?: CatalogTrack[];
  /** Caption components — drives the mono caption line. */
  caption: {
    /** e.g. "TODAY'S HALFTONE". */
    deck: string;
    /** e.g. "MON 21 MAY". */
    date: string;
    /** e.g. 28. */
    trackCount: number;
    /** Total ms — formatted as "1H 52M" or "47M" by the hero. */
    totalDurationMs: number;
  };
}

function formatRunTime(ms: number): string {
  const totalMinutes = Math.max(1, Math.round(ms / 60000));
  if (totalMinutes < 60) return `${totalMinutes}M`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h}H` : `${h}H ${m}M`;
}

export function Hero({ track, queue, sampleTracks = [], caption }: HeroProps) {
  const navigate = useNavigate();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const currentTrackId = usePlayerStore((s) => s.currentTrack?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isCurrent = currentTrackId === track?.id;
  const isCurrentlyPlaying = isCurrent && isPlaying;

  const heroRef = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState(0);
  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      'matchMedia' in window &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Light scroll-driven parallax on the artwork. Range: -8% → +8%.
  useEffect(() => {
    if (prefersReduced) return;
    let raf = 0;
    const handler = (): void => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = heroRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        // Progress: 0 at the top of the hero touching viewport top, 1 when hero is fully scrolled past.
        const total = rect.height + vh;
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / total));
        // -8 → +8% mapped to 0 → 1 progress.
        setParallax((progress - 0.5) * 16);
      });
    };
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    window.addEventListener('resize', handler);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', handler);
      window.removeEventListener('resize', handler);
    };
  }, [prefersReduced]);

  const handlePlay = (): void => {
    if (!track) return;
    if (isCurrent) {
      navigate('/now-playing');
    } else {
      playTrack(track, { queue });
    }
  };

  // ── Empty state ─────────────────────────────────────────────────────────
  if (!track) {
    return (
      <section
        ref={heroRef}
        aria-label="Welcome to Halftone"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '58vh',
          padding: 'clamp(48px, 8vw, 96px) clamp(24px, 6vw, 80px)',
          background: 'var(--ht-surface)',
          color: 'var(--ht-text)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}
      >
        <HalftoneDotField opacity={0.06} />
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-ochre)',
          }}
        >
          HALFTONE · {caption.date}
        </p>
        <h1
          style={{
            margin: '14px 0 0',
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(64px, 11vw, 180px)',
            lineHeight: 0.95,
            letterSpacing: 0,
            color: 'var(--ht-text)',
            maxWidth: '14ch',
          }}
        >
          Welcome.
          <br />
          Start listening.
        </h1>
        <p
          style={{
            margin: '20px 0 0',
            fontFamily: 'var(--ht-font-body)',
            fontSize: 17,
            lineHeight: 1.5,
            maxWidth: '52ch',
            color: 'var(--ht-text-muted)',
          }}
        >
          The music magazine you can listen to. Hand-picked sleeves, every shelf a feature, the
          whole world's catalog through a single warm room.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
          <button
            type="button"
            onClick={() => navigate('/search')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 20px 12px 16px',
              background: 'var(--ht-risograph-orange)',
              color: 'var(--ht-paper)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontWeight: 600,
              fontSize: 15,
              transition: 'filter 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            <Search size={16} aria-hidden="true" />
            Find a song
          </button>
          <button
            type="button"
            onClick={() => navigate('/dj')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 20px',
              background: 'transparent',
              color: 'var(--ht-text)',
              border: '1px solid var(--ht-rule-strong)',
              cursor: 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontWeight: 600,
              fontSize: 15,
              transition: 'border-color 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
            }}
          >
            <Sparkles size={16} aria-hidden="true" />
            Ask the DJ
          </button>
        </div>

        {sampleTracks.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <p
              style={{
                margin: '0 0 14px',
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              TRY THESE
            </p>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'grid',
                gap: 12,
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                maxWidth: 880,
              }}
            >
              {sampleTracks.slice(0, 3).map((sample) => (
                <li key={sample.id}>
                  <button
                    type="button"
                    onClick={() =>
                      playTrack(sample, { queue: sampleTracks.filter((t) => t.id !== sample.id) })
                    }
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      background: 'var(--ht-surface-lift)',
                      border: '1px solid var(--ht-rule)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition:
                        'border-color 120ms var(--ht-ease-poster), transform 120ms var(--ht-ease-poster)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--ht-rule)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                    aria-label={`Play ${sample.title} by ${sample.artist}`}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 40,
                        height: 40,
                        background: sample.accentColor ?? 'var(--ht-cobalt)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ minWidth: 0 }}>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: 'var(--ht-font-display)',
                          fontStyle: 'italic',
                          fontSize: 16,
                          lineHeight: 1.2,
                          color: 'var(--ht-text)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sample.title}
                      </span>
                      <span
                        style={{
                          display: 'block',
                          marginTop: 4,
                          fontFamily: 'var(--ht-font-mono)',
                          fontSize: 11,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          color: 'var(--ht-text-muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sample.artist}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  }

  // ── Populated state ─────────────────────────────────────────────────────
  const accent = track.accentColor;
  const tint = accent ?? 'rgba(11,10,7,0.16)';

  return (
    <section
      ref={heroRef}
      aria-label={`Today's Halftone: ${track.title} by ${track.artist}`}
      style={{
        // Layout / grid is owned by .ht-home-hero in home.css so the responsive
        // breakpoint can swap between stacked (mobile) and bleed-right (md+).
        position: 'relative',
        width: '100%',
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        overflow: 'hidden',
      }}
      className="ht-home-hero"
    >
      <HalftoneDotField opacity={0.07} />

      {/* Bleed-right artwork. On mobile this is the top half of the hero.
          Renders the actual album sleeve at a magazine-cover scale instead
          of stretching tiny IA thumbnails (which produces an ugly upscale).
          Falls back to a pure halftone-dot field if the image is missing,
          tiny, or errors out. */}
      <HeroArtwork
        artworkUrl={track.artworkUrl}
        tint={tint}
        accent={accent}
        parallax={parallax}
        prefersReduced={prefersReduced}
      />

      {/* Copy stack — overlays the bleed on desktop, sits below the art on mobile. */}
      <div className="ht-home-hero-copy">
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: isCurrentlyPlaying ? 'var(--ht-hot-coral)' : 'var(--ht-ochre)',
          }}
        >
          {isCurrentlyPlaying ? 'NOW PLAYING · ' : ''}
          {caption.deck} · {caption.date} · {caption.trackCount} TRACKS ·{' '}
          {formatRunTime(caption.totalDurationMs)}
        </p>
        <h1
          style={{
            margin: '14px 0 0',
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(64px, 12vw, 200px)',
            lineHeight: 0.92,
            letterSpacing: 0,
            color: 'var(--ht-text)',
            // Cropping moment: let the italic descender kiss the left edge.
            marginLeft: '-0.04em',
            wordBreak: 'break-word',
          }}
        >
          {track.title}
        </h1>
        <p
          style={{
            margin: '14px 0 0',
            fontFamily: 'var(--ht-font-body)',
            fontSize: 17,
            lineHeight: 1.45,
            color: 'var(--ht-text-muted)',
            maxWidth: '46ch',
          }}
        >
          <span style={{ color: 'var(--ht-text)' }}>{track.artist}</span>
          {track.album && (
            <>
              <span aria-hidden="true"> · </span>
              <span>{track.album}</span>
            </>
          )}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 28,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={handlePlay}
            aria-label={
              isCurrent
                ? `Open Now Playing for ${track.title}`
                : `Play ${track.title} and queue today's mix`
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 22px 14px 18px',
              background: 'var(--ht-risograph-orange)',
              color: 'var(--ht-paper)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 0,
              transition:
                'filter 120ms var(--ht-ease-poster), transform 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: 'var(--ht-paper)',
                color: 'var(--ht-risograph-orange)',
              }}
            >
              <Play size={11} fill="currentColor" stroke="none" />
            </span>
            {isCurrent ? 'Open Now Playing' : 'Play the mix'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dj')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 20px',
              background: 'transparent',
              border: '1px solid var(--ht-rule-strong)',
              color: 'var(--ht-text)',
              cursor: 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontWeight: 600,
              fontSize: 14,
              transition: 'border-color 120ms var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
            }}
          >
            <Sparkles size={15} aria-hidden="true" />
            About this mix
          </button>
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 0',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            <Headphones size={12} aria-hidden="true" />
            {formatRunTime(track.durationMs)} · LEADING TRACK
          </span>
        </div>
      </div>
    </section>
  );
}

/** Subtle halftone-dot canvas overlay, layered behind copy. */
function HalftoneDotField({ opacity }: { opacity: number }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(11,10,7,0.7) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
}

/**
 * HeroArtwork — renders the hero album art with degradation paths.
 *
 * Many catalog providers (Internet Archive, Jamendo, MusicBrainz) return
 * very low-resolution cover thumbnails — sometimes 180px square or smaller.
 * Stretching those edge-to-edge across a 600px hero bleed produces an ugly
 * blown-up jpeg artifact (the user-visible "broken pixelated black band"
 * that triggered this audit pass).
 *
 * Strategy:
 *  - Load the image off-DOM first to measure natural dimensions.
 *  - If natural ≥ 360px: render it bleed-cover (the original intent).
 *  - If natural < 360px: render the actual sleeve centered as a printed
 *    LP-cover insert, with a halftone-dot field filling the surround.
 *    This is the magazine-spread look and gracefully degrades a tiny IA
 *    JPEG into something that reads as intentional editorial layout.
 *  - On error or no URL: pure halftone-dot field with the accent tint.
 */
function HeroArtwork({
  artworkUrl,
  tint,
  accent,
  parallax,
  prefersReduced,
}: {
  artworkUrl?: string;
  tint: string;
  accent?: string;
  parallax: number;
  prefersReduced: boolean;
}) {
  const [status, setStatus] = useState<'loading' | 'cover' | 'inset' | 'fallback'>('loading');

  useEffect(() => {
    if (!artworkUrl) {
      setStatus('fallback');
      return;
    }
    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (cancelled) return;
      const w = probe.naturalWidth;
      const h = probe.naturalHeight;
      const minDim = Math.min(w, h);
      const aspect = w / Math.max(1, h);
      // Aspect ratio sanity — album covers are roughly square. If the
      // returned thumbnail is wildly off (>2.2 wide or >2.2 tall), the
      // provider gave us a fallback banner/spacer image. Don't render it.
      const aspectBad = aspect > 2.2 || aspect < 1 / 2.2;
      // 320px threshold — above that, the IA/MusicBrainz/etc. thumbnail
      // can stretch across a 540px hero band without obvious upscaling
      // artifacts. Inset works down to ~120px (~33% of a 360px frame).
      if (aspectBad) {
        setStatus('fallback');
      } else if (minDim >= 320) {
        setStatus('cover');
      } else if (minDim >= 96) {
        setStatus('inset');
      } else {
        setStatus('fallback');
      }
    };
    probe.onerror = () => {
      if (cancelled) return;
      setStatus('fallback');
    };
    probe.src = artworkUrl;
    return () => {
      cancelled = true;
    };
  }, [artworkUrl]);

  return (
    <div
      aria-hidden="true"
      className="ht-home-hero-art"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: tint,
      }}
    >
      {/* Halftone-dot pattern always visible behind anything — gives the
          surround its printed-paper texture. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(circle, rgba(11,10,7,0.30) 1.8px, transparent 1.8px)',
          backgroundSize: '18px 18px',
          mixBlendMode: 'multiply',
          opacity: status === 'cover' ? 0 : 0.6,
          transition: 'opacity 280ms var(--ht-ease-poster)',
        }}
      />

      {artworkUrl && status === 'cover' && (
        <img
          src={artworkUrl}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setStatus('fallback')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `translate3d(0, ${parallax}%, 0)`,
            transition: prefersReduced ? 'none' : 'transform 80ms linear',
          }}
        />
      )}

      {artworkUrl && status === 'inset' && (
        // Magazine "sleeve insert" — the cover sits as a record on the
        // paper canvas instead of stretching to fill it. Hard square frame
        // (no shadow, no blur). The original aspect ratio is honored at
        // the image's actual natural size up to a sane cap.
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4vw',
            transform: `translate3d(0, ${parallax * 0.5}%, 0)`,
            transition: prefersReduced ? 'none' : 'transform 80ms linear',
          }}
        >
          <div
            style={{
              position: 'relative',
              aspectRatio: '1 / 1',
              width: 'min(100%, 360px)',
              maxHeight: '100%',
              border: '1px solid var(--ht-ink)',
              boxShadow:
                '0 0 0 1px rgba(11,10,7,0.05), 18px 18px 0 -2px rgba(11,10,7,0.18)',
              overflow: 'hidden',
              background: 'var(--ht-paper)',
            }}
          >
            <img
              src={artworkUrl}
              alt=""
              loading="eager"
              decoding="async"
              onError={() => setStatus('fallback')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                imageRendering: 'auto',
              }}
            />
          </div>
        </div>
      )}

      {/* Pure-fallback editorial mark — when no usable artwork exists,
          stamp a printed-poster motif so the bleed area carries weight
          instead of reading as a void. */}
      {status === 'fallback' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4vw',
          }}
        >
          <div
            style={{
              width: 'min(82%, 360px)',
              aspectRatio: '1 / 1.18',
              position: 'relative',
              border: '1px solid var(--ht-ink)',
              background:
                'repeating-linear-gradient(135deg, var(--ht-ochre) 0px, var(--ht-ochre) 6px, transparent 6px, transparent 14px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14% 12%',
              boxShadow: '14px 14px 0 -1px rgba(11,10,7,0.18)',
              mixBlendMode: 'multiply',
              fontFamily: 'var(--ht-font-display)',
              color: 'var(--ht-ink)',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              Halftone Press
            </span>
            <span
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(48px, 6vw, 96px)',
                lineHeight: 0.95,
                textAlign: 'center',
              }}
            >
              today
            </span>
            <span
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              Issue No. {new Date().getDate()}
            </span>
          </div>
        </div>
      )}

      {/* Soft tint scrim — the accent color "running into the canvas".
          Only applied in the cover variant; the inset variant already
          frames itself against the dot-field surround. */}
      {status === 'cover' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(90deg, ${
              accent ?? 'rgba(11,10,7,0.08)'
            } 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 65%, var(--ht-surface) 100%)`,
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}
