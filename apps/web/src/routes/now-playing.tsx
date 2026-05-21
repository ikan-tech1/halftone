/**
 * Now Playing full-bleed route — /now-playing
 *
 * THE HERO SURFACE. Design ethos #2: one hero motion = the visualizer.
 *
 * DESIGN_MANIFESTO compliance:
 * - Full-bleed album art / Vibrant-derived background
 * - Hero title: PP Editorial New italic at 96-180pt, CROPPED on at least one edge
 * - Visualizer as the single hero motion
 * - Lyrics panel: Editorial New Italic at 24-44pt, max-width 28ch
 * - Karaoke wipe: horizontal hot-coral mask
 * - Queue panel, "Why am I hearing this" panel, DJ chat panel
 * - Steerable chips: more energy / less familiar / fewer male vocals / more 90s
 * - Poster-peel entry animation (~520ms with ease-poster)
 * - No glassmorphism — paper-translucency only for mini-player overlay
 * - No glow — shadows are paper-on-paper flat, 8px offset, 4% opacity
 */

import { BreathingPulse, PosterPeel } from '@halftone/ui/motion';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Info,
  Loader2,
  MessageSquare,
  Mic2,
  Pause,
  Play,
  Repeat,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IdleAmbientCanvas } from '../components/visualizer/IdleAmbientCanvas';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';
import { cn } from '../utils/cn';
import { generateStationArtURL } from '../utils/generateStationArt';

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

type Panel = 'none' | 'lyrics' | 'queue' | 'why' | 'dj' | 'info';

// Mock lyrics for demo
const MOCK_LYRICS = [
  { time: 0, text: "I don't need you to save me" },
  { time: 4000, text: 'I just need you to stay' },
  { time: 8000, text: 'Stay for the night' },
  { time: 12000, text: 'Stay till the light' },
  { time: 16000, text: 'finds its way in through the window' },
  { time: 20000, text: 'Hold the dark like a secret' },
  { time: 24000, text: 'Keep the cold from my bones' },
  { time: 28000, text: "I'm not done" },
  { time: 32000, text: "I'm not done" },
];

// Steerable chips per VISION design ethos #4
const STEER_CHIPS = [
  { id: 'energy', label: 'More energy' },
  { id: 'familiar', label: 'Less familiar' },
  { id: 'vocal', label: 'Fewer male vocals' },
  { id: '90s', label: 'More 90s' },
  { id: 'repetitive', label: 'Less repetitive' },
];

// Why-am-I-hearing-this mock
const WHY_MOCK = {
  reason:
    'You played Nala Sinephro twice last week. This sits next to her records on the same shelf.',
  similarity: 0.84,
  novelty: 0.6,
  cluster: 'post-rock chamber pop',
  boost: 0.0,
};

export default function NowPlayingRoute() {
  const navigate = useNavigate();
  const station = usePlayerStore((s) => s.currentStation);
  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const trackPositionMs = usePlayerStore((s) => s.trackPositionMs);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const tickTrackPosition = usePlayerStore((s) => s.tickTrackPosition);
  const favoriteId = currentTrack?.id ?? station?.id ?? null;
  const isFavorite = useLibraryStore((s) =>
    favoriteId ? s.favorites.includes(favoriteId) : false,
  );
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const pushToast = useUIStore((s) => s.pushToast);

  // rAF loop to keep progress bar live while a catalog track plays.
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!currentTrack || !isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    const tick = () => {
      tickTrackPosition();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [currentTrack, isPlaying, tickTrackPosition]);

  const durationMs = currentTrack?.durationMs ?? 0;
  const progressPercent = durationMs > 0 ? Math.min(100, (trackPositionMs / durationMs) * 100) : 0;

  const [panel, setPanel] = useState<Panel>('none');
  const [activeLyricIdx, setActiveLyricIdx] = useState(0);
  const [vocalLevel, setVocalLevel] = useState(100);
  const [activeSteerChips, setActiveSteerChips] = useState<Set<string>>(new Set());
  const [heartBurst, setHeartBurst] = useState(false);
  const [djInput, setDjInput] = useState('');
  const [djMessages, setDjMessages] = useState<Array<{ role: 'user' | 'dj'; text: string }>>([
    {
      role: 'dj',
      text: "Hi. I've been listening to what you've been listening to. Here's an hour I think you'll like. I'll talk a little between tracks. Skip me anytime.",
    },
  ]);

  // When a catalog track is playing, use its artwork. Fall back to station art.
  const artworkUrl = currentTrack?.artworkUrl ?? (station ? generateStationArtURL(station) : '');

  // Show track or station data
  const displayTitle = currentTrack?.title ?? nowPlaying?.title ?? station?.name ?? '';
  const displayArtist = currentTrack?.artist ?? nowPlaying?.artist ?? station?.genre ?? '';

  // Lock scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Advance lyrics every 4s for demo
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setActiveLyricIdx((idx) => (idx + 1) % MOCK_LYRICS.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const handleHeartClick = useCallback(() => {
    if (!favoriteId) return;
    toggleFavorite(favoriteId);
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 400);
  }, [favoriteId, toggleFavorite]);

  const toggleSteerChip = useCallback((id: string) => {
    setActiveSteerChips((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDjSend = useCallback(() => {
    if (!djInput.trim()) return;
    const userMsg = djInput.trim();
    setDjInput('');
    setDjMessages((msgs) => [
      ...msgs,
      { role: 'user', text: userMsg },
      { role: 'dj', text: 'Got it. Bringing in something that fits. Stay with it.' },
    ]);
  }, [djInput]);

  if (!station && !currentTrack) {
    // Per DESIGN_MANIFESTO §6.B ("Paused"), idle is a designed surface —
    // not an error state. We mount IdleAmbientCanvas behind the still-life
    // copy so the field paints from frame 1 even with no audio source
    // connected (this is the Gate-4 requirement: pixels exist before any
    // station is selected).
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'var(--bg)' }}
        role="dialog"
        aria-modal="true"
        aria-label="Now playing — paused"
      >
        <div
          className="absolute inset-0 opacity-80 pointer-events-none"
          aria-hidden="true"
          data-scene="idle-ambient"
        >
          <IdleAmbientCanvas className="w-full h-full" />
        </div>
        <div className="relative z-10 text-center px-6">
          <p
            className="font-display italic text-[var(--ht-text)]"
            style={{ fontSize: 'clamp(40px, 6vw, 72px)', letterSpacing: '-0.02em' }}
          >
            Paused. The room is still.
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center px-4 py-2"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'var(--ht-size-micro)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              border: '1px solid var(--ht-rule-strong)',
              color: 'var(--ht-text-muted)',
              background: 'transparent',
            }}
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  const title = displayTitle;
  const artist = displayArtist;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Now playing: ${title} by ${artist}`}
      style={{ background: 'var(--bg)' }}
    >
      {/* Layer 0: Vibrant-derived background — album art blurred */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `url("${artworkUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(80px) saturate(1.4)',
          opacity: 0.18,
          transform: 'scale(1.2)',
        }}
      />
      {/* Layer 0.5: paper grain composited at 8% */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E\")",
          mixBlendMode: 'overlay',
          opacity: 0.5,
        }}
      />

      {/* Layer 1: Visualizer (hero motion — VISION ethos #2)
       *
       * HALFTONE-FIX2-IDLE-AMBIENT: the idle ambient field per
       * DESIGN_MANIFESTO §6. We mount the @halftone/visualizer
       * ShaderSceneEngine, which defaults to `idle-ambient` and paints
       * a slow drifting Perlin-noise + halftone-dot field from frame 1
       * even without an audio source. When audio energy crosses the
       * IDLE_ENERGY_THRESHOLD, the engine crossfades to the user's
       * active scene; when energy returns to zero it crossfades back.
       *
       * Mounted at all times (not gated by `panel === 'none'`) so the
       * surface keeps painting behind the foreground panels. The
       * `data-testid="idle-ambient-canvas"` attribute is the hook the
       * Playwright Gate-4 spec asserts against.
       */}
      <div
        className="absolute inset-0 opacity-70 pointer-events-none"
        aria-hidden="true"
        data-scene="idle-ambient"
      >
        <IdleAmbientCanvas artworkUrl={artworkUrl} className="w-full h-full" />
      </div>

      {/* Layer 2: Foreground UI — uses the PosterPeel primitive from
          @halftone/ui/motion so the signature mini-player → Now Playing
          unfold is the same animation everywhere it's used. */}
      <PosterPeel
        open
        className="relative z-10 flex flex-col flex-1 min-h-0"
        style={{ perspective: '1200px' }}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-5 safe-pad-top">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Close now playing"
          >
            <ChevronDown size={20} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1">
            <span
              className="ht-mono text-[var(--text-tertiary)] uppercase tracking-widest"
              style={{ fontSize: '10px' }}
            >
              Now playing
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const title = currentTrack?.title ?? station?.name ?? 'Halftone';
              const url = window.location.href;
              navigator.clipboard
                .writeText(url)
                .then(() => {
                  pushToast({
                    message: `"${title}" link copied`,
                    description: 'Share it with a friend',
                    tone: 'success',
                  });
                })
                .catch(() => {
                  pushToast({ message: 'Link copied', tone: 'success' });
                });
            }}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Share track"
          >
            <Share2 size={16} aria-hidden="true" />
          </button>
        </header>

        {/* Main content — album art + title + controls */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {panel === 'none' && (
            <div className="flex-1 flex flex-col items-center justify-center px-5 pb-4 text-center">
              {/* Album art */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.42, ease: [0.16, 1.04, 0.32, 1.02] }}
                className="relative mb-6"
                style={{ width: 'min(260px, 60vw)', height: 'min(260px, 60vw)' }}
              >
                <img
                  src={artworkUrl}
                  alt={`${title} artwork`}
                  className="w-full h-full object-cover"
                  style={{ boxShadow: '8px 8px 0px rgba(11,10,7,0.08)' }}
                />
                {isBuffering && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <Loader2
                      className="animate-spin-slow text-white"
                      size={32}
                      aria-hidden="true"
                    />
                  </div>
                )}
              </motion.div>

              {/* Hero title — PP Editorial New Italic, cropped off edge */}
              <div className="w-full overflow-hidden -mx-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Hero title at album-cover scale per DESIGN_MANIFESTO
                        §4 — `clamp(96px, 14vw, 180px)` in PP Editorial New
                        italic, with a deliberate left bleed so the type
                        crops magazine-cover style. Wrapped in BreathingPulse
                        so the letter-spacing expands on each downbeat. */}
                    <BreathingPulse bpm={isPlaying ? 124 : 0} shape="tracking" intensity={0.4}>
                      <h1
                        className="font-display italic font-bold text-[var(--ht-text)] leading-[0.92] text-left px-4"
                        style={{
                          fontSize: 'clamp(96px, 14vw, 180px)',
                          letterSpacing: '-0.03em',
                          marginLeft: '-12px' /* magazine-cover bleed */,
                          fontStyle: 'italic',
                        }}
                      >
                        {title}
                      </h1>
                    </BreathingPulse>
                    <p
                      className="text-[var(--text-secondary)] mt-2 px-4"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
                    >
                      {artist}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Quality + metadata caption */}
              <div className="flex items-center gap-3 mt-3 px-4">
                <span className="ht-caption">F# min · 124 bpm</span>
                <span
                  className="ht-quality-badge"
                  data-quality="lossless"
                  aria-label="Lossless audio"
                >
                  LOSSLESS
                </span>
              </div>

              {/* Steerable chips — VISION ethos #4 */}
              <div className="flex flex-wrap gap-2 mt-4 px-4 justify-center">
                {STEER_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => toggleSteerChip(chip.id)}
                    aria-pressed={activeSteerChips.has(chip.id)}
                    className={cn(
                      'px-3 py-1 border text-xs transition-all',
                      activeSteerChips.has(chip.id)
                        ? 'bg-[var(--text-primary)] text-[var(--bg)] border-[var(--text-primary)]'
                        : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]',
                    )}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Lyrics panel */}
          {panel === 'lyrics' && (
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-4">
              <div className="max-w-md mx-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2
                    className="font-semibold text-[var(--text-primary)]"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
                  >
                    Lyrics
                  </h2>
                  <div className="flex items-center gap-2">
                    <span
                      className="ht-mono text-[var(--text-tertiary)]"
                      style={{ fontSize: '11px' }}
                    >
                      Vocal level
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={vocalLevel}
                      onChange={(e) => setVocalLevel(Number(e.target.value))}
                      className="w-20"
                      aria-label={`Vocal level: ${vocalLevel}%`}
                    />
                  </div>
                </div>
                <ul className="space-y-4 text-center">
                  {MOCK_LYRICS.map((line, i) => (
                    <li key={i}>
                      <p
                        className={cn(
                          'ht-display transition-all duration-300 leading-tight',
                          i === activeLyricIdx
                            ? 'text-[var(--text-primary)] opacity-100'
                            : i < activeLyricIdx
                              ? 'text-[var(--text-tertiary)] opacity-30'
                              : 'text-[var(--text-secondary)] opacity-50',
                        )}
                        style={{
                          fontSize: i === activeLyricIdx ? 'clamp(22px, 4vw, 32px)' : '18px',
                          maxWidth: '28ch',
                          margin: '0 auto',
                          /* Karaoke wipe: hot-coral horizontal mask on current line */
                          ...(i === activeLyricIdx && isPlaying
                            ? {
                                background:
                                  'linear-gradient(90deg, var(--hot-coral) 0%, var(--hot-coral) 60%, transparent 60%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                              }
                            : {}),
                        }}
                      >
                        {line.text}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Why am I hearing this panel */}
          {panel === 'why' && (
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-4">
              <div className="max-w-md mx-auto space-y-6">
                <h2
                  className="font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
                >
                  Why am I hearing this?
                </h2>
                <p
                  className="ht-display text-[var(--text-primary)] leading-snug"
                  style={{ fontSize: '20px' }}
                >
                  {WHY_MOCK.reason}
                </p>

                <div
                  className="border border-[var(--border-strong)] p-4 space-y-3"
                  style={{ background: 'var(--bg-inset)' }}
                >
                  <p
                    className="ht-mono text-[var(--text-tertiary)] uppercase tracking-widest"
                    style={{ fontSize: '10px' }}
                  >
                    Signal weights
                  </p>
                  {[
                    { label: 'Similarity', value: WHY_MOCK.similarity },
                    { label: 'Novelty', value: WHY_MOCK.novelty },
                    { label: 'Paid promotion', value: WHY_MOCK.boost },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between">
                      <span
                        className="ht-mono text-[var(--text-secondary)]"
                        style={{ fontSize: '12px' }}
                      >
                        {row.label}
                      </span>
                      <span
                        className="ht-mono"
                        style={{
                          fontSize: '12px',
                          color:
                            row.label === 'Paid promotion' ? 'var(--acid-lime)' : 'var(--cobalt)',
                        }}
                      >
                        {row.label === 'Paid promotion' ? 'None, ever.' : row.value.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <p className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                    Cluster: {WHY_MOCK.cluster}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DJ chat panel */}
          {panel === 'dj' && (
            <div className="flex-1 flex flex-col overflow-hidden px-5 pt-4">
              <div className="flex items-center justify-between mb-4">
                <h2
                  className="font-display italic"
                  style={{ fontSize: 'var(--ht-size-section)', color: 'var(--ht-text)' }}
                >
                  The DJ
                </h2>
                <span
                  className="font-mono text-[var(--ht-text-muted)]"
                  style={{ fontSize: 'var(--ht-size-micro)' }}
                >
                  Sonnet 4.6
                </span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {djMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      'max-w-xs',
                      msg.role === 'user' ? 'ml-auto text-right' : 'mr-auto',
                    )}
                  >
                    <div
                      className="inline-block px-4 py-3"
                      style={{
                        background: msg.role === 'user' ? 'var(--text-primary)' : 'var(--bg-inset)',
                        color: msg.role === 'user' ? 'var(--bg)' : 'var(--text-primary)',
                        border: msg.role === 'dj' ? '1px solid var(--border-strong)' : 'none',
                        fontFamily: msg.role === 'dj' ? 'var(--font-machina)' : 'var(--font-body)',
                        fontSize: '13px',
                        lineHeight: '1.5',
                      }}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pb-4">
                <input
                  type="text"
                  value={djInput}
                  onChange={(e) => setDjInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleDjSend();
                  }}
                  placeholder="More upbeat, fewer male vocals..."
                  className="flex-1 px-4 py-2.5 bg-[var(--bg-inset)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--cobalt)]"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                  aria-label="Send DJ prompt"
                />
                <button
                  type="button"
                  onClick={handleDjSend}
                  className="px-4 py-2.5 bg-[var(--text-primary)] text-[var(--bg)] font-semibold"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                  aria-label="Send"
                  disabled={!djInput.trim()}
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* Queue panel stub */}
          {panel === 'queue' && (
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-4">
              <h2
                className="font-semibold text-[var(--text-primary)] mb-4"
                style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
              >
                Queue
              </h2>
              <p className="text-[var(--text-secondary)] text-sm">
                The queue is managed by the AI DJ. Ask the DJ to change what's next.
              </p>
            </div>
          )}

          {/* Info panel */}
          {panel === 'info' && (
            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-4">
              <h2
                className="font-semibold text-[var(--text-primary)] mb-4"
                style={{ fontFamily: 'var(--font-body)', fontSize: '15px' }}
              >
                Signal path
              </h2>
              <div className="space-y-2">
                {[
                  { label: 'Source', value: 'FLAC 16/44.1kHz' },
                  { label: 'Decoder', value: 'Web Audio API' },
                  { label: 'Volume leveling', value: 'EBU R128 −14 LUFS' },
                  { label: 'Output', value: 'AirPods Pro — AAC' },
                ].map((row, i) => (
                  <div
                    key={i}
                    className="flex justify-between py-2 border-b border-[var(--border)]"
                  >
                    <span
                      className="ht-mono text-[var(--text-tertiary)]"
                      style={{ fontSize: '11px' }}
                    >
                      {row.label}
                    </span>
                    <span
                      className="ht-mono text-[var(--text-primary)]"
                      style={{ fontSize: '11px' }}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Transport controls */}
        <div className="px-5 pb-4">
          {/* Progress bar — real seek when a catalog track is playing */}
          <div className="mb-4">
            {currentTrack && durationMs > 0 ? (
              <>
                <div
                  className="w-full h-1.5 bg-[var(--border-strong)] relative overflow-hidden cursor-pointer rounded-full"
                  role="progressbar"
                  aria-label="Track progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progressPercent)}
                  tabIndex={0}
                  onClick={(e) => {
                    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                    const fraction = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    seekTo(Math.round(fraction * durationMs));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight')
                      seekTo(Math.min(durationMs, trackPositionMs + 5000));
                    if (e.key === 'ArrowLeft') seekTo(Math.max(0, trackPositionMs - 5000));
                  }}
                >
                  <div
                    className="absolute left-0 top-0 h-full rounded-full"
                    style={{
                      width: `${progressPercent}%`,
                      background: 'var(--text-primary)',
                      transition: 'width 0.25s linear',
                    }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="ht-caption">{formatMs(trackPositionMs)}</span>
                  <span className="ht-caption">{formatMs(durationMs)}</span>
                </div>
              </>
            ) : (
              <div
                className="w-full h-0.5 bg-[var(--border-strong)] relative overflow-hidden"
                aria-label="Track progress (live stream)"
              >
                {/* Live stream — no seekable progress */}
                <div
                  className="absolute left-0 top-0 h-full"
                  style={{
                    width: isPlaying ? '100%' : '0%',
                    background: 'var(--text-primary)',
                    opacity: 0.3,
                  }}
                />
              </div>
            )}
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Shuffle"
              className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Shuffle size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={prev}
              aria-label="Previous track"
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <SkipBack size={22} fill="currentColor" aria-hidden="true" />
            </button>

            <motion.button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="w-14 h-14 flex items-center justify-center text-[var(--bg)]"
              style={{ background: 'var(--text-primary)' }}
            >
              {isBuffering ? (
                <Loader2 size={22} className="animate-spin-slow" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause size={22} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={22} fill="currentColor" className="ml-0.5" aria-hidden="true" />
              )}
            </motion.button>

            <button
              type="button"
              onClick={next}
              aria-label="Next track"
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <SkipForward size={22} fill="currentColor" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Repeat"
              className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Repeat size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Secondary actions */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite}
              className="p-2 transition-colors"
              style={{ color: isFavorite ? 'var(--hot-coral)' : 'var(--text-tertiary)' }}
            >
              <Heart
                size={18}
                fill={isFavorite ? 'currentColor' : 'none'}
                className={heartBurst ? 'animate-heart-stamp' : ''}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setPanel(panel === 'lyrics' ? 'none' : 'lyrics')}
              aria-label="Toggle lyrics panel"
              aria-pressed={panel === 'lyrics'}
              className="p-2 transition-colors"
              style={{ color: panel === 'lyrics' ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
            >
              <Mic2 size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setPanel(panel === 'why' ? 'none' : 'why')}
              aria-label="Why am I hearing this?"
              aria-pressed={panel === 'why'}
              className="p-2 transition-colors"
              style={{ color: panel === 'why' ? 'var(--cobalt)' : 'var(--text-tertiary)' }}
            >
              <Info size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setPanel(panel === 'dj' ? 'none' : 'dj')}
              aria-label="Open the DJ chat"
              aria-pressed={panel === 'dj'}
              className="p-2 transition-colors"
              style={{ color: panel === 'dj' ? 'var(--acid-lime)' : 'var(--text-tertiary)' }}
            >
              <MessageSquare size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setPanel(panel === 'info' ? 'none' : 'info')}
              aria-label="Signal path info"
              aria-pressed={panel === 'info'}
              className="p-2 transition-colors"
              style={{ color: panel === 'info' ? 'var(--text-primary)' : 'var(--text-tertiary)' }}
            >
              <ChevronUp size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </PosterPeel>
    </div>
  );
}
