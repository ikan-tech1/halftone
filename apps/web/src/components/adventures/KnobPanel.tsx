/**
 * KnobPanel — the three knobs that shape the trip.
 *
 * Spec §4.8:
 *   - Tracks count slider (5-30, default 12) with Risograph Orange thumb
 *   - Tempo arc chips: STEADY / BUILD / COOL
 *   - Familiarity chips: FAMILIAR / MIXED / WEIRD
 *
 * Knob labels are mono uppercase 11px. Selected chip carries the Risograph
 * Orange underline + filled background per spec.
 */

import type { Familiarity, TempoArc } from './storage';

interface KnobPanelProps {
  count: number;
  tempo: TempoArc;
  familiarity: Familiarity;
  onCountChange: (n: number) => void;
  onTempoChange: (t: TempoArc) => void;
  onFamiliarityChange: (f: Familiarity) => void;
}

const TEMPO_OPTIONS: { value: TempoArc; label: string; caption: string }[] = [
  { value: 'steady', label: 'Steady', caption: 'Sit at one tempo' },
  { value: 'build', label: 'Build', caption: 'Climb the BPM ladder' },
  { value: 'cool', label: 'Cool', caption: 'Wind down toward calm' },
];

const FAMILIARITY_OPTIONS: { value: Familiarity; label: string; caption: string }[] = [
  { value: 'familiar', label: 'Familiar', caption: 'Stay in your wheelhouse' },
  { value: 'mixed', label: 'Mixed', caption: 'A few left turns' },
  { value: 'weird', label: 'Weird', caption: 'Off the beaten path' },
];

export function KnobPanel({
  count,
  tempo,
  familiarity,
  onCountChange,
  onTempoChange,
  onFamiliarityChange,
}: KnobPanelProps) {
  return (
    <div className="space-y-7">
      <CountKnob count={count} onChange={onCountChange} />
      <ChipKnob
        label="Tempo arc"
        options={TEMPO_OPTIONS}
        value={tempo}
        onChange={onTempoChange}
        groupLabel="Adventure tempo arc"
      />
      <ChipKnob
        label="Familiarity"
        options={FAMILIARITY_OPTIONS}
        value={familiarity}
        onChange={onFamiliarityChange}
        groupLabel="Adventure familiarity dial"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Count slider
// ---------------------------------------------------------------------------

function CountKnob({ count, onChange }: { count: number; onChange: (n: number) => void }) {
  const min = 5;
  const max = 30;
  const pct = ((count - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <KnobLabel>Tracks</KnobLabel>
        <span
          aria-live="polite"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '12px',
            letterSpacing: '0.04em',
            color: 'var(--ht-text)',
          }}
        >
          {count} tracks
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          value={count}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`Number of tracks in the adventure: ${count}`}
          className="ht-adv-slider w-full"
          style={
            {
              ['--ht-adv-fill' as string]: `${pct}%`,
            } as React.CSSProperties
          }
        />
      </div>
      <div className="flex justify-between mt-1">
        <Hint>5 -- tight</Hint>
        <Hint>30 -- album-length</Hint>
      </div>

      {/* Scoped slider styles. Keep inline so the route stays self-contained
          and the brand thumb (Risograph Orange) doesn't leak. */}
      <style>{ADV_SLIDER_CSS}</style>
    </div>
  );
}

const ADV_SLIDER_CSS = `
.ht-adv-slider {
  appearance: none;
  -webkit-appearance: none;
  height: 28px;
  background: transparent;
  cursor: pointer;
  display: block;
}
.ht-adv-slider:focus { outline: none; }
.ht-adv-slider::-webkit-slider-runnable-track {
  height: 4px;
  background: linear-gradient(
    to right,
    var(--ht-ink) 0%,
    var(--ht-ink) var(--ht-adv-fill, 0%),
    var(--ht-rule) var(--ht-adv-fill, 0%),
    var(--ht-rule) 100%
  );
  border-radius: 0;
}
.ht-adv-slider::-moz-range-track {
  height: 4px;
  background: var(--ht-rule);
  border-radius: 0;
}
.ht-adv-slider::-moz-range-progress {
  height: 4px;
  background: var(--ht-ink);
  border-radius: 0;
}
.ht-adv-slider::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -7px;
  border-radius: 0;
  background: var(--ht-risograph-orange);
  border: 2px solid var(--ht-ink);
  cursor: grab;
  transition: transform 120ms var(--ht-ease-poster);
}
.ht-adv-slider::-webkit-slider-thumb:hover { transform: scale(1.12); }
.ht-adv-slider::-webkit-slider-thumb:active { cursor: grabbing; transform: scale(1.08); }
.ht-adv-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 0;
  background: var(--ht-risograph-orange);
  border: 2px solid var(--ht-ink);
  cursor: grab;
  transition: transform 120ms var(--ht-ease-poster);
}
.ht-adv-slider::-moz-range-thumb:hover { transform: scale(1.12); }
.ht-adv-slider:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px var(--ht-cobalt);
}
.ht-adv-slider:focus-visible::-moz-range-thumb {
  box-shadow: 0 0 0 3px var(--ht-cobalt);
}
`;

// ---------------------------------------------------------------------------
// Chip knob (tempo / familiarity)
// ---------------------------------------------------------------------------

interface ChipKnobProps<T extends string> {
  label: string;
  options: { value: T; label: string; caption: string }[];
  value: T;
  onChange: (v: T) => void;
  groupLabel: string;
}

function ChipKnob<T extends string>({
  label,
  options,
  value,
  onChange,
  groupLabel,
}: ChipKnobProps<T>) {
  const active = options.find((o) => o.value === value);
  return (
    <fieldset>
      <legend className="flex items-baseline justify-between mb-2 w-full">
        <KnobLabel>{label}</KnobLabel>
        <span
          aria-hidden="true"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: '10px',
            letterSpacing: '0.04em',
            color: 'var(--ht-text-muted)',
          }}
        >
          {active?.caption}
        </span>
      </legend>
      <div role="radiogroup" aria-label={groupLabel} className="grid grid-cols-3 gap-2">
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt.value)}
              className="relative py-2.5 transition-colors"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: '11px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                background: selected ? 'var(--ht-risograph-orange)' : 'transparent',
                color: selected ? 'var(--ht-paper)' : 'var(--ht-text)',
                border: selected
                  ? '1px solid var(--ht-risograph-orange)'
                  : '1px solid var(--ht-ink)',
                fontWeight: selected ? 600 : 400,
              }}
            >
              {opt.label}
              {selected && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 block"
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: 'var(--ht-paper)',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

function KnobLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: '11px',
        letterSpacing: '0.08em',
        color: 'var(--ht-text-muted)',
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: '10px',
        letterSpacing: '0.04em',
        color: 'var(--ht-text-muted)',
      }}
    >
      {children}
    </span>
  );
}
