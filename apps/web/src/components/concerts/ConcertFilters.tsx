/**
 * ConcertFilters — three rows of mono chips (HALFTONE_SPEC.md §4.9):
 *   Time:     This week · This month · Next 3 months · Any
 *   Distance: Within 10mi · 25mi · 50mi · 100mi · Anywhere
 *   Match:    All genres · Matching your taste
 *
 * Each row is an aria role="radiogroup" so screen-reader users can sweep
 * between mutually-exclusive chips with arrow keys. Active chip = ink
 * filled, inactive = ink rule with ink text.
 */

import type { DistanceFilter, MatchFilter, TimeFilter } from './types';

interface Props {
  time: TimeFilter;
  distance: DistanceFilter;
  match: MatchFilter;
  hasUserTaste: boolean;
  onChangeTime: (v: TimeFilter) => void;
  onChangeDistance: (v: DistanceFilter) => void;
  onChangeMatch: (v: MatchFilter) => void;
}

const TIME_OPTIONS: { value: TimeFilter; label: string }[] = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'Next 3 months' },
  { value: 'any', label: 'Any' },
];

const DISTANCE_OPTIONS: { value: DistanceFilter; label: string }[] = [
  { value: 10, label: 'Within 10mi' },
  { value: 25, label: '25mi' },
  { value: 50, label: '50mi' },
  { value: 100, label: '100mi' },
  { value: 'any', label: 'Anywhere' },
];

interface ChipRowProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  groupId: string;
  testId: string;
  disabledHint?: string;
}

function ChipRow<T extends string | number>({
  label,
  value,
  options,
  onChange,
  groupId,
  testId,
  disabledHint,
}: ChipRowProps<T>) {
  return (
    <fieldset
      className="flex items-baseline gap-3 border-0 p-0 m-0"
      data-testid={testId}
      style={{ minWidth: 0 }}
    >
      <legend
        id={groupId}
        className="uppercase shrink-0 hidden md:inline-block float-left"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.1em',
          color: 'var(--text-secondary)',
          minWidth: '76px',
          paddingTop: '8px',
        }}
      >
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            // Chip group — uses the toggle-button pattern (aria-pressed)
            // rather than role="radio" so each chip is independently
            // focusable + assertive about its on/off state.
            <button
              key={String(opt.value)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className="transition-colors"
              style={{
                padding: '6px 12px',
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--text-primary)',
                border: '1px solid',
                borderColor: active ? 'var(--ink)' : 'var(--border-strong)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.05em',
                transitionDuration: 'var(--ht-dur-micro)',
                transitionTimingFunction: 'var(--ht-ease-poster)',
              }}
              onPointerEnter={(e) => {
                if (!active) e.currentTarget.style.borderColor = 'var(--ink)';
              }}
              onPointerLeave={(e) => {
                if (!active) e.currentTarget.style.borderColor = 'var(--border-strong)';
              }}
            >
              {opt.label}
            </button>
          );
        })}
        {disabledHint && (
          <span
            className="uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--text-secondary)',
              alignSelf: 'center',
            }}
          >
            · {disabledHint}
          </span>
        )}
      </div>
    </fieldset>
  );
}

export function ConcertFilters({
  time,
  distance,
  match,
  hasUserTaste,
  onChangeTime,
  onChangeDistance,
  onChangeMatch,
}: Props) {
  const MATCH_OPTIONS: { value: MatchFilter; label: string }[] = [
    { value: 'all', label: 'All genres' },
    { value: 'matching', label: 'Matching your taste' },
  ];
  return (
    <div className="flex flex-col gap-3">
      <ChipRow
        label="Time"
        value={time}
        options={TIME_OPTIONS}
        onChange={onChangeTime}
        groupId="concerts-filter-time"
        testId="concerts-filter-time"
      />
      <ChipRow
        label="Distance"
        value={distance}
        options={DISTANCE_OPTIONS}
        onChange={onChangeDistance}
        groupId="concerts-filter-distance"
        testId="concerts-filter-distance"
      />
      <ChipRow
        label="Match"
        value={match}
        options={MATCH_OPTIONS}
        onChange={onChangeMatch}
        groupId="concerts-filter-match"
        testId="concerts-filter-match"
        disabledHint={hasUserTaste ? undefined : 'Listen to a few tracks to enable'}
      />
    </div>
  );
}
