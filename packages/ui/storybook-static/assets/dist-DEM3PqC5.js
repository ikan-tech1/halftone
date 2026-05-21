import {
  d as c,
  r as d,
  s as f,
  y as h,
  g as l,
  v as m,
  _ as o,
  u as p,
  a as s,
  i as u,
} from './dist-BH8YIHEa.js';
import { r as a, n as i } from './dist-Bgq8Fmzx.js';
import { n as b, t as x } from './dist-DTv33X6Z.js';
import { i as _, a as g, o as v, r as y } from './dist-DUfsJjfT.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function S(e, t) {
  return t === `rtl`
    ? e === `ArrowLeft`
      ? `ArrowRight`
      : e === `ArrowRight`
        ? `ArrowLeft`
        : e
    : e;
}
function C(e, t, n) {
  const r = S(e.key, n);
  if (
    !(t === `vertical` && [`ArrowLeft`, `ArrowRight`].includes(r)) &&
    !(t === `horizontal` && [`ArrowUp`, `ArrowDown`].includes(r))
  )
    return H[r];
}
function w(e, t = !1) {
  const n = document.activeElement;
  for (const r of e)
    if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
function T(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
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
      h(),
      c(),
      i(),
      o(),
      g(),
      f(),
      y(),
      d(),
      x(),
      (D = r()),
      (O = `rovingFocusGroup.onEntryFocus`),
      (k = { bubbles: !1, cancelable: !0 }),
      (A = `RovingFocusGroup`),
      ([j, M, N] = p(A)),
      ([P, F] = l(A, [N])),
      ([I, L] = P(A)),
      (R = E.forwardRef((e, t) =>
        (0, D.jsx)(j.Provider, {
          scope: e.__scopeRovingFocusGroup,
          children: (0, D.jsx)(j.Slot, {
            scope: e.__scopeRovingFocusGroup,
            children: (0, D.jsx)(z, { ...e, ref: t }),
          }),
        }),
      )),
      (R.displayName = A),
      (z = E.forwardRef((e, t) => {
        const {
            __scopeRovingFocusGroup: n,
            orientation: r,
            loop: i = !1,
            dir: o,
            currentTabStopId: c,
            defaultCurrentTabStopId: l,
            onCurrentTabStopIdChange: d,
            onEntryFocus: f,
            preventScrollOnEntryFocus: p = !1,
            ...h
          } = e,
          g = E.useRef(null),
          v = a(t, g),
          y = b(o),
          [x, S] = u({ prop: c, defaultProp: l ?? null, onChange: d, caller: A }),
          [C, T] = E.useState(!1),
          j = _(f),
          N = M(n),
          P = E.useRef(!1),
          [F, L] = E.useState(0);
        return (
          E.useEffect(() => {
            const e = g.current;
            if (e) return e.addEventListener(O, j), () => e.removeEventListener(O, j);
          }, [j]),
          (0, D.jsx)(I, {
            scope: n,
            orientation: r,
            dir: y,
            loop: i,
            currentTabStopId: x,
            onItemFocus: E.useCallback((e) => S(e), [S]),
            onItemShiftTab: E.useCallback(() => T(!0), []),
            onFocusableItemAdd: E.useCallback(() => L((e) => e + 1), []),
            onFocusableItemRemove: E.useCallback(() => L((e) => e - 1), []),
            children: (0, D.jsx)(s.div, {
              tabIndex: C || F === 0 ? -1 : 0,
              'data-orientation': r,
              ...h,
              ref: v,
              style: { outline: `none`, ...e.style },
              onMouseDown: m(e.onMouseDown, () => {
                P.current = !0;
              }),
              onFocus: m(e.onFocus, (e) => {
                const t = !P.current;
                if (e.target === e.currentTarget && t && !C) {
                  const t = new CustomEvent(O, k);
                  if ((e.currentTarget.dispatchEvent(t), !t.defaultPrevented)) {
                    const e = N().filter((e) => e.focusable);
                    w(
                      [e.find((e) => e.active), e.find((e) => e.id === x), ...e]
                        .filter(Boolean)
                        .map((e) => e.ref.current),
                      p,
                    );
                  }
                }
                P.current = !1;
              }),
              onBlur: m(e.onBlur, () => T(!1)),
            }),
          })
        );
      })),
      (B = `RovingFocusGroupItem`),
      (V = E.forwardRef((e, t) => {
        const {
            __scopeRovingFocusGroup: n,
            focusable: r = !0,
            active: i = !1,
            tabStopId: a,
            children: o,
            ...c
          } = e,
          l = v(),
          u = a || l,
          d = L(B, n),
          f = d.currentTabStopId === u,
          p = M(n),
          { onFocusableItemAdd: h, onFocusableItemRemove: g, currentTabStopId: _ } = d;
        return (
          E.useEffect(() => {
            if (r) return h(), () => g();
          }, [r, h, g]),
          (0, D.jsx)(j.ItemSlot, {
            scope: n,
            id: u,
            focusable: r,
            active: i,
            children: (0, D.jsx)(s.span, {
              tabIndex: f ? 0 : -1,
              'data-orientation': d.orientation,
              ...c,
              ref: t,
              onMouseDown: m(e.onMouseDown, (e) => {
                r ? d.onItemFocus(u) : e.preventDefault();
              }),
              onFocus: m(e.onFocus, () => d.onItemFocus(u)),
              onKeyDown: m(e.onKeyDown, (e) => {
                if (e.key === `Tab` && e.shiftKey) {
                  d.onItemShiftTab();
                  return;
                }
                if (e.target !== e.currentTarget) return;
                const t = C(e, d.orientation, d.dir);
                if (t !== void 0) {
                  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
                  e.preventDefault();
                  let n = p()
                    .filter((e) => e.focusable)
                    .map((e) => e.ref.current);
                  if (t === `last`) n.reverse();
                  else if (t === `prev` || t === `next`) {
                    t === `prev` && n.reverse();
                    const r = n.indexOf(e.currentTarget);
                    n = d.loop ? T(n, r + 1) : n.slice(r + 1);
                  }
                  setTimeout(() => w(n));
                }
              }),
              children:
                typeof o == `function` ? o({ isCurrentTabStop: f, hasTabStop: _ != null }) : o,
            }),
          })
        );
      })),
      (V.displayName = B),
      (H = {
        ArrowLeft: `prev`,
        ArrowUp: `prev`,
        ArrowRight: `next`,
        ArrowDown: `next`,
        PageUp: `first`,
        Home: `first`,
        PageDown: `last`,
        End: `last`,
      }),
      (U = R),
      (W = V);
  });
export { G as i, U as n, F as r, W as t };
