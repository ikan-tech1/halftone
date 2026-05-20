import type { EQBand, EQSettings } from '@halftone/state';
import { useMemo } from 'react';
import { usePlayerStore } from '../../stores/playerStore';

interface BandDef {
  key: EQBand;
  label: string;
  freq: number; // Hz
}

const BANDS: BandDef[] = [
  { key: 'b32', label: '32', freq: 32 },
  { key: 'b64', label: '64', freq: 64 },
  { key: 'b125', label: '125', freq: 125 },
  { key: 'b250', label: '250', freq: 250 },
  { key: 'b500', label: '500', freq: 500 },
  { key: 'b1k', label: '1k', freq: 1000 },
  { key: 'b2k', label: '2k', freq: 2000 },
  { key: 'b4k', label: '4k', freq: 4000 },
  { key: 'b8k', label: '8k', freq: 8000 },
  { key: 'b16k', label: '16k', freq: 16000 },
];

interface Preset {
  name: string;
  values: EQSettings;
}

const PRESETS: Preset[] = [
  {
    name: 'Flat',
    values: { b32: 0, b64: 0, b125: 0, b250: 0, b500: 0, b1k: 0, b2k: 0, b4k: 0, b8k: 0, b16k: 0 },
  },
  {
    name: 'Bass Boost',
    values: { b32: 8, b64: 7, b125: 5, b250: 3, b500: 1, b1k: 0, b2k: 0, b4k: 0, b8k: 1, b16k: 2 },
  },
  {
    name: 'Treble Boost',
    values: { b32: 0, b64: 0, b125: 0, b250: 0, b500: 0, b1k: 1, b2k: 3, b4k: 5, b8k: 7, b16k: 8 },
  },
  {
    name: 'V-Shape',
    values: {
      b32: 6,
      b64: 5,
      b125: 3,
      b250: 1,
      b500: -2,
      b1k: -3,
      b2k: -2,
      b4k: 1,
      b8k: 4,
      b16k: 6,
    },
  },
  {
    name: 'Vocal',
    values: {
      b32: -2,
      b64: -1,
      b125: 0,
      b250: 1,
      b500: 3,
      b1k: 5,
      b2k: 5,
      b4k: 4,
      b8k: 2,
      b16k: 0,
    },
  },
  {
    name: 'Loudness',
    values: {
      b32: 7,
      b64: 5,
      b125: 2,
      b250: 0,
      b500: -1,
      b1k: -1,
      b2k: 0,
      b4k: 2,
      b8k: 5,
      b16k: 7,
    },
  },
];

const MIN_DB = -12;
const MAX_DB = 12;
const PLOT_W = 280;
const PLOT_H = 96;
const PLOT_PAD_LEFT = 24;
const PLOT_PAD_RIGHT = 6;
const PLOT_PAD_TOP = 6;
const PLOT_PAD_BOTTOM = 18;
const INNER_W = PLOT_W - PLOT_PAD_LEFT - PLOT_PAD_RIGHT;
const INNER_H = PLOT_H - PLOT_PAD_TOP - PLOT_PAD_BOTTOM;

export function EQPanel() {
  const eq = usePlayerStore((s) => s.eqSettings);
  const setEQ = usePlayerStore((s) => s.setEQ);
  const resetEQ = usePlayerStore((s) => s.resetEQ);

  const applyPreset = (preset: Preset): void => {
    (Object.keys(preset.values) as EQBand[]).forEach((k) => {
      setEQ(k, preset.values[k]);
    });
  };

  const { pathData, pointPositions } = useMemo(() => {
    const points = BANDS.map((band, idx) => {
      const value = eq[band.key];
      const x = PLOT_PAD_LEFT + (idx / (BANDS.length - 1)) * INNER_W;
      const norm = (value - MIN_DB) / (MAX_DB - MIN_DB);
      const y = PLOT_PAD_TOP + (1 - norm) * INNER_H;
      return { x, y };
    });

    if (points.length === 0) return { pathData: '', pointPositions: points };

    // Smooth curve via cubic-Bezier through the points.
    const d: string[] = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const mx = (p0.x + p1.x) / 2;
      d.push(
        `C ${mx.toFixed(2)} ${p0.y.toFixed(2)} ${mx.toFixed(2)} ${p1.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      );
    }
    return { pathData: d.join(' '), pointPositions: points };
  }, [eq]);

  // Build the fill path (curve down to bottom of plot, not baseline, so the
  // gradient reads as "energy at this frequency" rather than "lift above 0dB").
  const plotBottomY = PLOT_PAD_TOP + INNER_H;
  const fillData = `${pathData} L ${(PLOT_PAD_LEFT + INNER_W).toFixed(2)} ${plotBottomY.toFixed(2)} L ${PLOT_PAD_LEFT.toFixed(2)} ${plotBottomY.toFixed(2)} Z`;

  const baselineY = PLOT_PAD_TOP + ((MAX_DB - 0) / (MAX_DB - MIN_DB)) * INNER_H;
  const dbTicks = [12, 6, 0, -6, -12];
  const freqLabels = ['32', '125', '500', '2k', '8k'];
  const freqIndices = [0, 2, 4, 6, 8];

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => applyPreset(preset)}
            className="px-3 py-1.5 rounded-full text-[11px] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            aria-label={`Apply ${preset.name} preset`}
          >
            {preset.name}
          </button>
        ))}
        <button
          type="button"
          onClick={resetEQ}
          className="px-3 py-1.5 rounded-full text-[11px] border border-[var(--border-strong)] hover:border-[var(--accent-red)] text-[var(--text-tertiary)] hover:text-[var(--accent-red)] ml-auto"
          aria-label="Reset EQ"
        >
          Reset
        </button>
      </div>

      <div
        className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] p-3 mb-3"
        style={{ background: 'rgba(8, 8, 12, 0.6)' }}
      >
        <svg
          viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
          preserveAspectRatio="none"
          className="w-full h-24"
          aria-label="EQ curve"
          role="img"
        >
          <defs>
            <linearGradient id="eq-curve-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.55" />
              <stop offset="60%" stopColor="var(--accent-secondary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="eq-curve-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent-pink)" />
              <stop offset="50%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="var(--accent-cyan)" />
            </linearGradient>
          </defs>

          {/* dB grid lines */}
          {dbTicks.map((db) => {
            const y = PLOT_PAD_TOP + ((MAX_DB - db) / (MAX_DB - MIN_DB)) * INNER_H;
            const isZero = db === 0;
            return (
              <g key={db}>
                <line
                  x1={PLOT_PAD_LEFT}
                  x2={PLOT_PAD_LEFT + INNER_W}
                  y1={y}
                  y2={y}
                  stroke={isZero ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.05)'}
                  strokeDasharray={isZero ? '0' : '2 3'}
                />
                <text
                  x={PLOT_PAD_LEFT - 4}
                  y={y + 3}
                  fontSize="7"
                  fontFamily="JetBrains Mono, monospace"
                  fill="rgba(255,255,255,0.32)"
                  textAnchor="end"
                >
                  {db > 0 ? `+${db}` : db}
                </text>
              </g>
            );
          })}

          {/* Frequency tick labels */}
          {freqIndices.map((idx, i) => {
            const x = PLOT_PAD_LEFT + (idx / (BANDS.length - 1)) * INNER_W;
            return (
              <text
                key={i}
                x={x}
                y={PLOT_H - 6}
                fontSize="7"
                fontFamily="JetBrains Mono, monospace"
                fill="rgba(255,255,255,0.32)"
                textAnchor="middle"
              >
                {freqLabels[i]}
              </text>
            );
          })}

          <path d={fillData} fill="url(#eq-curve-fill)" />
          <path
            d={pathData}
            fill="none"
            stroke="url(#eq-curve-stroke)"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {pointPositions.map((p, idx) => (
            <g key={idx}>
              <circle cx={p.x} cy={p.y} r={3.2} fill="var(--bg-secondary)" />
              <circle cx={p.x} cy={p.y} r={2.2} fill="var(--accent-primary)" />
            </g>
          ))}
          {/* Subtle 0 dB label */}
          <text
            x={PLOT_PAD_LEFT + INNER_W - 2}
            y={baselineY - 2}
            fontSize="6"
            fontFamily="JetBrains Mono, monospace"
            fill="rgba(255,255,255,0.4)"
            textAnchor="end"
          >
            0 dB
          </text>
        </svg>
      </div>

      <div
        className="grid grid-cols-10 gap-1.5 py-4 px-2 rounded-[var(--radius-lg)] border border-[var(--border-strong)]"
        style={{ background: 'rgba(8, 8, 12, 0.6)' }}
      >
        {BANDS.map((band) => {
          const value = eq[band.key];
          // Map value (-12..+12) to a height percentage (0..100), centered at 0.
          const norm = (value - MIN_DB) / (MAX_DB - MIN_DB);
          const fillPct = norm * 100;
          return (
            <div key={band.key} className="flex flex-col items-center gap-1.5">
              <span className="font-mono text-[9px] uppercase text-[var(--text-secondary)] tabular-nums font-semibold">
                {value > 0 ? '+' : ''}
                {value}
              </span>
              <div className="relative h-28 w-full flex justify-center items-end">
                {/* Gradient fill bar visible behind the vertical slider */}
                <span
                  className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[6px] rounded-full pointer-events-none"
                  style={{
                    height: `${fillPct}%`,
                    background:
                      'linear-gradient(180deg, var(--accent-pink), var(--accent-purple) 60%, var(--accent-cyan))',
                    opacity: 0.85,
                    boxShadow: '0 0 8px rgba(168,85,247,0.4)',
                    transition: 'height 0.18s var(--ease)',
                  }}
                  aria-hidden="true"
                />
                <span
                  className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[6px] h-full rounded-full pointer-events-none"
                  style={{ background: 'rgba(255,255,255,0.04)' }}
                  aria-hidden="true"
                />
                <input
                  type="range"
                  min={MIN_DB}
                  max={MAX_DB}
                  step={1}
                  value={value}
                  onChange={(e) => setEQ(band.key, Number(e.target.value))}
                  className="vertical relative z-10"
                  aria-label={`${band.label} Hz EQ`}
                />
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] font-mono font-medium">
                {band.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
