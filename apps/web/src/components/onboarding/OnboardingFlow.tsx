/**
 * `OnboardingFlow` — the editorial welcome moment per DESIGN_MANIFESTO §6.C.
 *
 * Replaces the previous gradient-and-emoji pop-over that still quoted the
 * retired Eashan Radio framing. The new flow is a single full-bleed
 * editorial experience composed of three steps:
 *
 *   1. Hero — PP Editorial New italic statement on Newsprint paper, the
 *      Mubi-style "Today's Halftone" curator card. No modal chrome.
 *   2. Sources — three riso-print cards (Apple Music / Subsonic /
 *      Internet Archive). Pick one; we wire it later in Settings.
 *   3. Season — four canvas options (Newsprint / Press Black / Bruise /
 *      Adaptive) per DESIGN_MANIFESTO §3.
 *
 * Three steps max; each step is full-bleed editorial. No emoji. No
 * gradient. No retired "Eashan Radio" copy. The voice is the one set
 * out in §7: warm, specific, short sentences, no banned words.
 *
 * The flow still ships as a modal overlay (mounted by FirstTimeDetector)
 * so first-run users encounter it before they reach the Home route. Once
 * complete, `markOnboardingComplete()` persists the localStorage flag and
 * the flow never returns.
 */

import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Tooltip } from '../shared/Tooltip';
import { DotMark } from '../nav/MagazineTopNav';

const ONBOARDING_KEY = 'halftone-onboarded';
const ONBOARDING_VERSION = '4';

export function markOnboardingComplete(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, ONBOARDING_VERSION);
  } catch (err) {
    console.warn('[OnboardingFlow] Failed to persist onboarding flag', err);
  }
}

export function hasCompletedOnboarding(): boolean {
  try {
    const value = localStorage.getItem(ONBOARDING_KEY);
    return value === ONBOARDING_VERSION || value === '3' || value === '2' || value === '1';
  } catch (err) {
    console.warn('[OnboardingFlow] Failed to read onboarding flag', err);
    return false;
  }
}

interface OnboardingFlowProps {
  open: boolean;
  onClose: () => void;
}

type Step = 'hero' | 'source' | 'season';
const STEP_ORDER: Step[] = ['hero', 'source', 'season'];

interface SourceOption {
  id: 'apple-music' | 'subsonic' | 'internet-archive';
  name: string;
  description: string;
  paper: string;
  ink: string;
}

const SOURCES: SourceOption[] = [
  {
    id: 'apple-music',
    name: 'Apple Music',
    description: 'Your full library and playlists.',
    paper: '#FF4D2E',
    ink: '#F4EFE6',
  },
  {
    id: 'subsonic',
    name: 'Subsonic',
    description: 'Your own server. Navidrome works too.',
    paper: '#1E3FFF',
    ink: '#F4EFE6',
  },
  {
    id: 'internet-archive',
    name: 'Internet Archive',
    description: 'Free, lossless, public-domain music.',
    paper: '#E2A93B',
    ink: '#0B0A07',
  },
];

interface SeasonOption {
  id: 'newsprint' | 'press-black' | 'bruise' | 'adaptive';
  name: string;
  description: string;
  paper: string;
  ink: string;
  inkMuted: string;
}

const SEASONS: SeasonOption[] = [
  {
    id: 'newsprint',
    name: 'Newsprint',
    description: 'Warm off-white. Day.',
    paper: '#F4EFE6',
    ink: '#0B0A07',
    inkMuted: 'rgba(11,10,7,0.55)',
  },
  {
    id: 'press-black',
    name: 'Press Black',
    description: 'Warm black. Cinematic.',
    paper: '#0B0A07',
    ink: '#F4EFE6',
    inkMuted: 'rgba(244,239,230,0.55)',
  },
  {
    id: 'bruise',
    name: 'Bruise',
    description: 'Late night. After-midnight.',
    paper: '#3B0F4A',
    ink: '#F4EFE6',
    inkMuted: 'rgba(244,239,230,0.6)',
  },
  {
    id: 'adaptive',
    name: 'Adaptive',
    description: 'The album picks the paper.',
    paper: 'linear-gradient(135deg, #F4EFE6 0%, #FF4D2E 45%, #3B0F4A 100%)',
    ink: '#0B0A07',
    inkMuted: 'rgba(11,10,7,0.55)',
  },
];

export function OnboardingFlow({ open, onClose }: OnboardingFlowProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedSource, setSelectedSource] = useState<SourceOption['id'] | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<SeasonOption['id'] | null>(null);
  const prefersReduced = usePrefersReducedMotion();
  const step = STEP_ORDER[stepIdx] ?? 'hero';

  useEffect(() => {
    if (open) setStepIdx(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        markOnboardingComplete();
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const handleNext = (): void => {
    if (stepIdx < STEP_ORDER.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      markOnboardingComplete();
      onClose();
    }
  };

  const handleSkip = (): void => {
    markOnboardingComplete();
    onClose();
  };

  const nextLabel =
    step === 'hero' ? 'Begin' : step === 'source' ? 'Continue' : 'Listen';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.32 }}
          className="fixed inset-0 z-[70] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Halftone"
          style={{
            background: 'var(--ht-paper)',
            color: 'var(--ht-ink)',
          }}
        >
          {/* Top strip — wordmark + step rule + skip */}
          <header className="flex items-center justify-between px-6 sm:px-12 pt-6 sm:pt-8">
            <span
              className="font-display italic"
              style={{ fontSize: '22px', color: 'var(--ht-ink)' }}
            >
              halftone
            </span>
            <div className="hidden sm:flex items-center gap-3">
              {STEP_ORDER.map((s, i) => (
                <span
                  key={s}
                  aria-hidden="true"
                  className="inline-block"
                  style={{
                    width: i === stepIdx ? 36 : 12,
                    height: 2,
                    background:
                      i === stepIdx
                        ? 'var(--ht-accent)'
                        : i < stepIdx
                          ? 'var(--ht-ink)'
                          : 'rgba(11,10,7,0.18)',
                    transition: 'width 240ms cubic-bezier(0.16, 1.04, 0.32, 1.02)',
                  }}
                />
              ))}
            </div>
            <Tooltip content="Skip (Esc)" position="left">
              <button
                type="button"
                onClick={handleSkip}
                aria-label="Skip welcome"
                className="inline-flex items-center justify-center w-9 h-9 transition-colors"
                style={{ color: 'rgba(11,10,7,0.55)', background: 'transparent' }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </Tooltip>
          </header>

          {/* Main editorial canvas */}
          <main className="flex-1 min-h-0 flex items-center px-6 sm:px-12 pb-12 pt-4 overflow-hidden">
            <AnimatePresence mode="wait">
              {step === 'hero' && <HeroStep key="hero" />}
              {step === 'source' && (
                <SourceStep
                  key="source"
                  selected={selectedSource}
                  onSelect={setSelectedSource}
                />
              )}
              {step === 'season' && (
                <SeasonStep
                  key="season"
                  selected={selectedSeason}
                  onSelect={setSelectedSeason}
                />
              )}
            </AnimatePresence>
          </main>

          {/* Footer — primary CTA + small folio caption */}
          <footer className="flex items-center justify-between px-6 sm:px-12 pb-8 sm:pb-10">
            <div className="flex items-center gap-3">
              <DotMark />
              <p
                className="hidden sm:block"
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 'var(--ht-size-micro)',
                  color: 'rgba(11,10,7,0.55)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                {step === 'hero'
                  ? 'A music app, designed.'
                  : step === 'source'
                    ? 'Step two of three — a source.'
                    : 'Step three of three — a season.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              data-testid="onboarding-next"
              className="inline-flex items-center gap-2 px-6 py-3 transition-colors"
              style={{
                fontFamily: 'var(--ht-font-body)',
                fontSize: 'var(--ht-size-body)',
                fontWeight: 600,
                background: 'var(--ht-ink)',
                color: 'var(--ht-paper)',
                letterSpacing: '0.04em',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {nextLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Steps ────────────────────────────────────────────────────────────────

function HeroStep() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.42, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="w-full max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-7">
        <p
          className="mb-6"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 'var(--ht-size-micro)',
            color: 'rgba(11,10,7,0.55)',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
          }}
        >
          Welcome
        </p>
        <h1
          className="font-display italic mb-6"
          style={{
            color: 'var(--ht-ink)',
            fontSize: 'clamp(56px, 9vw, 128px)',
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
          }}
        >
          Music,
          <br />
          designed.
        </h1>
        <p
          className="max-w-[44ch]"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 'var(--ht-size-body-lg, 18px)',
            color: 'rgba(11,10,7,0.72)',
            lineHeight: 1.55,
          }}
        >
          Halftone reads like a magazine and sounds like the record store at
          the corner. Connect a source. Pick a paper. Listen.
        </p>
      </div>

      <aside
        className="lg:col-span-5 relative aspect-[4/5] w-full max-w-[420px] mx-auto"
        aria-hidden="true"
      >
        {/* Riso-style two-color tile that doubles as the curator hero —
            no rendered cover art is necessary; the editorial composition
            is the content. */}
        <div
          className="absolute inset-0"
          style={{ background: 'var(--ht-accent)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(11,10,7,0.18) 1.5px, transparent 1.5px)',
            backgroundSize: '14px 14px',
          }}
        />
        <div
          className="absolute inset-0 flex items-end justify-start p-8"
          style={{
            background:
              'linear-gradient(180deg, transparent 40%, rgba(11,10,7,0.55) 100%)',
          }}
        >
          <div>
            <p
              className="mb-2"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 'var(--ht-size-micro)',
                color: 'rgba(244,239,230,0.85)',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              Today's Halftone
            </p>
            <p
              className="font-display italic"
              style={{
                color: 'var(--ht-paper)',
                fontSize: 'clamp(28px, 3.5vw, 44px)',
                lineHeight: 1.05,
              }}
            >
              Handpicked
              <br />
              by the room you're in.
            </p>
          </div>
        </div>
      </aside>
    </motion.div>
  );
}

function SourceStep({
  selected,
  onSelect,
}: {
  selected: SourceOption['id'] | null;
  onSelect: (id: SourceOption['id']) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.36, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="w-full max-w-[1280px] mx-auto"
    >
      <p
        className="mb-3"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 'var(--ht-size-micro)',
          color: 'rgba(11,10,7,0.55)',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
        }}
      >
        A source
      </p>
      <h2
        className="font-display italic mb-3"
        style={{
          color: 'var(--ht-ink)',
          fontSize: 'clamp(40px, 6vw, 84px)',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
        }}
      >
        Where does the music live?
      </h2>
      <p
        className="max-w-[52ch] mb-10"
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 'var(--ht-size-body)',
          color: 'rgba(11,10,7,0.72)',
          lineHeight: 1.55,
        }}
      >
        Pick one to start. You can connect more in Settings later. Internet
        radio is always on as a discovery surface.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {SOURCES.map((source, i) => {
          const active = selected === source.id;
          return (
            <motion.button
              key={source.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.05 + i * 0.05,
                duration: 0.32,
                ease: [0.16, 1.04, 0.32, 1.02],
              }}
              onClick={() => onSelect(source.id)}
              aria-pressed={active}
              className="relative text-left p-6 transition-transform"
              style={{
                background: source.paper,
                color: source.ink,
                aspectRatio: '4 / 5',
                border: active ? '2px solid var(--ht-ink)' : '2px solid transparent',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {/* Riso dot field overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
                style={{
                  backgroundImage: `radial-gradient(circle, ${source.ink}22 1.5px, transparent 1.5px)`,
                  backgroundSize: '12px 12px',
                  mixBlendMode: 'multiply',
                }}
              />
              <div className="relative h-full flex flex-col justify-between">
                <p
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 'var(--ht-size-micro)',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    opacity: 0.7,
                  }}
                >
                  No. {String(i + 1).padStart(2, '0')}
                </p>
                <div>
                  <h3
                    className="font-display italic mb-2"
                    style={{
                      fontSize: 'clamp(28px, 3vw, 40px)',
                      lineHeight: 1.0,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {source.name}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'var(--ht-font-body)',
                      fontSize: 'var(--ht-size-caption)',
                      lineHeight: 1.45,
                      opacity: 0.88,
                    }}
                  >
                    {source.description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

function SeasonStep({
  selected,
  onSelect,
}: {
  selected: SeasonOption['id'] | null;
  onSelect: (id: SeasonOption['id']) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.36, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="w-full max-w-[1280px] mx-auto"
    >
      <p
        className="mb-3"
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 'var(--ht-size-micro)',
          color: 'rgba(11,10,7,0.55)',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
        }}
      >
        A season
      </p>
      <h2
        className="font-display italic mb-3"
        style={{
          color: 'var(--ht-ink)',
          fontSize: 'clamp(40px, 6vw, 84px)',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
        }}
      >
        Pick the paper.
      </h2>
      <p
        className="max-w-[52ch] mb-10"
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 'var(--ht-size-body)',
          color: 'rgba(11,10,7,0.72)',
          lineHeight: 1.55,
        }}
      >
        The canvas the app sits on. Adaptive lets the album choose. Time of
        day will skew it later — you can override anytime.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {SEASONS.map((season, i) => {
          const active = selected === season.id;
          return (
            <motion.button
              key={season.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.05 + i * 0.04,
                duration: 0.32,
                ease: [0.16, 1.04, 0.32, 1.02],
              }}
              onClick={() => onSelect(season.id)}
              aria-pressed={active}
              className="relative text-left p-5 transition-transform"
              style={{
                background: season.paper,
                color: season.ink,
                aspectRatio: '3 / 4',
                border: active ? '2px solid var(--ht-ink)' : '2px solid transparent',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <div className="h-full flex flex-col justify-between">
                <p
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 'var(--ht-size-micro)',
                    color: season.inkMuted,
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </p>
                <div>
                  <h3
                    className="font-display italic mb-2"
                    style={{
                      fontSize: 'clamp(22px, 2.4vw, 32px)',
                      lineHeight: 1.0,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {season.name}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'var(--ht-font-body)',
                      fontSize: 'var(--ht-size-caption)',
                      color: season.inkMuted,
                      lineHeight: 1.4,
                    }}
                  >
                    {season.description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
