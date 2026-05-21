/**
 * Settings › Visualizer — /settings/visualizer
 * Mode, color source, reactivity, reduced motion.
 */

import type { VisualizerMode } from '@halftone/state';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';

const MODES: Array<{ id: VisualizerMode; label: string; note?: string }> = [
  { id: 'waveform', label: 'Waveform' },
  { id: 'spectrum', label: 'Spectrum' },
  { id: 'circular', label: 'Circular' },
  { id: 'particles', label: 'Particles' },
  { id: 'webgl-galaxy', label: 'Galaxy (WebGL)' },
  { id: 'webgl-tunnel', label: 'Tunnel (WebGL)' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'off', label: 'Off' },
];

const COLOR_SOURCES = [
  {
    id: 'station' as const,
    label: 'Album art',
    description: 'Extracted Vibrant palette from artwork',
  },
  { id: 'rainbow' as const, label: 'Rainbow', description: 'Slowly cycles through the spectrum' },
  { id: 'custom' as const, label: 'Custom color', description: 'Your choice of tint' },
];

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = `vis-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <label
          htmlFor={id}
          className="block font-medium text-[var(--text-primary)] cursor-pointer"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {label}
        </label>
        {description && (
          <p
            className="text-[var(--text-tertiary)] mt-0.5"
            style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
          >
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex-shrink-0 relative w-10 h-5 transition-colors"
        style={{ background: checked ? 'var(--ink)' : 'var(--border-strong)' }}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 h-4 w-4 transition-transform"
          style={{
            background: 'var(--paper)',
            transform: checked ? 'translateX(20px)' : 'translateX(2px)',
          }}
        />
      </button>
    </div>
  );
}

export default function VisualizerSettingsRoute() {
  const visualizerColorSource = useUIStore((s) => s.visualizerColorSource);
  const setVisualizerColorSource = useUIStore((s) => s.setVisualizerColorSource);
  const customVisualizerColor = useUIStore((s) => s.customVisualizerColor);
  const setCustomVisualizerColor = useUIStore((s) => s.setCustomVisualizerColor);
  const audioReactivityIntensity = useUIStore((s) => s.audioReactivityIntensity);
  const setAudioReactivityIntensity = useUIStore((s) => s.setAudioReactivityIntensity);

  const [selectedMode, setSelectedMode] = useState<VisualizerMode>('spectrum');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showOnMiniPlayer, setShowOnMiniPlayer] = useState(false);

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <h2
          className="font-bold text-[var(--text-primary)] mb-1"
          style={{ fontFamily: 'var(--font-body)', fontSize: '20px', letterSpacing: '-0.02em' }}
        >
          Visualizer
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Customize the audio-reactive visualization on the Now Playing screen.
        </p>

        {/* Mode picker */}
        <section aria-label="Visualizer mode" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Mode
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSelectedMode(mode.id)}
                className="py-2.5 px-3 text-left transition-colors"
                style={{
                  border: `1px solid ${selectedMode === mode.id ? 'var(--ink)' : 'var(--border)'}`,
                  background: selectedMode === mode.id ? 'var(--ink)' : 'transparent',
                  color: selectedMode === mode.id ? 'var(--paper)' : 'var(--text-primary)',
                }}
                aria-pressed={selectedMode === mode.id}
              >
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500 }}>
                  {mode.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Color source */}
        <section aria-label="Color source" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Color
          </h3>
          <div className="space-y-0">
            {COLOR_SOURCES.map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setVisualizerColorSource(src.id)}
                className="w-full flex items-start gap-3 py-3 text-left hover:bg-[var(--bg-inset)] transition-colors"
                style={{ borderBottom: '1px solid var(--border)' }}
                aria-pressed={visualizerColorSource === src.id}
              >
                <div
                  className="mt-0.5 w-4 h-4 flex-shrink-0 flex items-center justify-center"
                  style={{
                    border: `2px solid ${visualizerColorSource === src.id ? 'var(--ink)' : 'var(--border-strong)'}`,
                    background: visualizerColorSource === src.id ? 'var(--ink)' : 'transparent',
                  }}
                >
                  {visualizerColorSource === src.id && (
                    <div className="w-2 h-2" style={{ background: 'var(--paper)' }} />
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className="font-medium text-[var(--text-primary)]"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                  >
                    {src.label}
                  </p>
                  <p
                    className="text-[var(--text-tertiary)] mt-0.5"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
                  >
                    {src.description}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {visualizerColorSource === 'custom' && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="color"
                value={customVisualizerColor}
                onChange={(e) => setCustomVisualizerColor(e.target.value)}
                className="w-10 h-10 cursor-pointer border-0 p-0"
                style={{ background: 'none' }}
                aria-label="Custom visualizer color picker"
              />
              <span
                className="text-[var(--text-secondary)]"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              >
                {customVisualizerColor.toUpperCase()}
              </span>
            </div>
          )}
        </section>

        {/* Reactivity */}
        <section aria-label="Reactivity" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Reactivity
          </h3>
          <div className="py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="reactivity-intensity"
                className="font-medium text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Intensity
              </label>
              <span
                className="text-[var(--text-secondary)]"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              >
                {Math.round(audioReactivityIntensity * 100)}%
              </span>
            </div>
            <input
              id="reactivity-intensity"
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={audioReactivityIntensity}
              onChange={(e) => setAudioReactivityIntensity(Number(e.target.value))}
              className="w-full h-1 appearance-none cursor-pointer"
              style={{ accentColor: 'var(--ink)' }}
              aria-label={`Reactivity intensity: ${Math.round(audioReactivityIntensity * 100)}%`}
            />
          </div>

          <ToggleRow
            label="Reduced motion"
            description="Respect your system accessibility preference"
            checked={reducedMotion}
            onChange={setReducedMotion}
          />

          <ToggleRow
            label="Show in mini player"
            description="Display compact visualizer bar in the mini player"
            checked={showOnMiniPlayer}
            onChange={setShowOnMiniPlayer}
          />
        </section>
      </motion.div>
    </div>
  );
}
