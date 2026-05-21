/**
 * Settings › The DJ — /settings/dj
 *
 * DJ persona, recommendation transparency, taste-vector reset.
 *
 * Renamed from `/settings/ai` because, per VISION design ethos #3, we never
 * ship a screen whose title is "AI." The model picker stays — it's a
 * settings-level admission only — but the user-facing surface is the DJ.
 *
 * Voice section: default is browser SpeechSynthesis (free, zero credentials).
 * ElevenLabs is a premium opt-in that requires a server-side API key.
 */

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { isBrowserTTSSupported, resetDJVoiceCache } from '../../utils/dj-tts';
import type { DJTTSProvider } from '../../utils/dj-tts';

const DJ_LABEL = 'Sonnet 4.6';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = `dj-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid var(--ht-rule)' }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <label
          htmlFor={id}
          className="block font-medium text-[var(--ht-text)] cursor-pointer"
          style={{ fontFamily: 'var(--ht-font-body)', fontSize: 'var(--ht-size-body-sm)' }}
        >
          {label}
        </label>
        {description && (
          <p
            className="text-[var(--ht-text-muted)] mt-0.5"
            style={{ fontFamily: 'var(--ht-font-body)', fontSize: 'var(--ht-size-caption)' }}
          >
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex-shrink-0 relative w-10 h-5 transition-colors"
        style={{ background: checked ? 'var(--ht-ink)' : 'var(--ht-rule-strong)' }}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 h-4 w-4 transition-transform"
          style={{
            background: 'var(--ht-paper)',
            transform: checked ? 'translateX(20px)' : 'translateX(2px)',
          }}
        />
      </button>
    </div>
  );
}

const DJ_PERSONAS = [
  { id: 'default', label: 'Halftone', description: 'Curious, editorial, honest about taste.' },
  { id: 'chill', label: 'Late Night', description: 'Mellow and reflective. Minimal commentary.' },
  { id: 'hype', label: 'Party', description: 'Energetic, fast, lots of transitions.' },
  { id: 'critic', label: 'Critic', description: 'Opinionated, contextual, music-nerd.' },
];

/** DJ voice provider options shown in Settings. */
const DJ_VOICE_OPTIONS: Array<{
  id: DJTTSProvider;
  label: string;
  description: string;
}> = [
  {
    id: 'browser',
    label: 'Browser (free)',
    description: "Uses your device's built-in voice. No account or API key needed.",
  },
  {
    id: 'elevenlabs',
    label: 'ElevenLabs (premium)',
    description:
      'High-quality, expressive voice. Requires an ElevenLabs API key set on the server.',
  },
  {
    id: 'off',
    label: 'Off',
    description: 'DJ text only — no voice narration.',
  },
];

export default function DJSettingsRoute() {
  const [selectedPersona, setSelectedPersona] = useState('default');
  const [djEnabled, setDjEnabled] = useState(true);
  const [explainRecs, setExplainRecs] = useState(true);
  const [useListeningHistory, setUseListeningHistory] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [djVoiceProvider, setDjVoiceProvider] = useState<DJTTSProvider>('browser');
  const [browserTTSSupported, setBrowserTTSSupported] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Check browser TTS support on mount (SSR-safe)
  useEffect(() => {
    setBrowserTTSSupported(isBrowserTTSSupported());
    // Subscribe to the voiceschanged event so our voice cache stays fresh
    if ('speechSynthesis' in window) {
      const handler = () => resetDJVoiceCache();
      window.speechSynthesis.addEventListener('voiceschanged', handler);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', handler);
    }
  }, []);

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div className="flex items-baseline gap-2 mb-1">
          <h2
            className="font-display italic text-[var(--ht-text)]"
            style={{ fontSize: 'var(--ht-size-subhero)', letterSpacing: '-0.02em' }}
          >
            The DJ
          </h2>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'var(--ht-size-micro)',
              background: 'var(--ht-ink)',
              color: 'var(--ht-paper)',
              letterSpacing: '0.08em',
            }}
          >
            {DJ_LABEL}
          </span>
        </div>
        <p
          className="text-[var(--ht-text-muted)] mb-6"
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 'var(--ht-size-caption)',
            lineHeight: '1.5',
          }}
        >
          How the DJ picks, narrates, and explains the music it sends you.
        </p>

        {/* DJ toggle */}
        <ToggleRow
          label="DJ"
          description="The DJ picks the music, talks between tracks, and takes steering requests."
          checked={djEnabled}
          onChange={setDjEnabled}
        />

        {/* Persona */}
        {djEnabled && (
          <section aria-label="DJ persona" className="mt-6 mb-6">
            <h3
              className="font-semibold text-[var(--ht-text-muted)] mb-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 'var(--ht-size-micro)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              DJ Persona
            </h3>
            <div className="space-y-0">
              {DJ_PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersona(persona.id)}
                  className="w-full flex items-start gap-3 py-3 text-left hover:bg-[var(--ht-surface-sunk)] transition-colors"
                  style={{ borderBottom: '1px solid var(--ht-rule)' }}
                  aria-pressed={selectedPersona === persona.id}
                >
                  <div
                    className="mt-0.5 w-4 h-4 flex-shrink-0 flex items-center justify-center"
                    style={{
                      border: `2px solid ${selectedPersona === persona.id ? 'var(--ht-ink)' : 'var(--ht-rule-strong)'}`,
                      background: selectedPersona === persona.id ? 'var(--ht-ink)' : 'transparent',
                    }}
                  >
                    {selectedPersona === persona.id && (
                      <div className="w-2 h-2" style={{ background: 'var(--ht-paper)' }} />
                    )}
                  </div>
                  <div>
                    <p
                      className="font-medium text-[var(--ht-text)]"
                      style={{
                        fontFamily: 'var(--ht-font-body)',
                        fontSize: 'var(--ht-size-body-sm)',
                      }}
                    >
                      {persona.label}
                    </p>
                    <p
                      className="text-[var(--ht-text-muted)] mt-0.5"
                      style={{
                        fontFamily: 'var(--ht-font-body)',
                        fontSize: 'var(--ht-size-caption)',
                      }}
                    >
                      {persona.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Recommendations */}
        <section aria-label="Recommendation settings">
          <h3
            className="font-semibold text-[var(--ht-text-muted)] mb-1"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'var(--ht-size-micro)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Recommendations
          </h3>

          <ToggleRow
            label="Explain recommendations"
            description="Show 'Why am I hearing this?' on every track."
            checked={explainRecs}
            onChange={setExplainRecs}
          />

          <ToggleRow
            label="Use listening history"
            description="Improve suggestions based on what you play and skip."
            checked={useListeningHistory}
            onChange={setUseListeningHistory}
          />

          <ToggleRow
            label="Voice steering"
            description='Say "more like this" or "skip the slow ones." Microphone required.'
            checked={voiceEnabled}
            onChange={setVoiceEnabled}
          />
        </section>

        {/* DJ Voice provider */}
        {djEnabled && (
          <section aria-label="DJ voice" className="mt-6 mb-6">
            <h3
              className="font-semibold text-[var(--ht-text-muted)] mb-3"
              style={{
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 'var(--ht-size-micro)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              DJ Voice
            </h3>
            <div className="space-y-0">
              {DJ_VOICE_OPTIONS.map((option) => {
                const unavailable = option.id === 'browser' && !browserTTSSupported;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={unavailable}
                    onClick={() => setDjVoiceProvider(option.id)}
                    className="w-full flex items-start gap-3 py-3 text-left hover:bg-[var(--ht-surface-sunk)] transition-colors disabled:opacity-40"
                    style={{ borderBottom: '1px solid var(--ht-rule)' }}
                    aria-pressed={djVoiceProvider === option.id}
                  >
                    <div
                      className="mt-0.5 w-4 h-4 flex-shrink-0 flex items-center justify-center"
                      style={{
                        border: `2px solid ${djVoiceProvider === option.id ? 'var(--ht-ink)' : 'var(--ht-rule-strong)'}`,
                        background: djVoiceProvider === option.id ? 'var(--ht-ink)' : 'transparent',
                      }}
                    >
                      {djVoiceProvider === option.id && (
                        <div className="w-2 h-2" style={{ background: 'var(--ht-paper)' }} />
                      )}
                    </div>
                    <div>
                      <p
                        className="font-medium text-[var(--ht-text)]"
                        style={{
                          fontFamily: 'var(--ht-font-body)',
                          fontSize: 'var(--ht-size-body-sm)',
                        }}
                      >
                        {option.label}
                        {option.id === 'browser' && !browserTTSSupported && (
                          <span
                            className="ml-2 text-[var(--ht-text-muted)]"
                            style={{ fontFamily: 'var(--ht-font-mono)', fontSize: '10px' }}
                          >
                            (not available in this browser)
                          </span>
                        )}
                      </p>
                      <p
                        className="text-[var(--ht-text-muted)] mt-0.5"
                        style={{
                          fontFamily: 'var(--ht-font-body)',
                          fontSize: 'var(--ht-size-caption)',
                        }}
                      >
                        {option.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Taste vector reset */}
        <section aria-label="Taste data" className="mt-8">
          <h3
            className="font-semibold text-[var(--ht-text-muted)] mb-3"
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'var(--ht-size-micro)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Taste Data
          </h3>
          <div
            className="p-4"
            style={{ background: 'var(--ht-surface-sunk)', border: '1px solid var(--ht-rule)' }}
          >
            <p
              className="font-medium text-[var(--ht-text)] mb-1"
              style={{ fontFamily: 'var(--ht-font-body)', fontSize: 'var(--ht-size-caption)' }}
            >
              Reset taste vector
            </p>
            <p
              className="text-[var(--ht-text-muted)] mb-3"
              style={{
                fontFamily: 'var(--ht-font-body)',
                fontSize: 'var(--ht-size-caption)',
                lineHeight: '1.5',
              }}
            >
              Clears the learned preference model built from your listening history. Recommendations
              will restart from scratch.
            </p>

            {showResetConfirm ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-2 text-[var(--ht-text-muted)] hover:text-[var(--ht-text)] transition-colors"
                  style={{
                    fontFamily: 'var(--ht-font-body)',
                    fontSize: 'var(--ht-size-caption)',
                    border: '1px solid var(--ht-rule-strong)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-2 font-semibold"
                  style={{
                    fontFamily: 'var(--ht-font-body)',
                    fontSize: 'var(--ht-size-caption)',
                    background: 'var(--ht-hot-coral)',
                    color: 'var(--ht-paper)',
                  }}
                  aria-label="Confirm reset taste vector"
                >
                  Yes, reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="px-3 py-2 font-medium text-[var(--ht-text-muted)] hover:text-[var(--ht-text)] transition-colors"
                style={{
                  fontFamily: 'var(--ht-font-body)',
                  fontSize: 'var(--ht-size-caption)',
                  border: '1px solid var(--ht-rule-strong)',
                }}
              >
                Reset taste vector
              </button>
            )}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
