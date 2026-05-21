import { n as l, t as u } from './Button-C2dhS7Sh.js';
import { n as d, t as f } from './Card-CtXDaUj9.js';
import { r as O, a as fe, t as k, n as me, i as pe } from './Tabs-Cixvc94K.js';
import { t as a, n as i } from './cn-DJfF_MAJ.js';
import {
  y as S,
  g as _,
  s as b,
  f as ee,
  d as g,
  c as h,
  u as ie,
  a as m,
  m as ne,
  _ as p,
  o as re,
  l as te,
  i as v,
  v as x,
  r as y,
} from './dist-BH8YIHEa.js';
import { t as c, n as o, r as s } from './dist-Bgq8Fmzx.js';
import { i as D, t as de, n as le, r as ue } from './dist-DEM3PqC5.js';
import { t as ce, n as se } from './dist-DTv33X6Z.js';
import { a as C, t as E, r as T, n as ae, o as oe, i as w } from './dist-DUfsJjfT.js';
import { t as ge, n as he } from './dist-HN_OFWqb.js';
import {
  r as Ae,
  h as Ce,
  n as De,
  m as Ee,
  t as Me,
  u as Ne,
  o as Oe,
  v as Pe,
  g as Se,
  l as Te,
  a as _e,
  d as be,
  s as je,
  p as ke,
  b as ve,
  i as we,
  f as xe,
  c as ye,
} from './es2015-eNTXdxiz.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function Fe({ variant: e = `rect`, width: t, height: n, className: r, style: i }) {
  const o = typeof t == `number` ? `${t}px` : (t ?? `100%`),
    s = typeof n == `number` ? `${n}px` : (n ?? (e === `text` ? `1em` : `100%`)),
    c = e === `circle` ? `50%` : e === `cover` ? `var(--ht-radius-card)` : `var(--ht-radius-sharp)`;
  return (0, Ie.jsx)(`span`, {
    'aria-busy': `true`,
    'aria-live': `polite`,
    className: a(`relative inline-block overflow-hidden`, r),
    style: {
      width: o,
      height: s,
      background: `var(--ht-surface-sunk)`,
      borderRadius: c,
      backgroundImage: `radial-gradient(circle at 50% 50%, var(--ht-rule-strong) 18%, transparent 24%)`,
      backgroundSize: `10px 10px`,
      opacity: 0.55,
      animation: `ht-breathe 2.4s ease-in-out infinite`,
      ...i,
    },
    children: (0, Ie.jsx)(`style`, {
      children: `@keyframes ht-breathe { 0%, 100% { opacity: .35 } 50% { opacity: .65 } }
        @media (prefers-reduced-motion: reduce) { [aria-busy] { animation: none !important } }`,
    }),
  });
}
var Ie,
  Le = t(() => {
    i(), (Ie = r());
  });
function Re({ size: e = 18, className: t, style: n, label: r = `Loading` }) {
  return (0, A.jsxs)(`span`, {
    role: `status`,
    'aria-label': r,
    className: a(`inline-flex`, t),
    style: n,
    children: [
      (0, A.jsxs)(`svg`, {
        width: e,
        height: e,
        viewBox: `0 0 18 18`,
        'aria-hidden': !0,
        style: { animation: `ht-spin 720ms linear infinite` },
        children: [
          (0, A.jsx)(`circle`, {
            cx: `9`,
            cy: `2`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.95`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `14`,
            cy: `4.5`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.8`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `16`,
            cy: `9`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.65`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `14`,
            cy: `13.5`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.5`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `9`,
            cy: `16`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.4`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `4`,
            cy: `13.5`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.3`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `2`,
            cy: `9`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.25`,
          }),
          (0, A.jsx)(`circle`, {
            cx: `4`,
            cy: `4.5`,
            r: `1.4`,
            fill: `currentColor`,
            opacity: `0.2`,
          }),
        ],
      }),
      (0, A.jsx)(`style`, {
        children: `@keyframes ht-spin { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: reduce) { [role="status"] svg { animation: none !important } }`,
      }),
    ],
  });
}
var A,
  ze = t(() => {
    i(), (A = r());
  });
function Be(e, t) {
  return Ye.useReducer((e, n) => t[e][n] ?? e, e);
}
function Ve(e) {
  return e ? Number.parseInt(e, 10) : 0;
}
function He(e, t) {
  const n = e / t;
  return isNaN(n) ? 0 : n;
}
function Ue(e) {
  const t = He(e.viewport, e.content),
    n = e.scrollbar.paddingStart + e.scrollbar.paddingEnd,
    r = (e.scrollbar.size - n) * t;
  return Math.max(r, 18);
}
function We(e, t, n, r = `ltr`) {
  const i = Ue(n),
    a = i / 2,
    o = t || a,
    s = i - o,
    c = n.scrollbar.paddingStart + o,
    l = n.scrollbar.size - n.scrollbar.paddingEnd - s,
    u = n.content - n.viewport,
    d = r === `ltr` ? [0, u] : [u * -1, 0];
  return Ke([c, l], d)(e);
}
function Ge(e, t, n = `ltr`) {
  const r = Ue(t),
    i = t.scrollbar.paddingStart + t.scrollbar.paddingEnd,
    a = t.scrollbar.size - i,
    o = t.content - t.viewport,
    s = a - r,
    c = ge(e, n === `ltr` ? [0, o] : [o * -1, 0]);
  return Ke([0, o], [0, s])(c);
}
function Ke(e, t) {
  return (n) => {
    if (e[0] === e[1] || t[0] === t[1]) return t[0];
    const r = (t[1] - t[0]) / (e[1] - e[0]);
    return t[0] + r * (n - e[0]);
  };
}
function qe(e, t) {
  return e > 0 && e < t;
}
function Je(e, t) {
  const n = w(e),
    r = M.useRef(0);
  return (
    M.useEffect(() => () => window.clearTimeout(r.current), []),
    M.useCallback(() => {
      window.clearTimeout(r.current), (r.current = window.setTimeout(n, t));
    }, [n, t])
  );
}
function j(e, t) {
  const n = w(t);
  te(() => {
    let t = 0;
    if (e) {
      const r = new ResizeObserver(() => {
        cancelAnimationFrame(t), (t = window.requestAnimationFrame(n));
      });
      return (
        r.observe(e),
        () => {
          window.cancelAnimationFrame(t), r.unobserve(e);
        }
      );
    }
  }, [e, n]);
}
var M,
  Ye,
  N,
  Xe,
  Ze,
  Qe,
  $e,
  P,
  et,
  tt,
  nt,
  F,
  rt,
  it,
  at,
  ot,
  st,
  ct,
  lt,
  ut,
  dt,
  ft,
  pt,
  mt,
  ht,
  gt,
  _t,
  vt,
  yt,
  bt,
  xt,
  St,
  Ct,
  wt,
  Tt = t(() => {
    (M = e(n(), 1)),
      b(),
      ae(),
      p(),
      o(),
      T(),
      ce(),
      h(),
      he(),
      S(),
      (Ye = e(n(), 1)),
      (N = r()),
      (Xe = `ScrollArea`),
      ([Ze, Qe] = _(Xe)),
      ([$e, P] = Ze(Xe)),
      (et = M.forwardRef((e, t) => {
        const {
            __scopeScrollArea: n,
            type: r = `hover`,
            dir: i,
            scrollHideDelay: a = 600,
            ...o
          } = e,
          [c, l] = M.useState(null),
          [u, d] = M.useState(null),
          [f, p] = M.useState(null),
          [h, g] = M.useState(null),
          [ee, _] = M.useState(null),
          [v, te] = M.useState(0),
          [ne, re] = M.useState(0),
          [y, b] = M.useState(!1),
          [ie, x] = M.useState(!1),
          S = s(t, (e) => l(e)),
          C = se(i);
        return (0, N.jsx)($e, {
          scope: n,
          type: r,
          dir: C,
          scrollHideDelay: a,
          scrollArea: c,
          viewport: u,
          onViewportChange: d,
          content: f,
          onContentChange: p,
          scrollbarX: h,
          onScrollbarXChange: g,
          scrollbarXEnabled: y,
          onScrollbarXEnabledChange: b,
          scrollbarY: ee,
          onScrollbarYChange: _,
          scrollbarYEnabled: ie,
          onScrollbarYEnabledChange: x,
          onCornerWidthChange: te,
          onCornerHeightChange: re,
          children: (0, N.jsx)(m.div, {
            dir: C,
            ...o,
            ref: S,
            style: {
              position: `relative`,
              '--radix-scroll-area-corner-width': v + `px`,
              '--radix-scroll-area-corner-height': ne + `px`,
              ...e.style,
            },
          }),
        });
      })),
      (et.displayName = Xe),
      (tt = `ScrollAreaViewport`),
      (nt = M.forwardRef((e, t) => {
        const { __scopeScrollArea: n, children: r, nonce: i, ...a } = e,
          o = P(tt, n),
          c = s(t, M.useRef(null), o.onViewportChange);
        return (0, N.jsxs)(N.Fragment, {
          children: [
            (0, N.jsx)(`style`, {
              dangerouslySetInnerHTML: {
                __html: `[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}`,
              },
              nonce: i,
            }),
            (0, N.jsx)(m.div, {
              'data-radix-scroll-area-viewport': ``,
              ...a,
              ref: c,
              style: {
                overflowX: o.scrollbarXEnabled ? `scroll` : `hidden`,
                overflowY: o.scrollbarYEnabled ? `scroll` : `hidden`,
                ...e.style,
              },
              children: (0, N.jsx)(`div`, {
                ref: o.onContentChange,
                style: { minWidth: `100%`, display: `table` },
                children: r,
              }),
            }),
          ],
        });
      })),
      (nt.displayName = tt),
      (F = `ScrollAreaScrollbar`),
      (rt = M.forwardRef((e, t) => {
        const { forceMount: n, ...r } = e,
          i = P(F, e.__scopeScrollArea),
          { onScrollbarXEnabledChange: a, onScrollbarYEnabledChange: o } = i,
          s = e.orientation === `horizontal`;
        return (
          M.useEffect(
            () => (
              s ? a(!0) : o(!0),
              () => {
                s ? a(!1) : o(!1);
              }
            ),
            [s, a, o],
          ),
          i.type === `hover`
            ? (0, N.jsx)(it, { ...r, ref: t, forceMount: n })
            : i.type === `scroll`
              ? (0, N.jsx)(at, { ...r, ref: t, forceMount: n })
              : i.type === `auto`
                ? (0, N.jsx)(ot, { ...r, ref: t, forceMount: n })
                : i.type === `always`
                  ? (0, N.jsx)(st, { ...r, ref: t })
                  : null
        );
      })),
      (rt.displayName = F),
      (it = M.forwardRef((e, t) => {
        const { forceMount: n, ...r } = e,
          i = P(F, e.__scopeScrollArea),
          [a, o] = M.useState(!1);
        return (
          M.useEffect(() => {
            let e = i.scrollArea,
              t = 0;
            if (e) {
              const n = () => {
                  window.clearTimeout(t), o(!0);
                },
                r = () => {
                  t = window.setTimeout(() => o(!1), i.scrollHideDelay);
                };
              return (
                e.addEventListener(`pointerenter`, n),
                e.addEventListener(`pointerleave`, r),
                () => {
                  window.clearTimeout(t),
                    e.removeEventListener(`pointerenter`, n),
                    e.removeEventListener(`pointerleave`, r);
                }
              );
            }
          }, [i.scrollArea, i.scrollHideDelay]),
          (0, N.jsx)(E, {
            present: n || a,
            children: (0, N.jsx)(ot, { 'data-state': a ? `visible` : `hidden`, ...r, ref: t }),
          })
        );
      })),
      (at = M.forwardRef((e, t) => {
        const { forceMount: n, ...r } = e,
          i = P(F, e.__scopeScrollArea),
          a = e.orientation === `horizontal`,
          o = Je(() => c(`SCROLL_END`), 100),
          [s, c] = Be(`hidden`, {
            hidden: { SCROLL: `scrolling` },
            scrolling: { SCROLL_END: `idle`, POINTER_ENTER: `interacting` },
            interacting: { SCROLL: `interacting`, POINTER_LEAVE: `idle` },
            idle: { HIDE: `hidden`, SCROLL: `scrolling`, POINTER_ENTER: `interacting` },
          });
        return (
          M.useEffect(() => {
            if (s === `idle`) {
              const e = window.setTimeout(() => c(`HIDE`), i.scrollHideDelay);
              return () => window.clearTimeout(e);
            }
          }, [s, i.scrollHideDelay, c]),
          M.useEffect(() => {
            const e = i.viewport,
              t = a ? `scrollLeft` : `scrollTop`;
            if (e) {
              let n = e[t],
                r = () => {
                  const r = e[t];
                  n !== r && (c(`SCROLL`), o()), (n = r);
                };
              return e.addEventListener(`scroll`, r), () => e.removeEventListener(`scroll`, r);
            }
          }, [i.viewport, a, c, o]),
          (0, N.jsx)(E, {
            present: n || s !== `hidden`,
            children: (0, N.jsx)(st, {
              'data-state': s === `hidden` ? `hidden` : `visible`,
              ...r,
              ref: t,
              onPointerEnter: x(e.onPointerEnter, () => c(`POINTER_ENTER`)),
              onPointerLeave: x(e.onPointerLeave, () => c(`POINTER_LEAVE`)),
            }),
          })
        );
      })),
      (ot = M.forwardRef((e, t) => {
        const n = P(F, e.__scopeScrollArea),
          { forceMount: r, ...i } = e,
          [a, o] = M.useState(!1),
          s = e.orientation === `horizontal`,
          c = Je(() => {
            if (n.viewport) {
              const e = n.viewport.offsetWidth < n.viewport.scrollWidth,
                t = n.viewport.offsetHeight < n.viewport.scrollHeight;
              o(s ? e : t);
            }
          }, 10);
        return (
          j(n.viewport, c),
          j(n.content, c),
          (0, N.jsx)(E, {
            present: r || a,
            children: (0, N.jsx)(st, { 'data-state': a ? `visible` : `hidden`, ...i, ref: t }),
          })
        );
      })),
      (st = M.forwardRef((e, t) => {
        const { orientation: n = `vertical`, ...r } = e,
          i = P(F, e.__scopeScrollArea),
          a = M.useRef(null),
          o = M.useRef(0),
          [s, c] = M.useState({
            content: 0,
            viewport: 0,
            scrollbar: { size: 0, paddingStart: 0, paddingEnd: 0 },
          }),
          l = He(s.viewport, s.content),
          u = {
            ...r,
            sizes: s,
            onSizesChange: c,
            hasThumb: l > 0 && l < 1,
            onThumbChange: (e) => (a.current = e),
            onThumbPointerUp: () => (o.current = 0),
            onThumbPointerDown: (e) => (o.current = e),
          };
        function d(e, t) {
          return We(e, o.current, s, t);
        }
        return n === `horizontal`
          ? (0, N.jsx)(ct, {
              ...u,
              ref: t,
              onThumbPositionChange: () => {
                if (i.viewport && a.current) {
                  const e = i.viewport.scrollLeft,
                    t = Ge(e, s, i.dir);
                  a.current.style.transform = `translate3d(${t}px, 0, 0)`;
                }
              },
              onWheelScroll: (e) => {
                i.viewport && (i.viewport.scrollLeft = e);
              },
              onDragScroll: (e) => {
                i.viewport && (i.viewport.scrollLeft = d(e, i.dir));
              },
            })
          : n === `vertical`
            ? (0, N.jsx)(lt, {
                ...u,
                ref: t,
                onThumbPositionChange: () => {
                  if (i.viewport && a.current) {
                    const e = i.viewport.scrollTop,
                      t = Ge(e, s);
                    a.current.style.transform = `translate3d(0, ${t}px, 0)`;
                  }
                },
                onWheelScroll: (e) => {
                  i.viewport && (i.viewport.scrollTop = e);
                },
                onDragScroll: (e) => {
                  i.viewport && (i.viewport.scrollTop = d(e));
                },
              })
            : null;
      })),
      (ct = M.forwardRef((e, t) => {
        const { sizes: n, onSizesChange: r, ...i } = e,
          a = P(F, e.__scopeScrollArea),
          [o, c] = M.useState(),
          l = M.useRef(null),
          u = s(t, l, a.onScrollbarXChange);
        return (
          M.useEffect(() => {
            l.current && c(getComputedStyle(l.current));
          }, [l]),
          (0, N.jsx)(ft, {
            'data-orientation': `horizontal`,
            ...i,
            ref: u,
            sizes: n,
            style: {
              bottom: 0,
              left: a.dir === `rtl` ? `var(--radix-scroll-area-corner-width)` : 0,
              right: a.dir === `ltr` ? `var(--radix-scroll-area-corner-width)` : 0,
              '--radix-scroll-area-thumb-width': Ue(n) + `px`,
              ...e.style,
            },
            onThumbPointerDown: (t) => e.onThumbPointerDown(t.x),
            onDragScroll: (t) => e.onDragScroll(t.x),
            onWheelScroll: (t, n) => {
              if (a.viewport) {
                const r = a.viewport.scrollLeft + t.deltaX;
                e.onWheelScroll(r), qe(r, n) && t.preventDefault();
              }
            },
            onResize: () => {
              l.current &&
                a.viewport &&
                o &&
                r({
                  content: a.viewport.scrollWidth,
                  viewport: a.viewport.offsetWidth,
                  scrollbar: {
                    size: l.current.clientWidth,
                    paddingStart: Ve(o.paddingLeft),
                    paddingEnd: Ve(o.paddingRight),
                  },
                });
            },
          })
        );
      })),
      (lt = M.forwardRef((e, t) => {
        const { sizes: n, onSizesChange: r, ...i } = e,
          a = P(F, e.__scopeScrollArea),
          [o, c] = M.useState(),
          l = M.useRef(null),
          u = s(t, l, a.onScrollbarYChange);
        return (
          M.useEffect(() => {
            l.current && c(getComputedStyle(l.current));
          }, [l]),
          (0, N.jsx)(ft, {
            'data-orientation': `vertical`,
            ...i,
            ref: u,
            sizes: n,
            style: {
              top: 0,
              right: a.dir === `ltr` ? 0 : void 0,
              left: a.dir === `rtl` ? 0 : void 0,
              bottom: `var(--radix-scroll-area-corner-height)`,
              '--radix-scroll-area-thumb-height': Ue(n) + `px`,
              ...e.style,
            },
            onThumbPointerDown: (t) => e.onThumbPointerDown(t.y),
            onDragScroll: (t) => e.onDragScroll(t.y),
            onWheelScroll: (t, n) => {
              if (a.viewport) {
                const r = a.viewport.scrollTop + t.deltaY;
                e.onWheelScroll(r), qe(r, n) && t.preventDefault();
              }
            },
            onResize: () => {
              l.current &&
                a.viewport &&
                o &&
                r({
                  content: a.viewport.scrollHeight,
                  viewport: a.viewport.offsetHeight,
                  scrollbar: {
                    size: l.current.clientHeight,
                    paddingStart: Ve(o.paddingTop),
                    paddingEnd: Ve(o.paddingBottom),
                  },
                });
            },
          })
        );
      })),
      ([ut, dt] = Ze(F)),
      (ft = M.forwardRef((e, t) => {
        const {
            __scopeScrollArea: n,
            sizes: r,
            hasThumb: i,
            onThumbChange: a,
            onThumbPointerUp: o,
            onThumbPointerDown: c,
            onThumbPositionChange: l,
            onDragScroll: u,
            onWheelScroll: d,
            onResize: f,
            ...p
          } = e,
          h = P(F, n),
          [g, ee] = M.useState(null),
          _ = s(t, (e) => ee(e)),
          v = M.useRef(null),
          te = M.useRef(``),
          ne = h.viewport,
          re = r.content - r.viewport,
          y = w(d),
          b = w(l),
          ie = Je(f, 10);
        function S(e) {
          v.current && u({ x: e.clientX - v.current.left, y: e.clientY - v.current.top });
        }
        return (
          M.useEffect(() => {
            const e = (e) => {
              const t = e.target;
              g?.contains(t) && y(e, re);
            };
            return (
              document.addEventListener(`wheel`, e, { passive: !1 }),
              () => document.removeEventListener(`wheel`, e, { passive: !1 })
            );
          }, [ne, g, re, y]),
          M.useEffect(b, [r, b]),
          j(g, ie),
          j(h.content, ie),
          (0, N.jsx)(ut, {
            scope: n,
            scrollbar: g,
            hasThumb: i,
            onThumbChange: w(a),
            onThumbPointerUp: w(o),
            onThumbPositionChange: b,
            onThumbPointerDown: w(c),
            children: (0, N.jsx)(m.div, {
              ...p,
              ref: _,
              style: { position: `absolute`, ...p.style },
              onPointerDown: x(e.onPointerDown, (e) => {
                e.button === 0 &&
                  (e.target.setPointerCapture(e.pointerId),
                  (v.current = g.getBoundingClientRect()),
                  (te.current = document.body.style.webkitUserSelect),
                  (document.body.style.webkitUserSelect = `none`),
                  h.viewport && (h.viewport.style.scrollBehavior = `auto`),
                  S(e));
              }),
              onPointerMove: x(e.onPointerMove, S),
              onPointerUp: x(e.onPointerUp, (e) => {
                const t = e.target;
                t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId),
                  (document.body.style.webkitUserSelect = te.current),
                  h.viewport && (h.viewport.style.scrollBehavior = ``),
                  (v.current = null);
              }),
            }),
          })
        );
      })),
      (pt = `ScrollAreaThumb`),
      (mt = M.forwardRef((e, t) => {
        const { forceMount: n, ...r } = e,
          i = dt(pt, e.__scopeScrollArea);
        return (0, N.jsx)(E, {
          present: n || i.hasThumb,
          children: (0, N.jsx)(ht, { ref: t, ...r }),
        });
      })),
      (ht = M.forwardRef((e, t) => {
        const { __scopeScrollArea: n, style: r, ...i } = e,
          a = P(pt, n),
          o = dt(pt, n),
          { onThumbPositionChange: c } = o,
          l = s(t, (e) => o.onThumbChange(e)),
          u = M.useRef(void 0),
          d = Je(() => {
            u.current &&= (u.current(), void 0);
          }, 100);
        return (
          M.useEffect(() => {
            const e = a.viewport;
            if (e) {
              const t = () => {
                d(), u.current || ((u.current = yt(e, c)), c());
              };
              return c(), e.addEventListener(`scroll`, t), () => e.removeEventListener(`scroll`, t);
            }
          }, [a.viewport, d, c]),
          (0, N.jsx)(m.div, {
            'data-state': o.hasThumb ? `visible` : `hidden`,
            ...i,
            ref: l,
            style: {
              width: `var(--radix-scroll-area-thumb-width)`,
              height: `var(--radix-scroll-area-thumb-height)`,
              ...r,
            },
            onPointerDownCapture: x(e.onPointerDownCapture, (e) => {
              const t = e.target.getBoundingClientRect(),
                n = e.clientX - t.left,
                r = e.clientY - t.top;
              o.onThumbPointerDown({ x: n, y: r });
            }),
            onPointerUp: x(e.onPointerUp, o.onThumbPointerUp),
          })
        );
      })),
      (mt.displayName = pt),
      (gt = `ScrollAreaCorner`),
      (_t = M.forwardRef((e, t) => {
        const n = P(gt, e.__scopeScrollArea),
          r = !!(n.scrollbarX && n.scrollbarY);
        return n.type !== `scroll` && r ? (0, N.jsx)(vt, { ...e, ref: t }) : null;
      })),
      (_t.displayName = gt),
      (vt = M.forwardRef((e, t) => {
        const { __scopeScrollArea: n, ...r } = e,
          i = P(gt, n),
          [a, o] = M.useState(0),
          [s, c] = M.useState(0),
          l = !!(a && s);
        return (
          j(i.scrollbarX, () => {
            const e = i.scrollbarX?.offsetHeight || 0;
            i.onCornerHeightChange(e), c(e);
          }),
          j(i.scrollbarY, () => {
            const e = i.scrollbarY?.offsetWidth || 0;
            i.onCornerWidthChange(e), o(e);
          }),
          l
            ? (0, N.jsx)(m.div, {
                ...r,
                ref: t,
                style: {
                  width: a,
                  height: s,
                  position: `absolute`,
                  right: i.dir === `ltr` ? 0 : void 0,
                  left: i.dir === `rtl` ? 0 : void 0,
                  bottom: 0,
                  ...e.style,
                },
              })
            : null
        );
      })),
      (yt = (e, t = () => {}) => {
        let n = { left: e.scrollLeft, top: e.scrollTop },
          r = 0;
        return (
          (function i() {
            const a = { left: e.scrollLeft, top: e.scrollTop },
              o = n.left !== a.left,
              s = n.top !== a.top;
            (o || s) && t(), (n = a), (r = window.requestAnimationFrame(i));
          })(),
          () => window.cancelAnimationFrame(r)
        );
      }),
      (bt = et),
      (xt = nt),
      (St = rt),
      (Ct = mt),
      (wt = _t);
  }),
  Et,
  I,
  Dt,
  Ot = t(() => {
    Tt(),
      (Et = e(n(), 1)),
      i(),
      (I = r()),
      (Dt = (0, Et.forwardRef)(({ axis: e = `vertical`, className: t, children: n, ...r }, i) =>
        (0, I.jsxs)(bt, {
          ref: i,
          type: `scroll`,
          className: a(`relative overflow-hidden`, t),
          ...r,
          children: [
            (0, I.jsx)(xt, { className: `h-full w-full`, children: n }),
            (e === `vertical` || e === `both`) &&
              (0, I.jsx)(St, {
                orientation: `vertical`,
                className: `flex select-none touch-none p-0.5 transition-colors w-2 bg-transparent hover:bg-surface-sunk`,
                children: (0, I.jsx)(Ct, {
                  className: `relative flex-1 bg-rule-strong rounded-pill`,
                  style: { minHeight: 24 },
                }),
              }),
            (e === `horizontal` || e === `both`) &&
              (0, I.jsx)(St, {
                orientation: `horizontal`,
                className: `flex select-none touch-none p-0.5 transition-colors h-2 bg-transparent hover:bg-surface-sunk flex-col`,
                children: (0, I.jsx)(Ct, {
                  className: `relative flex-1 bg-rule-strong rounded-pill`,
                  style: { minWidth: 24 },
                }),
              }),
            (0, I.jsx)(wt, { className: `bg-transparent` }),
          ],
        }),
      ));
  });
function kt(e) {
  return e ? `open` : `closed`;
}
function At(e) {
  return e === `indeterminate`;
}
function jt(e) {
  return At(e) ? `indeterminate` : e ? `checked` : `unchecked`;
}
function Mt(e) {
  const t = document.activeElement;
  for (const n of e) if (n === t || (n.focus(), document.activeElement !== t)) return;
}
function Nt(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
function Pt(e, t, n) {
  let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t,
    i = n ? e.indexOf(n) : -1,
    a = Nt(e, Math.max(i, 0));
  r.length === 1 && (a = a.filter((e) => e !== n));
  const o = a.find((e) => e.toLowerCase().startsWith(r.toLowerCase()));
  return o === n ? void 0 : o;
}
function Ft(e, t) {
  let { x: n, y: r } = e,
    i = !1;
  for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
    const o = t[e],
      s = t[a],
      c = o.x,
      l = o.y,
      u = s.x,
      d = s.y;
    l > r != d > r && n < ((u - c) * (r - l)) / (d - l) + c && (i = !i);
  }
  return i;
}
function It(e, t) {
  return t ? Ft({ x: e.clientX, y: e.clientY }, t) : !1;
}
function Lt(e) {
  return (t) => (t.pointerType === `mouse` ? e(t) : void 0);
}
var L,
  R,
  Rt,
  zt,
  Bt,
  Vt,
  Ht,
  Ut,
  Wt,
  z,
  Gt,
  Kt,
  B,
  qt,
  V,
  Jt,
  Yt,
  H,
  Xt,
  U,
  Zt,
  Qt,
  $t,
  en,
  tn,
  nn,
  rn,
  W,
  an,
  on,
  sn,
  cn,
  ln,
  un,
  dn,
  fn,
  pn,
  mn,
  hn,
  gn,
  _n,
  vn,
  yn,
  bn,
  xn,
  Sn,
  Cn,
  wn,
  Tn,
  En,
  Dn,
  On,
  kn,
  An,
  jn,
  Mn,
  Nn,
  Pn,
  Fn,
  In,
  Ln,
  Rn,
  zn,
  Bn,
  Vn,
  Hn,
  Un,
  Wn,
  Gn,
  Kn,
  qn,
  Jn,
  Yn,
  Xn,
  Zn,
  Qn,
  $n,
  er,
  tr,
  nr,
  rr,
  ir,
  ar,
  or = t(() => {
    (L = e(n(), 1)),
      S(),
      g(),
      o(),
      p(),
      ce(),
      ve(),
      Ce(),
      Ee(),
      C(),
      xe(),
      Oe(),
      ae(),
      b(),
      D(),
      ne(),
      T(),
      we(),
      Me(),
      (R = r()),
      (Rt = [`Enter`, ` `]),
      (zt = [`ArrowDown`, `PageUp`, `Home`]),
      (Bt = [`ArrowUp`, `PageDown`, `End`]),
      (Vt = [...zt, ...Bt]),
      (Ht = { ltr: [...Rt, `ArrowRight`], rtl: [...Rt, `ArrowLeft`] }),
      (Ut = { ltr: [`ArrowLeft`], rtl: [`ArrowRight`] }),
      (Wt = `Menu`),
      ([z, Gt, Kt] = ie(Wt)),
      ([B, qt] = _(Wt, [Kt, be, ue])),
      (V = be()),
      (Jt = ue()),
      ([Yt, H] = B(Wt)),
      ([Xt, U] = B(Wt)),
      (Zt = (e) => {
        const {
            __scopeMenu: t,
            open: n = !1,
            children: r,
            dir: i,
            onOpenChange: a,
            modal: o = !0,
          } = e,
          s = V(t),
          [c, l] = L.useState(null),
          u = L.useRef(!1),
          d = w(a),
          f = se(i);
        return (
          L.useEffect(() => {
            const e = () => {
                (u.current = !0),
                  document.addEventListener(`pointerdown`, t, { capture: !0, once: !0 }),
                  document.addEventListener(`pointermove`, t, { capture: !0, once: !0 });
              },
              t = () => (u.current = !1);
            return (
              document.addEventListener(`keydown`, e, { capture: !0 }),
              () => {
                document.removeEventListener(`keydown`, e, { capture: !0 }),
                  document.removeEventListener(`pointerdown`, t, { capture: !0 }),
                  document.removeEventListener(`pointermove`, t, { capture: !0 });
              }
            );
          }, []),
          (0, R.jsx)(Ne, {
            ...s,
            children: (0, R.jsx)(Yt, {
              scope: t,
              open: n,
              onOpenChange: d,
              content: c,
              onContentChange: l,
              children: (0, R.jsx)(Xt, {
                scope: t,
                onClose: L.useCallback(() => d(!1), [d]),
                isUsingKeyboardRef: u,
                dir: f,
                modal: o,
                children: r,
              }),
            }),
          })
        );
      }),
      (Zt.displayName = Wt),
      (Qt = `MenuAnchor`),
      ($t = L.forwardRef((e, t) => {
        const { __scopeMenu: n, ...r } = e,
          i = V(n);
        return (0, R.jsx)(je, { ...i, ...r, ref: t });
      })),
      ($t.displayName = Qt),
      (en = `MenuPortal`),
      ([tn, nn] = B(en, { forceMount: void 0 })),
      (rn = (e) => {
        const { __scopeMenu: t, forceMount: n, children: r, container: i } = e,
          a = H(en, t);
        return (0, R.jsx)(tn, {
          scope: t,
          forceMount: n,
          children: (0, R.jsx)(E, {
            present: n || a.open,
            children: (0, R.jsx)(_e, { asChild: !0, container: i, children: r }),
          }),
        });
      }),
      (rn.displayName = en),
      (W = `MenuContent`),
      ([an, on] = B(W)),
      (sn = L.forwardRef((e, t) => {
        const n = nn(W, e.__scopeMenu),
          { forceMount: r = n.forceMount, ...i } = e,
          a = H(W, e.__scopeMenu),
          o = U(W, e.__scopeMenu);
        return (0, R.jsx)(z.Provider, {
          scope: e.__scopeMenu,
          children: (0, R.jsx)(E, {
            present: r || a.open,
            children: (0, R.jsx)(z.Slot, {
              scope: e.__scopeMenu,
              children: o.modal
                ? (0, R.jsx)(cn, { ...i, ref: t })
                : (0, R.jsx)(ln, { ...i, ref: t }),
            }),
          }),
        });
      })),
      (cn = L.forwardRef((e, t) => {
        const n = H(W, e.__scopeMenu),
          r = L.useRef(null),
          i = s(t, r);
        return (
          L.useEffect(() => {
            const e = r.current;
            if (e) return Ae(e);
          }, []),
          (0, R.jsx)(dn, {
            ...e,
            ref: i,
            trapFocus: n.open,
            disableOutsidePointerEvents: n.open,
            disableOutsideScroll: !0,
            onFocusOutside: x(e.onFocusOutside, (e) => e.preventDefault(), {
              checkForDefaultPrevented: !1,
            }),
            onDismiss: () => n.onOpenChange(!1),
          })
        );
      })),
      (ln = L.forwardRef((e, t) => {
        const n = H(W, e.__scopeMenu);
        return (0, R.jsx)(dn, {
          ...e,
          ref: t,
          trapFocus: !1,
          disableOutsidePointerEvents: !1,
          disableOutsideScroll: !1,
          onDismiss: () => n.onOpenChange(!1),
        });
      })),
      (un = ee(`MenuContent.ScrollLock`)),
      (dn = L.forwardRef((e, t) => {
        const {
            __scopeMenu: n,
            loop: r = !1,
            trapFocus: i,
            onOpenAutoFocus: a,
            onCloseAutoFocus: o,
            disableOutsidePointerEvents: c,
            onEntryFocus: l,
            onEscapeKeyDown: u,
            onPointerDownOutside: d,
            onFocusOutside: f,
            onInteractOutside: p,
            onDismiss: m,
            disableOutsideScroll: h,
            ...g
          } = e,
          ee = H(W, n),
          _ = U(W, n),
          v = V(n),
          te = Jt(n),
          ne = Gt(n),
          [re, y] = L.useState(null),
          b = L.useRef(null),
          ie = s(t, b, ee.onContentChange),
          S = L.useRef(0),
          C = L.useRef(``),
          w = L.useRef(0),
          ae = L.useRef(null),
          oe = L.useRef(`right`),
          T = L.useRef(0),
          E = h ? De : L.Fragment,
          se = h ? { as: un, allowPinchZoom: !0 } : void 0,
          ce = (e) => {
            const t = C.current + e,
              n = ne().filter((e) => !e.disabled),
              r = document.activeElement,
              i = n.find((e) => e.ref.current === r)?.textValue,
              a = Pt(
                n.map((e) => e.textValue),
                t,
                i,
              ),
              o = n.find((e) => e.textValue === a)?.ref.current;
            (function e(t) {
              (C.current = t),
                window.clearTimeout(S.current),
                t !== `` && (S.current = window.setTimeout(() => e(``), 1e3));
            })(t),
              o && setTimeout(() => o.focus());
          };
        L.useEffect(() => () => window.clearTimeout(S.current), []), Se();
        const D = L.useCallback(
          (e) => oe.current === ae.current?.side && It(e, ae.current?.area),
          [],
        );
        return (0, R.jsx)(an, {
          scope: n,
          searchRef: C,
          onItemEnter: L.useCallback(
            (e) => {
              D(e) && e.preventDefault();
            },
            [D],
          ),
          onItemLeave: L.useCallback(
            (e) => {
              D(e) || (b.current?.focus(), y(null));
            },
            [D],
          ),
          onTriggerLeave: L.useCallback(
            (e) => {
              D(e) && e.preventDefault();
            },
            [D],
          ),
          pointerGraceTimerRef: w,
          onPointerGraceIntentChange: L.useCallback((e) => {
            ae.current = e;
          }, []),
          children: (0, R.jsx)(E, {
            ...se,
            children: (0, R.jsx)(ke, {
              asChild: !0,
              trapped: i,
              onMountAutoFocus: x(a, (e) => {
                e.preventDefault(), b.current?.focus({ preventScroll: !0 });
              }),
              onUnmountAutoFocus: o,
              children: (0, R.jsx)(Pe, {
                asChild: !0,
                disableOutsidePointerEvents: c,
                onEscapeKeyDown: u,
                onPointerDownOutside: d,
                onFocusOutside: f,
                onInteractOutside: p,
                onDismiss: m,
                children: (0, R.jsx)(le, {
                  asChild: !0,
                  ...te,
                  dir: _.dir,
                  orientation: `vertical`,
                  loop: r,
                  currentTabStopId: re,
                  onCurrentTabStopIdChange: y,
                  onEntryFocus: x(l, (e) => {
                    _.isUsingKeyboardRef.current || e.preventDefault();
                  }),
                  preventScrollOnEntryFocus: !0,
                  children: (0, R.jsx)(Te, {
                    role: `menu`,
                    'aria-orientation': `vertical`,
                    'data-state': kt(ee.open),
                    'data-radix-menu-content': ``,
                    dir: _.dir,
                    ...v,
                    ...g,
                    ref: ie,
                    style: { outline: `none`, ...g.style },
                    onKeyDown: x(g.onKeyDown, (e) => {
                      const t = e.target.closest(`[data-radix-menu-content]`) === e.currentTarget,
                        n = e.ctrlKey || e.altKey || e.metaKey,
                        r = e.key.length === 1;
                      t && (e.key === `Tab` && e.preventDefault(), !n && r && ce(e.key));
                      const i = b.current;
                      if (e.target !== i || !Vt.includes(e.key)) return;
                      e.preventDefault();
                      const a = ne()
                        .filter((e) => !e.disabled)
                        .map((e) => e.ref.current);
                      Bt.includes(e.key) && a.reverse(), Mt(a);
                    }),
                    onBlur: x(e.onBlur, (e) => {
                      e.currentTarget.contains(e.target) ||
                        (window.clearTimeout(S.current), (C.current = ``));
                    }),
                    onPointerMove: x(
                      e.onPointerMove,
                      Lt((e) => {
                        const t = e.target,
                          n = T.current !== e.clientX;
                        e.currentTarget.contains(t) &&
                          n &&
                          ((oe.current = e.clientX > T.current ? `right` : `left`),
                          (T.current = e.clientX));
                      }),
                    ),
                  }),
                }),
              }),
            }),
          }),
        });
      })),
      (sn.displayName = W),
      (fn = `MenuGroup`),
      (pn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, ...r } = e;
        return (0, R.jsx)(m.div, { role: `group`, ...r, ref: t });
      })),
      (pn.displayName = fn),
      (mn = `MenuLabel`),
      (hn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, ...r } = e;
        return (0, R.jsx)(m.div, { ...r, ref: t });
      })),
      (hn.displayName = mn),
      (gn = `MenuItem`),
      (_n = `menu.itemSelect`),
      (vn = L.forwardRef((e, t) => {
        const { disabled: n = !1, onSelect: r, ...i } = e,
          a = L.useRef(null),
          o = U(gn, e.__scopeMenu),
          c = on(gn, e.__scopeMenu),
          l = s(t, a),
          u = L.useRef(!1),
          d = () => {
            const e = a.current;
            if (!n && e) {
              const t = new CustomEvent(_n, { bubbles: !0, cancelable: !0 });
              e.addEventListener(_n, (e) => r?.(e), { once: !0 }),
                re(e, t),
                t.defaultPrevented ? (u.current = !1) : o.onClose();
            }
          };
        return (0, R.jsx)(yn, {
          ...i,
          ref: l,
          disabled: n,
          onClick: x(e.onClick, d),
          onPointerDown: (t) => {
            e.onPointerDown?.(t), (u.current = !0);
          },
          onPointerUp: x(e.onPointerUp, (e) => {
            u.current || e.currentTarget?.click();
          }),
          onKeyDown: x(e.onKeyDown, (e) => {
            const t = c.searchRef.current !== ``;
            n ||
              (t && e.key === ` `) ||
              (Rt.includes(e.key) && (e.currentTarget.click(), e.preventDefault()));
          }),
        });
      })),
      (vn.displayName = gn),
      (yn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, disabled: r = !1, textValue: i, ...a } = e,
          o = on(gn, n),
          c = Jt(n),
          l = L.useRef(null),
          u = s(t, l),
          [d, f] = L.useState(!1),
          [p, h] = L.useState(``);
        return (
          L.useEffect(() => {
            const e = l.current;
            e && h((e.textContent ?? ``).trim());
          }, [a.children]),
          (0, R.jsx)(z.ItemSlot, {
            scope: n,
            disabled: r,
            textValue: i ?? p,
            children: (0, R.jsx)(de, {
              asChild: !0,
              ...c,
              focusable: !r,
              children: (0, R.jsx)(m.div, {
                role: `menuitem`,
                'data-highlighted': d ? `` : void 0,
                'aria-disabled': r || void 0,
                'data-disabled': r ? `` : void 0,
                ...a,
                ref: u,
                onPointerMove: x(
                  e.onPointerMove,
                  Lt((e) => {
                    r
                      ? o.onItemLeave(e)
                      : (o.onItemEnter(e),
                        e.defaultPrevented || e.currentTarget.focus({ preventScroll: !0 }));
                  }),
                ),
                onPointerLeave: x(
                  e.onPointerLeave,
                  Lt((e) => o.onItemLeave(e)),
                ),
                onFocus: x(e.onFocus, () => f(!0)),
                onBlur: x(e.onBlur, () => f(!1)),
              }),
            }),
          })
        );
      })),
      (bn = `MenuCheckboxItem`),
      (xn = L.forwardRef((e, t) => {
        const { checked: n = !1, onCheckedChange: r, ...i } = e;
        return (0, R.jsx)(kn, {
          scope: e.__scopeMenu,
          checked: n,
          children: (0, R.jsx)(vn, {
            role: `menuitemcheckbox`,
            'aria-checked': At(n) ? `mixed` : n,
            ...i,
            ref: t,
            'data-state': jt(n),
            onSelect: x(i.onSelect, () => r?.(At(n) ? !0 : !n), { checkForDefaultPrevented: !1 }),
          }),
        });
      })),
      (xn.displayName = bn),
      (Sn = `MenuRadioGroup`),
      ([Cn, wn] = B(Sn, { value: void 0, onValueChange: () => {} })),
      (Tn = L.forwardRef((e, t) => {
        const { value: n, onValueChange: r, ...i } = e,
          a = w(r);
        return (0, R.jsx)(Cn, {
          scope: e.__scopeMenu,
          value: n,
          onValueChange: a,
          children: (0, R.jsx)(pn, { ...i, ref: t }),
        });
      })),
      (Tn.displayName = Sn),
      (En = `MenuRadioItem`),
      (Dn = L.forwardRef((e, t) => {
        const { value: n, ...r } = e,
          i = wn(En, e.__scopeMenu),
          a = n === i.value;
        return (0, R.jsx)(kn, {
          scope: e.__scopeMenu,
          checked: a,
          children: (0, R.jsx)(vn, {
            role: `menuitemradio`,
            'aria-checked': a,
            ...r,
            ref: t,
            'data-state': jt(a),
            onSelect: x(r.onSelect, () => i.onValueChange?.(n), { checkForDefaultPrevented: !1 }),
          }),
        });
      })),
      (Dn.displayName = En),
      (On = `MenuItemIndicator`),
      ([kn, An] = B(On, { checked: !1 })),
      (jn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, forceMount: r, ...i } = e,
          a = An(On, n);
        return (0, R.jsx)(E, {
          present: r || At(a.checked) || a.checked === !0,
          children: (0, R.jsx)(m.span, { ...i, ref: t, 'data-state': jt(a.checked) }),
        });
      })),
      (jn.displayName = On),
      (Mn = `MenuSeparator`),
      (Nn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, ...r } = e;
        return (0, R.jsx)(m.div, {
          role: `separator`,
          'aria-orientation': `horizontal`,
          ...r,
          ref: t,
        });
      })),
      (Nn.displayName = Mn),
      (Pn = `MenuArrow`),
      (Fn = L.forwardRef((e, t) => {
        const { __scopeMenu: n, ...r } = e,
          i = V(n);
        return (0, R.jsx)(ye, { ...i, ...r, ref: t });
      })),
      (Fn.displayName = Pn),
      (In = `MenuSub`),
      ([Ln, Rn] = B(In)),
      (zn = (e) => {
        const { __scopeMenu: t, children: n, open: r = !1, onOpenChange: i } = e,
          a = H(In, t),
          o = V(t),
          [s, c] = L.useState(null),
          [l, u] = L.useState(null),
          d = w(i);
        return (
          L.useEffect(() => (a.open === !1 && d(!1), () => d(!1)), [a.open, d]),
          (0, R.jsx)(Ne, {
            ...o,
            children: (0, R.jsx)(Yt, {
              scope: t,
              open: r,
              onOpenChange: d,
              content: l,
              onContentChange: u,
              children: (0, R.jsx)(Ln, {
                scope: t,
                contentId: oe(),
                triggerId: oe(),
                trigger: s,
                onTriggerChange: c,
                children: n,
              }),
            }),
          })
        );
      }),
      (zn.displayName = In),
      (Bn = `MenuSubTrigger`),
      (Vn = L.forwardRef((e, t) => {
        const n = H(Bn, e.__scopeMenu),
          r = U(Bn, e.__scopeMenu),
          i = Rn(Bn, e.__scopeMenu),
          a = on(Bn, e.__scopeMenu),
          o = L.useRef(null),
          { pointerGraceTimerRef: s, onPointerGraceIntentChange: l } = a,
          u = { __scopeMenu: e.__scopeMenu },
          d = L.useCallback(() => {
            o.current && window.clearTimeout(o.current), (o.current = null);
          }, []);
        return (
          L.useEffect(() => d, [d]),
          L.useEffect(() => {
            const e = s.current;
            return () => {
              window.clearTimeout(e), l(null);
            };
          }, [s, l]),
          (0, R.jsx)($t, {
            asChild: !0,
            ...u,
            children: (0, R.jsx)(yn, {
              id: i.triggerId,
              'aria-haspopup': `menu`,
              'aria-expanded': n.open,
              'aria-controls': i.contentId,
              'data-state': kt(n.open),
              ...e,
              ref: c(t, i.onTriggerChange),
              onClick: (t) => {
                e.onClick?.(t),
                  !(e.disabled || t.defaultPrevented) &&
                    (t.currentTarget.focus(), n.open || n.onOpenChange(!0));
              },
              onPointerMove: x(
                e.onPointerMove,
                Lt((t) => {
                  a.onItemEnter(t),
                    !t.defaultPrevented &&
                      !e.disabled &&
                      !n.open &&
                      !o.current &&
                      (a.onPointerGraceIntentChange(null),
                      (o.current = window.setTimeout(() => {
                        n.onOpenChange(!0), d();
                      }, 100)));
                }),
              ),
              onPointerLeave: x(
                e.onPointerLeave,
                Lt((e) => {
                  d();
                  const t = n.content?.getBoundingClientRect();
                  if (t) {
                    const r = n.content?.dataset.side,
                      i = r === `right`,
                      o = i ? -5 : 5,
                      c = t[i ? `left` : `right`],
                      l = t[i ? `right` : `left`];
                    a.onPointerGraceIntentChange({
                      area: [
                        { x: e.clientX + o, y: e.clientY },
                        { x: c, y: t.top },
                        { x: l, y: t.top },
                        { x: l, y: t.bottom },
                        { x: c, y: t.bottom },
                      ],
                      side: r,
                    }),
                      window.clearTimeout(s.current),
                      (s.current = window.setTimeout(
                        () => a.onPointerGraceIntentChange(null),
                        300,
                      ));
                  } else {
                    if ((a.onTriggerLeave(e), e.defaultPrevented)) return;
                    a.onPointerGraceIntentChange(null);
                  }
                }),
              ),
              onKeyDown: x(e.onKeyDown, (t) => {
                const i = a.searchRef.current !== ``;
                e.disabled ||
                  (i && t.key === ` `) ||
                  (Ht[r.dir].includes(t.key) &&
                    (n.onOpenChange(!0), n.content?.focus(), t.preventDefault()));
              }),
            }),
          })
        );
      })),
      (Vn.displayName = Bn),
      (Hn = `MenuSubContent`),
      (Un = L.forwardRef((e, t) => {
        const n = nn(W, e.__scopeMenu),
          { forceMount: r = n.forceMount, ...i } = e,
          a = H(W, e.__scopeMenu),
          o = U(W, e.__scopeMenu),
          c = Rn(Hn, e.__scopeMenu),
          l = L.useRef(null),
          u = s(t, l);
        return (0, R.jsx)(z.Provider, {
          scope: e.__scopeMenu,
          children: (0, R.jsx)(E, {
            present: r || a.open,
            children: (0, R.jsx)(z.Slot, {
              scope: e.__scopeMenu,
              children: (0, R.jsx)(dn, {
                id: c.contentId,
                'aria-labelledby': c.triggerId,
                ...i,
                ref: u,
                align: `start`,
                side: o.dir === `rtl` ? `left` : `right`,
                disableOutsidePointerEvents: !1,
                disableOutsideScroll: !1,
                trapFocus: !1,
                onOpenAutoFocus: (e) => {
                  o.isUsingKeyboardRef.current && l.current?.focus(), e.preventDefault();
                },
                onCloseAutoFocus: (e) => e.preventDefault(),
                onFocusOutside: x(e.onFocusOutside, (e) => {
                  e.target !== c.trigger && a.onOpenChange(!1);
                }),
                onEscapeKeyDown: x(e.onEscapeKeyDown, (e) => {
                  o.onClose(), e.preventDefault();
                }),
                onKeyDown: x(e.onKeyDown, (e) => {
                  const t = e.currentTarget.contains(e.target),
                    n = Ut[o.dir].includes(e.key);
                  t && n && (a.onOpenChange(!1), c.trigger?.focus(), e.preventDefault());
                }),
              }),
            }),
          }),
        });
      })),
      (Un.displayName = Hn),
      (Wn = Zt),
      (Gn = $t),
      (Kn = rn),
      (qn = sn),
      (Jn = pn),
      (Yn = hn),
      (Xn = vn),
      (Zn = xn),
      (Qn = Tn),
      ($n = Dn),
      (er = jn),
      (tr = Nn),
      (nr = Fn),
      (rr = zn),
      (ir = Vn),
      (ar = Un);
  }),
  G,
  K,
  sr,
  cr,
  lr,
  q,
  ur,
  dr,
  fr,
  pr,
  mr,
  hr,
  gr,
  _r,
  vr,
  yr,
  br,
  xr,
  Sr,
  Cr,
  wr,
  Tr,
  Er,
  Dr,
  Or,
  kr,
  Ar,
  jr,
  Mr,
  Nr,
  Pr,
  Fr,
  Ir,
  Lr,
  Rr,
  zr,
  Br,
  Vr,
  Hr,
  Ur,
  Wr,
  Gr,
  Kr,
  qr,
  Jr = t(() => {
    (G = e(n(), 1)),
      S(),
      o(),
      p(),
      y(),
      b(),
      or(),
      C(),
      (K = r()),
      (sr = `DropdownMenu`),
      ([cr, lr] = _(sr, [qt])),
      (q = qt()),
      ([ur, dr] = cr(sr)),
      (fr = (e) => {
        const {
            __scopeDropdownMenu: t,
            children: n,
            dir: r,
            open: i,
            defaultOpen: a,
            onOpenChange: o,
            modal: s = !0,
          } = e,
          c = q(t),
          l = G.useRef(null),
          [u, d] = v({ prop: i, defaultProp: a ?? !1, onChange: o, caller: sr });
        return (0, K.jsx)(ur, {
          scope: t,
          triggerId: oe(),
          triggerRef: l,
          contentId: oe(),
          open: u,
          onOpenChange: d,
          onOpenToggle: G.useCallback(() => d((e) => !e), [d]),
          modal: s,
          children: (0, K.jsx)(Wn, {
            ...c,
            open: u,
            onOpenChange: d,
            dir: r,
            modal: s,
            children: n,
          }),
        });
      }),
      (fr.displayName = sr),
      (pr = `DropdownMenuTrigger`),
      (mr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, disabled: r = !1, ...i } = e,
          a = dr(pr, n),
          o = q(n);
        return (0, K.jsx)(Gn, {
          asChild: !0,
          ...o,
          children: (0, K.jsx)(m.button, {
            type: `button`,
            id: a.triggerId,
            'aria-haspopup': `menu`,
            'aria-expanded': a.open,
            'aria-controls': a.open ? a.contentId : void 0,
            'data-state': a.open ? `open` : `closed`,
            'data-disabled': r ? `` : void 0,
            disabled: r,
            ...i,
            ref: c(t, a.triggerRef),
            onPointerDown: x(e.onPointerDown, (e) => {
              !r &&
                e.button === 0 &&
                e.ctrlKey === !1 &&
                (a.onOpenToggle(), a.open || e.preventDefault());
            }),
            onKeyDown: x(e.onKeyDown, (e) => {
              r ||
                ([`Enter`, ` `].includes(e.key) && a.onOpenToggle(),
                e.key === `ArrowDown` && a.onOpenChange(!0),
                [`Enter`, ` `, `ArrowDown`].includes(e.key) && e.preventDefault());
            }),
          }),
        });
      })),
      (mr.displayName = pr),
      (hr = `DropdownMenuPortal`),
      (gr = (e) => {
        const { __scopeDropdownMenu: t, ...n } = e,
          r = q(t);
        return (0, K.jsx)(Kn, { ...r, ...n });
      }),
      (gr.displayName = hr),
      (_r = `DropdownMenuContent`),
      (vr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = dr(_r, n),
          a = q(n),
          o = G.useRef(!1);
        return (0, K.jsx)(qn, {
          id: i.contentId,
          'aria-labelledby': i.triggerId,
          ...a,
          ...r,
          ref: t,
          onCloseAutoFocus: x(e.onCloseAutoFocus, (e) => {
            o.current || i.triggerRef.current?.focus(), (o.current = !1), e.preventDefault();
          }),
          onInteractOutside: x(e.onInteractOutside, (e) => {
            const t = e.detail.originalEvent,
              n = t.button === 0 && t.ctrlKey === !0,
              r = t.button === 2 || n;
            (!i.modal || r) && (o.current = !0);
          }),
          style: {
            ...e.style,
            '--radix-dropdown-menu-content-transform-origin': `var(--radix-popper-transform-origin)`,
            '--radix-dropdown-menu-content-available-width': `var(--radix-popper-available-width)`,
            '--radix-dropdown-menu-content-available-height': `var(--radix-popper-available-height)`,
            '--radix-dropdown-menu-trigger-width': `var(--radix-popper-anchor-width)`,
            '--radix-dropdown-menu-trigger-height': `var(--radix-popper-anchor-height)`,
          },
        });
      })),
      (vr.displayName = _r),
      (yr = `DropdownMenuGroup`),
      (br = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(Jn, { ...i, ...r, ref: t });
      })),
      (br.displayName = yr),
      (xr = `DropdownMenuLabel`),
      (Sr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(Yn, { ...i, ...r, ref: t });
      })),
      (Sr.displayName = xr),
      (Cr = `DropdownMenuItem`),
      (wr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(Xn, { ...i, ...r, ref: t });
      })),
      (wr.displayName = Cr),
      (Tr = `DropdownMenuCheckboxItem`),
      (Er = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(Zn, { ...i, ...r, ref: t });
      })),
      (Er.displayName = Tr),
      (Dr = `DropdownMenuRadioGroup`),
      (Or = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(Qn, { ...i, ...r, ref: t });
      })),
      (Or.displayName = Dr),
      (kr = `DropdownMenuRadioItem`),
      (Ar = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)($n, { ...i, ...r, ref: t });
      })),
      (Ar.displayName = kr),
      (jr = `DropdownMenuItemIndicator`),
      (Mr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(er, { ...i, ...r, ref: t });
      })),
      (Mr.displayName = jr),
      (Nr = `DropdownMenuSeparator`),
      (Pr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(tr, { ...i, ...r, ref: t });
      })),
      (Pr.displayName = Nr),
      (Fr = `DropdownMenuArrow`),
      (Ir = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(nr, { ...i, ...r, ref: t });
      })),
      (Ir.displayName = Fr),
      (Lr = `DropdownMenuSubTrigger`),
      (Rr = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(ir, { ...i, ...r, ref: t });
      })),
      (Rr.displayName = Lr),
      (zr = `DropdownMenuSubContent`),
      (Br = G.forwardRef((e, t) => {
        const { __scopeDropdownMenu: n, ...r } = e,
          i = q(n);
        return (0, K.jsx)(ar, {
          ...i,
          ...r,
          ref: t,
          style: {
            ...e.style,
            '--radix-dropdown-menu-content-transform-origin': `var(--radix-popper-transform-origin)`,
            '--radix-dropdown-menu-content-available-width': `var(--radix-popper-available-width)`,
            '--radix-dropdown-menu-content-available-height': `var(--radix-popper-available-height)`,
            '--radix-dropdown-menu-trigger-width': `var(--radix-popper-anchor-width)`,
            '--radix-dropdown-menu-trigger-height': `var(--radix-popper-anchor-height)`,
          },
        });
      })),
      (Br.displayName = zr),
      (Vr = fr),
      (Hr = mr),
      (Ur = gr),
      (Wr = vr),
      (Gr = Sr),
      (Kr = wr),
      (qr = Pr);
  });
function Yr({ trigger: e, children: t, side: n = `bottom`, align: r = `end` }) {
  return (0, J.jsxs)(Vr, {
    children: [
      (0, J.jsx)(Hr, { asChild: !0, children: e }),
      (0, J.jsx)(Ur, {
        children: (0, J.jsx)(Wr, {
          side: n,
          align: r,
          sideOffset: 6,
          className: a(
            `z-[var(--ht-z-popover,800)] min-w-48 p-1`,
            `rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover`,
          ),
          children: t,
        }),
      }),
    ],
  });
}
var Xr,
  J,
  Zr,
  Qr,
  $r,
  ei = t(() => {
    Jr(),
      (Xr = e(n(), 1)),
      i(),
      (J = r()),
      (Zr = (0, Xr.forwardRef)(({ className: e, children: t, ...n }, r) =>
        (0, J.jsx)(Kr, {
          ref: r,
          className: a(
            `flex h-9 items-center gap-2 px-3 rounded-sharp cursor-pointer select-none`,
            `font-body text-body text-text`,
            `data-[highlighted]:bg-surface-sunk data-[highlighted]:outline-none`,
            `data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed`,
            e,
          ),
          ...n,
          children: t,
        }),
      )),
      (Qr = (0, Xr.forwardRef)(({ className: e, ...t }, n) =>
        (0, J.jsx)(qr, { ref: n, className: a(`my-1 h-px bg-rule`, e), ...t }),
      )),
      ($r = (0, Xr.forwardRef)(({ className: e, children: t, ...n }, r) =>
        (0, J.jsx)(Gr, {
          ref: r,
          className: a(
            `px-3 py-2 font-mono text-micro uppercase tracking-[0.08em] text-text-muted`,
            e,
          ),
          ...n,
          children: t,
        }),
      ));
  });
function ti(e) {
  return (t) => (t.pointerType === `mouse` ? void 0 : e(t));
}
var Y,
  X,
  ni,
  ri,
  ii,
  Z,
  ai,
  oi,
  si,
  ci,
  li,
  ui,
  di,
  fi,
  pi,
  mi,
  hi,
  gi,
  _i,
  vi,
  yi,
  bi,
  xi,
  Si,
  Ci,
  wi,
  Ti,
  Ei,
  Di,
  Oi,
  ki,
  Ai,
  ji,
  Mi,
  Ni,
  Pi,
  Fi,
  Ii,
  Li,
  Ri,
  zi,
  Bi,
  Vi,
  Hi,
  Ui,
  Wi = t(() => {
    (Y = e(n(), 1)),
      S(),
      p(),
      b(),
      or(),
      T(),
      y(),
      (X = r()),
      (ni = `ContextMenu`),
      ([ri, ii] = _(ni, [qt])),
      (Z = qt()),
      ([ai, oi] = ri(ni)),
      (si = (e) => {
        const { __scopeContextMenu: t, children: n, onOpenChange: r, dir: i, modal: a = !0 } = e,
          [o, s] = Y.useState(!1),
          c = Z(t),
          l = w(r),
          u = Y.useCallback(
            (e) => {
              s(e), l(e);
            },
            [l],
          );
        return (0, X.jsx)(ai, {
          scope: t,
          open: o,
          onOpenChange: u,
          modal: a,
          children: (0, X.jsx)(Wn, {
            ...c,
            dir: i,
            open: o,
            onOpenChange: u,
            modal: a,
            children: n,
          }),
        });
      }),
      (si.displayName = ni),
      (ci = `ContextMenuTrigger`),
      (li = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, disabled: r = !1, ...i } = e,
          a = oi(ci, n),
          o = Z(n),
          s = Y.useRef({ x: 0, y: 0 }),
          c = Y.useRef({
            getBoundingClientRect: () => DOMRect.fromRect({ width: 0, height: 0, ...s.current }),
          }),
          l = Y.useRef(0),
          u = Y.useCallback(() => window.clearTimeout(l.current), []),
          d = (e) => {
            (s.current = { x: e.clientX, y: e.clientY }), a.onOpenChange(!0);
          };
        return (
          Y.useEffect(() => u, [u]),
          Y.useEffect(() => void (r && u()), [r, u]),
          (0, X.jsxs)(X.Fragment, {
            children: [
              (0, X.jsx)(Gn, { ...o, virtualRef: c }),
              (0, X.jsx)(m.span, {
                'data-state': a.open ? `open` : `closed`,
                'data-disabled': r ? `` : void 0,
                ...i,
                ref: t,
                style: { WebkitTouchCallout: `none`, ...e.style },
                onContextMenu: r
                  ? e.onContextMenu
                  : x(e.onContextMenu, (e) => {
                      u(), d(e), e.preventDefault();
                    }),
                onPointerDown: r
                  ? e.onPointerDown
                  : x(
                      e.onPointerDown,
                      ti((e) => {
                        u(), (l.current = window.setTimeout(() => d(e), 700));
                      }),
                    ),
                onPointerMove: r ? e.onPointerMove : x(e.onPointerMove, ti(u)),
                onPointerCancel: r ? e.onPointerCancel : x(e.onPointerCancel, ti(u)),
                onPointerUp: r ? e.onPointerUp : x(e.onPointerUp, ti(u)),
              }),
            ],
          })
        );
      })),
      (li.displayName = ci),
      (ui = `ContextMenuPortal`),
      (di = (e) => {
        const { __scopeContextMenu: t, ...n } = e,
          r = Z(t);
        return (0, X.jsx)(Kn, { ...r, ...n });
      }),
      (di.displayName = ui),
      (fi = `ContextMenuContent`),
      (pi = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = oi(fi, n),
          a = Z(n),
          o = Y.useRef(!1);
        return (0, X.jsx)(qn, {
          ...a,
          ...r,
          ref: t,
          side: `right`,
          sideOffset: 2,
          align: `start`,
          onCloseAutoFocus: (t) => {
            e.onCloseAutoFocus?.(t),
              !t.defaultPrevented && o.current && t.preventDefault(),
              (o.current = !1);
          },
          onInteractOutside: (t) => {
            e.onInteractOutside?.(t), !t.defaultPrevented && !i.modal && (o.current = !0);
          },
          style: {
            ...e.style,
            '--radix-context-menu-content-transform-origin': `var(--radix-popper-transform-origin)`,
            '--radix-context-menu-content-available-width': `var(--radix-popper-available-width)`,
            '--radix-context-menu-content-available-height': `var(--radix-popper-available-height)`,
            '--radix-context-menu-trigger-width': `var(--radix-popper-anchor-width)`,
            '--radix-context-menu-trigger-height': `var(--radix-popper-anchor-height)`,
          },
        });
      })),
      (pi.displayName = fi),
      (mi = `ContextMenuGroup`),
      (hi = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(Jn, { ...i, ...r, ref: t });
      })),
      (hi.displayName = mi),
      (gi = `ContextMenuLabel`),
      (_i = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(Yn, { ...i, ...r, ref: t });
      })),
      (_i.displayName = gi),
      (vi = `ContextMenuItem`),
      (yi = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(Xn, { ...i, ...r, ref: t });
      })),
      (yi.displayName = vi),
      (bi = `ContextMenuCheckboxItem`),
      (xi = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(Zn, { ...i, ...r, ref: t });
      })),
      (xi.displayName = bi),
      (Si = `ContextMenuRadioGroup`),
      (Ci = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(Qn, { ...i, ...r, ref: t });
      })),
      (Ci.displayName = Si),
      (wi = `ContextMenuRadioItem`),
      (Ti = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)($n, { ...i, ...r, ref: t });
      })),
      (Ti.displayName = wi),
      (Ei = `ContextMenuItemIndicator`),
      (Di = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(er, { ...i, ...r, ref: t });
      })),
      (Di.displayName = Ei),
      (Oi = `ContextMenuSeparator`),
      (ki = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(tr, { ...i, ...r, ref: t });
      })),
      (ki.displayName = Oi),
      (Ai = `ContextMenuArrow`),
      (ji = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(nr, { ...i, ...r, ref: t });
      })),
      (ji.displayName = Ai),
      (Mi = `ContextMenuSub`),
      (Ni = (e) => {
        const { __scopeContextMenu: t, children: n, onOpenChange: r, open: i, defaultOpen: a } = e,
          o = Z(t),
          [s, c] = v({ prop: i, defaultProp: a ?? !1, onChange: r, caller: Mi });
        return (0, X.jsx)(rr, { ...o, open: s, onOpenChange: c, children: n });
      }),
      (Ni.displayName = Mi),
      (Pi = `ContextMenuSubTrigger`),
      (Fi = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(ir, { ...i, ...r, ref: t });
      })),
      (Fi.displayName = Pi),
      (Ii = `ContextMenuSubContent`),
      (Li = Y.forwardRef((e, t) => {
        const { __scopeContextMenu: n, ...r } = e,
          i = Z(n);
        return (0, X.jsx)(ar, {
          ...i,
          ...r,
          ref: t,
          style: {
            ...e.style,
            '--radix-context-menu-content-transform-origin': `var(--radix-popper-transform-origin)`,
            '--radix-context-menu-content-available-width': `var(--radix-popper-available-width)`,
            '--radix-context-menu-content-available-height': `var(--radix-popper-available-height)`,
            '--radix-context-menu-trigger-width': `var(--radix-popper-anchor-width)`,
            '--radix-context-menu-trigger-height': `var(--radix-popper-anchor-height)`,
          },
        });
      })),
      (Li.displayName = Ii),
      (Ri = si),
      (zi = li),
      (Bi = di),
      (Vi = pi),
      (Hi = yi),
      (Ui = ki);
  });
function Gi({ trigger: e, children: t }) {
  return (0, Q.jsxs)(Ri, {
    children: [
      (0, Q.jsx)(zi, { asChild: !0, children: e }),
      (0, Q.jsx)(Bi, {
        children: (0, Q.jsx)(Vi, {
          className: a(
            `z-[var(--ht-z-popover,800)] min-w-48 p-1`,
            `rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover`,
          ),
          children: t,
        }),
      }),
    ],
  });
}
var Ki,
  Q,
  qi,
  Ji,
  Yi = t(() => {
    Wi(),
      (Ki = e(n(), 1)),
      i(),
      (Q = r()),
      (qi = (0, Ki.forwardRef)(({ className: e, children: t, ...n }, r) =>
        (0, Q.jsx)(Hi, {
          ref: r,
          className: a(
            `flex h-9 items-center gap-2 px-3 rounded-sharp cursor-pointer select-none`,
            `font-body text-body text-text`,
            `data-[highlighted]:bg-surface-sunk data-[highlighted]:outline-none`,
            `data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed`,
            e,
          ),
          ...n,
          children: t,
        }),
      )),
      (Ji = (0, Ki.forwardRef)(({ className: e, ...t }, n) =>
        (0, Q.jsx)(Ui, { ref: n, className: a(`my-1 h-px bg-rule`, e), ...t }),
      ));
  }),
  $,
  Xi,
  Zi,
  Qi,
  $i,
  ea,
  ta,
  na,
  ra;
t(() => {
  d(),
    Le(),
    ze(),
    fe(),
    Ot(),
    ei(),
    Yi(),
    l(),
    ($ = r()),
    (Xi = { title: `Primitives/Data display` }),
    (Zi = {
      render: () =>
        (0, $.jsxs)(`div`, {
          style: { display: `flex`, gap: 16 },
          children: [
            (0, $.jsxs)(f, {
              variant: `paper`,
              padding: 6,
              children: [
                (0, $.jsx)(`h4`, {
                  style: { font: `italic 400 24px/1.15 var(--ht-font-display)`, margin: 0 },
                  children: `Paper.`,
                }),
                (0, $.jsx)(`p`, {
                  style: {
                    marginTop: 8,
                    font: `450 14px/1.5 var(--ht-font-body)`,
                    color: `var(--ht-text-muted)`,
                  },
                  children: `The default surface, hard edges.`,
                }),
              ],
            }),
            (0, $.jsx)(f, {
              variant: `sunk`,
              children: `Sunk surface — for sections inside a paper page.`,
            }),
            (0, $.jsx)(f, { variant: `lifted`, children: `Lifted — flat 8px shadow, no glow.` }),
            (0, $.jsx)(f, { variant: `outline`, children: `Outline — hairline border, no fill.` }),
          ],
        }),
    }),
    (Qi = {
      render: () =>
        (0, $.jsxs)(`div`, {
          style: { display: `flex`, gap: 16 },
          children: [
            (0, $.jsx)(Fe, { variant: `cover`, width: 160, height: 160 }),
            (0, $.jsxs)(`div`, {
              style: { flex: 1, display: `flex`, flexDirection: `column`, gap: 8 },
              children: [
                (0, $.jsx)(Fe, { width: `80%`, height: 24 }),
                (0, $.jsx)(Fe, { width: `45%`, height: 16 }),
                (0, $.jsx)(Fe, { width: `60%`, height: 16 }),
              ],
            }),
          ],
        }),
    }),
    ($i = {
      render: () =>
        (0, $.jsxs)(`div`, {
          style: { display: `flex`, gap: 24, alignItems: `center`, color: `var(--ht-text)` },
          children: [
            (0, $.jsx)(Re, { size: 16 }),
            (0, $.jsx)(Re, { size: 24 }),
            (0, $.jsx)(Re, { size: 48 }),
          ],
        }),
    }),
    (ea = {
      name: `Tabs (underline / pill)`,
      render: () =>
        (0, $.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 32 },
          children: [
            (0, $.jsxs)(pe, {
              defaultValue: `lyrics`,
              variant: `underline`,
              children: [
                (0, $.jsxs)(me, {
                  children: [
                    (0, $.jsx)(k, { value: `lyrics`, children: `Lyrics` }),
                    (0, $.jsx)(k, { value: `queue`, children: `Queue` }),
                    (0, $.jsx)(k, { value: `why`, children: `Why am I hearing this?` }),
                  ],
                }),
                (0, $.jsx)(O, {
                  value: `lyrics`,
                  style: { padding: 16 },
                  children: `Synced lyrics here.`,
                }),
                (0, $.jsx)(O, { value: `queue`, style: { padding: 16 }, children: `Queue here.` }),
                (0, $.jsx)(O, {
                  value: `why`,
                  style: { padding: 16 },
                  children: `Causal chain here.`,
                }),
              ],
            }),
            (0, $.jsxs)(pe, {
              defaultValue: `hi-res`,
              variant: `pill`,
              children: [
                (0, $.jsxs)(me, {
                  children: [
                    (0, $.jsx)(k, { value: `hi-res`, children: `Hi-res` }),
                    (0, $.jsx)(k, { value: `lossless`, children: `Lossless` }),
                    (0, $.jsx)(k, { value: `lossy`, children: `Lossy` }),
                  ],
                }),
                (0, $.jsx)(O, {
                  value: `hi-res`,
                  style: { padding: 16 },
                  children: `24/96 where available.`,
                }),
                (0, $.jsx)(O, {
                  value: `lossless`,
                  style: { padding: 16 },
                  children: `FLAC / ALAC always.`,
                }),
                (0, $.jsx)(O, {
                  value: `lossy`,
                  style: { padding: 16 },
                  children: `320 kbps fallback.`,
                }),
              ],
            }),
          ],
        }),
    }),
    (ta = {
      name: `ScrollArea`,
      render: () =>
        (0, $.jsx)(Dt, {
          style: { height: 220, width: 320, border: `1px solid var(--ht-rule)`, padding: 12 },
          children: (0, $.jsx)(`ul`, {
            style: {
              margin: 0,
              padding: 0,
              listStyle: `none`,
              display: `flex`,
              flexDirection: `column`,
              gap: 6,
            },
            children: Array.from({ length: 40 }).map((e, t) =>
              (0, $.jsxs)(
                `li`,
                {
                  style: { font: `450 15px var(--ht-font-body)`, color: `var(--ht-text)` },
                  children: [`Track `, t + 1],
                },
                t,
              ),
            ),
          }),
        }),
    }),
    (na = {
      render: () =>
        (0, $.jsxs)(`div`, {
          style: { display: `flex`, gap: 24 },
          children: [
            (0, $.jsxs)(Yr, {
              trigger: (0, $.jsx)(u, { variant: `secondary`, children: `Track actions` }),
              children: [
                (0, $.jsx)($r, { children: `Cocteau Twins — Heaven or Las Vegas` }),
                (0, $.jsx)(Zr, { children: `Add to queue` }),
                (0, $.jsx)(Zr, { children: `Add to playlist…` }),
                (0, $.jsx)(Zr, { children: `Share` }),
                (0, $.jsx)(Qr, {}),
                (0, $.jsx)(Zr, { children: `Remove from library` }),
              ],
            }),
            (0, $.jsxs)(Gi, {
              trigger: (0, $.jsxs)(f, {
                padding: 8,
                variant: `lifted`,
                children: [
                  (0, $.jsx)(`strong`, { children: `Right-click me` }),
                  (0, $.jsx)(`p`, {
                    style: {
                      marginTop: 4,
                      font: `450 14px var(--ht-font-body)`,
                      color: `var(--ht-text-muted)`,
                    },
                    children: `Brass-rubbing reveal: the menu emerges as if pencil-rubbed.`,
                  }),
                ],
              }),
              children: [
                (0, $.jsx)(qi, { children: `Play next` }),
                (0, $.jsx)(qi, { children: `Add to playlist…` }),
                (0, $.jsx)(Ji, {}),
                (0, $.jsx)(qi, { children: `Hide from recommendations` }),
              ],
            }),
          ],
        }),
    }),
    (Zi.parameters = {
      ...Zi.parameters,
      docs: {
        ...Zi.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 16
  }}>
      <Card variant="paper" padding={6}>
        <h4 style={{
        font: 'italic 400 24px/1.15 var(--ht-font-display)',
        margin: 0
      }}>Paper.</h4>
        <p style={{
        marginTop: 8,
        font: '450 14px/1.5 var(--ht-font-body)',
        color: 'var(--ht-text-muted)'
      }}>
          The default surface, hard edges.
        </p>
      </Card>
      <Card variant="sunk">Sunk surface — for sections inside a paper page.</Card>
      <Card variant="lifted">Lifted — flat 8px shadow, no glow.</Card>
      <Card variant="outline">Outline — hairline border, no fill.</Card>
    </div>
}`,
          ...Zi.parameters?.docs?.source,
        },
      },
    }),
    (Qi.parameters = {
      ...Qi.parameters,
      docs: {
        ...Qi.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 16
  }}>
      <Skeleton variant="cover" width={160} height={160} />
      <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }}>
        <Skeleton width={'80%'} height={24} />
        <Skeleton width={'45%'} height={16} />
        <Skeleton width={'60%'} height={16} />
      </div>
    </div>
}`,
          ...Qi.parameters?.docs?.source,
        },
      },
    }),
    ($i.parameters = {
      ...$i.parameters,
      docs: {
        ...$i.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24,
    alignItems: 'center',
    color: 'var(--ht-text)'
  }}>
      <Spinner size={16} />
      <Spinner size={24} />
      <Spinner size={48} />
    </div>
}`,
          ...$i.parameters?.docs?.source,
        },
      },
    }),
    (ea.parameters = {
      ...ea.parameters,
      docs: {
        ...ea.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Tabs (underline / pill)',
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 32
  }}>
      <Tabs defaultValue="lyrics" variant="underline">
        <TabList>
          <Tab value="lyrics">Lyrics</Tab>
          <Tab value="queue">Queue</Tab>
          <Tab value="why">Why am I hearing this?</Tab>
        </TabList>
        <TabPanel value="lyrics" style={{
        padding: 16
      }}>Synced lyrics here.</TabPanel>
        <TabPanel value="queue" style={{
        padding: 16
      }}>Queue here.</TabPanel>
        <TabPanel value="why" style={{
        padding: 16
      }}>Causal chain here.</TabPanel>
      </Tabs>
      <Tabs defaultValue="hi-res" variant="pill">
        <TabList>
          <Tab value="hi-res">Hi-res</Tab>
          <Tab value="lossless">Lossless</Tab>
          <Tab value="lossy">Lossy</Tab>
        </TabList>
        <TabPanel value="hi-res" style={{
        padding: 16
      }}>24/96 where available.</TabPanel>
        <TabPanel value="lossless" style={{
        padding: 16
      }}>FLAC / ALAC always.</TabPanel>
        <TabPanel value="lossy" style={{
        padding: 16
      }}>320 kbps fallback.</TabPanel>
      </Tabs>
    </div>
}`,
          ...ea.parameters?.docs?.source,
        },
      },
    }),
    (ta.parameters = {
      ...ta.parameters,
      docs: {
        ...ta.parameters?.docs,
        source: {
          originalSource: `{
  name: 'ScrollArea',
  render: () => <ScrollArea style={{
    height: 220,
    width: 320,
    border: '1px solid var(--ht-rule)',
    padding: 12
  }}>
      <ul style={{
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }}>
        {Array.from({
        length: 40
      }).map((_, i) =>
      // biome-ignore lint/suspicious/noArrayIndexKey: demo
      <li key={i} style={{
        font: '450 15px var(--ht-font-body)',
        color: 'var(--ht-text)'
      }}>
            Track {i + 1}
          </li>)}
      </ul>
    </ScrollArea>
}`,
          ...ta.parameters?.docs?.source,
        },
      },
    }),
    (na.parameters = {
      ...na.parameters,
      docs: {
        ...na.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24
  }}>
      <DropdownMenu trigger={<Button variant="secondary">Track actions</Button>}>
        <MenuLabel>Cocteau Twins — Heaven or Las Vegas</MenuLabel>
        <MenuItem>Add to queue</MenuItem>
        <MenuItem>Add to playlist…</MenuItem>
        <MenuItem>Share</MenuItem>
        <MenuSeparator />
        <MenuItem>Remove from library</MenuItem>
      </DropdownMenu>

      <ContextMenu trigger={<Card padding={8} variant="lifted">
            <strong>Right-click me</strong>
            <p style={{
        marginTop: 4,
        font: '450 14px var(--ht-font-body)',
        color: 'var(--ht-text-muted)'
      }}>
              Brass-rubbing reveal: the menu emerges as if pencil-rubbed.
            </p>
          </Card>}>
        <CtxItem>Play next</CtxItem>
        <CtxItem>Add to playlist…</CtxItem>
        <CtxSeparator />
        <CtxItem>Hide from recommendations</CtxItem>
      </ContextMenu>
    </div>
}`,
          ...na.parameters?.docs?.source,
        },
      },
    }),
    (ra = [`Cards`, `Skeletons`, `Spinners`, `TabsStory`, `ScrollAreaStory`, `Menus`]);
})();
export {
  Zi as Cards,
  na as Menus,
  ta as ScrollAreaStory,
  Qi as Skeletons,
  $i as Spinners,
  ea as TabsStory,
  ra as __namedExportsOrder,
  Xi as default,
};
