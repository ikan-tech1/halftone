import { t as a, r as i } from './HalftoneMark-XgIuCzeJ.js';
import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
function o({ topBar: e, nav: t, miniPlayer: n, children: i, className: a }) {
  return (0, s.jsxs)(`div`, {
    className: r(
      `min-h-screen w-full grid`,
      `grid-rows-[auto_1fr_auto]`,
      t ? `md:grid-cols-[240px_minmax(0,1fr)]` : `md:grid-cols-1`,
      a,
    ),
    style: {
      background: `var(--ht-surface)`,
      color: `var(--ht-text)`,
      fontFamily: `var(--ht-font-body)`,
    },
    children: [
      e &&
        (0, s.jsx)(`header`, {
          className: `col-span-full sticky top-0 z-[var(--ht-z-sticky)]`,
          style: {
            background: `color-mix(in oklab, var(--ht-surface) 88%, transparent)`,
            backdropFilter: `saturate(180%) blur(8px)`,
            borderBottom: `1px solid var(--ht-rule)`,
          },
          children: e,
        }),
      t &&
        (0, s.jsx)(`aside`, {
          className: `hidden md:block sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto`,
          style: { background: `var(--ht-surface-sunk)`, borderRight: `1px solid var(--ht-rule)` },
          children: t,
        }),
      (0, s.jsx)(`main`, {
        className: `min-w-0 overflow-x-hidden`,
        style: { paddingBottom: `88px` },
        children: i,
      }),
      n &&
        (0, s.jsx)(`div`, {
          className: `col-span-full fixed bottom-0 left-0 right-0 z-[var(--ht-z-mini-player)]`,
          style: {
            background: `var(--ht-surface-lift)`,
            borderTop: `1px solid var(--ht-rule-strong)`,
          },
          children: n,
        }),
    ],
  });
}
var s,
  c = e(() => {
    n(), (s = t());
  });
function l({ children: e, size: t = `default`, className: n, style: i }) {
  return (0, u.jsx)(`div`, {
    className: r(`w-full mx-auto px-4 md:px-8 lg:px-12`, d[t], n),
    style: i,
    children: e,
  });
}
var u,
  d,
  f = e(() => {
    n(),
      (u = t()),
      (d = { narrow: `max-w-[880px]`, default: `max-w-[1440px]`, wide: `max-w-[1920px]` });
  });
function p({ brand: e, center: t, end: n, className: i }) {
  return (0, m.jsxs)(`div`, {
    className: r(`flex items-center justify-between gap-4 px-6 py-3 min-h-[56px]`, i),
    children: [
      (0, m.jsx)(`div`, {
        className: `flex items-center gap-3 shrink-0`,
        children: e ?? (0, m.jsx)(a, { variant: `wordmark`, size: 22 }),
      }),
      (0, m.jsx)(`div`, { className: `flex-1 max-w-[600px] mx-auto`, children: t }),
      (0, m.jsx)(`div`, { className: `flex items-center gap-2 shrink-0`, children: n }),
    ],
  });
}
var m,
  h = e(() => {
    i(), n(), (m = t());
  });
export { o as a, f as i, h as n, c as o, l as r, p as t };
