/**
 * SteerChips — the bottom chip row that "steers" the DJ.
 *
 * HALFTONE_SPEC.md §4.6: "chip row for steering — 'more energy' 'less familiar'
 * 'fewer male vocals' — clicking sends a prompt to the DJ via the dj store (if
 * available) or fires a custom event."
 *
 * We don't import the DJ store directly — chips dispatch a `halftone:steer`
 * CustomEvent on `window` so a DJ store listener can pick it up without
 * coupling. Pressed chips get the accent fill; the row scrolls horizontally
 * on narrow viewports.
 */

import { STEER_CHIPS, STEER_EVENT, type SteerEventDetail } from './types';

export interface SteerChipsProps {
  /** Set of chip ids currently in the "applied" state. */
  active: Set<string>;
  /** Toggle the chip (the parent owns the set). */
  onToggle: (chipId: string) => void;
}

export function SteerChips({ active, onToggle }: SteerChipsProps) {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto pb-1"
      role="toolbar"
      aria-label="Steer the DJ"
    >
      {STEER_CHIPS.map((chip) => {
        const pressed = active.has(chip.id);
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => {
              onToggle(chip.id);
              const detail: SteerEventDetail = {
                chipId: chip.id,
                label: chip.label,
                prompt: chip.label.toLowerCase(),
              };
              window.dispatchEvent(new CustomEvent<SteerEventDetail>(STEER_EVENT, { detail }));
            }}
            aria-pressed={pressed}
            className="flex-shrink-0 transition-colors"
            style={{
              padding: '7px 14px',
              borderRadius: 999,
              border: pressed ? '1px solid var(--ht-accent)' : '1px solid var(--ht-rule-strong)',
              background: pressed ? 'var(--ht-accent)' : 'transparent',
              color: pressed ? 'var(--ht-accent-text)' : 'var(--ht-text)',
              fontFamily: 'var(--ht-font-machine)',
              fontSize: 12,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
