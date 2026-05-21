/**
 * Sonic Adventures route — /adventures
 *
 * Pick a start track + destination track, generate a morphing path.
 * DESIGN_MANIFESTO: single hero — the embedding space path visualization
 */

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Compass, Loader2, Play, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../utils/cn';

type Step = 'pick-start' | 'pick-end' | 'configure' | 'generating' | 'ready';

const DEMO_TRACKS = [
  { id: 'tiny-dancer', title: 'Tiny Dancer', artist: 'Elton John', color: '#E2A93B' },
  { id: 'strobe', title: 'Strobe', artist: 'deadmau5', color: '#1E3FFF' },
  {
    id: 'motion-picture',
    title: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    color: '#3B0F4A',
  },
  { id: 'space-song', title: 'Space Song', artist: 'Beach House', color: '#5B1A1A' },
  { id: 'all-i-want', title: 'All I Want', artist: 'Kodaline', color: '#FF4D2E' },
  {
    id: 'neon-gravestones',
    title: 'Neon Gravestones',
    artist: 'twenty one pilots',
    color: '#0B0A07',
  },
];

// The morphing path (mock)
const DEMO_PATH = [
  { title: 'Tiny Dancer', artist: 'Elton John', genre: 'Piano rock' },
  { title: 'Goodbye Yellow Brick Road', artist: 'Elton John', genre: 'Glam rock' },
  { title: 'Rocketman', artist: 'Elton John', genre: 'Glam' },
  { title: 'Space Oddity', artist: 'David Bowie', genre: '70s synth' },
  { title: 'Blue Monday', artist: 'New Order', genre: '80s synth' },
  { title: 'Acid Rain', artist: 'Chance the Rapper', genre: '90s house' },
  { title: 'Outer Space / Carry On', artist: 'fun.', genre: 'Progressive' },
  { title: 'Strobe', artist: 'deadmau5', genre: 'Progressive house' },
];

export default function AdventuresRoute() {
  const [step, setStep] = useState<Step>('pick-start');
  const [startTrack, setStartTrack] = useState<(typeof DEMO_TRACKS)[0] | null>(null);
  const [endTrack, setEndTrack] = useState<(typeof DEMO_TRACKS)[0] | null>(null);
  const [duration, setDuration] = useState(30);
  const [smoothness, setSmoothness] = useState(70);
  const [search, setSearch] = useState('');

  const handlePickStart = (t: (typeof DEMO_TRACKS)[0]) => {
    setStartTrack(t);
    setStep('pick-end');
  };

  const handlePickEnd = (t: (typeof DEMO_TRACKS)[0]) => {
    setEndTrack(t);
    setStep('configure');
  };

  const handleGenerate = () => {
    setStep('generating');
    window.setTimeout(() => setStep('ready'), 2000);
  };

  const filteredTracks = DEMO_TRACKS.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.artist.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[var(--bg)]">
      {/* Header */}
      <div className="px-4 md:px-6 pt-6 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2 mb-1">
          <Compass size={16} className="text-[var(--text-secondary)]" aria-hidden="true" />
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '17px', letterSpacing: '-0.01em' }}
          >
            Sonic Adventures
          </h1>
        </div>
        <p
          className="text-[var(--text-secondary)]"
          style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
        >
          Pick a start and a destination. We'll chart the path through the catalog.
        </p>
      </div>

      <div className="px-4 md:px-6 py-6 pb-32">
        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8" aria-label="Adventure setup progress">
          {(['pick-start', 'pick-end', 'configure'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  'w-5 h-5 flex items-center justify-center',
                  ['pick-start', 'pick-end', 'configure', 'generating', 'ready'].indexOf(step) >= i
                    ? 'bg-[var(--text-primary)] text-[var(--bg)]'
                    : 'border border-[var(--border-strong)] text-[var(--text-tertiary)]',
                )}
                aria-hidden="true"
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>{i + 1}</span>
              </div>
              <span
                className={cn(
                  'ht-mono text-xs',
                  ['pick-start', 'pick-end', 'configure', 'generating', 'ready'].indexOf(step) >= i
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-tertiary)]',
                )}
                style={{ fontSize: '11px' }}
              >
                {s === 'pick-start' ? 'Start' : s === 'pick-end' ? 'Destination' : 'Configure'}
              </span>
              {i < 2 && (
                <ChevronRight
                  size={12}
                  className="text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {(step === 'pick-start' || step === 'pick-end') && (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <h2
                className="font-semibold text-[var(--text-primary)] mb-4"
                style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
              >
                {step === 'pick-start'
                  ? 'Where does the adventure start?'
                  : 'Where does it end up?'}
              </h2>

              {/* Selected track badge */}
              {step === 'pick-end' && startTrack && (
                <div className="flex items-center gap-3 mb-4 p-3 border border-[var(--cobalt)] bg-[var(--bg-inset)]">
                  <div
                    className="w-8 h-8 flex-shrink-0"
                    style={{ background: startTrack.color }}
                    aria-hidden="true"
                  />
                  <div>
                    <p
                      className="font-medium text-[var(--text-primary)]"
                      style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
                    >
                      Start: {startTrack.title}
                    </p>
                    <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                      {startTrack.artist}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('pick-start')}
                    className="ml-auto text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                    aria-label="Change start track"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              )}

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any track..."
                className="w-full px-4 py-3 mb-4 bg-[var(--bg-inset)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--cobalt)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                aria-label={`Search for ${step === 'pick-start' ? 'start' : 'destination'} track`}
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredTracks.map((track, i) => (
                  <motion.button
                    key={track.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.36 }}
                    onClick={() =>
                      step === 'pick-start' ? handlePickStart(track) : handlePickEnd(track)
                    }
                    className="relative text-left p-4 hover:opacity-90 transition-opacity"
                    style={{ background: track.color, aspectRatio: '1 / 1' }}
                    aria-label={`Select ${track.title} by ${track.artist}`}
                  >
                    <div
                      className="absolute inset-0"
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle, rgba(244,239,230,0.12) 1px, transparent 1px)',
                        backgroundSize: '14px 14px',
                      }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p
                        className="font-semibold text-[var(--paper)] text-sm truncate"
                        style={{ fontFamily: 'var(--font-body)' }}
                      >
                        {track.title}
                      </p>
                      <p
                        className="ht-mono text-[var(--paper)] opacity-70"
                        style={{ fontSize: '11px' }}
                      >
                        {track.artist}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'configure' && startTrack && endTrack && (
            <motion.div
              key="configure"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Route preview */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className="w-12 h-12"
                    style={{ background: startTrack.color }}
                    aria-hidden="true"
                  />
                  <p
                    className="ht-mono text-[var(--text-tertiary)] mt-1 text-center max-w-[60px] truncate"
                    style={{ fontSize: '10px' }}
                  >
                    {startTrack.title}
                  </p>
                </div>
                <div className="flex-1 flex items-center gap-1" aria-hidden="true">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 h-px"
                      style={{
                        background: `linear-gradient(90deg, ${startTrack.color}, ${endTrack.color})`,
                        opacity: 0.5 + i * 0.1,
                      }}
                    />
                  ))}
                  <ChevronRight size={12} className="text-[var(--text-tertiary)]" />
                </div>
                <div className="flex flex-col items-center">
                  <div
                    className="w-12 h-12"
                    style={{ background: endTrack.color }}
                    aria-hidden="true"
                  />
                  <p
                    className="ht-mono text-[var(--text-tertiary)] mt-1 text-center max-w-[60px] truncate"
                    style={{ fontSize: '10px' }}
                  >
                    {endTrack.title}
                  </p>
                </div>
              </div>

              {/* Duration slider */}
              <div>
                <div className="flex justify-between mb-2">
                  <span
                    className="ht-mono text-[var(--text-secondary)]"
                    style={{ fontSize: '12px' }}
                  >
                    Duration
                  </span>
                  <span className="ht-mono text-[var(--text-primary)]" style={{ fontSize: '12px' }}>
                    {duration} min
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={10}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full"
                  aria-label={`Duration: ${duration} minutes`}
                />
                <div className="flex justify-between mt-1">
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '10px' }}
                  >
                    10m
                  </span>
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '10px' }}
                  >
                    120m
                  </span>
                </div>
              </div>

              {/* Smoothness slider */}
              <div>
                <div className="flex justify-between mb-2">
                  <span
                    className="ht-mono text-[var(--text-secondary)]"
                    style={{ fontSize: '12px' }}
                  >
                    Smoothness
                  </span>
                  <span className="ht-mono text-[var(--text-primary)]" style={{ fontSize: '12px' }}>
                    {smoothness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={smoothness}
                  onChange={(e) => setSmoothness(Number(e.target.value))}
                  className="w-full"
                  aria-label={`Smoothness: ${smoothness}%`}
                />
                <div className="flex justify-between mt-1">
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '10px' }}
                  >
                    Jagged jumps
                  </span>
                  <span
                    className="ht-mono text-[var(--text-tertiary)]"
                    style={{ fontSize: '10px' }}
                  >
                    Smooth morph
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                aria-label="Generate Sonic Adventure"
              >
                <Sparkles size={16} aria-hidden="true" />
                Generate adventure
              </button>
            </motion.div>
          )}

          {step === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <Loader2
                size={32}
                className="animate-spin-slow text-[var(--text-secondary)] mb-4"
                aria-hidden="true"
              />
              <p
                className="ht-display font-bold text-[var(--text-primary)]"
                style={{ fontSize: '20px' }}
              >
                Charting the path...
              </p>
              <p className="ht-mono text-[var(--text-tertiary)] mt-2" style={{ fontSize: '12px' }}>
                {startTrack?.title} → {endTrack?.title} · {duration} minutes
              </p>
            </motion.div>
          )}

          {step === 'ready' && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2
                    className="font-bold text-[var(--text-primary)]"
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: '18px',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    Your adventure is ready.
                  </h2>
                  <p
                    className="ht-mono text-[var(--text-tertiary)] mt-1"
                    style={{ fontSize: '11px' }}
                  >
                    {DEMO_PATH.length} tracks · {duration} minutes
                  </p>
                </div>
                <button
                  type="button"
                  className="flex items-center gap-2 px-5 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
                  aria-label="Play adventure"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                >
                  <Play size={13} fill="currentColor" aria-hidden="true" />
                  Play
                </button>
              </div>

              <ul className="divide-y divide-[var(--border)]">
                {DEMO_PATH.map((track, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.36 }}
                  >
                    <div className="flex items-center gap-3 py-3">
                      <span
                        className="ht-mono text-[var(--text-tertiary)] w-5 text-center"
                        style={{ fontSize: '11px' }}
                      >
                        {i + 1}
                      </span>
                      <div
                        className="w-1 self-stretch flex-shrink-0"
                        style={{
                          background: `linear-gradient(180deg, ${startTrack?.color ?? '#000'} ${(i / DEMO_PATH.length) * 100}%, ${endTrack?.color ?? '#000'})`,
                        }}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-[var(--text-primary)] truncate"
                          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                        >
                          {track.title}
                        </p>
                        <p
                          className="ht-mono text-[var(--text-tertiary)] mt-0.5"
                          style={{ fontSize: '11px' }}
                        >
                          {track.artist} · {track.genre}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  setStep('pick-start');
                  setStartTrack(null);
                  setEndTrack(null);
                }}
                className="ht-btn-ghost w-full py-2.5 text-center"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  letterSpacing: '0.04em',
                }}
              >
                New adventure
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
