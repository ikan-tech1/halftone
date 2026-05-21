/**
 * Settings layout — editorial-magazine wrapper for /settings/*.
 *
 * HALFTONE_SPEC.md §4.10: each sub-page is its own editorial composition
 * with its own breadcrumb + hero. The layout is a thin shell — no left
 * sidebar, no top tab strip — because the magazine treatment requires each
 * page to own its space without competing chrome.
 *
 * Navigation between sections happens via the gallery on /settings (index).
 * The breadcrumb on each sub-page links back to it.
 */

import { Outlet } from 'react-router-dom';

export default function SettingsLayout() {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
      }}
      data-testid="settings-shell"
    >
      <Outlet />
    </div>
  );
}
