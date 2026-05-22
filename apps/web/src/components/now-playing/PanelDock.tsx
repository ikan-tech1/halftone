/**
 * PanelDock — the right-rail panel switcher.
 *
 * HALFTONE_SPEC.md §4.6: "Right panel (toggleable): Lyrics scroll OR Queue OR
 * Why-am-I-hearing-this OR Stems. Panel chips at top of panel — clicking
 * switches view (120ms transition)."
 *
 * The dock owns the chip strip + the content frame. Panel components are
 * passed in via slots so the route can wire data without the dock needing to
 * know about any store. A short cross-fade (120ms) honors the spec.
 */

import { BookOpen, FileText, Info, ListMusic, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PanelId } from './types';

interface PanelTabConfig {
  id: PanelId;
  label: string;
  Icon: typeof FileText;
}

const TABS: PanelTabConfig[] = [
  { id: 'lyrics', label: 'Lyrics', Icon: FileText },
  { id: 'queue', label: 'Up next', Icon: ListMusic },
  { id: 'about', label: 'About', Icon: BookOpen },
  { id: 'why', label: 'Why', Icon: Info },
  { id: 'stems', label: 'Stems', Icon: SlidersHorizontal },
];

export interface PanelDockProps {
  active: PanelId;
  onChange: (id: PanelId) => void;
  /** Render content for the active panel. */
  children: ReactNode;
}

export function PanelDock({ active, onChange, children }: PanelDockProps) {
  return (
    <aside
      className="flex flex-col h-full min-h-0"
      aria-label="Now playing details"
      style={{
        background: 'var(--ht-surface)',
        borderLeft: '1px solid var(--ht-rule)',
      }}
    >
      <div
        role="tablist"
        aria-label="Panel"
        className="flex items-center gap-1 px-4 pt-4 pb-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--ht-rule)' }}
      >
        {TABS.map((t) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              onClick={() => onChange(t.id)}
              className="flex items-center gap-1.5 transition-colors"
              style={{
                padding: '6px 10px',
                borderRadius: 4,
                background: selected ? 'var(--ht-text)' : 'transparent',
                color: selected ? 'var(--ht-text-inverse)' : 'var(--ht-text-muted)',
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                transitionDuration: '120ms',
                transitionTimingFunction: 'var(--ht-ease-poster)',
              }}
            >
              <t.Icon size={12} aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>
      <div
        id={`panel-${active}`}
        role="tabpanel"
        className="flex-1 min-h-0 overflow-hidden px-5 py-5"
        key={active}
        style={{
          animation: 'np-panel-in 120ms var(--ht-ease-poster)',
        }}
      >
        {children}
      </div>
    </aside>
  );
}
