/**
 * Shared types for the Now Playing surface (HALFTONE_SPEC.md §4.6).
 *
 * The PanelId enum drives the right-rail panel switcher. Keep this in lock-step
 * with PanelDock and the chip button list.
 */

export type PanelId = 'lyrics' | 'queue' | 'why' | 'stems' | 'about';

export interface SteerChip {
  id: string;
  label: string;
}

export const STEER_CHIPS: SteerChip[] = [
  { id: 'energy', label: 'More energy' },
  { id: 'familiar', label: 'Less familiar' },
  { id: 'male-vocals', label: 'Fewer male vocals' },
  { id: '90s', label: 'More 90s' },
  { id: 'instrumental', label: 'Instrumental only' },
];

/**
 * Custom event the chip row fires when a steer is applied. Consumed by the DJ
 * store (if mounted) or any other listener. Per HALFTONE_SPEC.md §4.6 — chips
 * "send a prompt to the DJ via the dj store (if available) or fires a custom
 * event."
 */
export const STEER_EVENT = 'halftone:steer' as const;

export interface SteerEventDetail {
  chipId: string;
  label: string;
  prompt: string;
}
