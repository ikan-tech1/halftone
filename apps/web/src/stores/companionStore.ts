/**
 * companionStore — "Peek from the booth" — Wave C8
 *
 * Quiet listener state. Lives on the /dj surface as a sidebar card that
 * occasionally surfaces a single editorial recommendation based on the user's
 * recent listening. The user can dismiss; we then go silent for 30 minutes.
 *
 * Frequency settings (HALFTONE_SPEC.md §5.D — "Companion frequency"):
 *   - quiet      — checks every 6 tracks
 *   - occasional — checks every 3 tracks (default)
 *   - chatty     — checks every 2 tracks
 *
 * State machine:
 *   idle        — no card surfaced yet, waiting for tick threshold
 *   loading     — /api/companion in-flight
 *   silent      — server said {kind:'silent'} this round
 *   card        — server returned {kind:'card', ...}; rendered in sidebar
 *   dismissed   — user clicked dismiss; mute for DISMISS_QUIET_MS
 *
 * Persistence: frequency + lastDismissedAt are persisted to localStorage
 * (so the user's preference and the 30-min quiet window survive reloads).
 * The actual card payload is NOT persisted — feels wrong to revive a stale
 * suggestion from yesterday.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CompanionFrequency = 'quiet' | 'occasional' | 'chatty';

export interface CompanionSuggestion {
  title: string;
  artist: string;
  year: number | null;
  /** Query the catalog can resolve to a playable Track. */
  searchQuery: string;
}

export interface CompanionCard {
  id: string;
  /** Editorial single line — what the companion noticed. */
  tagline: string;
  /** The body — 1-2 sentences with specific names. */
  body: string;
  /** The single track suggestion. */
  suggestion: CompanionSuggestion;
  /** When the card arrived (epoch ms). */
  receivedAt: number;
}

export type CompanionStatus = 'idle' | 'loading' | 'silent' | 'card' | 'dismissed';

interface CompanionState {
  status: CompanionStatus;
  /** The currently displayed card, if any. */
  card: CompanionCard | null;
  /** Frequency setting — persisted. */
  frequency: CompanionFrequency;
  /** Epoch ms when the user last dismissed — persisted. */
  lastDismissedAt: number;
  /** Epoch ms when we last asked /api/companion (any response). */
  lastAskedAt: number;
  /** Whether the panel is collapsed (user clicked the chevron, not dismissed). */
  collapsed: boolean;
  /** Whether the companion is enabled at all for this session. */
  enabledForSession: boolean;

  setStatus: (status: CompanionStatus) => void;
  setCard: (card: CompanionCard | null) => void;
  setFrequency: (f: CompanionFrequency) => void;
  dismiss: () => void;
  setCollapsed: (c: boolean) => void;
  disableForSession: () => void;
  setLastAskedAt: (ms: number) => void;
  /** Reset the 30-min quiet window — exposed for tests + a future "talk to me" CTA. */
  clearDismissal: () => void;
}

interface PersistedCompanionState {
  frequency: CompanionFrequency;
  lastDismissedAt: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Quiet window after dismissal — 30 minutes per spec. */
export const DISMISS_QUIET_MS = 30 * 60 * 1000;

/**
 * How many freshly-played tracks should accumulate before we ask the
 * companion again, by frequency. Returned in TRACK COUNT — the caller
 * decides how to compare against an actual play counter.
 */
export const FREQUENCY_INTERVALS: Record<CompanionFrequency, number> = {
  quiet: 6,
  occasional: 3,
  chatty: 2,
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useCompanionStore = create<CompanionState>()(
  persist(
    (set) => ({
      status: 'idle',
      card: null,
      frequency: 'occasional',
      lastDismissedAt: 0,
      lastAskedAt: 0,
      collapsed: false,
      enabledForSession: true,

      setStatus: (status) => set({ status }),
      setCard: (card) => set({ card, status: card ? 'card' : 'silent' }),
      setFrequency: (frequency) => set({ frequency }),
      dismiss: () =>
        set({
          status: 'dismissed',
          card: null,
          lastDismissedAt: Date.now(),
        }),
      setCollapsed: (collapsed) => set({ collapsed }),
      disableForSession: () =>
        set({
          enabledForSession: false,
          card: null,
          status: 'dismissed',
        }),
      setLastAskedAt: (ms) => set({ lastAskedAt: ms }),
      clearDismissal: () => set({ lastDismissedAt: 0 }),
    }),
    {
      name: 'halftone-companion',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedCompanionState => ({
        frequency: state.frequency,
        lastDismissedAt: state.lastDismissedAt,
      }),
    },
  ),
);

// ---------------------------------------------------------------------------
// Selectors / helpers — pure functions, not selectors-with-hooks so they
// can be called from imperative effects without a render.
// ---------------------------------------------------------------------------

/** True if the companion is currently inside the 30-minute quiet window. */
export function isInQuietWindow(lastDismissedAt: number, now = Date.now()): boolean {
  if (lastDismissedAt <= 0) return false;
  return now - lastDismissedAt < DISMISS_QUIET_MS;
}

/** Minutes left in the quiet window. Returns 0 if not in it. */
export function quietWindowRemainingMin(lastDismissedAt: number, now = Date.now()): number {
  if (!isInQuietWindow(lastDismissedAt, now)) return 0;
  const elapsed = now - lastDismissedAt;
  return Math.ceil((DISMISS_QUIET_MS - elapsed) / 60000);
}
