/**
 * DJ TTS — browser SpeechSynthesis helper
 *
 * Default TTS provider for the DJ is the browser's built-in SpeechSynthesis
 * API — zero credentials required. ElevenLabs becomes an optional quality
 * upgrade when a key is present server-side.
 *
 * Behaviour:
 * - Respects `prefers-reduced-motion`: if the user prefers reduced motion,
 *   speech is still allowed (motion and audio are separate concerns), but
 *   callers gate on their own "DJ voice" toggle.
 * - Silently no-ops if SpeechSynthesis is absent (very rare in 2026, but
 *   Firefox mobile sometimes lacks it on older OS versions).
 * - Voice selection: prefers low-pitched warm English voices (Daniel, Karen,
 *   Alex, Rishi) over the shriller defaults. Falls back to the first English
 *   voice, then the browser default.
 */

export type DJTTSProvider = 'browser' | 'elevenlabs' | 'openai' | 'off';

export interface SpeakDJOptions {
  /** Override the auto-selected voice. */
  voice?: SpeechSynthesisVoice;
  /** Speech rate (0.1–10). Default 0.95 — slightly slower than normal for a
   *  warm, considered delivery. */
  rate?: number;
  /** Pitch (0–2). Default 0.88 — below centre for a warmer tone. */
  pitch?: number;
}

/** Warm, low-pitched English voice names — checked in preference order. */
const PREFERRED_VOICE_NAMES = [
  'Daniel', // macOS/iOS UK English — very warm
  'Karen', // macOS/iOS Australian — warm
  'Rishi', // macOS Indian — rich
  'Moira', // macOS Irish — warm
  'Alex', // macOS US — the classic deep voice
  'Aaron', // macOS/iOS US
  'Gordon', // macOS UK
  'Arthur', // macOS UK
  'Reed', // macOS US
  'Evan', // macOS US
];

/** Cache the selected voice across calls — voice list is stable per session. */
let _cachedVoice: SpeechSynthesisVoice | null | undefined = undefined;

/**
 * Pick the warmest available English voice.
 *
 * Returns null if no voices are available yet (async voice list not loaded) —
 * the caller falls through to the browser default, which is still fine.
 */
export function selectDJVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;

  if (_cachedVoice !== undefined) return _cachedVoice;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    // Voice list not loaded yet — return null, caller uses default
    return null;
  }

  // Try each preferred name against available voices
  for (const name of PREFERRED_VOICE_NAMES) {
    const match = voices.find((v) => v.name.startsWith(name) && v.lang.startsWith('en'));
    if (match) {
      _cachedVoice = match;
      return match;
    }
  }

  // Fall back to first English voice
  const englishVoice = voices.find((v) => v.lang.startsWith('en'));
  _cachedVoice = englishVoice ?? null;
  return _cachedVoice;
}

/**
 * Reset the cached voice. Call this if the voice list changes (rare, but the
 * `voiceschanged` event fires when voices load asynchronously).
 */
export function resetDJVoiceCache(): void {
  _cachedVoice = undefined;
}

/**
 * Speak a DJ message via the browser's SpeechSynthesis API.
 *
 * - Cancels any in-progress utterance before speaking the new one, so
 *   rapid DJ responses don't queue up and sound like an avalanche.
 * - Returns immediately (non-blocking).
 * - Safe to call when SpeechSynthesis is unsupported — silently no-ops.
 */
export function speakDJ(text: string, opts?: SpeakDJOptions): void {
  if (!('speechSynthesis' in window)) return;

  const trimmed = text.trim();
  if (!trimmed) return;

  // Cancel any previous utterance to avoid queue buildup
  window.speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(trimmed);
  u.rate = opts?.rate ?? 0.95;
  u.pitch = opts?.pitch ?? 0.88;

  const voice = opts?.voice ?? selectDJVoice();
  if (voice) u.voice = voice;

  window.speechSynthesis.speak(u);
}

/**
 * Stop any in-progress DJ speech immediately.
 */
export function stopDJSpeech(): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}

/**
 * Returns true if the browser supports SpeechSynthesis.
 */
export function isBrowserTTSSupported(): boolean {
  return 'speechSynthesis' in window;
}
