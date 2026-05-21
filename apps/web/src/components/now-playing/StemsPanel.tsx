/**
 * StemsPanel — four stem mixers (drums / bass / vocals / other).
 *
 * HALFTONE_SPEC.md §4.6: "Stems panel (if track.source === 'local' AND FFT
 * available): 4 stem mixers — visualizer-style sliders. Or graceful 'Stems
 * require local audio' if not applicable."
 *
 * Stems aren't pre-computed yet (HALFTONE-TEAM-3 ingest pipeline is deferred
 * per HALFTONE_SPEC.md §5.D14). When stems aren't available we render the
 * sliders as a *preview* — visible, labeled, and disabled with a single mono
 * caption explaining the gate. The sliders are inert; the visual stays.
 */

import { CassetteTape, Drum, Music, Volume2 } from 'lucide-react';
import { useState } from 'react';

interface StemConfig {
  id: 'drums' | 'bass' | 'vocals' | 'other';
  label: string;
  Icon: typeof Drum;
  color: string;
}

const STEMS: StemConfig[] = [
  { id: 'drums', label: 'Drums', Icon: Drum, color: 'var(--ht-risograph-orange)' },
  { id: 'bass', label: 'Bass', Icon: Volume2, color: 'var(--ht-cobalt)' },
  { id: 'vocals', label: 'Vocals', Icon: Music, color: 'var(--ht-hot-coral)' },
  { id: 'other', label: 'Other', Icon: CassetteTape, color: 'var(--ht-ochre)' },
];

export interface StemsPanelProps {
  /** True when the current track can be stem-separated. */
  available: boolean;
}

export function StemsPanel({ available }: StemsPanelProps) {
  const [levels, setLevels] = useState<Record<string, number>>({
    drums: 100,
    bass: 100,
    vocals: 100,
    other: 100,
  });

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-baseline justify-between mb-4 flex-shrink-0">
        <h3
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontSize: 22,
            color: 'var(--ht-text)',
            fontWeight: 500,
          }}
        >
          Stems
        </h3>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--ht-caption)',
          }}
        >
          {available ? 'Live' : 'Preview'}
        </span>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-5">
        {STEMS.map((stem) => {
          const value = levels[stem.id] ?? 100;
          return (
            <div key={stem.id}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 4,
                      background: stem.color,
                      color: 'var(--ht-paper)',
                    }}
                    aria-hidden="true"
                  >
                    <stem.Icon size={14} />
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--ht-font-display)',
                      fontStyle: 'italic',
                      fontSize: 18,
                      color: 'var(--ht-text)',
                    }}
                  >
                    {stem.label}
                  </span>
                </div>
                <span
                  className="tabular-nums"
                  style={{
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 11,
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {value}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={value}
                disabled={!available}
                onChange={(e) =>
                  setLevels((prev) => ({ ...prev, [stem.id]: Number(e.target.value) }))
                }
                aria-label={`${stem.label} level`}
                className="w-full"
                style={{
                  accentColor: stem.color,
                  opacity: available ? 1 : 0.5,
                }}
              />
            </div>
          );
        })}
      </div>
      {!available && (
        <p
          className="mt-4 flex-shrink-0"
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          Stems require a local file. Drop a FLAC or WAV into the library to unlock.
        </p>
      )}
    </div>
  );
}
