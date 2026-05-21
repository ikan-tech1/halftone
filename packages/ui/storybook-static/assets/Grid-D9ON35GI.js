import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
function i({
  children: e,
  cols: t = { sm: 4, md: 8, lg: 12 },
  gapX: n = 6,
  gapY: i = 8,
  className: a,
  style: s,
}) {
  const c = {
    display: `grid`,
    gridTemplateColumns: `repeat(var(--ht-cols, ${t.sm ?? 4}), minmax(0, 1fr))`,
    columnGap: `var(--ht-space-${n})`,
    rowGap: `var(--ht-space-${i})`,
    '--ht-cols': t.sm ?? 4,
    ...s,
  };
  return (0, o.jsx)(`div`, {
    className: r(`ht-grid`, a),
    style: c,
    'data-cols-md': t.md ?? 8,
    'data-cols-lg': t.lg ?? 12,
    children: e,
  });
}
function a({ children: e, span: t = { sm: 4 }, start: n, className: i, style: a }) {
  const s = {
    gridColumn: `${n?.sm ?? `auto`} / span var(--ht-span, ${t.sm ?? 4})`,
    '--ht-span': t.sm ?? 4,
    ...a,
  };
  return (0, o.jsx)(`div`, {
    className: r(`ht-grid-item`, i),
    style: s,
    'data-span-md': t.md ?? t.sm,
    'data-span-lg': t.lg ?? t.md ?? t.sm,
    children: e,
  });
}
var o,
  s = e(() => {
    n(), (o = t());
  });
export { a as n, s as r, i as t };
