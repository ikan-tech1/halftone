import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
var o,
  s,
  c,
  l,
  u = t(() => {
    (o = e(n(), 1)),
      i(),
      (s = r()),
      (c = {
        sm: `h-8 text-body-sm`,
        md: `h-10 text-body`,
        lg: `h-12 text-body-lg`,
        search: `h-14 text-body-lg`,
      }),
      (l = (0, o.forwardRef)(
        ({ size: e = `md`, leadingIcon: t, trailingIcon: n, invalid: r, className: i, ...o }, l) =>
          (0, s.jsxs)(`div`, {
            className: a(
              `inline-flex w-full items-center gap-2 px-3`,
              `rounded-small border bg-surface-lift`,
              `transition-[border-color] duration-micro ease-confident`,
              `focus-within:outline-2 focus-within:outline-focus focus-within:outline-offset-2`,
              r ? `border-hot-coral` : `border-rule`,
              c[e],
              i,
            ),
            children: [
              t &&
                (0, s.jsx)(`span`, {
                  'aria-hidden': !0,
                  className: `shrink-0 text-text-muted inline-flex`,
                  children: t,
                }),
              (0, s.jsx)(`input`, {
                ref: l,
                'aria-invalid': r || void 0,
                className: a(
                  `flex-1 min-w-0 bg-transparent outline-none`,
                  `placeholder:text-text-muted`,
                  `font-body text-text`,
                ),
                ...o,
              }),
              n &&
                (0, s.jsx)(`span`, {
                  'aria-hidden': !0,
                  className: `shrink-0 text-text-muted inline-flex`,
                  children: n,
                }),
            ],
          }),
      ));
  });
export { u as n, l as t };
