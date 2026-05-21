import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { s as a, c as i } from './sampleData-l041XLhr.js';
function o({ artist: e, shape: t = `circle`, size: n = 180, onClick: i, className: o, style: c }) {
  return (0, s.jsxs)(`button`, {
    type: `button`,
    onClick: i,
    className: r(
      `group block text-left`,
      `transition-transform duration-micro ease-confident hover:-translate-y-0.5`,
      o,
    ),
    style: c,
    children: [
      (0, s.jsx)(`span`, {
        className: `block overflow-hidden`,
        style: { borderRadius: t === `circle` ? `50%` : `var(--ht-radius-sharp)` },
        children: (0, s.jsx)(a, {
          src: e.imageUrl,
          alt: e.name,
          size: n,
          radius: `sharp`,
          fallbackColor: `var(--ht-bruise)`,
        }),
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
