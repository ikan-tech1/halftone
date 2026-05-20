import { AMBIENT_TYPES, BUILTIN_PRESETS, useAmbientStore } from '@halftone/state';
import type { AmbientSoundType } from '@halftone/state';
import {
  AudioLines,
  Bug,
  CloudLightning,
  CloudRain,
  Flame,
  Power,
  RotateCcw,
  Save,
  Trash2,
  Trees,
  Waves,
  Wind,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { SidePanel } from '../shared/SidePanel';

interface SoundDef {
  type: AmbientSoundType;
  label: string;
  description: string;
  icon: ReactNode;
  color: string;
}

const SOUNDS: SoundDef[] = [
  {
    type: 'rain',
    label: 'Rain',
    description: 'Steady downpour on the window.',
    icon: <CloudRain size={14} />,
    color: '#3b82f6',
  },
  {
    type: 'thunder',
    label: 'Thunder',
    description: 'Distant rumbling sub-bass.',
    icon: <CloudLightning size={14} />,
    color: '#6366f1',
  },
  {
    type: 'ocean',
    label: 'Ocean',
    description: 'Slow waves rolling onto shore.',
    icon: <Waves size={14} />,
    color: '#06b6d4',
  },
  {
    type: 'wind',
    label: 'Wind',
    description: 'Gusts sweeping through trees.',
    icon: <Wind size={14} />,
    color: '#9ca3af',
  },
  {
    type: 'fire',
    label: 'Fireplace',
    description: 'Crackling embers in a hearth.',
    icon: <Flame size={14} />,
    color: '#f97316',
  },
  {
    type: 'forest',
    label: 'Forest',
    description: 'Leaves rustling in the canopy.',
    icon: <Trees size={14} />,
    color: '#22c55e',
  },
  {
    type: 'crickets',
    label: 'Crickets',
    description: 'Rhythmic chirps after dark.',
    icon: <Bug size={14} />,
    color: '#a3e635',
  },
  {
    type: 'white',
    label: 'White noise',
    description: 'Even hiss across the spectrum.',
    icon: <AudioLines size={14} />,
    color: '#cbd5f5',
  },
  {
    type: 'pink',
    label: 'Pink noise',
    description: 'Warmer, equal-energy per octave.',
    icon: <AudioLines size={14} />,
    color: '#f472b6',
  },
  {
    type: 'brown',
    label: 'Brown noise',
    description: 'Deep, low rumbling for sleep.',
    icon: <AudioLines size={14} />,
    color: '#b45309',
  },
];

export function AmbientMixer() {
  const enabled = useAmbientStore((s) => s.enabled);
  const volumes = useAmbientStore((s) => s.volumes);
  const masterVolume = useAmbientStore((s) => s.masterVolume);
  const customPresets = useAmbientStore((s) => s.customPresets);
  const activePresetId = useAmbientStore((s) => s.activePresetId);
  const setEnabled = useAmbientStore((s) => s.setEnabled);
  const setVolume = useAmbientStore((s) => s.setVolume);
  const setMasterVolume = useAmbientStore((s) => s.setMasterVolume);
  const resetVolumes = useAmbientStore((s) => s.resetVolumes);
  const applyPreset = useAmbientStore((s) => s.applyPreset);
  const saveCustomPreset = useAmbientStore((s) => s.saveCustomPreset);
  const deleteCustomPreset = useAmbientStore((s) => s.deleteCustomPreset);
  const [newPresetName, setNewPresetName] = useState<string>('');

  const activeCount = AMBIENT_TYPES.filter((t) => (volumes[t] ?? 0) > 0.01).length;

  const handleSavePreset = (): void => {
    const name = newPresetName.trim();
    if (!name) return;
    saveCustomPreset(name);
    setNewPresetName('');
  };

  return (
    <SidePanel
      id="ambient"
      title="Ambient mixer"
      subtitle={
        enabled
          ? `${activeCount} layer${activeCount === 1 ? '' : 's'} active`
          : 'Procedural sleep sounds'
      }
      width="440px"
    >
      <div className="px-5 py-5 flex flex-col gap-6">
        <section
          aria-label="Master controls"
          className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Ambient layer
              </p>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                Plays underneath whatever station is on.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => setEnabled(!enabled)}
              className={cn(
                'relative w-11 h-6 rounded-full transition-colors',
                enabled ? 'bg-[var(--accent-purple)]' : 'bg-[var(--bg-surface-hover)]',
              )}
            >
              <span
                className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform flex items-center justify-center"
                style={{ transform: enabled ? 'translateX(20px)' : 'translateX(0)' }}
              >
                <Power size={9} className="text-[var(--bg-primary)]" />
              </span>
            </button>
          </div>
          <label className="text-xs text-[var(--text-secondary)] flex items-center justify-between mb-1">
            <span>Master volume</span>
            <span className="font-mono text-[10px] text-[var(--text-tertiary)] tabular-nums">
              {Math.round(masterVolume * 100)}%
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={masterVolume}
            onChange={(e) => setMasterVolume(Number(e.target.value))}
            disabled={!enabled}
            className="w-full"
            aria-label="Ambient master volume"
          />
        </section>

        <section aria-label="Presets">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3">
            Presets
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            {[...BUILTIN_PRESETS, ...customPresets].map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    'relative flex items-center gap-2 px-3 py-2 rounded-[var(--radius)] border text-left transition-all',
                    isActive
                      ? 'border-[var(--accent-purple)] bg-[var(--bg-surface-hover)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--border-hover)]',
                  )}
                  aria-pressed={isActive}
                >
                  <span className="text-base" aria-hidden="true">
                    {preset.icon}
                  </span>
                  <span className="font-display text-[11px] font-semibold text-[var(--text-primary)] truncate flex-1">
                    {preset.name}
                  </span>
                  {!preset.isBuiltin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCustomPreset(preset.id);
                      }}
                      aria-label={`Delete preset ${preset.name}`}
                      className="p-0.5 rounded text-[var(--text-tertiary)] hover:text-[var(--accent-red)]"
                    >
                      <Trash2 size={10} />
                    </button>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Save current mix as…"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSavePreset();
              }}
              disabled={activeCount === 0}
              className="flex-1 px-3 py-1.5 rounded-[var(--radius)] bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--border-hover)]"
              aria-label="New preset name"
            />
            <button
              type="button"
              onClick={handleSavePreset}
              disabled={!newPresetName.trim() || activeCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius)] text-[11px] font-medium text-white transition-opacity disabled:opacity-40"
              style={{ background: 'var(--gradient-primary)' }}
            >
              <Save size={11} />
              Save
            </button>
          </div>
        </section>

        <section aria-label="Ambient sounds">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)]">
              Layers
            </h3>
            <button
              type="button"
              onClick={resetVolumes}
              className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-colors"
              aria-label="Reset all layer volumes"
            >
              <RotateCcw size={10} />
              Reset
            </button>
          </div>
          <ul className="flex flex-col gap-2">
            {SOUNDS.map((sound) => {
              const value = volumes[sound.type] ?? 0;
              const active = value > 0.01;
              return (
                <li
                  key={sound.type}
                  className={cn(
                    'rounded-[var(--radius)] border p-3 transition-colors',
                    active && enabled
                      ? 'border-[var(--border-hover)] bg-[var(--bg-surface)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)]/60',
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                        style={{ background: `${sound.color}22`, color: sound.color }}
                        aria-hidden="true"
                      >
                        {sound.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {sound.label}
                        </p>
                        <p className="text-[10px] text-[var(--text-tertiary)] truncate">
                          {sound.description}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)] tabular-nums shrink-0">
                      {Math.round(value * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={value}
                    onChange={(e) => setVolume(sound.type, Number(e.target.value))}
                    disabled={!enabled}
                    className="w-full"
                    aria-label={`${sound.label} volume`}
                    style={active && enabled ? { accentColor: sound.color } : undefined}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </SidePanel>
  );
}
