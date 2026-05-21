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
        sm: { box: `h-8 w-8`, icon: 16 },
        md: { box: `h-10 w-10`, icon: 20 },
        lg: { box: `h-12 w-12`, icon: 24 },
      }),
      (l = {
        ghost: `bg-transparent text-text hover:bg-surface-sunk`,
        solid: `bg-surface-lift text-text border border-rule hover:bg-surface-sunk`,
        accent: `bg-accent text-accent-text hover:brightness-95`,
      }),
      (u = (0, o.forwardRef)(
        (
          {
            label: e,
            children: t,
            variant: n = `ghost`,
            size: r = `md`,
            className: i,
            type: o,
            ...u
          },
          d,
        ) => {
          const { box: f } = c[r];
          return (0, s.jsx)(`button`, {
            ref: d,
            type: o ?? `button`,
            'aria-label': e,
            className: a(
              `inline-flex items-center justify-center`,
              `rounded-small`,
              `transition-[background,color] duration-micro ease-confident`,
              `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
              `disabled:opacity-50 disabled:cursor-not-allowed`,
              f,
              l[n],
              i,
            ),
            ...u,
            children: (0, s.jsx)(`span`, {
              'aria-hidden': !0,
              style: { width: c[r].icon, height: c[r].icon, display: `inline-flex` },
              children: t,
            }),
          });
        },
      ));
  });
export { d as n, u as t };
