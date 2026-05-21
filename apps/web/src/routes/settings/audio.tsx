/**
 * Settings › Audio — /settings/audio
 *
 * HALFTONE_SPEC.md §4.10:
 * - Crossfade slider (0-10s, Risograph Orange thumb)
 * - Normalize loudness toggle
 * - 5-band EQ visualizer with preset chips (Flat / Bass Boost / Vocal / Custom)
 * - Audio quality radio chips (Standard / High / Lossless)
 * - Output device selector when MediaDevices is available
 *
 * The 5-band UI groups the underlying 10-band EQ store so users see one
 * dial per perceptual band. Custom unlocks sliders; presets lock to a
 * curve.
 */

import type { EQSettings } from '@halftone/state';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ConfirmInline,
  RadioChips,
  ResetSection,
  SettingsPage,
  SettingsSection,
  Slider,
  Toggle,
} from '../../components/settings/EditorialSettings';
import { DEFAULT_EQ, usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  quality: 'halftone:audio:quality',
  output: 'halftone:audio:output-device',
  eqPreset: 'halftone:audio:eq-preset',
};

type EQPreset = 'flat' | 'bass-boost' | 'vocal' | 'custom';

/** 5-band perceptual groupings → underlying 10-band EQ. */
const FIVE_BANDS: Array<{
  id: 'bass' | 'lowMid' | 'mid' | 'highMid' | 'treble';
  label: string;
  bands: Array<keyof EQSettings>;
  hzLabel: string;
}> = [
  { id: 'bass', label: 'Bass', bands: ['b32', 'b64'], hzLabel: '32 — 64 Hz' },
  { id: 'lowMid', label: 'Low-Mid', bands: ['b125', 'b250'], hzLabel: '125 — 250 Hz' },
  { id: 'mid', label: 'Mid', bands: ['b500', 'b1k'], hzLabel: '500 Hz — 1 kHz' },
  { id: 'highMid', label: 'High-Mid', bands: ['b2k', 'b4k'], hzLabel: '2 — 4 kHz' },
  { id: 'treble', label: 'Treble', bands: ['b8k', 'b16k'], hzLabel: '8 — 16 kHz' },
];

const PRESET_CURVES: Record<EQPreset, EQSettings> = {
  flat: { ...DEFAULT_EQ },
  'bass-boost': {
    b32: 6,
    b64: 5,
    b125: 3,
    b250: 1,
    b500: 0,
    b1k: 0,
    b2k: 0,
    b4k: 0,
    b8k: 0,
    b16k: 0,
  },
  vocal: {
    b32: -2,
    b64: -2,
    b125: -1,
    b250: 0,
    b500: 2,
    b1k: 4,
    b2k: 4,
    b4k: 3,
    b8k: 1,
    b16k: 0,
  },
  custom: { ...DEFAULT_EQ },
};

function readLS(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function bandAverage(eq: EQSettings, bands: Array<keyof EQSettings>): number {
  const sum = bands.reduce((acc, b) => acc + eq[b], 0);
  return Math.round((sum / bands.length) * 10) / 10;
}

function formatDb(value: number): string {
  if (value === 0) return '0 dB';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)} dB`;
}

export default function AudioSettingsRoute() {
  const crossfade = usePlayerStore((s) => s.crossfadeDuration);
  const setCrossfade = usePlayerStore((s) => s.setCrossfadeDuration);
  const volumeNormalization = usePlayerStore((s) => s.volumeNormalizationEnabled);
  const setVolumeNormalization = usePlayerStore((s) => s.setVolumeNormalizationEnabled);
  const preampDb = usePlayerStore((s) => s.preampDb);
  const setPreampDb = usePlayerStore((s) => s.setPreampDb);
  const eqSettings = usePlayerStore((s) => s.eqSettings);
  const setEQ = usePlayerStore((s) => s.setEQ);
  const resetEQ = usePlayerStore((s) => s.resetEQ);

  const pushToast = useUIStore((s) => s.pushToast);

  const [quality, setQuality] = useState<string>(() => readLS(STORAGE_KEYS.quality, 'high'));
  const [outputDevice, setOutputDevice] = useState<string>(() => readLS(STORAGE_KEYS.output, ''));
  const [preset, setPreset] = useState<EQPreset>(
    () => (readLS(STORAGE_KEYS.eqPreset, 'flat') as EQPreset) ?? 'flat',
  );
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [devicesError, setDevicesError] = useState<string | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => writeLS(STORAGE_KEYS.quality, quality), [quality]);
  useEffect(() => writeLS(STORAGE_KEYS.output, outputDevice), [outputDevice]);
  useEffect(() => writeLS(STORAGE_KEYS.eqPreset, preset), [preset]);

  // Discover output devices if the browser supports it.
  useEffect(() => {
    let active = true;
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    if (!md || !md.enumerateDevices) {
      setDevicesError('Output picker not supported in this browser');
      return;
    }
    md.enumerateDevices()
      .then((list) => {
        if (!active) return;
        setDevices(list.filter((d) => d.kind === 'audiooutput'));
      })
      .catch(() => {
        if (active) setDevicesError('Could not enumerate output devices');
      });
    return () => {
      active = false;
    };
  }, []);

  // When the user moves a 5-band slider, write both underlying bands and
  // mark the preset as custom (so the chip reflects the change).
  const handleBandChange = useCallback(
    (groupBands: Array<keyof EQSettings>, value: number) => {
      for (const b of groupBands) setEQ(b, value);
      if (preset !== 'custom') setPreset('custom');
    },
    [setEQ, preset],
  );

  // When a preset chip is selected, write its curve to the store.
  const applyPreset = useCallback(
    (id: string) => {
      const next = id as EQPreset;
      setPreset(next);
      if (next !== 'custom') {
        const curve = PRESET_CURVES[next];
        for (const band of Object.keys(curve) as Array<keyof EQSettings>) {
          setEQ(band, curve[band]);
        }
      }
    },
    [setEQ],
  );

  const handleReset = useCallback(() => {
    resetEQ();
    setCrossfade(0);
    setVolumeNormalization(false);
    setPreampDb(0);
    setQuality('high');
    setOutputDevice('');
    setPreset('flat');
    setResetConfirm(false);
    pushToast({ message: 'Audio reset', description: 'Defaults restored.', tone: 'info' });
  }, [pushToast, resetEQ, setCrossfade, setPreampDb, setVolumeNormalization]);

  const qualityOptions = useMemo(
    () => [
      { id: 'standard', label: 'Standard', hint: '128 kbps' },
      { id: 'high', label: 'High', hint: '256 kbps' },
      { id: 'lossless', label: 'Lossless', hint: 'FLAC / ALAC' },
    ],
    [],
  );

  const presetOptions = useMemo(
    () => [
      { id: 'flat', label: 'Flat' },
      { id: 'bass-boost', label: 'Bass Boost' },
      { id: 'vocal', label: 'Vocal' },
      { id: 'custom', label: 'Custom' },
    ],
    [],
  );

  return (
    <SettingsPage
      section="Audio"
      title="Audio"
      intro="Tune the signal path. Halftone routes everything through one AudioContext, so every dial moves what you hear in real time."
    >
      {/* Playback */}
      <SettingsSection
        kicker="Playback"
        title="How tracks join up"
        description="Smooth-fade neighbouring tracks and protect your ears from loud surprises."
      >
        <Slider
          label="Crossfade"
          whatThisDoes="Overlap the end of one track with the start of the next"
          min={0}
          max={10}
          step={0.5}
          value={crossfade}
          onChange={setCrossfade}
          format={(v) => (v === 0 ? 'Off' : `${v.toFixed(1)} s`)}
          leftLabel="None"
          rightLabel="10 s"
        />
        <Toggle
          label="Normalize loudness"
          whatThisDoes="Protects your ears from track-to-track volume jumps"
          checked={volumeNormalization}
          onChange={setVolumeNormalization}
        />
        <Slider
          label="Preamp"
          whatThisDoes="Master gain before the EQ stage"
          min={-6}
          max={6}
          step={0.5}
          value={preampDb}
          onChange={setPreampDb}
          format={(v) => formatDb(v)}
          leftLabel="−6 dB"
          rightLabel="+6 dB"
        />
      </SettingsSection>

      {/* EQ */}
      <SettingsSection
        kicker="Equalizer"
        title="Five bands, one feel"
        description="A perceptual EQ — five sliders, one curve. Halftone applies the same shape to ten internal bands for smooth response."
      >
        <div style={{ paddingTop: 6 }}>
          <RadioChips
            ariaLabel="EQ preset"
            options={presetOptions}
            value={preset}
            onChange={applyPreset}
          />
        </div>

        {/* Visualizer — sliders rendered horizontally with vertical bars */}
        <fieldset
          style={{
            marginTop: 10,
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 14,
            paddingTop: 18,
            paddingBottom: 6,
            margin: 0,
            border: 'none',
            borderTop: '1px solid var(--ht-rule)',
          }}
        >
          <legend
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
              padding: '0 6px',
              marginInlineStart: -6,
            }}
          >
            Five-band EQ
          </legend>
          {FIVE_BANDS.map((band) => {
            const value = bandAverage(eqSettings, band.bands);
            const disabled = preset !== 'custom';
            return (
              <BandSlider
                key={band.id}
                label={band.label}
                hz={band.hzLabel}
                value={value}
                disabled={disabled}
                onChange={(v) => handleBandChange(band.bands, v)}
              />
            );
          })}
        </fieldset>
      </SettingsSection>

      {/* Quality */}
      <SettingsSection
        kicker="Streaming quality"
        title="What gets sent over the wire"
        description="Lossless plays only when the source supports it (Internet Archive, local FLACs, certain paid services). Otherwise Halftone uses the highest available."
      >
        <RadioChips
          ariaLabel="Streaming quality"
          options={qualityOptions}
          value={quality}
          onChange={setQuality}
        />
      </SettingsSection>

      {/* Output device */}
      <SettingsSection
        kicker="Output"
        title="Where the sound goes"
        description={
          devicesError
            ? 'This browser does not let pages choose an audio output device — Halftone follows the system default.'
            : 'Send audio to a specific device. Bluetooth headphones, AirPlay receivers, and external DACs all show up here when the OS sees them.'
        }
      >
        {!devicesError && devices.length > 0 && (
          <RadioChips
            ariaLabel="Output device"
            options={[
              { id: 'system-default', label: 'System default' },
              ...devices
                .filter((d) => d.deviceId && d.deviceId !== 'default')
                .map((d, idx) => ({
                  id: d.deviceId || `out-${idx}`,
                  label: d.label || `Device ${(d.deviceId || `out-${idx}`).slice(0, 6)}`,
                })),
            ]}
            value={outputDevice || 'system-default'}
            onChange={(v) => setOutputDevice(v === 'system-default' ? '' : v)}
          />
        )}
        {!devicesError && devices.length === 0 && (
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            No output devices visible — grant permission then reload
          </p>
        )}
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset every audio dial?"
            hint="Crossfade, normalization, preamp, EQ, quality, and output device all return to defaults."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset audio" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

/**
 * Vertical band column — value bar grows from centre. Sliders are
 * horizontal under the hood for accessibility; the visual draws the
 * implied vertical reading.
 */
function BandSlider({
  label,
  hz,
  value,
  disabled,
  onChange,
}: {
  label: string;
  hz: string;
  value: number;
  disabled: boolean;
  onChange: (next: number) => void;
}) {
  // Visual bar — anchor at 50% height, grow up (gain) or down (cut)
  const bar = Math.abs((value / 12) * 50); // half-height proportion

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <p
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 12,
          color: 'var(--ht-text)',
          margin: 0,
          fontWeight: 600,
        }}
      >
        {value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)}
      </p>
      <div
        aria-hidden="true"
        style={{
          width: 28,
          height: 140,
          position: 'relative',
          background: 'var(--ht-surface-sunk)',
          border: '1px solid var(--ht-rule)',
        }}
      >
        {/* Centre line */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            height: 1,
            background: 'var(--ht-rule-strong)',
          }}
        />
        {/* Value bar (grows from centre) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            background: 'var(--ht-risograph-orange)',
            ...(value >= 0
              ? { bottom: '50%', height: `${bar}%` }
              : { top: '50%', height: `${bar}%` }),
            transition: 'height var(--ht-dur-micro) var(--ht-ease-poster)',
          }}
        />
      </div>
      <input
        type="range"
        min={-12}
        max={12}
        step={0.5}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} band — ${hz}`}
        style={{
          width: '100%',
          cursor: disabled ? 'not-allowed' : 'pointer',
          accentColor: 'var(--ht-risograph-orange)',
        }}
      />
      <span
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
          textAlign: 'center',
          lineHeight: 1.4,
        }}
      >
        {label}
        <br />
        <span style={{ opacity: 0.7 }}>{hz}</span>
      </span>
    </div>
  );
}
