/**
 * `SidebarLayout` — the persistent left nav rendered inside `AppShell.nav`.
 *
 * Editorial: a slim column with the brand, then named groups (Yours,
 * Discover, Concerts, Settings). The nav is calm so the content can shout.
 */

import type { ReactNode } from 'react';
import { cn } from '../utils/cn.ts';

export interface SidebarLayoutProps {
  /** Top brand area — usually the HalftoneMark + a section label. */
  brand?: ReactNode;
  /** Nav groups. */
  children: ReactNode;
  /** Footer slot — listening-fingerprint thumbnail, account chip. */
  footer?: ReactNode;
  className?: string;
}

export function SidebarLayout({ brand, children, footer, className }: SidebarLayoutProps) {
  return (
    <nav
      className={cn('flex flex-col h-full', className)}
      style={{ padding: 'var(--ht-space-6) var(--ht-space-4)' }}
      aria-label="Primary"
    >
      {brand && <div className="mb-8">{brand}</div>}
      <div className="flex-1 flex flex-col gap-6">{children}</div>
      {footer && (
        <div className="mt-6 pt-4" style={{ borderTop: '1px solid var(--ht-rule)' }}>
          {footer}
        </div>
      )}
    </nav>
  );
}

export interface NavGroupProps {
  label: string;
  children: ReactNode;
}

export function NavGroup({ label, children }: NavGroupProps) {
  return (
    <div>
      <div
        style={{
          font: 'var(--ht-size-micro)/1.35 var(--ht-font-mono)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
          marginBottom: 'var(--ht-space-2)',
          paddingLeft: 'var(--ht-space-3)',
        }}
      >
        {label}
      </div>
      <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ht-space-1)' }}>
        {children}
      </ul>
    </div>
  );
}

export interface NavItemProps {
  children: ReactNode;
  /** Active state — adds the underline + accent text. */
  active?: boolean;
  /** Optional left-icon slot. */
  icon?: ReactNode;
  /** Optional right-badge slot (unread, new). */
  badge?: ReactNode;
  /** Render as link or button. */
  href?: string;
  onClick?: () => void;
}

export function NavItem({ children, active, icon, badge, href, onClick }: NavItemProps) {
  const inner = (
    <>
      {icon && (
        <span
          style={{
            display: 'inline-flex',
            width: 18,
            height: 18,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </span>
      )}
      <span style={{ flex: 1, textAlign: 'left' }}>{children}</span>
      {badge}
    </>
  );

  const baseStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--ht-space-3)',
    padding: 'var(--ht-space-2) var(--ht-space-3)',
    borderRadius: 'var(--ht-radius-small)',
    fontFamily: 'var(--ht-font-body)',
    fontSize: 'var(--ht-size-body)',
    color: active ? 'var(--ht-text)' : 'var(--ht-text-muted)',
    background: active ? 'var(--ht-surface-lift)' : 'transparent',
    fontWeight: active ? 600 : 450,
    width: '100%',
    border: 'none',
    cursor: 'pointer',
    transition:
      'background var(--ht-dur-micro) var(--ht-ease-confident), color var(--ht-dur-micro) var(--ht-ease-confident)',
  } as const;

  return (
    <li>
      {href ? (
        <a href={href} style={baseStyle} aria-current={active ? 'page' : undefined}>
          {inner}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          style={baseStyle}
          aria-current={active ? 'page' : undefined}
        >
          {inner}
        </button>
      )}
    </li>
  );
}
