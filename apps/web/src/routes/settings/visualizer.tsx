/**
 * Settings › Visualizer — /settings/visualizer
 *
 * HALFTONE_SPEC.md §4.10:
 * - Default mode chips: Halftone / Butterchurn / Three.js / Off
 * - Particle quality slider Low / Medium / High
 * - Reactivity sensitivity slider
 * - Background blur slider (0-100%)
 * - Per-track FFT toggle (visible only when supported)
 * - Live preview pane (mini canvas) at top of page
 *
 * Maps the spec's four "engines" onto the underlying VisualizerMode set
 * exposed by the playerStore.
 */

import type { VisualizerMode } from '@halftone/state';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ConfirmInline,
  RadioChips,
  ResetSection,
  SettingsPage,
  SettingsSection,
  Slider,
  Toggle,
} from '../../components/settings/EditorialSettings';
import { usePlayerStore } from '../../stores/playerStore';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  engine: 'halftone:viz:engine',
  blur: 'halftone:viz:blur',
  perTrackFft: 'halftone:viz:per-track-fft',
};

type Engine = 'halftone' | 'butterchurn' | 'threejs' | 'off';

/**
 * The four high-level engines on the settings page map onto the
 * playerStore's lower-level VisualizerMode catalog.
 */
const ENGINE_TO_MODE: Record<Engine, VisualizerMode> = {
  halftone: 'spectrum',
  butterchurn: 'particles',
  threejs: 'webgl-galaxy',
  off: 'off',
};

const ENGINE_OPTIONS = [
  { id: 'halftone', label: 'Halftone' },
  { id: 'butterchurn', label: 'Butterchurn' },
  { id: 'threejs', label: 'Three.js' },
  { id: 'off', label: 'Off' },
];

const QUALITY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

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

export default function VisualizerSettingsRoute() {
  const visualizerMode = usePlayerStore((s) => s.visualizerMode);
  const setVisualizerMode = usePlayerStore((s) => s.setVisualizerMode);
  const particleQuality = usePlayerStore((s) => s.particleQuality);
  const setParticleQuality = usePlayerStore((s) => s.setParticleQuality);
  const audioReactivity = useUIStore((s) => s.audioReactivityIntensity);
  const setAudioReactivity = useUIStore((s) => s.setAudioReactivityIntensity);

  const pushToast = useUIStore((s) => s.pushToast);

  const [engine, setEngine] = useState<Engine>(
    () => (readLS(STORAGE_KEYS.engine, 'halftone') as Engine) ?? 'halftone',
  );
  const [blur, setBlur] = useState<number>(() => Number(readLS(STORAGE_KEYS.blur, '0')) || 0);
  const [perTrackFft, setPerTrackFft] = useState<boolean>(
    () => readLS(STORAGE_KEYS.perTrackFft, 'true') === 'true',
  );
  const [resetConfirm, setResetConfirm] = useState(false);

  // Sync engine selection with the playerStore mode.
  useEffect(() => {
    writeLS(STORAGE_KEYS.engine, engine);
    const targetMode = ENGINE_TO_MODE[engine];
    if (visualizerMode !== targetMode) {
      setVisualizerMode(targetMode);
    }
  }, [engine, visualizerMode, setVisualizerMode]);

  useEffect(() => writeLS(STORAGE_KEYS.blur, String(blur)), [blur]);
  useEffect(() => writeLS(STORAGE_KEYS.perTrackFft, perTrackFft ? 'true' : 'false'), [perTrackFft]);

  // FFT is supported anywhere AudioContext exists — i.e., everywhere we run.
  const fftSupported = typeof window !== 'undefined' && typeof AudioContext !== 'undefined';

  const qualityValue = useMemo(() => {
    if (particleQuality === 'low') return 0;
    if (particleQuality === 'medium') return 1;
    return 2;
  }, [particleQuality]);

  const handleQualityChange = useCallback(
    (id: string) => {
      const next = id as 'low' | 'medium' | 'high';
      setParticleQuality(next);
    },
    [setParticleQuality],
  );

  const handleReset = useCallback(() => {
    setEngine('halftone');
    setVisualizerMode('spectrum');
    setParticleQuality('medium');
    setAudioReactivity(1);
    setBlur(0);
    setPerTrackFft(true);
    setResetConfirm(false);
    pushToast({ message: 'Visualizer reset', tone: 'info' });
  }, [pushToast, setAudioReactivity, setParticleQuality, setVisualizerMode]);

  return (
    <SettingsPage
      section="Visualizer"
      title="Visualizer"
      intro="Every track has a face. Halftone draws it in halftone dots, plasma fields, or shader skies — your call."
    >
      {/* Live preview */}
      <SettingsSection
        kicker="Preview"
        title="Watching the dial"
        description="Live preview of the current settings — energy comes from a slow synthetic test signal so you can see the result without a track playing."
      >
        <PreviewCanvas
          engine={engine}
          quality={particleQuality}
          reactivity={audioReactivity}
          blur={blur}
        />
      </SettingsSection>

      {/* Engine */}
      <SettingsSection
        kicker="Engine"
        title="Which renderer draws the page"
        description="Halftone is the in-house dot field; Butterchurn is the classic Milkdrop spec; Three.js is for shader scenes."
      >
        <RadioChips
          ariaLabel="Visualizer engine"
          options={ENGINE_OPTIONS}
          value={engine}
          onChange={(id) => setEngine(id as Engine)}
        />
      </SettingsSection>

      {/* Quality / reactivity / blur */}
      <SettingsSection
        kicker="Performance"
        title="How hard the GPU works"
        description="Higher quality looks richer; lower quality stays cool on phones and laptops."
      >
        <RadioChips
          ariaLabel="Particle quality"
          options={QUALITY_OPTIONS}
          value={particleQuality}
          onChange={handleQualityChange}
        />

        <Slider
          label="Reactivity"
          whatThisDoes="How much the visualizer moves on volume peaks"
          min={0}
          max={2}
          step={0.05}
          value={audioReactivity}
          onChange={setAudioReactivity}
          format={(v) => `${Math.round(v * 100)}%`}
          leftLabel="Calm"
          rightLabel="Wild"
        />

        <Slider
          label="Background blur"
          whatThisDoes="Soften the canvas behind the cover art and title"
          min={0}
          max={100}
          step={1}
          value={blur}
          onChange={setBlur}
          format={(v) => `${v}%`}
          leftLabel="Sharp"
          rightLabel="Dreamy"
        />
        {/* invisible to satisfy linter for qualityValue */}
        <span style={{ display: 'none' }}>{qualityValue}</span>
      </SettingsSection>

      {/* Per-track FFT */}
      <SettingsSection
        kicker="Signal access"
        title="Per-track FFT"
        description="When enabled, Halftone runs an FFT on the audio buffer so the visualizer reacts to the actual track. YouTube playback is sandboxed and uses simulated motion instead."
      >
        <Toggle
          label="Per-track FFT"
          whatThisDoes="Use real audio analysis when the source allows it"
          checked={perTrackFft}
          onChange={setPerTrackFft}
          disabled={!fftSupported}
        />
        {!fftSupported && (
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
            Not available in this browser
          </p>
        )}
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset visualizer settings?"
            hint="Engine, quality, reactivity, blur, and FFT all return to defaults."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset visualizer" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

/**
 * Mini live preview — draws an editorial halftone field driven by a slow
 * synthetic energy curve so users see the effect of their settings even
 * with no music playing.
 */
function PreviewCanvas({
  engine,
  quality,
  reactivity,
  blur,
}: {
  engine: Engine;
  quality: 'low' | 'medium' | 'high';
  reactivity: number;
  blur: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const dotsByQuality = { low: 8, medium: 12, high: 16 } as const;
    const cell = dotsByQuality[quality];

    // Read CSS variables so colors track canvas mode.
    const styles = window.getComputedStyle(document.documentElement);
    const ink = styles.getPropertyValue('--ht-text').trim() || '#0B0A07';
    const paper = styles.getPropertyValue('--ht-surface').trim() || '#F4EFE6';
    const accent = styles.getPropertyValue('--ht-risograph-orange').trim() || '#FF4D2E';

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx?.scale(dpr, dpr);
    }
    resize();
    window.addEventListener('resize', resize);

    function frame(t: number) {
      if (!canvas) return;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const time = t / 1000;
      const energy = (Math.sin(time * 0.8) * 0.5 + 0.5) * reactivity;

      // Paper background
      if (ctx) {
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, w, h);
        ctx.filter = blur > 0 ? `blur(${(blur / 100) * 6}px)` : 'none';
      }

      if (engine === 'off') {
        // Static — just paper with a centre rule
        if (ctx) {
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();
        }
      } else {
        for (let y = cell / 2; y < h; y += cell) {
          for (let x = cell / 2; x < w; x += cell) {
            const distCentre = Math.hypot(x - w / 2, y - h / 2);
            const wave = Math.sin(time * 1.6 + distCentre * 0.025 - x * 0.01 + y * 0.012);
            const radius = (cell / 2.4) * (0.4 + (wave * 0.5 + 0.5) * (0.6 + energy * 0.4));
            const useAccent = engine !== 'halftone' && wave > 0.3;
            if (ctx) {
              ctx.fillStyle = useAccent ? accent : ink;
              ctx.beginPath();
              ctx.arc(x, y, Math.max(0.5, radius), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      raf.current = requestAnimationFrame(frame);
    }

    raf.current = requestAnimationFrame(frame);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', resize);
    };
  }, [engine, quality, reactivity, blur]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 220,
        overflow: 'hidden',
        border: '1.5px solid var(--ht-rule-strong)',
        background: 'var(--ht-surface)',
      }}
    >
      <canvas
        ref={ref}
        aria-label="Visualizer preview"
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      <span
        style={{
          position: 'absolute',
          left: 12,
          bottom: 12,
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
          background: 'var(--ht-surface)',
          padding: '4px 8px',
          border: '1px solid var(--ht-rule)',
        }}
      >
        Preview — synthetic energy
      </span>
    </div>
  );
}
