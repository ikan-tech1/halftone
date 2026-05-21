import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { r as c, y as d, s as l, a as o, i as s, v as u } from './dist-BH8YIHEa.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
var f,
  p,
  m,
  h,
  g,
  _ = t(() => {
    (f = e(n(), 1)),
      d(),
      c(),
      l(),
      (p = r()),
      (m = `Toggle`),
      (h = f.forwardRef((e, t) => {
        const { pressed: n, defaultPressed: r, onPressedChange: i, ...a } = e,
          [c, l] = s({ prop: n, onChange: i, defaultProp: r ?? !1, caller: m });
        return (0, p.jsx)(o.button, {
          type: `button`,
          'aria-pressed': c,
          'data-state': c ? `on` : `off`,
          'data-disabled': e.disabled ? `` : void 0,
          ...a,
          ref: t,
          onClick: u(e.onClick, () => {
            e.disabled || l(!c);
          }),
        });
      })),
      (h.displayName = m),
      (g = h);
  }),
  v,
  y,
  b,
  x = t(() => {
    _(),
      (v = e(n(), 1)),
      i(),
      (y = r()),
      (b = (0, v.forwardRef)(({ label: e, children: t, className: n, ...r }, i) =>
        (0, y.jsx)(g, {
          ref: i,
          'aria-label': e,
          className: a(
            `inline-flex items-center justify-center h-9 px-3 gap-2`,
            `rounded-small text-body-sm font-body font-medium`,
            `border border-rule bg-surface-lift text-text`,
            `data-[state=on]:bg-accent data-[state=on]:text-accent-text data-[state=on]:border-transparent`,
            `transition-[background,color] duration-micro ease-confident`,
            `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
            n,
          ),
          ...r,
          children: t,
        }),
      ));
  });
export { x as n, b as t };
