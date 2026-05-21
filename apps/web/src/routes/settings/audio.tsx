/**
 * Settings › Audio — /settings/audio
 * EQ, streaming quality, crossfade, normalization, sleep timer.
 */

import { motion } from 'framer-motion';
import { useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';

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
  const id = label.toLowerCase().replace(/\s+/g, '-');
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

function SliderRow({
  label,
  description,
  min,
  max,
  step,
  value,
  onChange,
  unit,
}: {
  label: string;
  description?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  const id = label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-2">
        <label
          htmlFor={id}
          className="font-medium text-[var(--text-primary)]"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {label}
        </label>
        <span
          className="text-[var(--text-secondary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
        >
          {value}
          {unit}
        </span>
      </div>
      {description && (
        <p
          className="text-[var(--text-tertiary)] mb-2"
          style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
        >
          {description}
        </p>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--ink) 0%, var(--ink) ${((value - min) / (max - min)) * 100}%, var(--border-strong) ${((value - min) / (max - min)) * 100}%, var(--border-strong) 100%)`,
          accentColor: 'var(--ink)',
        }}
        aria-label={`${label}: ${value}${unit ?? ''}`}
      />
      <div className="flex justify-between mt-1">
        <span
          className="text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '9px' }}
        >
          {min}
          {unit}
        </span>
        <span
          className="text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '9px' }}
        >
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}

const QUALITY_OPTIONS = [
  { id: 'high', label: 'High (256 kbps)', description: 'Recommended for most connections' },
  { id: 'lossless', label: 'Lossless (FLAC/ALAC)', description: 'Largest file size, best quality' },
  { id: 'normal', label: 'Normal (128 kbps)', description: 'Saves data on mobile' },
  { id: 'auto', label: 'Auto', description: 'Adjusts to your connection speed' },
];

export default function AudioSettingsRoute() {
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);

  const [crossfade, setCrossfade] = useState(3);
  const [normalize, setNormalize] = useState(true);
  const [spatialAudio, setSpatialAudio] = useState(false);
  const [streamQuality, setStreamQuality] = useState('high');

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
          Audio
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Tune playback quality, crossfade, and signal processing.
        </p>

        <section aria-label="Streaming quality" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Streaming Quality
          </h3>
          <div className="space-y-0">
            {QUALITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStreamQuality(opt.id)}
                className="w-full flex items-start gap-3 py-3 text-left hover:bg-[var(--bg-inset)] transition-colors"
                style={{ borderBottom: '1px solid var(--border)' }}
                aria-pressed={streamQuality === opt.id}
              >
                <div
                  className="mt-0.5 w-4 h-4 flex-shrink-0 flex items-center justify-center"
                  style={{
                    border: `2px solid ${streamQuality === opt.id ? 'var(--ink)' : 'var(--border-strong)'}`,
                    background: streamQuality === opt.id ? 'var(--ink)' : 'transparent',
                  }}
                >
                  {streamQuality === opt.id && (
                    <div className="w-2 h-2" style={{ background: 'var(--paper)' }} />
                  )}
                </div>
                <div>
                  <p
                    className="font-medium text-[var(--text-primary)]"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                  >
                    {opt.label}
                  </p>
                  <p
                    className="text-[var(--text-tertiary)] mt-0.5"
                    style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
                  >
                    {opt.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Playback settings">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Playback
          </h3>

          <SliderRow
            label="Default Volume"
            min={0}
            max={100}
            step={1}
            value={Math.round(volume * 100)}
            onChange={(v) => setVolume(v / 100)}
            unit="%"
          />

          <SliderRow
            label="Crossfade"
            description="Overlap tracks (gapless)"
            min={0}
            max={12}
            step={1}
            value={crossfade}
            onChange={setCrossfade}
            unit="s"
          />

          <ToggleRow
            label="Volume Normalization"
            description="Automatically match loudness between tracks"
            checked={normalize}
            onChange={setNormalize}
          />

          <ToggleRow
            label="Spatial Audio"
            description="Dolby Atmos / Apple Spatial Audio where available (Phase 2)"
            checked={spatialAudio}
            onChange={setSpatialAudio}
          />
        </section>
      </motion.div>
    </div>
  );
}
