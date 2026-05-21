/**
 * EditorialSettings — shared primitives for /settings/* sub-pages.
 *
 * HALFTONE_SPEC.md §4.10: each sub-page is editorial, not a stack of toggle
 * rows. Every control has a mono "WHAT THIS DOES" caption and a visible
 * current state in mono large.
 *
 * Brand stack (HALFTONE_SPEC.md §3):
 * - Display italic for hero + section headers
 * - Mono uppercase 0.08em tracking for captions
 * - Body 14-17px for prose
 * - Toggles: paper-on-ink with Risograph Orange when ON
 * - Danger: paper-on-hot-coral border, hot-coral text, hot-coral fill on hover
 */

import { ChevronLeft, Lock } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// ── Page shell ─────────────────────────────────────────────────────────────

interface SettingsPageProps {
  section: string;
  title: string;
  intro: string;
  children: ReactNode;
}

/**
 * Top-level wrapper for every settings sub-page. Renders breadcrumb +
 * back arrow, hero, then the page body in a magazine-width column.
 */
export function SettingsPage({ section, title, intro, children }: SettingsPageProps) {
  return (
    <article
      style={{
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        minHeight: '100%',
      }}
    >
      <div
        style={{
          maxWidth: 760,
          margin: '0 auto',
          padding: 'clamp(20px, 4vw, 48px) clamp(16px, 4vw, 40px) 80px',
        }}
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 28,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          <Link
            to="/settings"
            aria-label="Back to Settings"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: 'var(--ht-text-muted)',
              textDecoration: 'none',
              transition: 'color var(--ht-dur-micro) var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--ht-text)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--ht-text-muted)';
            }}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>Settings</span>
          </Link>
          <span aria-hidden="true">·</span>
          <span style={{ color: 'var(--ht-text)' }}>{section}</span>
        </nav>

        {/* Hero */}
        <header style={{ marginBottom: 44 }}>
          <h1
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: 'clamp(48px, 8vw, 96px)',
              lineHeight: 0.95,
              letterSpacing: '-0.01em',
              color: 'var(--ht-text)',
              margin: 0,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              marginTop: 14,
              fontFamily: 'var(--ht-font-body)',
              fontSize: 17,
              lineHeight: 1.5,
              color: 'var(--ht-text-muted)',
              maxWidth: 540,
            }}
          >
            {intro}
          </p>
        </header>

        {children}
      </div>
    </article>
  );
}

// ── Section ────────────────────────────────────────────────────────────────

interface SettingsSectionProps {
  kicker?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Optional id used to scope this section visually. */
  id?: string;
}

/**
 * Editorial section heading + spaced content well. Use one per related
 * group of settings on a sub-page.
 */
export function SettingsSection({
  kicker,
  title,
  description,
  children,
  id,
}: SettingsSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      style={{
        paddingTop: 28,
        paddingBottom: 28,
        borderTop: '1px solid var(--ht-rule)',
      }}
    >
      {kicker && (
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-ochre)',
            margin: 0,
            marginBottom: 8,
          }}
        >
          {kicker}
        </p>
      )}
      <h2
        id={id ? `${id}-title` : undefined}
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: 'clamp(24px, 4vw, 36px)',
          lineHeight: 1.05,
          letterSpacing: '-0.01em',
          color: 'var(--ht-text)',
          margin: 0,
        }}
      >
        {title}
      </h2>
      {description && (
        <p
          style={{
            marginTop: 8,
            fontFamily: 'var(--ht-font-body)',
            fontSize: 15,
            lineHeight: 1.5,
            color: 'var(--ht-text-muted)',
            maxWidth: 520,
          }}
        >
          {description}
        </p>
      )}
      {children && (
        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {children}
        </div>
      )}
    </section>
  );
}

// ── Setting row ────────────────────────────────────────────────────────────

interface SettingProps {
  label: string;
  whatThisDoes: string;
  /** Current value, displayed in mono large beside the label. */
  currentValue?: string;
  children?: ReactNode;
}

export function Setting({ label, whatThisDoes, currentValue, children }: SettingProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: '16px 0',
        borderBottom: '1px solid var(--ht-rule)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
              margin: 0,
              marginBottom: 4,
            }}
          >
            {whatThisDoes}
          </p>
          <p
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: 17,
              lineHeight: 1.4,
              color: 'var(--ht-text)',
              margin: 0,
              fontWeight: 500,
            }}
          >
            {label}
          </p>
        </div>
        {currentValue !== undefined && (
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 17,
              color: 'var(--ht-text)',
              letterSpacing: '-0.01em',
              flexShrink: 0,
            }}
          >
            {currentValue}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

// ── Toggle ─────────────────────────────────────────────────────────────────

interface ToggleProps {
  label: string;
  whatThisDoes: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

/**
 * Paper-on-ink toggle. Risograph Orange when ON.
 * Not the iOS-style green pill — square corners, magazine sensibility.
 */
export function Toggle({ label, whatThisDoes, checked, onChange, disabled }: ToggleProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 18,
        padding: '14px 0',
        borderBottom: '1px solid var(--ht-rule)',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            margin: 0,
            marginBottom: 4,
          }}
        >
          {whatThisDoes}
        </p>
        <p
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 16,
            color: 'var(--ht-text)',
            margin: 0,
            fontWeight: 500,
          }}
        >
          {label}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        style={{
          flexShrink: 0,
          width: 56,
          height: 28,
          position: 'relative',
          border: `1.5px solid ${checked ? 'var(--ht-risograph-orange)' : 'var(--ht-rule-strong)'}`,
          background: checked ? 'var(--ht-risograph-orange)' : 'transparent',
          cursor: disabled ? 'not-allowed' : 'pointer',
          padding: 0,
          transition:
            'background var(--ht-dur-micro) var(--ht-ease-poster), border-color var(--ht-dur-micro) var(--ht-ease-poster)',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 2,
            left: checked ? 30 : 2,
            width: 20,
            height: 20,
            background: checked ? 'var(--ht-paper)' : 'var(--ht-rule-strong)',
            transition:
              'left var(--ht-dur-micro) var(--ht-ease-poster), background var(--ht-dur-micro) var(--ht-ease-poster)',
          }}
        />
      </button>
    </div>
  );
}

// ── Radio chips (single-select) ────────────────────────────────────────────

export interface ChipOption {
  id: string;
  label: string;
  /** Optional mono caption shown under label when selected. */
  hint?: string;
  /** If true, show a lock icon + PREMIUM caption; click is a no-op. */
  locked?: boolean;
}

interface RadioChipsProps {
  options: ChipOption[];
  value: string;
  onChange: (id: string) => void;
  /** Aria label so screen readers identify the group. */
  ariaLabel: string;
}

/**
 * Radio chip row. Selected chip fills with ink + paper text. Locked chips
 * show PREMIUM with a small lock glyph.
 */
export function RadioChips({ options, value, onChange, ariaLabel }: RadioChipsProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
      }}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            // biome-ignore lint/a11y/useSemanticElements: chip-style radio with custom paint; native <input type="radio"> can't be repainted at this fidelity without browser quirks
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            disabled={option.locked}
            onClick={() => {
              if (!option.locked) onChange(option.id);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              border: `1.5px solid ${selected ? 'var(--ht-text)' : 'var(--ht-rule-strong)'}`,
              background: selected ? 'var(--ht-text)' : 'transparent',
              color: selected ? 'var(--ht-surface)' : 'var(--ht-text)',
              cursor: option.locked ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--ht-font-body)',
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: '-0.005em',
              opacity: option.locked ? 0.55 : 1,
              transition:
                'background var(--ht-dur-micro) var(--ht-ease-poster), border-color var(--ht-dur-micro) var(--ht-ease-poster), color var(--ht-dur-micro) var(--ht-ease-poster)',
            }}
            onMouseEnter={(e) => {
              if (!selected && !option.locked) {
                e.currentTarget.style.borderColor = 'var(--ht-text)';
              }
            }}
            onMouseLeave={(e) => {
              if (!selected && !option.locked) {
                e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
              }
            }}
          >
            {option.locked && <Lock size={11} aria-hidden="true" />}
            <span>{option.label}</span>
            {option.locked && (
              <span
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-text-muted)',
                  marginLeft: 4,
                }}
              >
                Premium
              </span>
            )}
            {selected && option.hint && (
              <span
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  opacity: 0.7,
                  marginLeft: 4,
                }}
              >
                {option.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Slider ─────────────────────────────────────────────────────────────────

interface SliderProps {
  label: string;
  whatThisDoes: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (next: number) => void;
  /** Render the value beside the label. */
  format: (value: number) => string;
  /** Optional left/right end labels under the track. */
  leftLabel?: string;
  rightLabel?: string;
  /** Debounce save in ms. Defaults to 200ms per spec. */
  debounceMs?: number;
}

/**
 * Paper-on-ink slider track with Risograph Orange thumb. Debounces save by
 * 200ms (spec). The thumb is square — magazine ethos.
 */
export function Slider({
  label,
  whatThisDoes,
  min,
  max,
  step,
  value,
  onChange,
  format,
  leftLabel,
  rightLabel,
  debounceMs = 200,
}: SliderProps) {
  const inputId = useId();
  const [local, setLocal] = useState(value);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const flush = useCallback(
    (next: number) => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        onChange(next);
      }, debounceMs);
    },
    [debounceMs, onChange],
  );

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const percent = ((local - min) / (max - min)) * 100;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: '16px 0',
        borderBottom: '1px solid var(--ht-rule)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
              margin: 0,
              marginBottom: 4,
            }}
          >
            {whatThisDoes}
          </p>
          <label
            htmlFor={inputId}
            style={{
              fontFamily: 'var(--ht-font-body)',
              fontSize: 16,
              color: 'var(--ht-text)',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {label}
          </label>
        </div>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 17,
            color: 'var(--ht-text)',
            flexShrink: 0,
          }}
          aria-live="polite"
        >
          {format(local)}
        </span>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={local}
        onChange={(e) => {
          const next = Number(e.target.value);
          setLocal(next);
          flush(next);
        }}
        aria-label={label}
        style={{
          width: '100%',
          height: 6,
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
          background: `linear-gradient(to right, var(--ht-risograph-orange) 0%, var(--ht-risograph-orange) ${percent}%, var(--ht-rule) ${percent}%, var(--ht-rule) 100%)`,
          accentColor: 'var(--ht-risograph-orange)',
          padding: 0,
          border: 'none',
        }}
      />
      {(leftLabel || rightLabel) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}

// ── Status pill (always-on sources etc.) ───────────────────────────────────

interface StatusPillProps {
  label: string;
  tone?: 'active' | 'inactive' | 'attention';
}

export function StatusPill({ label, tone = 'active' }: StatusPillProps) {
  const styles: Record<string, CSSProperties> = {
    active: {
      background: 'var(--ht-acid-lime)',
      color: 'var(--ht-ink)',
    },
    inactive: {
      background: 'transparent',
      color: 'var(--ht-text-muted)',
      border: '1px solid var(--ht-rule-strong)',
    },
    attention: {
      background: 'var(--ht-ochre)',
      color: 'var(--ht-ink)',
    },
  };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        ...styles[tone],
      }}
    >
      {label}
    </span>
  );
}

// ── Input ──────────────────────────────────────────────────────────────────

interface InputProps {
  label: string;
  whatThisDoes: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'url';
  /** Optional trailing helper line shown under input. */
  helper?: ReactNode;
  /** If true, debounce save by 250ms. */
  debounced?: boolean;
}

export function Input({
  label,
  whatThisDoes,
  value,
  onChange,
  placeholder,
  type = 'text',
  helper,
  debounced = true,
}: InputProps) {
  const inputId = useId();
  const [local, setLocal] = useState(value);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const flush = useCallback(
    (next: string) => {
      if (!debounced) {
        onChange(next);
        return;
      }
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => onChange(next), 250);
    },
    [debounced, onChange],
  );

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '14px 0',
        borderBottom: '1px solid var(--ht-rule)',
      }}
    >
      <label
        htmlFor={inputId}
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        {whatThisDoes}
      </label>
      <span
        style={{
          fontFamily: 'var(--ht-font-body)',
          fontSize: 15,
          color: 'var(--ht-text)',
          fontWeight: 500,
        }}
      >
        {label}
      </span>
      <input
        id={inputId}
        type={type}
        value={local}
        placeholder={placeholder}
        onChange={(e) => {
          setLocal(e.target.value);
          flush(e.target.value);
        }}
        style={{
          marginTop: 4,
          padding: '12px 14px',
          background: 'transparent',
          border: '1.5px solid var(--ht-rule-strong)',
          color: 'var(--ht-text)',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 14,
          outline: 'none',
          transition: 'border-color var(--ht-dur-micro) var(--ht-ease-poster)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-text)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
        }}
      />
      {helper && (
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            margin: 0,
          }}
        >
          {helper}
        </p>
      )}
    </div>
  );
}

// ── Buttons ────────────────────────────────────────────────────────────────

interface ActionButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  ariaLabel?: string;
  /** Visual style. */
  variant?: 'ghost' | 'ink' | 'danger';
  icon?: ReactNode;
  disabled?: boolean;
  /** Full width on mobile. */
  block?: boolean;
}

export function ActionButton({
  children,
  onClick,
  type = 'button',
  ariaLabel,
  variant = 'ghost',
  icon,
  disabled,
  block,
}: ActionButtonProps) {
  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '12px 18px',
    fontFamily: 'var(--ht-font-body)',
    fontSize: 14,
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    width: block ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1,
    transition:
      'background var(--ht-dur-micro) var(--ht-ease-poster), color var(--ht-dur-micro) var(--ht-ease-poster), border-color var(--ht-dur-micro) var(--ht-ease-poster)',
  };

  const variants: Record<string, CSSProperties> = {
    ghost: {
      ...base,
      background: 'transparent',
      color: 'var(--ht-text)',
      border: '1.5px solid var(--ht-rule-strong)',
    },
    ink: {
      ...base,
      background: 'var(--ht-text)',
      color: 'var(--ht-surface)',
      border: '1.5px solid var(--ht-text)',
    },
    danger: {
      ...base,
      background: 'transparent',
      color: 'var(--ht-hot-coral)',
      border: '1.5px solid var(--ht-hot-coral)',
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      style={variants[variant]}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === 'ghost') {
          e.currentTarget.style.borderColor = 'var(--ht-text)';
          e.currentTarget.style.background = 'var(--ht-surface-sunk)';
        } else if (variant === 'danger') {
          e.currentTarget.style.background = 'var(--ht-hot-coral)';
          e.currentTarget.style.color = 'var(--ht-paper)';
        } else if (variant === 'ink') {
          e.currentTarget.style.background = 'var(--ht-risograph-orange)';
          e.currentTarget.style.borderColor = 'var(--ht-risograph-orange)';
          e.currentTarget.style.color = 'var(--ht-paper)';
        }
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        if (variant === 'ghost') {
          e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
          e.currentTarget.style.background = 'transparent';
        } else if (variant === 'danger') {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--ht-hot-coral)';
        } else if (variant === 'ink') {
          e.currentTarget.style.background = 'var(--ht-text)';
          e.currentTarget.style.borderColor = 'var(--ht-text)';
          e.currentTarget.style.color = 'var(--ht-surface)';
        }
      }}
    >
      {icon}
      {children}
    </button>
  );
}

// ── Reset Section button ───────────────────────────────────────────────────

interface ResetSectionProps {
  label?: string;
  onReset: () => void;
}

/**
 * "Reset section" button at the bottom of each page. Mono caption, paper-on-
 * hot-coral on hover.
 */
export function ResetSection({ label = 'Reset this section', onReset }: ResetSectionProps) {
  return (
    <div style={{ marginTop: 48, paddingTop: 28, borderTop: '1px solid var(--ht-rule)' }}>
      <button
        type="button"
        onClick={onReset}
        style={{
          background: 'transparent',
          border: 'none',
          padding: '8px 0',
          cursor: 'pointer',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
          transition: 'color var(--ht-dur-micro) var(--ht-ease-poster)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--ht-hot-coral)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--ht-text-muted)';
        }}
      >
        {label}
      </button>
    </div>
  );
}

// ── Confirm dialog (small inline, NOT a modal) ─────────────────────────────

interface ConfirmInlineProps {
  question: string;
  hint?: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  /** When true, the confirm button uses the danger style. */
  danger?: boolean;
}

/**
 * Inline confirm card that replaces a danger button when the user clicks
 * it. NOT a modal — preserves flow. Hot Coral border + paper-on-hot-coral
 * confirm button when danger.
 */
export function ConfirmInline({
  question,
  hint,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  busy,
  danger,
}: ConfirmInlineProps) {
  return (
    <div
      role="alertdialog"
      aria-label={question}
      style={{
        padding: 18,
        border: `1.5px solid ${danger ? 'var(--ht-hot-coral)' : 'var(--ht-text)'}`,
        background: 'var(--ht-surface-sunk)',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 22,
          lineHeight: 1.2,
          color: 'var(--ht-text)',
          margin: 0,
          marginBottom: hint ? 6 : 14,
        }}
      >
        {question}
      </p>
      {hint && (
        <p
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 14,
            lineHeight: 1.5,
            color: 'var(--ht-text-muted)',
            margin: 0,
            marginBottom: 14,
          }}
        >
          {hint}
        </p>
      )}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <ActionButton variant={danger ? 'danger' : 'ink'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working' : confirmLabel}
        </ActionButton>
        <ActionButton variant="ghost" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </ActionButton>
      </div>
    </div>
  );
}

// ── Not-available banner ──────────────────────────────────────────────────

export function NotAvailableBanner({ message }: { message: string }) {
  return (
    <p
      style={{
        margin: 0,
        padding: '10px 14px',
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 10,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--ht-text-muted)',
        background: 'var(--ht-surface-sunk)',
        border: '1px dashed var(--ht-rule-strong)',
      }}
    >
      {message}
    </p>
  );
}
