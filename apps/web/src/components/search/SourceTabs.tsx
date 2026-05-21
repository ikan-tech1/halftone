/**
 * SourceTabs — chip-style tab row beneath the search input.
 *
 * HALFTONE_SPEC §4.4 — ALL · YOUTUBE · LIBRARY · LOCAL · INTERNET ARCHIVE · LYRICS.
 * Risograph Orange underline marks the active tab. Counts to the right when
 * results are present.
 */

import type { SourceFilter } from './searchTypes';
import { SOURCE_META } from './searchTypes';

interface TabDef {
  id: SourceFilter;
  label: string;
}

const TABS: TabDef[] = [
  { id: 'all', label: 'All' },
  { id: 'youtube', label: SOURCE_META.youtube.label },
  { id: 'library', label: SOURCE_META.library.label },
  { id: 'local', label: SOURCE_META.local.label },
  { id: 'archive', label: SOURCE_META.archive.label },
  { id: 'lyrics', label: SOURCE_META.lyrics.label },
];

interface SourceTabsProps {
  active: SourceFilter;
  counts: Record<SourceFilter, number>;
  onSelect: (next: SourceFilter) => void;
  hasResults: boolean;
}

export function SourceTabs({ active, counts, onSelect, hasResults }: SourceTabsProps) {
  return (
    <div className="ht-source-tabs" role="tablist" aria-label="Filter results by source">
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        const count = counts[tab.id] ?? 0;
        const showCount = hasResults && count > 0;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-active={isActive}
            onClick={() => onSelect(tab.id)}
            className="ht-source-tabs__chip"
          >
            <span className="ht-source-tabs__label">{tab.label}</span>
            {showCount && (
              <span className="ht-source-tabs__count" aria-label={`${count} results`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
      <style>{`
        .ht-source-tabs {
          display: flex;
          gap: 4px;
          overflow-x: auto;
          scrollbar-width: none;
          padding: 2px 0 6px;
          margin-top: 8px;
        }
        .ht-source-tabs::-webkit-scrollbar {
          display: none;
        }
        .ht-source-tabs__chip {
          flex-shrink: 0;
          display: inline-flex;
          align-items: baseline;
          gap: 8px;
          padding: 10px 14px 12px;
          background: transparent;
          border: 0;
          border-bottom: 2px solid transparent;
          font-family: var(--ht-font-mono);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ht-text-muted);
          cursor: pointer;
          transition:
            color var(--ht-dur-micro) var(--ht-ease-poster),
            border-color var(--ht-dur-micro) var(--ht-ease-poster);
          white-space: nowrap;
          margin-bottom: -2px;
        }
        .ht-source-tabs__chip:hover {
          color: var(--ht-text);
        }
        .ht-source-tabs__chip[data-active="true"] {
          color: var(--ht-text);
          border-bottom-color: var(--ht-risograph-orange);
        }
        .ht-source-tabs__count {
          font-size: 10px;
          letter-spacing: 0.04em;
          color: var(--ht-text-muted);
          font-feature-settings: 'tnum' 1;
        }
        .ht-source-tabs__chip[data-active="true"] .ht-source-tabs__count {
          color: var(--ht-risograph-orange);
        }
      `}</style>
    </div>
  );
}
