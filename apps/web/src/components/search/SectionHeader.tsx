/**
 * SectionHeader — labels each results group with a source badge + count.
 *
 * HALFTONE_SPEC §4.4 — source-tinted chip + mono caption.
 */

interface SectionHeaderProps {
  badge: string;
  badgeColor: string;
  badgeTooltip?: string;
  count: number;
  /** Optional micro-meta on the right (e.g. cached, latency). */
  meta?: string;
}

export function SectionHeader({
  badge,
  badgeColor,
  badgeTooltip,
  count,
  meta,
}: SectionHeaderProps) {
  const noun = count === 1 ? 'result' : 'results';
  return (
    <header className="ht-section-header">
      <span className="ht-section-header__group">
        <span
          className="ht-section-header__badge"
          style={{ color: badgeColor, borderColor: badgeColor }}
          title={badgeTooltip}
          aria-label={badgeTooltip ?? `${badge} source`}
        >
          {badge}
        </span>
        <span className="ht-section-header__count">
          {count} {noun}
        </span>
      </span>
      {meta && <span className="ht-section-header__meta">{meta}</span>}
      <style>{`
        .ht-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 22px 0 10px;
        }
        .ht-section-header__group {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .ht-section-header__badge {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          padding: 4px 8px 3px;
          border: 1px solid currentColor;
          border-radius: var(--ht-radius-sharp);
          line-height: 1;
        }
        .ht-section-header__count {
          font-family: var(--ht-font-mono);
          font-size: 11px;
          letter-spacing: 0.08em;
          color: var(--ht-text-muted);
        }
        .ht-section-header__meta {
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
        }
      `}</style>
    </header>
  );
}
