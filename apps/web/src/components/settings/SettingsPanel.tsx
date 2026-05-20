import type { FontSize, Station, VisualizerColorSource, VisualizerMode } from '@halftone/state';
import {
  Activity,
  AudioLines,
  BarChart3,
  Box,
  Circle,
  Download,
  FileText,
  Github,
  Info,
  Keyboard,
  Palette,
  Radio as RadioIcon,
  Settings as SettingsIcon,
  Sparkle,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Waves,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useLibraryStore } from '../../stores/libraryStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { exportM3U, exportPLS, parseM3U, parsePLS } from '../../utils/playlistImport';
import { clearAllData, downloadSettings, importSettings } from '../../utils/settingsExport';
import { SidePanel } from '../shared/SidePanel';
import { EQPanel } from './EQPanel';
import { ThemeSelector } from './ThemeSelector';

type Tab = 'appearance' | 'audio' | 'visualizer' | 'about';

const TABS: Array<{ id: Tab; label: string; icon: typeof Palette }> = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'audio', label: 'Audio', icon: Volume2 },
  { id: 'visualizer', label: 'Visualizer', icon: Activity },
  { id: 'about', label: 'About', icon: Info },
];

const FONT_SIZES: Array<{ id: FontSize; label: string; sample: string }> = [
  { id: 'small', label: 'Small', sample: '12px' },
  { id: 'medium', label: 'Medium', sample: '14px' },
  { id: 'large', label: 'Large', sample: '16px' },
];

const VISUALIZER_MODES: Array<{
  id: VisualizerMode;
  label: string;
  icon: typeof Waves;
}> = [
  { id: 'waveform', label: 'Waveform', icon: Waves },
  { id: 'spectrum', label: 'Spectrum', icon: AudioLines },
  { id: 'circular', label: 'Circular', icon: Circle },
  { id: 'particles', label: 'Particles', icon: Sparkle },
  { id: 'webgl-galaxy', label: 'Galaxy', icon: Sparkles },
  { id: 'webgl-tunnel', label: 'Tunnel', icon: Box },
  { id: 'minimal', label: 'Minimal', icon: RadioIcon },
  { id: 'off', label: 'Off', icon: SettingsIcon },
];

const COLOR_SOURCES: Array<{
  id: VisualizerColorSource;
  label: string;
  description: string;
}> = [
  { id: 'station', label: 'Station', description: "Match the current station's accent" },
  { id: 'rainbow', label: 'Rainbow', description: 'Cycle the full spectrum' },
  { id: 'custom', label: 'Custom', description: 'Pick a single tint' },
];

const SHORTCUT_GROUPS: Array<{
  category: string;
  items: Array<{ keys: string[]; label: string }>;
}> = [
  {
    category: 'Playback',
    items: [
      { keys: ['Space'], label: 'Play / Pause' },
      { keys: ['→'], label: 'Next station' },
      { keys: ['←'], label: 'Previous station' },
      { keys: ['R'], label: 'Random station' },
    ],
  },
  {
    category: 'Audio',
    items: [
      { keys: ['↑'], label: 'Volume up' },
      { keys: ['↓'], label: 'Volume down' },
      { keys: ['M'], label: 'Mute toggle' },
    ],
  },
  {
    category: 'View',
    items: [
      { keys: ['T'], label: 'Cycle visualizer' },
      { keys: ['⇧', 'M'], label: 'Mini player' },
      { keys: [','], label: 'Settings' },
      { keys: ['?'], label: 'Help overlay' },
      { keys: ['⌘', 'K'], label: 'Command palette' },
      { keys: ['D'], label: 'Discover' },
      { keys: ['L'], label: 'Library' },
      { keys: ['0'], label: 'Mini player' },
    ],
  },
  {
    category: 'Library',
    items: [
      { keys: ['F'], label: 'Favorite' },
      { keys: ['S'], label: 'Save song' },
      { keys: ['Q'], label: 'Queue' },
      { keys: ['H'], label: 'History' },
    ],
  },
  {
    category: 'Moods',
    items: [
      { keys: ['1'], label: 'Chill' },
      { keys: ['2'], label: 'Focus' },
      { keys: ['3'], label: 'Sleep' },
      { keys: ['4'], label: 'Trippy' },
      { keys: ['5'], label: 'Energy' },
    ],
  },
];

export function SettingsPanel() {
  const [tab, setTab] = useState<Tab>('appearance');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const settingsImportRef = useRef<HTMLInputElement | null>(null);

  return (
    <SidePanel id="settings" title="Settings" subtitle="Personalize your radio" width="460px">
      <div className="px-3 pt-3 sticky top-0 z-10" style={{ background: 'var(--bg-secondary)' }}>
        <div
          role="tablist"
          aria-label="Settings sections"
          className="grid grid-cols-4 gap-1 p-1 rounded-[var(--radius)] border border-[var(--border-strong)]"
          style={{ background: 'var(--bg-surface)' }}
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-2 py-2 rounded-[10px] text-[11px] font-medium transition-all',
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
                style={
                  active
                    ? {
                        background: 'var(--bg-surface-hover)',
                        boxShadow: 'inset 0 0 0 1px var(--border-hover)',
                      }
                    : undefined
                }
              >
                <Icon size={13} aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5 py-5 flex flex-col gap-4">
        {tab === 'appearance' && <AppearanceTab />}
        {tab === 'audio' && <AudioTab />}
        {tab === 'visualizer' && <VisualizerTab />}
        {tab === 'about' && (
          <AboutTab
            showClearConfirm={showClearConfirm}
            setShowClearConfirm={setShowClearConfirm}
            settingsImportRef={settingsImportRef}
            importInputRef={importInputRef}
          />
        )}
      </div>
    </SidePanel>
  );
}

function SettingsCard({
  title,
  icon,
  children,
}: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <section
      className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] p-5"
      style={{ background: 'linear-gradient(145deg, var(--bg-surface), rgba(14,14,22,0.4))' }}
      aria-label={title}
    >
      <h3
        className="font-display text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2"
        style={{ letterSpacing: '-0.01em' }}
      >
        <span aria-hidden="true" className="text-xl">
          {icon}
        </span>
        {title}
      </h3>
      {children}
    </section>
  );
}

function AppearanceTab() {
  const animatedBackground = useUIStore((s) => s.animatedBackground);
  const setAnimatedBackground = useUIStore((s) => s.setAnimatedBackground);
  const fontSize = useUIStore((s) => s.fontSize);
  const setFontSize = useUIStore((s) => s.setFontSize);

  return (
    <>
      <SettingsCard title="Theme" icon="🎨">
        <ThemeSelector />
      </SettingsCard>

      <SettingsCard title="Background" icon="✨">
        <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer gap-3">
          <div>
            <span className="font-medium">Animated orbs</span>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Subtle gradient that breathes with the bass.
            </p>
          </div>
          <Toggle
            checked={animatedBackground}
            onChange={(v) => setAnimatedBackground(v)}
            label="Animated background"
          />
        </label>
      </SettingsCard>

      <SettingsCard title="Typography" icon="🔤">
        <div className="grid grid-cols-3 gap-2">
          {FONT_SIZES.map((opt) => {
            const active = fontSize === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFontSize(opt.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-3 rounded-[var(--radius)] border transition-all',
                  active
                    ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                <span
                  className="font-display font-semibold"
                  style={{
                    fontSize: opt.id === 'small' ? 12 : opt.id === 'medium' ? 14 : 17,
                  }}
                >
                  Aa
                </span>
                <span className="text-[11px]">{opt.label}</span>
                <span className="font-mono text-[9px] text-[var(--text-tertiary)]">
                  {opt.sample}
                </span>
              </button>
            );
          })}
        </div>
      </SettingsCard>
    </>
  );
}

const PLAYBACK_RATE_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function AudioTab() {
  const crossfade = usePlayerStore((s) => s.crossfadeDuration);
  const setCrossfade = usePlayerStore((s) => s.setCrossfadeDuration);
  const preampDb = usePlayerStore((s) => s.preampDb);
  const setPreampDb = usePlayerStore((s) => s.setPreampDb);
  const volumeNormalization = usePlayerStore((s) => s.volumeNormalizationEnabled);
  const setVolumeNormalization = usePlayerStore((s) => s.setVolumeNormalizationEnabled);
  const perStationVolume = usePlayerStore((s) => s.perStationVolumeEnabled);
  const setPerStationVolume = usePlayerStore((s) => s.setPerStationVolumeEnabled);
  const playbackRate = usePlayerStore((s) => s.playbackRate);
  const setPlaybackRate = usePlayerStore((s) => s.setPlaybackRate);

  return (
    <>
      <SettingsCard title="Crossfade" icon="🌊">
        <div>
          <label className="flex items-center justify-between text-sm text-[var(--text-primary)] mb-2">
            <span>Duration</span>
            <span className="font-mono text-xs text-[var(--text-tertiary)]">
              {crossfade === 0 ? 'Off' : `${crossfade.toFixed(1)}s`}
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={crossfade}
            onChange={(e) => setCrossfade(Number(e.target.value))}
            className="w-full"
            aria-label="Crossfade duration"
          />
          <p className="text-[13px] text-[var(--text-secondary)] mt-1.5">
            Smoothly fade between stations when switching.
          </p>
        </div>
      </SettingsCard>

      <SettingsCard title="Volume" icon="🔊">
        <div className="space-y-3">
          <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
            <div>
              <span>Volume normalization</span>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                Even out loudness across stations.
              </p>
            </div>
            <Toggle
              checked={volumeNormalization}
              onChange={(v) => setVolumeNormalization(v)}
              label="Volume normalization"
            />
          </label>
          <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
            <div>
              <span>Per-station volume</span>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                Remember the last volume for each station.
              </p>
            </div>
            <Toggle
              checked={perStationVolume}
              onChange={(v) => setPerStationVolume(v)}
              label="Per-station volume memory"
            />
          </label>
          <div>
            <label className="flex items-center justify-between text-sm text-[var(--text-primary)] mb-2">
              <span>Preamp</span>
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                {preampDb > 0 ? `+${preampDb.toFixed(1)}` : preampDb.toFixed(1)} dB
              </span>
            </label>
            <input
              type="range"
              min={-6}
              max={6}
              step={0.5}
              value={preampDb}
              onChange={(e) => setPreampDb(Number(e.target.value))}
              className="w-full"
              aria-label="Preamp gain in decibels"
            />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Playback speed" icon="⏱️">
        <div>
          <label className="flex items-center justify-between text-sm text-[var(--text-primary)] mb-2">
            <span>Speed</span>
            <span className="font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
              {playbackRate.toFixed(2)}×
            </span>
          </label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="w-full"
            aria-label="Playback speed multiplier"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {PLAYBACK_RATE_PRESETS.map((rate) => {
              const active = Math.abs(playbackRate - rate) < 0.001;
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  aria-pressed={active}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-[11px] border transition-colors tabular-nums',
                    active
                      ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                      : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {rate}×
                </button>
              );
            })}
          </div>
          <p className="text-[13px] text-[var(--text-secondary)] mt-2">
            Slow streams down for sleep or speed them up for energy. Some streams ignore rate
            changes.
          </p>
        </div>
      </SettingsCard>

      <SettingsCard title="Equalizer" icon="🎛️">
        <EQPanel />
      </SettingsCard>
    </>
  );
}

function VisualizerTab() {
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const setVisualizerMode = usePlayerStore((s) => s.setVisualizerMode);
  const particleQuality = usePlayerStore((s) => s.particleQuality);
  const setParticleQuality = usePlayerStore((s) => s.setParticleQuality);
  const colorSource = useUIStore((s) => s.visualizerColorSource);
  const setColorSource = useUIStore((s) => s.setVisualizerColorSource);
  const customColor = useUIStore((s) => s.customVisualizerColor);
  const setCustomColor = useUIStore((s) => s.setCustomVisualizerColor);
  const reactivityIntensity = useUIStore((s) => s.audioReactivityIntensity);
  const setReactivityIntensity = useUIStore((s) => s.setAudioReactivityIntensity);

  return (
    <>
      <SettingsCard title="Mode" icon="🎬">
        <div className="grid grid-cols-4 gap-2">
          {VISUALIZER_MODES.map((m) => {
            const Icon = m.icon;
            const active = visualizerMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setVisualizerMode(m.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-center gap-1 px-2 py-3 rounded-[var(--radius)] border transition-all',
                  active
                    ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                <Icon size={14} aria-hidden="true" />
                <span className="text-[10px] truncate">{m.label}</span>
              </button>
            );
          })}
        </div>
      </SettingsCard>

      <SettingsCard title="Particle quality" icon="✨">
        <div className="grid grid-cols-3 gap-2">
          {(['low', 'medium', 'high'] as const).map((q) => {
            const active = particleQuality === q;
            return (
              <button
                key={q}
                type="button"
                onClick={() => setParticleQuality(q)}
                aria-pressed={active}
                className={cn(
                  'px-3 py-2 rounded-[var(--radius)] border text-xs font-medium capitalize transition-colors',
                  active
                    ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {q}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--text-tertiary)] mt-2">
          Higher counts look richer but use more GPU.
        </p>
      </SettingsCard>

      <SettingsCard title="Color source" icon="🌈">
        <div className="grid grid-cols-3 gap-2">
          {COLOR_SOURCES.map((c) => {
            const active = colorSource === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorSource(c.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-start gap-1 px-3 py-2.5 rounded-[var(--radius)] border text-left transition-all',
                  active
                    ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                <span className="text-xs font-medium">{c.label}</span>
                <span className="text-[10px] text-[var(--text-tertiary)] leading-snug">
                  {c.description}
                </span>
              </button>
            );
          })}
        </div>
        {colorSource === 'custom' && (
          <div className="mt-3 flex items-center gap-3">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              aria-label="Custom visualizer color"
              className="w-10 h-10 rounded-[10px] border border-[var(--border-strong)] bg-transparent cursor-pointer"
              style={{ padding: 0 }}
            />
            <span className="font-mono text-xs text-[var(--text-secondary)]">{customColor}</span>
          </div>
        )}
      </SettingsCard>

      <SettingsCard title="Audio reactivity" icon="📊">
        <label className="flex items-center justify-between text-sm text-[var(--text-primary)] mb-2">
          <span>Intensity</span>
          <span className="font-mono text-xs text-[var(--text-tertiary)]">
            {Math.round(reactivityIntensity * 100)}%
          </span>
        </label>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={reactivityIntensity}
          onChange={(e) => setReactivityIntensity(Number(e.target.value))}
          className="w-full"
          aria-label="Audio reactivity intensity"
        />
        <p className="text-[13px] text-[var(--text-secondary)] mt-1.5">
          How much the visualizer responds to volume peaks.
        </p>
      </SettingsCard>
    </>
  );
}

interface AboutTabProps {
  showClearConfirm: boolean;
  setShowClearConfirm: (v: boolean) => void;
  settingsImportRef: React.RefObject<HTMLInputElement | null>;
  importInputRef: React.RefObject<HTMLInputElement | null>;
}

function AboutTab({
  showClearConfirm,
  setShowClearConfirm,
  settingsImportRef,
  importInputRef,
}: AboutTabProps) {
  const favorites = useLibraryStore((s) => s.favorites);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const pushToast = useUIStore((s) => s.pushToast);
  const closePanel = useUIStore((s) => s.closePanel);
  const openPanel = useUIStore((s) => s.openPanel);
  const setShowHelp = useUIStore((s) => s.setShowHelp);

  const downloadPlaylist = (filename: string, content: string, type: string): void => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportFavorites = (format: 'm3u' | 'pls'): void => {
    const stations: Station[] = favorites
      .map((id) => STATIONS.find((s) => s.id === id))
      .filter((s): s is Station => Boolean(s));
    if (stations.length === 0) {
      pushToast({
        message: 'No favorites to export',
        description: 'Heart some stations first.',
        tone: 'warning',
      });
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    if (format === 'm3u') {
      downloadPlaylist(`halftone-favorites-${today}.m3u`, exportM3U(stations), 'audio/x-mpegurl');
    } else {
      downloadPlaylist(`halftone-favorites-${today}.pls`, exportPLS(stations), 'audio/x-scpls');
    }
  };

  const handleExportAll = (): void => {
    const today = new Date().toISOString().split('T')[0];
    downloadPlaylist(`halftone-all-${today}.m3u`, exportM3U(STATIONS), 'audio/x-mpegurl');
  };

  const handleImportPlaylist = async (file: File): Promise<void> => {
    const text = await file.text();
    const isPLS = file.name.toLowerCase().endsWith('.pls') || /^\[playlist\]/im.test(text);
    const stations = isPLS ? parsePLS(text) : parseM3U(text);
    if (stations.length === 0) {
      pushToast({
        message: 'Nothing to import',
        description: 'No matching stations found in this playlist.',
        tone: 'warning',
      });
      return;
    }
    const baseName = file.name.replace(/\.(m3u8?|pls)$/i, '') || 'Imported playlist';
    const playlistId = createPlaylist(baseName);
    stations.forEach((s) => addToPlaylist(playlistId, s.id));
    pushToast({
      message: `Imported "${baseName}"`,
      description: `${stations.length} station${stations.length === 1 ? '' : 's'} added.`,
      tone: 'success',
    });
  };

  const handleImportSettings = async (file: File): Promise<void> => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const ok = importSettings(data);
      if (ok) {
        pushToast({
          message: 'Settings imported',
          description: 'Reload the page to apply.',
          tone: 'success',
        });
      } else {
        pushToast({
          message: 'Invalid settings file',
          description: 'Could not parse the contents.',
          tone: 'error',
        });
      }
    } catch {
      pushToast({
        message: 'Could not import',
        description: 'Settings file is not valid JSON.',
        tone: 'error',
      });
    }
  };

  return (
    <>
      <section aria-label="App info">
        <div
          className="px-4 py-4 rounded-[var(--radius)] border border-[var(--border-strong)] space-y-2"
          style={{ background: 'var(--bg-surface)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-9 h-9 rounded-[10px] flex items-center justify-center text-white font-display font-bold"
              style={{ background: 'var(--gradient-primary)' }}
              aria-hidden="true"
            >
              ✦
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Halftone
              </p>
              <p className="font-mono text-[10px] text-[var(--text-tertiary)]">
                v1.0 · build {import.meta.env.MODE}
              </p>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            A premium music streaming experience handcrafted for late-night journeys.{' '}
            {STATIONS.length} stations · 5 visualizers · zero algorithms.
          </p>
        </div>
      </section>

      <section aria-label="Keyboard shortcuts">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3 flex items-center gap-2">
          <Keyboard size={11} /> Keyboard shortcuts
        </h3>
        <div className="space-y-3">
          {SHORTCUT_GROUPS.map((g) => (
            <div key={g.category}>
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] mb-1.5">
                {g.category}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {g.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-[10px] border border-[var(--border-strong)]"
                    style={{ background: 'var(--bg-surface)' }}
                  >
                    <span className="text-[11px] text-[var(--text-secondary)] truncate">
                      {item.label}
                    </span>
                    <span className="flex gap-0.5 shrink-0">
                      {item.keys.map((k, i) => (
                        <kbd
                          key={`${k}-${i}`}
                          className="font-mono text-[9px] px-1 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-strong)] text-[var(--text-primary)] min-w-[16px] text-center"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              closePanel('settings');
              setShowHelp(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
          >
            <span>Open full shortcut overlay</span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]">
              ?
            </kbd>
          </button>
        </div>
      </section>

      <section aria-label="Playlists">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
          Playlists
        </h3>
        <input
          ref={importInputRef}
          type="file"
          accept=".m3u,.m3u8,.pls,audio/x-mpegurl,audio/x-scpls,text/plain"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void handleImportPlaylist(file);
          }}
          aria-hidden="true"
        />
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="w-full flex items-center justify-between px-4 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-sm text-[var(--text-primary)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Upload size={14} />
              Import playlist (M3U / PLS)
            </span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">.m3u .pls</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleExportFavorites('m3u')}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
            >
              <Download size={12} />
              Favorites · M3U
            </button>
            <button
              type="button"
              onClick={() => handleExportFavorites('pls')}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
            >
              <Download size={12} />
              Favorites · PLS
            </button>
          </div>
          <button
            type="button"
            onClick={handleExportAll}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <FileText size={12} />
              Export all {STATIONS.length} stations
            </span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">.m3u</span>
          </button>
        </div>
      </section>

      <section aria-label="Data management">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
          Data management
        </h3>
        <input
          ref={settingsImportRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void handleImportSettings(file);
          }}
          aria-hidden="true"
        />
        <div className="grid grid-cols-2 gap-2 mb-2">
          <button
            type="button"
            onClick={() => downloadSettings()}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
          >
            <Download size={12} />
            Export settings
          </button>
          <button
            type="button"
            onClick={() => settingsImportRef.current?.click()}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-xs text-[var(--text-primary)] transition-colors"
          >
            <Upload size={12} />
            Import settings
          </button>
        </div>
        {showClearConfirm ? (
          <div
            className="p-3 rounded-[var(--radius)] border border-[var(--accent-red)]/40"
            style={{ background: 'rgba(239,68,68,0.08)' }}
          >
            <p className="text-xs text-[var(--text-primary)] mb-2">
              This will erase favorites, history, playlists, recordings, and settings.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  pushToast({
                    message: 'All data cleared',
                    description: 'Reloading…',
                    tone: 'success',
                  });
                  window.setTimeout(() => window.location.reload(), 600);
                }}
                className="flex-1 px-3 py-1.5 rounded-full text-[11px] font-medium text-white"
                style={{ background: 'var(--accent-red)' }}
              >
                Yes, clear everything
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-3 py-1.5 rounded-full text-[11px] border border-[var(--border-strong)] text-[var(--text-secondary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius)] border border-[var(--accent-red)]/30 text-xs text-[var(--accent-red)] hover:bg-[var(--accent-red)]/10 transition-colors"
          >
            <Trash2 size={12} />
            Clear all data
          </button>
        )}
      </section>

      <section aria-label="Insights">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
          Insights
        </h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              closePanel('settings');
              openPanel('stats');
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-sm text-[var(--text-primary)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <BarChart3 size={14} />
              Listening statistics
            </span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">Open →</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closePanel('settings');
              window.dispatchEvent(new CustomEvent('halftone:open-onboarding'));
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-sm text-[var(--text-primary)] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Sparkles size={14} />
              Replay tutorial
            </span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">3 steps</span>
          </button>
        </div>
      </section>

      <section aria-label="Credits">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
          Credits
        </h3>
        <div
          className="px-4 py-3 rounded-[var(--radius)] border border-[var(--border-strong)] text-[11px] text-[var(--text-secondary)] leading-relaxed"
          style={{ background: 'var(--bg-surface)' }}
        >
          <p>
            Streams curated from SomaFM, Radio Paradise, Lainon, and friends. Built with React,
            Tailwind, Howler, Three.js, and Framer Motion.
          </p>
          <a
            href="https://github.com/anthropics/claude-code"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 mt-2 text-[11px] text-[var(--text-primary)] hover:underline"
            aria-label="Project repository"
          >
            <Github size={11} />
            github
          </a>
        </div>
      </section>
    </>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="toggle-switch"
    />
  );
}
