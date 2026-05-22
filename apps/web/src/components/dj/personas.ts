/**
 * DJ persona catalog — Wave C7
 *
 * Three personas the user can swap between on the /dj surface. Each persona
 * is a SYSTEM-PROMPT swap server-side (chat.ts already accepts `persona` on
 * the request body) PLUS a small TTS rate/pitch override so each voice
 * actually sounds different through the browser's SpeechSynthesis.
 *
 * Brand:
 *   - The DJ        — Risograph Orange (#FF4D2E)
 *   - The Critic    — Hot Coral        (#FF5B5B)
 *   - The Historian — Ochre            (#E2A93B)
 *
 * Persona id is also used as the localStorage key suffix for the user's
 * pinned persona across sessions: `halftone:dj:active-persona`.
 *
 * Premium upgrade path: ElevenLabs voice ids are documented but NOT used at
 * this tier — they live behind a future PREMIUM flag (HALFTONE_SPEC.md §K1).
 */

export type PersonaId = 'default' | 'critic' | 'historian';

export interface DJPersona {
  id: PersonaId;
  /** Editorial display name — italic. */
  name: string;
  /** Mono caption above the name on the card. */
  kicker: string;
  /** Short body line beneath the name. */
  tagline: string;
  /** Compact label for inline chips (mono uppercase). */
  shortLabel: string;
  /** Brand color (hex) used as the active tint. */
  tint: string;
  /**
   * Browser TTS overrides — picks up where utils/dj-tts.ts defaults leave off.
   * The DJ is 0.95/0.88 (default). The Critic is sharper + slightly faster.
   * The Historian is slower + warmer (lower pitch).
   */
  tts: { rate: number; pitch: number };
  /**
   * ElevenLabs voice id — documented for the future PREMIUM tier. Not used
   * at the current free tier. Keep these as comments — never auto-pick.
   */
  elevenlabsVoiceId?: string;
}

export const PERSONAS: readonly DJPersona[] = [
  {
    id: 'default',
    name: 'The DJ',
    kicker: 'House voice',
    tagline: "Music-nerd friend with the world's best taste.",
    shortLabel: 'The DJ',
    tint: '#FF4D2E', // Risograph Orange — matches packages/ui/tokens
    tts: { rate: 0.95, pitch: 0.88 },
    // elevenlabsVoiceId: 'EXAVITQu4vr4xnSDxMaL', // PREMIUM only
  },
  {
    id: 'critic',
    name: 'The Critic',
    kicker: 'Acerbic',
    tagline: 'Opinionated, sharp, allergic to received wisdom.',
    shortLabel: 'The Critic',
    tint: '#FF5B5B', // Hot Coral
    tts: { rate: 1.05, pitch: 0.95 },
    // elevenlabsVoiceId: 'pNInz6obpgDQGcFmaJgB', // PREMIUM only
  },
  {
    id: 'historian',
    name: 'The Historian',
    kicker: 'Deep context',
    tagline: 'Plays the lineage — eras, scenes, who begat whom.',
    shortLabel: 'The Historian',
    tint: '#E2A93B', // Ochre
    tts: { rate: 0.88, pitch: 0.82 },
    // elevenlabsVoiceId: 'TxGEqnHWrfWFTfGW9XjX', // PREMIUM only
  },
] as const;

export const DEFAULT_PERSONA: PersonaId = 'default';

export const PERSONA_STORAGE_KEY = 'halftone:dj:active-persona' as const;

export function getPersona(id: string | null | undefined): DJPersona {
  if (!id) return PERSONAS[0];
  const found = PERSONAS.find((p) => p.id === id);
  return found ?? PERSONAS[0];
}

/**
 * Read the user's persisted persona from localStorage. Safe to call on the
 * server / in tests — returns the default if storage is unavailable.
 */
export function readPersistedPersona(): PersonaId {
  if (typeof window === 'undefined') return DEFAULT_PERSONA;
  try {
    const raw = window.localStorage.getItem(PERSONA_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONA;
    const found = PERSONAS.find((p) => p.id === raw);
    return found?.id ?? DEFAULT_PERSONA;
  } catch {
    return DEFAULT_PERSONA;
  }
}

export function writePersistedPersona(id: PersonaId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PERSONA_STORAGE_KEY, id);
  } catch {
    // ignore — quota errors etc.
  }
}
