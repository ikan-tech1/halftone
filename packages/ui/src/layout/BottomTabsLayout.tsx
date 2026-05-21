/**
 * `BottomTabsLayout` — mobile/PWA bottom tabs (also re-exported in RN).
 *
 * Five tabs: Home / Search / Library / DJ / Settings (or Concerts in P2).
 * Sticky to bottom; safe-area inset honored on iOS. The active tab gets
 * the accent underline + accent text; inactive tabs are calm.
 */

import type { ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface BottomTabsLayoutProps {
  children: ReactNode;
  className?: string;
  /** Aria label for the tablist. */
  label?: string;
}

export function BottomTabsLayout({
  children,
  className,
  label = 'Primary',
}: BottomTabsLayoutProps) {
  return (
    <nav
      className={cn('fixed bottom-0 left-0 right-0 z-[var(--ht-z-sticky)]', className)}
      style={{
        background: 'var(--ht-surface-lift)',
        borderTop: '1px solid var(--ht-rule)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      aria-label={label}
    >
      <ul
        role="tablist"
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: 'var(--ht-space-2) var(--ht-space-2)',
          margin: 0,
          listStyle: 'none',
        }}
      >
        {children}
      </ul>
    </nav>
  );
}

export interface BottomTabProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
  /** Optional unread indicator. */
  unread?: boolean;
}

export function BottomTab({ icon, label, active, onClick, href, unread }: BottomTabProps) {
  const inner = (
    <span
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--ht-space-1)',
        color: active ? 'var(--ht-text)' : 'var(--ht-text-muted)',
        padding: 'var(--ht-space-2) var(--ht-space-3)',
        position: 'relative',
        textDecoration: 'none',
      }}
    >
      <span
        aria-hidden
        style={{
          width: 22,
          height: 22,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </span>
      <span
        style={{
          font: '600 var(--ht-size-micro)/1.2 var(--ht-font-body)',
          letterSpacing: '0.04em',
        }}
      >
        {label}
      </span>
      {unread && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            top: 4,
            right: 'calc(50% - 14px)',
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--ht-accent)',
          }}
        />
      )}
      {active && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            bottom: -2,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 24,
            height: 2,
            background: 'var(--ht-accent)',
          }}
        />
      )}
    </span>
  );

  const tab = (
    <li role="presentation">
      {href ? (
        <a href={href} role="tab" aria-selected={active ?? false}>
          {inner}
        </a>
      ) : (
        <button
          type="button"
          role="tab"
          aria-selected={active ?? false}
          onClick={onClick}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          {inner}
        </button>
      )}
    </li>
  );
  return tab;
}
