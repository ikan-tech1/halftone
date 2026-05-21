import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { n as o, t as s } from './dist-Bgq8Fmzx.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function c(e) {
  return typeof e == `object` && !!e && `then` in e;
}
function l(e) {
  return (
    typeof e == `object` &&
    !!e &&
    `$$typeof` in e &&
    e.$$typeof === _ &&
    `_payload` in e &&
    c(e._payload)
  );
}
function u(e) {
  const t = d(e),
    n = h.forwardRef((e, n) => {
      let { children: r, ...i } = e;
      l(r) && typeof v == `function` && (r = v(r._payload));
      const a = h.Children.toArray(r),
        o = a.find(f);
      if (o) {
        const e = o.props.children,
          r = a.map((t) =>
            t === o
              ? h.Children.count(e) > 1
                ? h.Children.only(null)
                : h.isValidElement(e)
                  ? e.props.children
                  : null
              : t,
          );
        return (0, g.jsx)(t, {
          ...i,
          ref: n,
          children: h.isValidElement(e) ? h.cloneElement(e, void 0, r) : null,
        });
      }
      return (0, g.jsx)(t, { ...i, ref: n, children: r });
    });
  return (n.displayName = `${e}.Slot`), n;
}
function d(e) {
  const t = h.forwardRef((e, t) => {
    let { children: n, ...r } = e;
    if ((l(n) && typeof v == `function` && (n = v(n._payload)), h.isValidElement(n))) {
      const e = m(n),
        i = p(r, n.props);
      return n.type !== h.Fragment && (i.ref = t ? s(t, e) : e), h.cloneElement(n, i);
    }
    return h.Children.count(n) > 1 ? h.Children.only(null) : null;
  });
  return (t.displayName = `${e}.SlotClone`), t;
}
function f(e) {
  return (
    h.isValidElement(e) &&
    typeof e.type == `function` &&
    `__radixId` in e.type &&
    e.type.__radixId === b
  );
}
function p(e, t) {
  const n = { ...t };
  for (const r in t) {
    const i = e[r],
      a = t[r];
    /^on[A-Z]/.test(r)
      ? i && a
        ? (n[r] = (...e) => {
            const t = a(...e);
            return i(...e), t;
          })
        : i && (n[r] = i)
      : r === `style`
        ? (n[r] = { ...i, ...a })
        : r === `className` && (n[r] = [i, a].filter(Boolean).join(` `));
  }
  return { ...e, ...n };
}
function m(e) {
  let t = Object.getOwnPropertyDescriptor(e.props, `ref`)?.get,
    n = t && `isReactWarning` in t && t.isReactWarning;
  return n
    ? e.ref
    : ((t = Object.getOwnPropertyDescriptor(e, `ref`)?.get),
      (n = t && `isReactWarning` in t && t.isReactWarning),
      n ? e.props.ref : e.props.ref || e.ref);
}
var h,
  g,
  _,
  v,
  y,
  b,
  x = t(() => {
    (h = e(n(), 1)),
      o(),
      (g = r()),
      (_ = Symbol.for(`react.lazy`)),
      (v = h.use),
      (y = u(`Slot`)),
      (b = Symbol(`radix.slottable`));
  }),
  S,
  C,
  w,
  T,
  E,
  D = t(() => {
    x(),
      (S = e(n(), 1)),
      i(),
      (C = r()),
      (w = {
        sm: `h-8 px-3 text-body-sm`,
        md: `h-10 px-4 text-body`,
        lg: `h-[52px] px-6 text-body-lg`,
      }),
      (T = {
        primary: `bg-accent text-accent-text hover:brightness-95 active:brightness-90`,
        secondary: `bg-surface-lift text-text border border-rule-strong hover:bg-surface-sunk`,
        ghost: `bg-transparent text-text hover:underline underline-offset-4 decoration-2`,
        editorial: `bg-transparent text-text italic font-display hover:text-accent decoration-2 underline-offset-4 hover:underline`,
        machine: `bg-ai text-ink font-machine uppercase tracking-tight hover:brightness-95`,
        destructive: `bg-hot-coral text-paper hover:brightness-95 active:brightness-90`,
      }),
      (E = (0, S.forwardRef)(
        (
          {
            variant: e = `primary`,
            size: t = `md`,
            asChild: n,
            leadingIcon: r,
            trailingIcon: i,
            loading: o,
            disabled: s,
            className: c,
            children: l,
            type: u,
            ...d
          },
          f,
        ) =>
          (0, C.jsxs)(n ? y : `button`, {
            ref: f,
            type: n ? void 0 : (u ?? `button`),
            disabled: s || o,
            'aria-busy': o || void 0,
            className: a(
              `inline-flex items-center justify-center gap-2 select-none`,
              `rounded-small whitespace-nowrap`,
              `font-body font-medium`,
              `transition-[background,color,filter] duration-micro ease-confident`,
              `disabled:opacity-50 disabled:cursor-not-allowed`,
              `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
              w[t],
              T[e],
              c,
            ),
            ...d,
            children: [
              o
                ? (0, C.jsx)(`span`, {
                    'aria-hidden': !0,
                    className: `inline-block h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-spin`,
                  })
                : r,
              l,
              i,
            ],
          }),
      ));
  });
export { D as n, E as t };
