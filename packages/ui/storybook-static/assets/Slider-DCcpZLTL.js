import { t as a, n as i } from './cn-DJfF_MAJ.js';
import {
  u as _,
  _ as c,
  g as d,
  i as f,
  t as g,
  s as h,
  a as l,
  r as m,
  n as p,
  d as u,
  v,
  y,
} from './dist-BH8YIHEa.js';
import { n as o, r as s } from './dist-Bgq8Fmzx.js';
import { n as b, t as x } from './dist-DTv33X6Z.js';
import { t as C, n as S } from './dist-HN_OFWqb.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function w(e) {
  const t = T.useRef({ value: e, previous: e });
  return T.useMemo(
    () => (
      t.current.value !== e && ((t.current.previous = t.current.value), (t.current.value = e)),
      t.current.previous
    ),
    [e],
  );
}
var T,
  E = t(() => {
    T = e(n(), 1);
  });
function ee(e = [], t, n) {
  const r = [...e];
  return (r[n] = t), r.sort((e, t) => e - t);
}
function D(e, t, n) {
  return C((100 / (n - t)) * (e - t), [0, 100]);
}
function O(e, t) {
  if (t > 2) return `Value ${e + 1} of ${t}`;
  if (t === 2) return [`Minimum`, `Maximum`][e];
}
function te(e, t) {
  if (e.length === 1) return 0;
  const n = e.map((e) => Math.abs(e - t)),
    r = Math.min(...n);
  return n.indexOf(r);
}
function ne(e, t, n) {
  const r = e / 2;
  return (r - k([0, 50], [0, r])(t) * n) * n;
}
function re(e) {
  return e.slice(0, -1).map((t, n) => e[n + 1] - t);
}
function ie(e, t) {
  if (t > 0) {
    const n = re(e);
    return Math.min(...n) >= t;
  }
  return !0;
}
function k(e, t) {
  return (n) => {
    if (e[0] === e[1] || t[0] === t[1]) return t[0];
    const r = (t[1] - t[0]) / (e[1] - e[0]);
    return t[0] + r * (n - e[0]);
  };
}
function ae(e) {
  return (String(e).split(`.`)[1] || ``).length;
}
function oe(e, t) {
  const n = 10 ** t;
  return Math.round(e * n) / n;
}
var A,
  j,
  M,
  N,
  P,
  F,
  I,
  L,
  se,
  R,
  ce,
  le,
  z,
  B,
  V,
  H,
  U,
  W,
  G,
  K,
  q,
  J,
  Y,
  X,
  Z,
  ue,
  de,
  Q,
  fe,
  pe,
  me,
  he,
  ge = t(() => {
    (A = e(n(), 1)),
      S(),
      y(),
      o(),
      c(),
      m(),
      x(),
      E(),
      g(),
      h(),
      u(),
      (j = r()),
      (M = [`PageUp`, `PageDown`]),
      (N = [`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`]),
      (P = {
        'from-left': [`Home`, `PageDown`, `ArrowDown`, `ArrowLeft`],
        'from-right': [`Home`, `PageDown`, `ArrowDown`, `ArrowRight`],
        'from-bottom': [`Home`, `PageDown`, `ArrowDown`, `ArrowLeft`],
        'from-top': [`Home`, `PageDown`, `ArrowUp`, `ArrowLeft`],
      }),
      (F = `Slider`),
      ([I, L, se] = _(F)),
      ([R, ce] = d(F, [se])),
      ([le, z] = R(F)),
      (B = A.forwardRef((e, t) => {
        const {
            name: n,
            min: r = 0,
            max: i = 100,
            step: a = 1,
            orientation: o = `horizontal`,
            disabled: s = !1,
            minStepsBetweenThumbs: c = 0,
            defaultValue: l = [r],
            value: u,
            onValueChange: d = () => {},
            onValueCommit: p = () => {},
            inverted: m = !1,
            form: h,
            ...g
          } = e,
          _ = A.useRef(new Set()),
          y = A.useRef(0),
          b = o === `horizontal` ? U : W,
          [x = [], S] = f({
            prop: u,
            defaultProp: l,
            onChange: (e) => {
              [..._.current][y.current]?.focus(), d(e);
            },
          }),
          w = A.useRef(x);
        function T(e) {
          O(e, te(x, e));
        }
        function E(e) {
          O(e, y.current);
        }
        function D() {
          const e = w.current[y.current];
          x[y.current] !== e && p(x);
        }
        function O(e, t, { commit: n } = { commit: !1 }) {
          const o = ae(a),
            s = C(oe(Math.round((e - r) / a) * a + r, o), [r, i]);
          S((e = []) => {
            const r = ee(e, s, t);
            if (ie(r, c * a)) {
              y.current = r.indexOf(s);
              const t = String(r) !== String(e);
              return t && n && p(r), t ? r : e;
            } else return e;
          });
        }
        return (0, j.jsx)(le, {
          scope: e.__scopeSlider,
          name: n,
          disabled: s,
          min: r,
          max: i,
          valueIndexToChangeRef: y,
          thumbs: _.current,
          values: x,
          orientation: o,
          form: h,
          children: (0, j.jsx)(I.Provider, {
            scope: e.__scopeSlider,
            children: (0, j.jsx)(I.Slot, {
              scope: e.__scopeSlider,
              children: (0, j.jsx)(b, {
                'aria-disabled': s,
                'data-disabled': s ? `` : void 0,
                ...g,
                ref: t,
                onPointerDown: v(g.onPointerDown, () => {
                  s || (w.current = x);
                }),
                min: r,
                max: i,
                inverted: m,
                onSlideStart: s ? void 0 : T,
                onSlideMove: s ? void 0 : E,
                onSlideEnd: s ? void 0 : D,
                onHomeKeyDown: () => !s && O(r, 0, { commit: !0 }),
                onEndKeyDown: () => !s && O(i, x.length - 1, { commit: !0 }),
                onStepKeyDown: ({ event: e, direction: t }) => {
                  if (!s) {
                    const n = M.includes(e.key) || (e.shiftKey && N.includes(e.key)) ? 10 : 1,
                      r = y.current,
                      i = x[r];
                    O(i + a * n * t, r, { commit: !0 });
                  }
                },
              }),
            }),
          }),
        });
      })),
      (B.displayName = F),
      ([V, H] = R(F, { startEdge: `left`, endEdge: `right`, size: `width`, direction: 1 })),
      (U = A.forwardRef((e, t) => {
        const {
            min: n,
            max: r,
            dir: i,
            inverted: a,
            onSlideStart: o,
            onSlideMove: c,
            onSlideEnd: l,
            onStepKeyDown: u,
            ...d
          } = e,
          [f, p] = A.useState(null),
          m = s(t, (e) => p(e)),
          h = A.useRef(void 0),
          g = b(i),
          _ = g === `ltr`,
          v = (_ && !a) || (!_ && a);
        function y(e) {
          const t = h.current || f.getBoundingClientRect(),
            i = k([0, t.width], v ? [n, r] : [r, n]);
          return (h.current = t), i(e - t.left);
        }
        return (0, j.jsx)(V, {
          scope: e.__scopeSlider,
          startEdge: v ? `left` : `right`,
          endEdge: v ? `right` : `left`,
          direction: v ? 1 : -1,
          size: `width`,
          children: (0, j.jsx)(G, {
            dir: g,
            'data-orientation': `horizontal`,
            ...d,
            ref: m,
            style: { ...d.style, '--radix-slider-thumb-transform': `translateX(-50%)` },
            onSlideStart: (e) => {
              const t = y(e.clientX);
              o?.(t);
            },
            onSlideMove: (e) => {
              const t = y(e.clientX);
              c?.(t);
            },
            onSlideEnd: () => {
              (h.current = void 0), l?.();
            },
            onStepKeyDown: (e) => {
              const t = P[v ? `from-left` : `from-right`].includes(e.key);
              u?.({ event: e, direction: t ? -1 : 1 });
            },
          }),
        });
      })),
      (W = A.forwardRef((e, t) => {
        const {
            min: n,
            max: r,
            inverted: i,
            onSlideStart: a,
            onSlideMove: o,
            onSlideEnd: c,
            onStepKeyDown: l,
            ...u
          } = e,
          d = A.useRef(null),
          f = s(t, d),
          p = A.useRef(void 0),
          m = !i;
        function h(e) {
          const t = p.current || d.current.getBoundingClientRect(),
            i = k([0, t.height], m ? [r, n] : [n, r]);
          return (p.current = t), i(e - t.top);
        }
        return (0, j.jsx)(V, {
          scope: e.__scopeSlider,
          startEdge: m ? `bottom` : `top`,
          endEdge: m ? `top` : `bottom`,
          size: `height`,
          direction: m ? 1 : -1,
          children: (0, j.jsx)(G, {
            'data-orientation': `vertical`,
            ...u,
            ref: f,
            style: { ...u.style, '--radix-slider-thumb-transform': `translateY(50%)` },
            onSlideStart: (e) => {
              const t = h(e.clientY);
              a?.(t);
            },
            onSlideMove: (e) => {
              const t = h(e.clientY);
              o?.(t);
            },
            onSlideEnd: () => {
              (p.current = void 0), c?.();
            },
            onStepKeyDown: (e) => {
              const t = P[m ? `from-bottom` : `from-top`].includes(e.key);
              l?.({ event: e, direction: t ? -1 : 1 });
            },
          }),
        });
      })),
      (G = A.forwardRef((e, t) => {
        const {
            __scopeSlider: n,
            onSlideStart: r,
            onSlideMove: i,
            onSlideEnd: a,
            onHomeKeyDown: o,
            onEndKeyDown: s,
            onStepKeyDown: c,
            ...u
          } = e,
          d = z(F, n);
        return (0, j.jsx)(l.span, {
          ...u,
          ref: t,
          onKeyDown: v(e.onKeyDown, (e) => {
            e.key === `Home`
              ? (o(e), e.preventDefault())
              : e.key === `End`
                ? (s(e), e.preventDefault())
                : M.concat(N).includes(e.key) && (c(e), e.preventDefault());
          }),
          onPointerDown: v(e.onPointerDown, (e) => {
            const t = e.target;
            t.setPointerCapture(e.pointerId),
              e.preventDefault(),
              d.thumbs.has(t) ? t.focus() : r(e);
          }),
          onPointerMove: v(e.onPointerMove, (e) => {
            e.target.hasPointerCapture(e.pointerId) && i(e);
          }),
          onPointerUp: v(e.onPointerUp, (e) => {
            const t = e.target;
            t.hasPointerCapture(e.pointerId) && (t.releasePointerCapture(e.pointerId), a(e));
          }),
        });
      })),
      (K = `SliderTrack`),
      (q = A.forwardRef((e, t) => {
        const { __scopeSlider: n, ...r } = e,
          i = z(K, n);
        return (0, j.jsx)(l.span, {
          'data-disabled': i.disabled ? `` : void 0,
          'data-orientation': i.orientation,
          ...r,
          ref: t,
        });
      })),
      (q.displayName = K),
      (J = `SliderRange`),
      (Y = A.forwardRef((e, t) => {
        const { __scopeSlider: n, ...r } = e,
          i = z(J, n),
          a = H(J, n),
          o = s(t, A.useRef(null)),
          c = i.values.length,
          u = i.values.map((e) => D(e, i.min, i.max)),
          d = c > 1 ? Math.min(...u) : 0,
          f = 100 - Math.max(...u);
        return (0, j.jsx)(l.span, {
          'data-orientation': i.orientation,
          'data-disabled': i.disabled ? `` : void 0,
          ...r,
          ref: o,
          style: { ...e.style, [a.startEdge]: d + `%`, [a.endEdge]: f + `%` },
        });
      })),
      (Y.displayName = J),
      (X = `SliderThumb`),
      (Z = A.forwardRef((e, t) => {
        const n = L(e.__scopeSlider),
          [r, i] = A.useState(null),
          a = s(t, (e) => i(e)),
          o = A.useMemo(() => (r ? n().findIndex((e) => e.ref.current === r) : -1), [n, r]);
        return (0, j.jsx)(ue, { ...e, ref: a, index: o });
      })),
      (ue = A.forwardRef((e, t) => {
        const { __scopeSlider: n, index: r, name: i, ...a } = e,
          o = z(X, n),
          c = H(X, n),
          [u, d] = A.useState(null),
          f = s(t, (e) => d(e)),
          m = u ? o.form || !!u.closest(`form`) : !0,
          h = p(u),
          g = o.values[r],
          _ = g === void 0 ? 0 : D(g, o.min, o.max),
          y = O(r, o.values.length),
          b = h?.[c.size],
          x = b ? ne(b, _, c.direction) : 0;
        return (
          A.useEffect(() => {
            if (u)
              return (
                o.thumbs.add(u),
                () => {
                  o.thumbs.delete(u);
                }
              );
          }, [u, o.thumbs]),
          (0, j.jsxs)(`span`, {
            style: {
              transform: `var(--radix-slider-thumb-transform)`,
              position: `absolute`,
              [c.startEdge]: `calc(${_}% + ${x}px)`,
            },
            children: [
              (0, j.jsx)(I.ItemSlot, {
                scope: e.__scopeSlider,
                children: (0, j.jsx)(l.span, {
                  role: `slider`,
                  'aria-label': e[`aria-label`] || y,
                  'aria-valuemin': o.min,
                  'aria-valuenow': g,
                  'aria-valuemax': o.max,
                  'aria-orientation': o.orientation,
                  'data-orientation': o.orientation,
                  'data-disabled': o.disabled ? `` : void 0,
                  tabIndex: o.disabled ? void 0 : 0,
                  ...a,
                  ref: f,
                  style: g === void 0 ? { display: `none` } : e.style,
                  onFocus: v(e.onFocus, () => {
                    o.valueIndexToChangeRef.current = r;
                  }),
                }),
              }),
              m &&
                (0, j.jsx)(
                  Q,
                  {
                    name: i ?? (o.name ? o.name + (o.values.length > 1 ? `[]` : ``) : void 0),
                    form: o.form,
                    value: g,
                  },
                  r,
                ),
            ],
          })
        );
      })),
      (Z.displayName = X),
      (de = `RadioBubbleInput`),
      (Q = A.forwardRef(({ __scopeSlider: e, value: t, ...n }, r) => {
        const i = A.useRef(null),
          a = s(i, r),
          o = w(t);
        return (
          A.useEffect(() => {
            const e = i.current;
            if (!e) return;
            const n = window.HTMLInputElement.prototype,
              r = Object.getOwnPropertyDescriptor(n, `value`).set;
            if (o !== t && r) {
              const n = new Event(`input`, { bubbles: !0 });
              r.call(e, t), e.dispatchEvent(n);
            }
          }, [o, t]),
          (0, j.jsx)(l.input, { style: { display: `none` }, ...n, ref: a, defaultValue: t })
        );
      })),
      (Q.displayName = de),
      (fe = B),
      (pe = q),
      (me = Y),
      (he = Z);
  }),
  _e,
  $,
  ve,
  ye,
  be = t(() => {
    ge(),
      (_e = e(n(), 1)),
      i(),
      ($ = r()),
      (ve = {
        sm: { track: `h-1`, range: `h-1`, thumb: `h-3 w-3` },
        md: { track: `h-1`, range: `h-1`, thumb: `h-4 w-4` },
        seek: { track: `h-[3px]`, range: `h-[3px]`, thumb: `h-4 w-4` },
      }),
      (ye = (0, _e.forwardRef)(({ size: e = `md`, useAccent: t, className: n, ...r }, i) => {
        const { track: o, range: s, thumb: c } = ve[e],
          l = t ? `var(--ht-accent)` : `var(--ht-cobalt)`;
        return (0, $.jsxs)(fe, {
          ref: i,
          className: a(`relative flex items-center select-none touch-none w-full`, n),
          ...r,
          children: [
            (0, $.jsx)(pe, {
              className: a(`relative grow rounded-full overflow-hidden`, o),
              style: { background: `var(--ht-rule)` },
              children: (0, $.jsx)(me, {
                className: a(`absolute rounded-full`, s),
                style: { background: l },
              }),
            }),
            (0, $.jsx)(he, {
              className: a(
                `block rounded-full`,
                `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
                `transition-transform duration-micro ease-confident`,
                `hover:scale-110 active:scale-95`,
                c,
              ),
              style: { background: l },
              'aria-label': r[`aria-label`],
            }),
          ],
        });
      }));
  });
export { w as i, be as n, E as r, ye as t };
