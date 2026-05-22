/**
 * DJPersonas — three-up persona switcher on the /dj surface header. — Wave C7
 *
 * HALFTONE_SPEC.md §5.D17 (D19 in §5.D) — Voice DJ personas. Three personas:
 *
 *   - "The DJ"        — default — Risograph Orange — current Owl Alpha voice
 *   - "The Critic"    — acerbic, opinionated — Hot Coral
 *   - "The Historian" — deep context, history-first recs — Ochre
 *
 * Persona swap is a CLIENT-side selection that the route sends as
 * `context.persona` on the next /api/dj/chat call. The chat.ts edge function
 * already accepts `persona?: string` in its request body and maps the id to a
 * system prompt — unknown ids fall through to the default voice, which is
 * a graceful degrade.
 *
 * The persona ALSO drives the TTS rate/pitch (so The Critic sounds sharper,
 * The Historian sounds slower + warmer). See PERSONA_TTS_OVERRIDES below.
 *
 * Brand:
 *   - Three chips in a single row, each with its persona tint as the active fill
 *   - Inactive: paper canvas, ink border
 *   - Active: persona color background, ink text
 *   - Mono label, italic display monogram, body hint
 *   - The acid-lime hairline below the row is the AI/Owl Alpha trust line —
 *     never call out "AI" verbatim per §3.8
 */

import type { CSSProperties } from 'react';
import { PERSONAS, type PersonaId, getPersona } from './personas';

interface DJPersonasProps {
  /** Current active persona id. */
  active: PersonaId;
  /** Switch personas — caller persists + sends on next /api/dj/chat. */
  onChange: (id: PersonaId) => void;
  /** Compact mode for the /dj header inline strip — defaults to false. */
  compact?: boolean;
}

export function DJPersonas({ active, onChange, compact = false }: DJPersonasProps) {
  return (
    <div
      role="radiogroup"
      aria-label="DJ persona"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: compact ? 8 : 12,
        alignItems: 'stretch',
      }}
    >
      {PERSONAS.map((p) => (
        <PersonaChip
          key={p.id}
          persona={p}
          selected={p.id === active}
          onSelect={() => onChange(p.id)}
          compact={compact}
        />
      ))}
    </div>
  );
}

interface PersonaChipProps {
  persona: (typeof PERSONAS)[number];
  selected: boolean;
  onSelect: () => void;
  compact: boolean;
}

function PersonaChip({ persona, selected, onSelect, compact }: PersonaChipProps) {
  const tint = persona.tint;

  const compactStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 12px',
    background: selected ? tint : 'transparent',
    color: selected ? 'var(--ink)' : 'var(--text-primary)',
    border: `1.5px solid ${selected ? tint : 'var(--border-strong)'}`,
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    transition:
      'background 120ms var(--ease-poster), border-color 120ms var(--ease-poster), color 120ms var(--ease-poster)',
  };

  const fullStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    padding: '14px 16px',
    minWidth: 180,
    flex: '1 1 180px',
    background: selected ? tint : 'transparent',
    color: selected ? 'var(--ink)' : 'var(--text-primary)',
    border: `1.5px solid ${selected ? tint : 'var(--border-strong)'}`,
    cursor: 'pointer',
    textAlign: 'left',
    transition:
      'background 120ms var(--ease-poster), border-color 120ms var(--ease-poster), color 120ms var(--ease-poster), transform 120ms var(--ease-poster)',
  };

  return (
    <button
      type="button"
      // biome-ignore lint/a11y/useSemanticElements: chip-style radio with painted state — native radio can't carry persona tints at this fidelity
      role="radio"
      aria-checked={selected}
      aria-label={`Persona: ${persona.name}. ${persona.tagline}.`}
      onClick={onSelect}
      onMouseEnter={(e) => {
        if (selected) return;
        e.currentTarget.style.borderColor = tint;
      }}
      onMouseLeave={(e) => {
        if (selected) return;
        e.currentTarget.style.borderColor = 'var(--border-strong)';
      }}
      style={compact ? compactStyle : fullStyle}
    >
      {compact ? (
        <>
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: selected ? 'var(--ink)' : tint,
            }}
          />
          <span>{persona.shortLabel}</span>
        </>
      ) : (
        <>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: selected ? 0.78 : 0.65,
            }}
          >
            {persona.kicker}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-display, Georgia, serif)',
              fontStyle: 'italic',
              fontSize: 22,
              lineHeight: 1.05,
              fontWeight: 500,
              letterSpacing: '-0.01em',
            }}
          >
            {persona.name}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-body, Inter, sans-serif)',
              fontSize: 12,
              lineHeight: 1.4,
              opacity: selected ? 0.85 : 0.7,
            }}
          >
            {persona.tagline}
          </span>
        </>
      )}
    </button>
  );
}

// Re-export for routes that need the persona model without importing both files.
export { getPersona };
export type { PersonaId };
