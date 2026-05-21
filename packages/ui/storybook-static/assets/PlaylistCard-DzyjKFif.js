import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { s as a, c as i } from './sampleData-l041XLhr.js';
function o({ playlist: e, size: t = 200, onClick: n, className: i }) {
  const o = e.coverUrls?.slice(0, 4) ?? [],
    c = Math.floor(t / 2);
  return (0, s.jsxs)(`button`, {
    type: `button`,
    onClick: n,
    className: r(
      `group relative block text-left`,
      `transition-transform duration-micro ease-confident hover:-translate-y-0.5`,
      i,
    ),
    children: [
      o.length === 1
        ? (0, s.jsx)(a, { src: o[0], alt: e.name, size: t, radius: `sharp` })
        : (0, s.jsx)(`div`, {
            className: `grid`,
            style: {
              width: t,
              height: t,
              gridTemplateColumns: `1fr 1fr`,
              background: `var(--ht-surface-sunk)`,
            },
            'aria-label': e.name,
            children: [0, 1, 2, 3].map((t) =>
              (0, s.jsx)(
                a,
                { src: o[t], alt: `Cover ${t + 1} of ${e.name}`, size: c, radius: `sharp` },
                t,
              ),
            ),
          }),
      e.dj &&
        (0, s.jsx)(`span`, {
          className: `absolute top-2 left-2 px-2 py-0.5 font-machine text-micro uppercase tracking-loose`,
          style: {
            background: `var(--ht-acid-lime)`,
            color: `var(--ht-ink)`,
            borderRadius: `var(--ht-radius-sharp)`,
          },
          children: `DJ`,
        }),
      (0, s.jsxs)(`div`, {
        className: `mt-3 flex flex-col gap-1 max-w-full`,
        children: [
          (0, s.jsx)(`span`, {
            className: `font-body font-semibold text-text truncate block`,
            style: { fontSize: `var(--ht-size-body)` },
            children: e.name,
          }),
          e.caption &&
            (0, s.jsx)(`span`, {
              className: `font-mono text-caption text-text-muted truncate block tracking-loose`,
              children: e.caption,
            }),
        ],
      }),
    ],
  });
}
var s,
  c = e(() => {
    n(), i(), (s = t());
  });
export { c as n, o as t };
