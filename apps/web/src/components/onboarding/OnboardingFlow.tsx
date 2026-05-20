import { usePrefersReducedMotion } from '@halftone/util';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MOODS } from '../../data/moods';
import { STATIONS } from '../../data/stations';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { Tooltip } from '../shared/Tooltip';

const ONBOARDING_KEY = 'halftone-onboarded';
const ONBOARDING_VERSION = '3';
const STEP_COUNT = 4;
const AUTO_ADVANCE_MS = 5000;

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
    return value === ONBOARDING_VERSION || value === '2' || value === '1';
  } catch (err) {
    console.warn('[OnboardingFlow] Failed to read onboarding flag', err);
    return false;
  }
}

interface OnboardingFlowProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingFlow({ open, onClose }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [interacted, setInteracted] = useState(false);
  const setActiveMoodFilter = useUIStore((s) => s.setActiveMoodFilter);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const setStation = usePlayerStore((s) => s.setStation);
  const prefersReduced = usePrefersReducedMotion();
  const autoAdvanceTimer = useRef<number | null>(null);

  // Reset step every time the flow re-opens.
  useEffect(() => {
    if (open) {
      setStep(0);
      setInteracted(false);
    }
  }, [open]);

  // Allow Escape to skip.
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

  // Auto-advance every 5s unless the user has interacted with the modal.
  useEffect(() => {
    if (!open || interacted) {
      if (autoAdvanceTimer.current !== null) {
        window.clearTimeout(autoAdvanceTimer.current);
        autoAdvanceTimer.current = null;
      }
      return;
    }
    autoAdvanceTimer.current = window.setTimeout(() => {
      if (step < STEP_COUNT - 1) {
        setStep((s) => s + 1);
      } else {
        markOnboardingComplete();
        onClose();
      }
    }, AUTO_ADVANCE_MS);
    return () => {
      if (autoAdvanceTimer.current !== null) {
        window.clearTimeout(autoAdvanceTimer.current);
        autoAdvanceTimer.current = null;
      }
    };
  }, [open, step, interacted, onClose]);

  const finish = (): void => {
    if (selectedMood) {
      setActiveMoodFilter(selectedMood);
      setActiveSection('discover');
      const matches = STATIONS.filter((s) => s.moods.includes(selectedMood));
      const pick = matches[Math.floor(Math.random() * matches.length)];
      if (pick) setStation(pick);
    }
    markOnboardingComplete();
    onClose();
  };

  const handleSkip = (): void => {
    markOnboardingComplete();
    onClose();
  };

  // Pick 6 station icons for the welcome screen, deterministically.
  const previewIcons = useMemo(
    () =>
      STATIONS.slice(0, 16)
        .filter((_, i) => i % 2 === 0)
        .slice(0, 8),
    [],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Halftone"
        >
          {/* Animated orbs behind everything */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            <div
              className="absolute w-[520px] h-[520px] rounded-full blur-[100px] opacity-40 animate-float-orb"
              style={{ background: 'var(--accent-purple)', top: '-10%', left: '10%' }}
            />
            <div
              className="absolute w-[420px] h-[420px] rounded-full blur-[100px] opacity-30 animate-float-orb"
              style={{
                background: 'var(--accent-cyan)',
                bottom: '-15%',
                right: '5%',
                animationDelay: '5s',
              }}
            />
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.35, ease: [0.4, 0, 0.2, 1] }
            }
            className="relative w-full max-w-xl rounded-[var(--radius-xl)] glass-surface overflow-hidden"
            style={{ background: 'rgba(10, 10, 16, 0.88)' }}
            onPointerDown={() => setInteracted(true)}
            onKeyDown={() => setInteracted(true)}
          >
            <Tooltip content="Skip (Esc)" position="left">
              <button
                type="button"
                onClick={handleSkip}
                aria-label="Skip onboarding"
                className="absolute top-4 right-4 z-10 p-2 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </Tooltip>

            <div className="px-8 sm:px-10 pt-10 pb-8 min-h-[460px] flex flex-col">
              <AnimatePresence mode="wait">
                {step === 0 && <WelcomeStep key="welcome" previewIcons={previewIcons} />}
                {step === 1 && <DiscoverStep key="discover" />}
                {step === 2 && <ControlsStep key="controls" />}
                {step === 3 && (
                  <EnjoyStep key="enjoy" selectedMood={selectedMood} onSelect={setSelectedMood} />
                )}
              </AnimatePresence>

              <div className="flex-1" />

              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {Array.from({ length: STEP_COUNT }).map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i === step
                          ? 'w-8 bg-[var(--accent-primary)]'
                          : 'w-1.5 bg-[var(--border-hover)]',
                      )}
                      style={i === step ? { background: 'var(--gradient-primary)' } : undefined}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="px-4 py-2.5 rounded-full text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Skip tour
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (step < STEP_COUNT - 1) setStep(step + 1);
                      else finish();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-white transition-transform hover:scale-105"
                    style={{
                      background: 'var(--gradient-primary)',
                      boxShadow: 'var(--shadow-glow)',
                    }}
                  >
                    {step < STEP_COUNT - 1 ? 'Next' : selectedMood ? 'Start listening' : 'Finish'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-center text-[10px] font-mono uppercase tracking-[0.25em] text-[var(--text-tertiary)]">
                Press{' '}
                <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-secondary)]">
                  Esc
                </kbd>{' '}
                to skip · auto-advances in 5s
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function WelcomeStep({ previewIcons }: { previewIcons: typeof STATIONS }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center text-center"
    >
      <div className="relative mb-6 h-32 w-full flex items-center justify-center">
        {previewIcons.map((station, i) => {
          const angle = (i / previewIcons.length) * Math.PI * 2;
          const r = 70;
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          return (
            <motion.span
              key={station.id}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
              animate={{
                opacity: 1,
                x,
                y,
                scale: 1,
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                opacity: { duration: 0.4, delay: 0.1 + i * 0.05 },
                x: { duration: 0.5, delay: 0.1 + i * 0.05, type: 'spring', stiffness: 90 },
                y: { duration: 0.5, delay: 0.1 + i * 0.05, type: 'spring', stiffness: 90 },
                scale: { duration: 0.4, delay: 0.1 + i * 0.05 },
                rotate: {
                  duration: 6,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: 'easeInOut',
                  delay: i * 0.2,
                },
              }}
              className="absolute text-3xl flex items-center justify-center w-12 h-12 rounded-2xl"
              style={{
                background: `linear-gradient(135deg, ${station.color}33, ${station.color}11)`,
                border: `1px solid ${station.color}44`,
              }}
              aria-hidden="true"
            >
              {station.icon}
            </motion.span>
          );
        })}
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5, type: 'spring' }}
          className="text-4xl w-14 h-14 rounded-3xl flex items-center justify-center relative z-10"
          style={{ background: 'var(--gradient-primary)', boxShadow: 'var(--shadow-glow)' }}
          aria-hidden="true"
        >
          ✦
        </motion.span>
      </div>

      <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
        Welcome
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold gradient-text mb-3">
        Your personal radio universe
      </h2>
      <p className="text-[var(--text-secondary)] max-w-md leading-relaxed">
        {STATIONS.length} curated streams. Zero algorithms. Built for late nights, deep focus, and
        cosmic detours.
      </p>
    </motion.div>
  );
}

function DiscoverStep() {
  const samples = useMemo(() => STATIONS.filter((_, i) => i % 3 === 0).slice(0, 6), []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="mb-5 text-4xl w-14 h-14 rounded-2xl flex items-center justify-center text-white"
        style={{ background: 'var(--gradient-warm)', boxShadow: 'var(--shadow-glow)' }}
        aria-hidden="true"
      >
        <Compass size={26} />
      </motion.div>
      <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
        Discover
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold gradient-text mb-3">
        Find your frequency
      </h2>
      <p className="text-[var(--text-secondary)] max-w-md mb-6">
        Browse by mood, genre, or source. Or hit{' '}
        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
          ⌘K
        </kbd>{' '}
        to search everything at once.
      </p>

      <div className="grid grid-cols-3 gap-2 max-w-md w-full">
        {samples.map((station, i) => (
          <motion.div
            key={station.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="flex flex-col items-center gap-1 p-3 rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-surface)]"
          >
            <span className="text-2xl" aria-hidden="true">
              {station.icon}
            </span>
            <span className="font-display text-[10px] font-semibold text-[var(--text-primary)] truncate w-full">
              {station.name}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function ControlsStep() {
  const shortcuts: Array<{ keys: string[]; label: string }> = [
    { keys: ['Space'], label: 'Play / Pause' },
    { keys: ['←', '→'], label: 'Skip stations' },
    { keys: ['↑', '↓'], label: 'Volume' },
    { keys: ['R'], label: 'Random station' },
    { keys: ['T'], label: 'Cycle visualizer' },
    { keys: ['⌘', 'K'], label: 'Command palette' },
    { keys: ['?'], label: 'All shortcuts' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="mb-5 text-4xl w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: 'var(--gradient-primary)', boxShadow: 'var(--shadow-glow)' }}
        aria-hidden="true"
      >
        ⌨
      </motion.div>
      <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
        Control
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold gradient-text mb-3">
        Move at the speed of thought
      </h2>
      <p className="text-[var(--text-secondary)] max-w-md mb-5">
        Every action has a keyboard shortcut. Hit{' '}
        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
          ?
        </kbd>{' '}
        anytime for the full list.
      </p>

      <ul className="w-full max-w-sm space-y-1.5">
        {shortcuts.map((s, i) => (
          <motion.li
            key={s.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.05, duration: 0.3 }}
            className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)]"
          >
            <span className="text-xs text-[var(--text-primary)]">{s.label}</span>
            <span className="flex gap-1">
              {s.keys.map((k) => (
                <kbd
                  key={k}
                  className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-strong)] text-[var(--text-secondary)] min-w-[22px] text-center"
                >
                  {k}
                </kbd>
              ))}
            </span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function EnjoyStep({
  selectedMood,
  onSelect,
}: {
  selectedMood: string | null;
  onSelect: (mood: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.45, type: 'spring' }}
        className="mb-5 text-4xl w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: 'var(--gradient-warm)', boxShadow: 'var(--shadow-glow)' }}
        aria-hidden="true"
      >
        <Sparkles size={26} className="text-white" />
      </motion.div>
      <p className="text-[10px] uppercase tracking-[0.25em] font-mono text-[var(--text-tertiary)] mb-2">
        Enjoy
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-semibold gradient-text mb-3">
        Pick your vibe
      </h2>
      <p className="text-[var(--text-secondary)] max-w-md mb-6">
        We'll spin up a station that matches. You can change this anytime.
      </p>

      <div className="grid grid-cols-5 gap-2 w-full max-w-md">
        {MOODS.map((m, i) => {
          const active = selectedMood === m.id;
          return (
            <motion.button
              key={m.id}
              type="button"
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.05, duration: 0.3 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(m.id)}
              aria-pressed={active}
              className={cn(
                'flex flex-col items-center gap-1 px-2 py-3 rounded-[var(--radius)] border transition-all',
                active
                  ? 'border-transparent text-white'
                  : 'border-[var(--border-strong)] hover:border-[var(--border-hover)]',
              )}
              style={{
                background: active
                  ? `linear-gradient(135deg, ${m.color}, ${m.color}aa)`
                  : `linear-gradient(135deg, ${m.color}1a, transparent)`,
                boxShadow: active ? `0 12px 30px -10px ${m.color}` : undefined,
              }}
            >
              <span className="text-xl" aria-hidden="true">
                {m.icon}
              </span>
              <span className="font-display text-[11px] font-semibold">{m.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
