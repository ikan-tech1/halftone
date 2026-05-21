/**
 * CardContextMenu — accessible context menu for a Home track card.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3 — "Right-click any card → context menu
 * (Add to queue, Save, Add to playlist, Share)".
 *
 * Design rules:
 *  - Editorial paper sheet, sharp corners, ink rule. NOT glassmorphism.
 *  - Mono caption-style labels with lucide icons (never emoji).
 *  - Closes on: Escape, outside click, item activation, scroll.
 *  - Position is computed from the triggering pointer event and constrained
 *    to the viewport so it never clips off-screen.
 */
import { Headphones, Link2, ListPlus, Plus } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface CardContextMenuItem {
  label: string;
  icon: 'queue' | 'save' | 'playlist' | 'share';
  onSelect: () => void;
  /** Optional: show a divider above this item. */
  dividerAbove?: boolean;
}

interface CardContextMenuProps {
  open: boolean;
  /** Anchor point in viewport coords (page client x/y from the context event). */
  anchor: { x: number; y: number } | null;
  items: CardContextMenuItem[];
  onClose: () => void;
  /** Accessible label describing what the menu acts on, e.g. track title. */
  label: string;
}

const ICONS = {
  queue: ListPlus,
  save: Headphones,
  playlist: Plus,
  share: Link2,
} as const;

const MENU_WIDTH = 220;

export function CardContextMenu({ open, anchor, items, onClose, label }: CardContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  // Position the menu, constraining it to the viewport.
  useLayoutEffect(() => {
    if (!open || !anchor) {
      setPosition(null);
      return;
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const estHeight = 36 * items.length + 16;
    const left = Math.min(Math.max(8, anchor.x), vw - MENU_WIDTH - 8);
    const top = Math.min(Math.max(8, anchor.y), vh - estHeight - 8);
    setPosition({ left, top });
  }, [open, anchor, items.length]);

  // Focus first item when the menu opens.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('button[role="menuitem"]')?.focus();
    }, 0);
    return () => window.clearTimeout(id);
  }, [open]);

  // Close handlers — Escape, outside click, scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const buttons = Array.from(
          menuRef.current?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]') ?? [],
        );
        if (buttons.length === 0) return;
        const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next =
          e.key === 'ArrowDown'
            ? (idx + 1) % buttons.length
            : (idx - 1 + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }
    };
    const onPointer = (e: PointerEvent): void => {
      if (!menuRef.current?.contains(e.target as Node)) onClose();
    };
    const onScroll = (): void => onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, onClose]);

  if (!open || !position) return null;

  const menu = (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Actions for ${label}`}
      style={{
        position: 'fixed',
        left: position.left,
        top: position.top,
        width: MENU_WIDTH,
        zIndex: 1100,
        background: 'var(--ht-surface-lift)',
        border: '1px solid var(--ht-rule-strong)',
        boxShadow: 'var(--ht-elev-popover)',
        padding: '6px 0',
        animation: 'scale-in 120ms var(--ht-ease-poster) both',
        transformOrigin: 'top left',
      }}
    >
      {items.map((item, i) => {
        const Icon = ICONS[item.icon];
        return (
          <div key={`${item.label}-${i}`}>
            {item.dividerAbove && (
              <div
                aria-hidden="true"
                style={{
                  height: 1,
                  margin: '4px 10px',
                  background: 'var(--ht-rule)',
                }}
              />
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                item.onSelect();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '8px 12px',
                background: 'transparent',
                border: 'none',
                color: 'var(--ht-text)',
                fontFamily: 'var(--ht-font-body)',
                fontSize: 13,
                lineHeight: 1.2,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'background 120ms var(--ht-ease-poster)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--ht-surface-sunk)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <Icon size={14} aria-hidden="true" style={{ flexShrink: 0, opacity: 0.8 }} />
              <span>{item.label}</span>
            </button>
          </div>
        );
      })}
    </div>
  );

  return createPortal(menu, document.body);
}
