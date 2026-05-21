/**
 * Settings › AI — /settings/ai
 * DJ persona, recommendation transparency, taste-vector reset.
 */

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';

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
  const id = `ai-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <label
          htmlFor={id}
          className="block font-medium text-[var(--text-primary)] cursor-pointer"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {label}
        </label>
        {description && (
          <p
            className="text-[var(--text-tertiary)] mt-0.5"
            style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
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
        style={{ background: checked ? 'var(--ink)' : 'var(--border-strong)' }}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 h-4 w-4 transition-transform"
          style={{
            background: 'var(--paper)',
            transform: checked ? 'translateX(20px)' : 'translateX(2px)',
          }}
        />
      </button>
    </div>
  );
}

const DJ_PERSONAS = [
  { id: 'default', label: 'Halftone', description: 'Curious, editorial, honest about taste' },
  { id: 'chill', label: 'Late Night', description: 'Mellow and reflective, minimal commentary' },
  { id: 'hype', label: 'Party', description: 'Energetic, fast, lots of transitions' },
  { id: 'critic', label: 'Critic', description: 'Opinionated, contextual, music-nerd vibes' },
];

export default function AISettingsRoute() {
  const [selectedPersona, setSelectedPersona] = useState('default');
  const [djEnabled, setDjEnabled] = useState(true);
  const [explainRecs, setExplainRecs] = useState(true);
  const [useListeningHistory, setUseListeningHistory] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <h2
            className="font-bold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '20px', letterSpacing: '-0.02em' }}
          >
            AI
          </h2>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              background: 'var(--ink)',
              color: 'var(--paper)',
              letterSpacing: '0.08em',
            }}
          >
            <Sparkles size={8} aria-hidden="true" />
            {DJ_LABEL}
          </span>
        </div>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Control how Halftone's AI DJ curates and explains music for you.
        </p>

        {/* DJ toggle */}
        <ToggleRow
          label="AI DJ"
          description="Conversational DJ that curates and narrates your listening sessions"
          checked={djEnabled}
          onChange={setDjEnabled}
        />

        {/* Persona */}
        {djEnabled && (
          <section aria-label="DJ persona" className="mt-6 mb-6">
            <h3
              className="font-semibold text-[var(--text-secondary)] mb-3"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase' }}
            >
              DJ Persona
            </h3>
            <div className="space-y-0">
              {DJ_PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersona(persona.id)}
                  className="w-full flex items-start gap-3 py-3 text-left hover:bg-[var(--bg-inset)] transition-colors"
                  style={{ borderBottom: '1px solid var(--border)' }}
                  aria-pressed={selectedPersona === persona.id}
                >
                  <div
                    className="mt-0.5 w-4 h-4 flex-shrink-0 flex items-center justify-center"
                    style={{
                      border: `2px solid ${selectedPersona === persona.id ? 'var(--ink)' : 'var(--border-strong)'}`,
                      background: selectedPersona === persona.id ? 'var(--ink)' : 'transparent',
                    }}
                  >
                    {selectedPersona === persona.id && (
                      <div className="w-2 h-2" style={{ background: 'var(--paper)' }} />
                    )}
                  </div>
                  <div>
                    <p
                      className="font-medium text-[var(--text-primary)]"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
                    >
                      {persona.label}
                    </p>
                    <p
                      className="text-[var(--text-tertiary)] mt-0.5"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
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
            className="font-semibold text-[var(--text-secondary)] mb-1"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase' }}
          >
            Recommendations
          </h3>

          <ToggleRow
            label="Explain recommendations"
            description="Show 'Why am I hearing this?' causal chain on every track"
            checked={explainRecs}
            onChange={setExplainRecs}
          />

          <ToggleRow
            label="Use listening history"
            description="Improve suggestions based on what you play and skip"
            checked={useListeningHistory}
            onChange={setUseListeningHistory}
          />

          <ToggleRow
            label="Voice steering"
            description='Say "more like this" or "skip the slow ones" — microphone required'
            checked={voiceEnabled}
            onChange={setVoiceEnabled}
          />
        </section>

        {/* Taste vector reset */}
        <section aria-label="Taste data" className="mt-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase' }}
          >
            Taste Data
          </h3>
          <div
            className="p-4"
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
          >
            <p
              className="font-medium text-[var(--text-primary)] mb-1"
              style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            >
              Reset taste vector
            </p>
            <p
              className="text-[var(--text-secondary)] mb-3"
              style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
            >
              Clears the learned preference model built from your listening history.
              Recommendations will restart from scratch.
            </p>

            {showResetConfirm ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-3 py-2 font-semibold"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    background: '#dc2626',
                    color: 'white',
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
                className="px-3 py-2 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '12px',
                  border: '1px solid var(--border-strong)',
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
