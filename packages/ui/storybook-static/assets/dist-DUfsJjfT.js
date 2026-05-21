import { c as a, l as o } from './dist-BH8YIHEa.js';
import { r as i, n as r } from './dist-Bgq8Fmzx.js';
import { C as n } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function s(e) {
  const [t, n] = c.useState(l());
  return (
    o(() => {
      e || n((e) => e ?? String(u++));
    }, [e]),
    e || (t ? `radix-${t}` : ``)
  );
}
var c,
  l,
  u,
  d = t(() => {
    (c = e(n(), 1)), a(), (l = c.useId || (() => void 0)), (u = 0);
  });
function f(e) {
  const t = p.useRef(e);
  return (
    p.useEffect(() => {
      t.current = e;
    }),
    p.useMemo(
      () =>
        (...e) =>
          t.current?.(...e),
      [],
    )
  );
}
var p,
  m = t(() => {
    p = e(n(), 1);
  });
function h(e, t) {
  return b.useReducer((e, n) => t[e][n] ?? e, e);
}
function g(e) {
  const [t, n] = y.useState(),
    r = y.useRef(null),
    i = y.useRef(e),
    a = y.useRef(`none`),
    [s, c] = h(e ? `mounted` : `unmounted`, {
      mounted: { UNMOUNT: `unmounted`, ANIMATION_OUT: `unmountSuspended` },
      unmountSuspended: { MOUNT: `mounted`, ANIMATION_END: `unmounted` },
      unmounted: { MOUNT: `mounted` },
    });
  return (
    y.useEffect(() => {
      const e = _(r.current);
      a.current = s === `mounted` ? e : `none`;
    }, [s]),
    o(() => {
      const t = r.current,
        n = i.current;
      if (n !== e) {
        const r = a.current,
          o = _(t);
        e
          ? c(`MOUNT`)
          : o === `none` || t?.display === `none`
            ? c(`UNMOUNT`)
            : c(n && r !== o ? `ANIMATION_OUT` : `UNMOUNT`),
          (i.current = e);
      }
    }, [e, c]),
    o(() => {
      if (t) {
        let e,
          n = t.ownerDocument.defaultView ?? window,
          o = (a) => {
            const o = _(r.current).includes(CSS.escape(a.animationName));
            if (a.target === t && o && (c(`ANIMATION_END`), !i.current)) {
              const r = t.style.animationFillMode;
              (t.style.animationFillMode = `forwards`),
                (e = n.setTimeout(() => {
                  t.style.animationFillMode === `forwards` && (t.style.animationFillMode = r);
                }));
            }
          },
          s = (e) => {
            e.target === t && (a.current = _(r.current));
          };
        return (
          t.addEventListener(`animationstart`, s),
          t.addEventListener(`animationcancel`, o),
          t.addEventListener(`animationend`, o),
          () => {
            n.clearTimeout(e),
              t.removeEventListener(`animationstart`, s),
              t.removeEventListener(`animationcancel`, o),
              t.removeEventListener(`animationend`, o);
          }
        );
      } else c(`ANIMATION_END`);
    }, [t, c]),
    {
      isPresent: [`mounted`, `unmountSuspended`].includes(s),
      ref: y.useCallback((e) => {
        (r.current = e ? getComputedStyle(e) : null), n(e);
      }, []),
    }
  );
}
function _(e) {
  return e?.animationName || `none`;
}
function v(e) {
  let t = Object.getOwnPropertyDescriptor(e.props, `ref`)?.get,
    n = t && `isReactWarning` in t && t.isReactWarning;
  return n
    ? e.ref
    : ((t = Object.getOwnPropertyDescriptor(e, `ref`)?.get),
      (n = t && `isReactWarning` in t && t.isReactWarning),
      n ? e.props.ref : e.props.ref || e.ref);
}
var y,
  b,
  x,
  S = t(() => {
    (y = e(n(), 1)),
      r(),
      a(),
      (b = e(n(), 1)),
      (x = (e) => {
        const { present: t, children: n } = e,
          r = g(t),
          a = typeof n == `function` ? n({ present: r.isPresent }) : y.Children.only(n),
          o = i(r.ref, v(a));
        return typeof n == `function` || r.isPresent ? y.cloneElement(a, { ref: o }) : null;
      }),
      (x.displayName = `Presence`);
  });
export { d as a, f as i, S as n, s as o, m as r, x as t };
