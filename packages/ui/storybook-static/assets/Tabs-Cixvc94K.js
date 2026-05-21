import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { g as c, s as d, v as f, i as l, _ as o, y as p, a as s, r as u } from './dist-BH8YIHEa.js';
import { t as C, r as S, i as b, n as x } from './dist-DEM3PqC5.js';
import { n as v, t as y } from './dist-DTv33X6Z.js';
import { t as _, o as g, n as h, a as m } from './dist-DUfsJjfT.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function w(e, t) {
  return `${e}-trigger-${t}`;
}
function T(e, t) {
  return `${e}-content-${t}`;
}
var E,
  D,
  O,
  k,
  A,
  j,
  M,
  N,
  P,
  F,
  I,
  L,
  R,
  z,
  B,
  V,
  H,
  U,
  W,
  G = t(() => {
    (E = e(n(), 1)),
      p(),
      o(),
      b(),
      h(),
      d(),
      y(),
      u(),
      m(),
      (D = r()),
      (O = `Tabs`),
      ([k, A] = c(O, [S])),
      (j = S()),
      ([M, N] = k(O)),
      (P = E.forwardRef((e, t) => {
        const {
            __scopeTabs: n,
            value: r,
            onValueChange: i,
            defaultValue: a,
            orientation: o = `horizontal`,
            dir: c,
            activationMode: u = `automatic`,
            ...d
          } = e,
          f = v(c),
          [p, m] = l({ prop: r, onChange: i, defaultProp: a ?? ``, caller: O });
        return (0, D.jsx)(M, {
          scope: n,
          baseId: g(),
          value: p,
          onValueChange: m,
          orientation: o,
          dir: f,
          activationMode: u,
          children: (0, D.jsx)(s.div, { dir: f, 'data-orientation': o, ...d, ref: t }),
        });
      })),
      (P.displayName = O),
      (F = `TabsList`),
      (I = E.forwardRef((e, t) => {
        const { __scopeTabs: n, loop: r = !0, ...i } = e,
          a = N(F, n),
          o = j(n);
        return (0, D.jsx)(x, {
          asChild: !0,
          ...o,
          orientation: a.orientation,
          dir: a.dir,
          loop: r,
          children: (0, D.jsx)(s.div, {
            role: `tablist`,
            'aria-orientation': a.orientation,
            ...i,
            ref: t,
          }),
        });
      })),
      (I.displayName = F),
      (L = `TabsTrigger`),
      (R = E.forwardRef((e, t) => {
        const { __scopeTabs: n, value: r, disabled: i = !1, ...a } = e,
          o = N(L, n),
          c = j(n),
          l = w(o.baseId, r),
          u = T(o.baseId, r),
          d = r === o.value;
        return (0, D.jsx)(C, {
          asChild: !0,
          ...c,
          focusable: !i,
          active: d,
          children: (0, D.jsx)(s.button, {
            type: `button`,
            role: `tab`,
            'aria-selected': d,
            'aria-controls': u,
            'data-state': d ? `active` : `inactive`,
            'data-disabled': i ? `` : void 0,
            disabled: i,
            id: l,
            ...a,
            ref: t,
            onMouseDown: f(e.onMouseDown, (e) => {
              !i && e.button === 0 && e.ctrlKey === !1 ? o.onValueChange(r) : e.preventDefault();
            }),
            onKeyDown: f(e.onKeyDown, (e) => {
              [` `, `Enter`].includes(e.key) && o.onValueChange(r);
            }),
            onFocus: f(e.onFocus, () => {
              const e = o.activationMode !== `manual`;
              !d && !i && e && o.onValueChange(r);
            }),
          }),
        });
      })),
      (R.displayName = L),
      (z = `TabsContent`),
      (B = E.forwardRef((e, t) => {
        const { __scopeTabs: n, value: r, forceMount: i, children: a, ...o } = e,
          c = N(z, n),
          l = w(c.baseId, r),
          u = T(c.baseId, r),
          d = r === c.value,
          f = E.useRef(d);
        return (
          E.useEffect(() => {
            const e = requestAnimationFrame(() => (f.current = !1));
            return () => cancelAnimationFrame(e);
          }, []),
          (0, D.jsx)(_, {
            present: i || d,
            children: ({ present: n }) =>
              (0, D.jsx)(s.div, {
                'data-state': d ? `active` : `inactive`,
                'data-orientation': c.orientation,
                role: `tabpanel`,
                'aria-labelledby': l,
                hidden: !n,
                id: u,
                tabIndex: 0,
                ...o,
                ref: t,
                style: { ...e.style, animationDuration: f.current ? `0s` : void 0 },
                children: n && a,
              }),
          })
        );
      })),
      (B.displayName = z),
      (V = P),
      (H = I),
      (U = R),
      (W = B);
  });
function K({ variant: e = `underline`, children: t, ...n }) {
  return (0, J.jsx)(V, { 'data-variant': e, ...n, children: t });
}
var q,
  J,
  Y,
  X,
  Z,
  Q = t(() => {
    G(),
      (q = e(n(), 1)),
      i(),
      (J = r()),
      (Y = (0, q.forwardRef)(({ className: e, ...t }, n) =>
        (0, J.jsx)(H, {
          ref: n,
          className: a(
            `flex items-center gap-1`,
            `[[data-variant=underline]_&]:border-b [[data-variant=underline]_&]:border-rule`,
            `[[data-variant=pill]_&]:bg-surface-sunk [[data-variant=pill]_&]:p-1 [[data-variant=pill]_&]:rounded-pill`,
            e,
          ),
          ...t,
        }),
      )),
      (X = (0, q.forwardRef)(({ className: e, children: t, ...n }, r) =>
        (0, J.jsx)(U, {
          ref: r,
          className: a(
            `inline-flex items-center justify-center gap-2 font-body font-medium text-body`,
            `cursor-pointer select-none whitespace-nowrap`,
            `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
            `[[data-variant=underline]_&]:px-3 [[data-variant=underline]_&]:py-3`,
            `[[data-variant=underline]_&]:text-text-muted`,
            `[[data-variant=underline]_&]:border-b-2 [[data-variant=underline]_&]:border-transparent`,
            `[[data-variant=underline]_&]:-mb-px`,
            `[[data-variant=underline]_&[data-state=active]]:text-text`,
            `[[data-variant=underline]_&[data-state=active]]:border-accent`,
            `[[data-variant=pill]_&]:px-4 [[data-variant=pill]_&]:py-2 [[data-variant=pill]_&]:rounded-pill`,
            `[[data-variant=pill]_&]:text-text-muted`,
            `[[data-variant=pill]_&[data-state=active]]:bg-surface-lift [[data-variant=pill]_&[data-state=active]]:text-text [[data-variant=pill]_&[data-state=active]]:shadow-paper`,
            `transition-[color,background-color,border-color] duration-micro ease-confident`,
            e,
          ),
          ...n,
          children: t,
        }),
      )),
      (Z = (0, q.forwardRef)(({ className: e, ...t }, n) =>
        (0, J.jsx)(W, { ref: n, className: a(`focus-visible:outline-none`, e), ...t }),
      ));
  });
export { Q as a, K as i, Y as n, Z as r, X as t };
