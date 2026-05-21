import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
var o,
  s,
  c,
  l,
  u,
  d = t(() => {
    (o = e(n(), 1)),
      i(),
      (s = r()),
      (c = {
        paper: `bg-surface`,
        sunk: `bg-surface-sunk`,
        lifted: `bg-surface-lift shadow-paper`,
        outline: `bg-transparent border border-rule`,
      }),
      (l = { sharp: `rounded-sharp`, card: `rounded-card`, sheet: `rounded-sheet` }),
      (u = (0, o.forwardRef)(
        (
          {
            variant: e = `paper`,
            radius: t = `sharp`,
            padding: n = 6,
            className: r,
            children: i,
            ...o
          },
          u,
        ) =>
          (0, s.jsx)(`div`, {
            ref: u,
            className: a(c[e], l[t], r),
            style: { padding: `var(--ht-space-${n})` },
            ...o,
            children: i,
          }),
      ));
  });
export { d as n, u as t };
