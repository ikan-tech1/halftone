import { r as Te, i as we } from './Slider-DCcpZLTL.js';
import { n as a, t as o } from './cn-DJfF_MAJ.js';
import {
  v as C,
  u as S,
  m as _,
  s as b,
  c as d,
  d as f,
  l as g,
  i as h,
  _ as l,
  g as m,
  f as p,
  a as u,
  n as v,
  y as w,
  t as x,
  r as y,
} from './dist-BH8YIHEa.js';
import { r as c, n as s } from './dist-Bgq8Fmzx.js';
import { n as De, i as Ee } from './dist-D7ZK5rlg.js';
import { i as A, r as ie, t as j, n as re } from './dist-DEM3PqC5.js';
import { n as O, t as k } from './dist-DTv33X6Z.js';
import { t as D, o as E, i as T, a as ee, r as ne, n as te } from './dist-DUfsJjfT.js';
import { n as M, t as ae } from './dist-HN_OFWqb.js';
import {
  v as Ce,
  u as Se,
  o as _e,
  s as be,
  c as ce,
  g as de,
  h as fe,
  n as ge,
  m as he,
  d as le,
  l as me,
  a as oe,
  i as pe,
  b as se,
  f as ue,
  p as ve,
  t as xe,
  r as ye,
} from './es2015-eNTXdxiz.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as i } from './react-dom-M8mDKnrF.js';
function Oe(e) {
  return e ? `checked` : `unchecked`;
}
var N,
  P,
  ke,
  Ae,
  je,
  Me,
  Ne,
  Pe,
  Fe,
  Ie,
  Le,
  Re,
  ze,
  Be,
  Ve = t(() => {
    (N = e(n(), 1)),
      w(),
      s(),
      l(),
      y(),
      Te(),
      x(),
      b(),
      (P = r()),
      (ke = `Switch`),
      ([Ae, je] = m(ke)),
      ([Me, Ne] = Ae(ke)),
      (Pe = N.forwardRef((e, t) => {
        const {
            __scopeSwitch: n,
            name: r,
            checked: i,
            defaultChecked: a,
            required: o,
            disabled: s,
            value: l = `on`,
            onCheckedChange: d,
            form: f,
            ...p
          } = e,
          [m, g] = N.useState(null),
          _ = c(t, (e) => g(e)),
          v = N.useRef(!1),
          y = m ? f || !!m.closest(`form`) : !0,
          [b, x] = h({ prop: i, defaultProp: a ?? !1, onChange: d, caller: ke });
        return (0, P.jsxs)(Me, {
          scope: n,
          checked: b,
          disabled: s,
          children: [
            (0, P.jsx)(u.button, {
              type: `button`,
              role: `switch`,
              'aria-checked': b,
              'aria-required': o,
              'data-state': Oe(b),
              'data-disabled': s ? `` : void 0,
              disabled: s,
              value: l,
              ...p,
              ref: _,
              onClick: C(e.onClick, (e) => {
                x((e) => !e),
                  y && ((v.current = e.isPropagationStopped()), v.current || e.stopPropagation());
              }),
            }),
            y &&
              (0, P.jsx)(Re, {
                control: m,
                bubbles: !v.current,
                name: r,
                value: l,
                checked: b,
                required: o,
                disabled: s,
                form: f,
                style: { transform: `translateX(-100%)` },
              }),
          ],
        });
      })),
      (Pe.displayName = ke),
      (Fe = `SwitchThumb`),
      (Ie = N.forwardRef((e, t) => {
        const { __scopeSwitch: n, ...r } = e,
          i = Ne(Fe, n);
        return (0, P.jsx)(u.span, {
          'data-state': Oe(i.checked),
          'data-disabled': i.disabled ? `` : void 0,
          ...r,
          ref: t,
        });
      })),
      (Ie.displayName = Fe),
      (Le = `SwitchBubbleInput`),
      (Re = N.forwardRef(
        ({ __scopeSwitch: e, control: t, checked: n, bubbles: r = !0, ...i }, a) => {
          const o = N.useRef(null),
            s = c(o, a),
            l = we(n),
            u = v(t);
          return (
            N.useEffect(() => {
              const e = o.current;
              if (!e) return;
              const t = window.HTMLInputElement.prototype,
                i = Object.getOwnPropertyDescriptor(t, `checked`).set;
              if (l !== n && i) {
                const t = new Event(`click`, { bubbles: r });
                i.call(e, n), e.dispatchEvent(t);
              }
            }, [l, n, r]),
            (0, P.jsx)(`input`, {
              type: `checkbox`,
              'aria-hidden': !0,
              defaultChecked: n,
              ...i,
              tabIndex: -1,
              ref: s,
              style: {
                ...i.style,
                ...u,
                position: `absolute`,
                pointerEvents: `none`,
                opacity: 0,
                margin: 0,
              },
            })
          );
        },
      )),
      (Re.displayName = Le),
      (ze = Pe),
      (Be = Ie);
  }),
  He,
  Ue,
  We,
  Ge = t(() => {
    Ve(),
      (He = e(n(), 1)),
      a(),
      (Ue = r()),
      (We = (0, He.forwardRef)(({ className: e, ...t }, n) =>
        (0, Ue.jsx)(ze, {
          ref: n,
          className: o(
            `relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-pill`,
            `bg-surface-sunk border border-rule-strong`,
            `data-[state=checked]:bg-accent data-[state=checked]:border-accent`,
            `transition-[background-color,border-color] duration-micro ease-confident`,
            `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
            `disabled:opacity-50 disabled:cursor-not-allowed`,
            e,
          ),
          ...t,
          children: (0, Ue.jsx)(Be, {
            className: o(
              `pointer-events-none block h-5 w-5 rounded-pill bg-paper shadow-paper`,
              `translate-x-[2px] data-[state=checked]:translate-x-[22px]`,
              `transition-transform duration-standard ease-poster`,
            ),
          }),
        }),
      ));
  });
function Ke(e) {
  return e ? `checked` : `unchecked`;
}
var F,
  I,
  L,
  R,
  qe,
  Je,
  Ye,
  Xe,
  Ze,
  Qe,
  $e,
  et,
  tt,
  nt,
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
  yt = t(() => {
    (F = e(n(), 1)),
      w(),
      s(),
      l(),
      b(),
      A(),
      y(),
      k(),
      (I = e(n(), 1)),
      x(),
      Te(),
      te(),
      (L = r()),
      (R = r()),
      (qe = `Radio`),
      ([Je, Ye] = m(qe)),
      ([Xe, Ze] = Je(qe)),
      (Qe = I.forwardRef((e, t) => {
        const {
            __scopeRadio: n,
            name: r,
            checked: i = !1,
            required: a,
            disabled: o,
            value: s = `on`,
            onCheck: l,
            form: d,
            ...f
          } = e,
          [p, m] = I.useState(null),
          h = c(t, (e) => m(e)),
          g = I.useRef(!1),
          _ = p ? d || !!p.closest(`form`) : !0;
        return (0, L.jsxs)(Xe, {
          scope: n,
          checked: i,
          disabled: o,
          children: [
            (0, L.jsx)(u.button, {
              type: `button`,
              role: `radio`,
              'aria-checked': i,
              'data-state': Ke(i),
              'data-disabled': o ? `` : void 0,
              disabled: o,
              value: s,
              ...f,
              ref: h,
              onClick: C(e.onClick, (e) => {
                i || l?.(),
                  _ && ((g.current = e.isPropagationStopped()), g.current || e.stopPropagation());
              }),
            }),
            _ &&
              (0, L.jsx)(nt, {
                control: p,
                bubbles: !g.current,
                name: r,
                value: s,
                checked: i,
                required: a,
                disabled: o,
                form: d,
                style: { transform: `translateX(-100%)` },
              }),
          ],
        });
      })),
      (Qe.displayName = qe),
      ($e = `RadioIndicator`),
      (et = I.forwardRef((e, t) => {
        const { __scopeRadio: n, forceMount: r, ...i } = e,
          a = Ze($e, n);
        return (0, L.jsx)(D, {
          present: r || a.checked,
          children: (0, L.jsx)(u.span, {
            'data-state': Ke(a.checked),
            'data-disabled': a.disabled ? `` : void 0,
            ...i,
            ref: t,
          }),
        });
      })),
      (et.displayName = $e),
      (tt = `RadioBubbleInput`),
      (nt = I.forwardRef(
        ({ __scopeRadio: e, control: t, checked: n, bubbles: r = !0, ...i }, a) => {
          const o = I.useRef(null),
            s = c(o, a),
            l = we(n),
            d = v(t);
          return (
            I.useEffect(() => {
              const e = o.current;
              if (!e) return;
              const t = window.HTMLInputElement.prototype,
                i = Object.getOwnPropertyDescriptor(t, `checked`).set;
              if (l !== n && i) {
                const t = new Event(`click`, { bubbles: r });
                i.call(e, n), e.dispatchEvent(t);
              }
            }, [l, n, r]),
            (0, L.jsx)(u.input, {
              type: `radio`,
              'aria-hidden': !0,
              defaultChecked: n,
              ...i,
              tabIndex: -1,
              ref: s,
              style: {
                ...i.style,
                ...d,
                position: `absolute`,
                pointerEvents: `none`,
                opacity: 0,
                margin: 0,
              },
            })
          );
        },
      )),
      (nt.displayName = tt),
      (rt = [`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`]),
      (it = `RadioGroup`),
      ([at, ot] = m(it, [ie, Ye])),
      (st = ie()),
      (ct = Ye()),
      ([lt, ut] = at(it)),
      (dt = F.forwardRef((e, t) => {
        const {
            __scopeRadioGroup: n,
            name: r,
            defaultValue: i,
            value: a,
            required: o = !1,
            disabled: s = !1,
            orientation: c,
            dir: l,
            loop: d = !0,
            onValueChange: f,
            ...p
          } = e,
          m = st(n),
          g = O(l),
          [_, v] = h({ prop: a, defaultProp: i ?? null, onChange: f, caller: it });
        return (0, R.jsx)(lt, {
          scope: n,
          name: r,
          required: o,
          disabled: s,
          value: _,
          onValueChange: v,
          children: (0, R.jsx)(re, {
            asChild: !0,
            ...m,
            orientation: c,
            dir: g,
            loop: d,
            children: (0, R.jsx)(u.div, {
              role: `radiogroup`,
              'aria-required': o,
              'aria-orientation': c,
              'data-disabled': s ? `` : void 0,
              dir: g,
              ...p,
              ref: t,
            }),
          }),
        });
      })),
      (dt.displayName = it),
      (ft = `RadioGroupItem`),
      (pt = F.forwardRef((e, t) => {
        const { __scopeRadioGroup: n, disabled: r, ...i } = e,
          a = ut(ft, n),
          o = a.disabled || r,
          s = st(n),
          l = ct(n),
          u = F.useRef(null),
          d = c(t, u),
          f = a.value === i.value,
          p = F.useRef(!1);
        return (
          F.useEffect(() => {
            const e = (e) => {
                rt.includes(e.key) && (p.current = !0);
              },
              t = () => (p.current = !1);
            return (
              document.addEventListener(`keydown`, e),
              document.addEventListener(`keyup`, t),
              () => {
                document.removeEventListener(`keydown`, e),
                  document.removeEventListener(`keyup`, t);
              }
            );
          }, []),
          (0, R.jsx)(j, {
            asChild: !0,
            ...s,
            focusable: !o,
            active: f,
            children: (0, R.jsx)(Qe, {
              disabled: o,
              required: a.required,
              checked: f,
              ...l,
              ...i,
              name: a.name,
              ref: d,
              onCheck: () => a.onValueChange(i.value),
              onKeyDown: C((e) => {
                e.key === `Enter` && e.preventDefault();
              }),
              onFocus: C(i.onFocus, () => {
                p.current && u.current?.click();
              }),
            }),
          })
        );
      })),
      (pt.displayName = ft),
      (mt = `RadioGroupIndicator`),
      (ht = F.forwardRef((e, t) => {
        const { __scopeRadioGroup: n, ...r } = e;
        return (0, R.jsx)(et, { ...ct(n), ...r, ref: t });
      })),
      (ht.displayName = mt),
      (gt = dt),
      (_t = pt),
      (vt = ht);
  }),
  bt,
  z,
  xt,
  St,
  Ct = t(() => {
    yt(),
      (bt = e(n(), 1)),
      a(),
      (z = r()),
      (xt = (0, bt.forwardRef)(({ orientation: e = `vertical`, className: t, ...n }, r) =>
        (0, z.jsx)(gt, {
          ref: r,
          className: o(`flex`, e === `vertical` ? `flex-col gap-3` : `flex-row gap-6 flex-wrap`, t),
          ...n,
        }),
      )),
      (St = (0, bt.forwardRef)(
        ({ id: e, value: t, children: n, description: r, className: i, ...a }, s) => {
          const c = e ?? `ht-radio-${t}`;
          return (0, z.jsxs)(`div`, {
            className: o(`flex items-start gap-3`, i),
            children: [
              (0, z.jsx)(_t, {
                ref: s,
                id: c,
                value: t,
                className: o(
                  `mt-[3px] h-5 w-5 rounded-pill border-2 border-rule-strong shrink-0`,
                  `data-[state=checked]:border-accent`,
                  `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
                ),
                ...a,
                children: (0, z.jsx)(vt, {
                  className: `flex h-full w-full items-center justify-center after:block after:h-2.5 after:w-2.5 after:rounded-pill after:bg-accent`,
                }),
              }),
              (0, z.jsxs)(`label`, {
                htmlFor: c,
                className: `flex flex-col gap-1 cursor-pointer select-none`,
                children: [
                  (0, z.jsx)(`span`, { className: `text-body text-text font-body`, children: n }),
                  r &&
                    (0, z.jsx)(`span`, {
                      className: `text-body-sm text-text-muted font-body`,
                      children: r,
                    }),
                ],
              }),
            ],
          });
        },
      ));
  });
function wt(e) {
  return e === `` || e === void 0;
}
function Tt(e) {
  const t = T(e),
    n = B.useRef(``),
    r = B.useRef(0),
    i = B.useCallback(
      (e) => {
        const i = n.current + e;
        t(i),
          (function e(t) {
            (n.current = t),
              window.clearTimeout(r.current),
              t !== `` && (r.current = window.setTimeout(() => e(``), 1e3));
          })(i);
      },
      [t],
    ),
    a = B.useCallback(() => {
      (n.current = ``), window.clearTimeout(r.current);
    }, []);
  return B.useEffect(() => () => window.clearTimeout(r.current), []), [n, i, a];
}
function Et(e, t, n) {
  let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t,
    i = n ? e.indexOf(n) : -1,
    a = Dt(e, Math.max(i, 0));
  r.length === 1 && (a = a.filter((e) => e !== n));
  const o = a.find((e) => e.textValue.toLowerCase().startsWith(r.toLowerCase()));
  return o === n ? void 0 : o;
}
function Dt(e, t) {
  return e.map((n, r) => e[(t + r) % e.length]);
}
var B,
  Ot,
  V,
  kt,
  At,
  H,
  U,
  W,
  jt,
  G,
  Mt,
  K,
  Nt,
  q,
  Pt,
  Ft,
  It,
  Lt,
  Rt,
  zt,
  Bt,
  Vt,
  Ht,
  Ut,
  Wt,
  J,
  Gt,
  Y,
  Kt,
  X,
  qt,
  Jt,
  Yt,
  Xt,
  Zt,
  Qt,
  $t,
  en,
  tn,
  nn,
  rn,
  an,
  on,
  sn,
  cn,
  ln,
  un,
  Z,
  dn,
  fn,
  pn,
  Q,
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
  Ln = t(() => {
    (B = e(n(), 1)),
      (Ot = e(i(), 1)),
      M(),
      w(),
      f(),
      s(),
      l(),
      k(),
      se(),
      fe(),
      he(),
      ee(),
      ue(),
      _e(),
      b(),
      _(),
      ne(),
      y(),
      d(),
      Te(),
      Ee(),
      pe(),
      xe(),
      (V = r()),
      (kt = [` `, `Enter`, `ArrowUp`, `ArrowDown`]),
      (At = [` `, `Enter`]),
      (H = `Select`),
      ([U, W, jt] = S(H)),
      ([G, Mt] = m(H, [jt, le])),
      (K = le()),
      ([Nt, q] = G(H)),
      ([Pt, Ft] = G(H)),
      (It = (e) => {
        const {
            __scopeSelect: t,
            children: n,
            open: r,
            defaultOpen: i,
            onOpenChange: a,
            value: o,
            defaultValue: s,
            onValueChange: c,
            dir: l,
            name: u,
            autoComplete: d,
            disabled: f,
            required: p,
            form: m,
          } = e,
          g = K(t),
          [_, v] = B.useState(null),
          [y, b] = B.useState(null),
          [x, S] = B.useState(!1),
          C = O(l),
          [w, ee] = h({ prop: r, defaultProp: i ?? !1, onChange: a, caller: H }),
          [T, te] = h({ prop: o, defaultProp: s, onChange: c, caller: H }),
          ne = B.useRef(null),
          D = _ ? m || !!_.closest(`form`) : !0,
          [k, A] = B.useState(new Set()),
          re = Array.from(k)
            .map((e) => e.props.value)
            .join(`;`);
        return (0, V.jsx)(Se, {
          ...g,
          children: (0, V.jsxs)(Nt, {
            required: p,
            scope: t,
            trigger: _,
            onTriggerChange: v,
            valueNode: y,
            onValueNodeChange: b,
            valueNodeHasChildren: x,
            onValueNodeHasChildrenChange: S,
            contentId: E(),
            value: T,
            onValueChange: te,
            open: w,
            onOpenChange: ee,
            dir: C,
            triggerPointerDownPosRef: ne,
            disabled: f,
            children: [
              (0, V.jsx)(U.Provider, {
                scope: t,
                children: (0, V.jsx)(Pt, {
                  scope: e.__scopeSelect,
                  onNativeOptionAdd: B.useCallback((e) => {
                    A((t) => new Set(t).add(e));
                  }, []),
                  onNativeOptionRemove: B.useCallback((e) => {
                    A((t) => {
                      const n = new Set(t);
                      return n.delete(e), n;
                    });
                  }, []),
                  children: n,
                }),
              }),
              D
                ? (0, V.jsxs)(
                    Dn,
                    {
                      'aria-hidden': !0,
                      required: p,
                      tabIndex: -1,
                      name: u,
                      autoComplete: d,
                      value: T,
                      onChange: (e) => te(e.target.value),
                      disabled: f,
                      form: m,
                      children: [
                        T === void 0 ? (0, V.jsx)(`option`, { value: `` }) : null,
                        Array.from(k),
                      ],
                    },
                    re,
                  )
                : null,
            ],
          }),
        });
      }),
      (It.displayName = H),
      (Lt = `SelectTrigger`),
      (Rt = B.forwardRef((e, t) => {
        const { __scopeSelect: n, disabled: r = !1, ...i } = e,
          a = K(n),
          o = q(Lt, n),
          s = o.disabled || r,
          l = c(t, o.onTriggerChange),
          d = W(n),
          f = B.useRef(`touch`),
          [p, m, h] = Tt((e) => {
            const t = d().filter((e) => !e.disabled),
              n = Et(
                t,
                e,
                t.find((e) => e.value === o.value),
              );
            n !== void 0 && o.onValueChange(n.value);
          }),
          g = (e) => {
            s || (o.onOpenChange(!0), h()),
              e &&
                (o.triggerPointerDownPosRef.current = {
                  x: Math.round(e.pageX),
                  y: Math.round(e.pageY),
                });
          };
        return (0, V.jsx)(be, {
          asChild: !0,
          ...a,
          children: (0, V.jsx)(u.button, {
            type: `button`,
            role: `combobox`,
            'aria-controls': o.contentId,
            'aria-expanded': o.open,
            'aria-required': o.required,
            'aria-autocomplete': `none`,
            dir: o.dir,
            'data-state': o.open ? `open` : `closed`,
            disabled: s,
            'data-disabled': s ? `` : void 0,
            'data-placeholder': wt(o.value) ? `` : void 0,
            ...i,
            ref: l,
            onClick: C(i.onClick, (e) => {
              e.currentTarget.focus(), f.current !== `mouse` && g(e);
            }),
            onPointerDown: C(i.onPointerDown, (e) => {
              f.current = e.pointerType;
              const t = e.target;
              t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId),
                e.button === 0 &&
                  e.ctrlKey === !1 &&
                  e.pointerType === `mouse` &&
                  (g(e), e.preventDefault());
            }),
            onKeyDown: C(i.onKeyDown, (e) => {
              const t = p.current !== ``;
              !(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && m(e.key),
                !(t && e.key === ` `) && kt.includes(e.key) && (g(), e.preventDefault());
            }),
          }),
        });
      })),
      (Rt.displayName = Lt),
      (zt = `SelectValue`),
      (Bt = B.forwardRef((e, t) => {
        const {
            __scopeSelect: n,
            className: r,
            style: i,
            children: a,
            placeholder: o = ``,
            ...s
          } = e,
          l = q(zt, n),
          { onValueNodeHasChildrenChange: d } = l,
          f = a !== void 0,
          p = c(t, l.onValueNodeChange);
        return (
          g(() => {
            d(f);
          }, [d, f]),
          (0, V.jsx)(u.span, {
            ...s,
            ref: p,
            style: { pointerEvents: `none` },
            children: wt(l.value) ? (0, V.jsx)(V.Fragment, { children: o }) : a,
          })
        );
      })),
      (Bt.displayName = zt),
      (Vt = `SelectIcon`),
      (Ht = B.forwardRef((e, t) => {
        const { __scopeSelect: n, children: r, ...i } = e;
        return (0, V.jsx)(u.span, { 'aria-hidden': !0, ...i, ref: t, children: r || `▼` });
      })),
      (Ht.displayName = Vt),
      (Ut = `SelectPortal`),
      (Wt = (e) => (0, V.jsx)(oe, { asChild: !0, ...e })),
      (Wt.displayName = Ut),
      (J = `SelectContent`),
      (Gt = B.forwardRef((e, t) => {
        const n = q(J, e.__scopeSelect),
          [r, i] = B.useState();
        if (
          (g(() => {
            i(new DocumentFragment());
          }, []),
          !n.open)
        ) {
          const t = r;
          return t
            ? Ot.createPortal(
                (0, V.jsx)(Kt, {
                  scope: e.__scopeSelect,
                  children: (0, V.jsx)(U.Slot, {
                    scope: e.__scopeSelect,
                    children: (0, V.jsx)(`div`, { children: e.children }),
                  }),
                }),
                t,
              )
            : null;
        }
        return (0, V.jsx)(Yt, { ...e, ref: t });
      })),
      (Gt.displayName = J),
      (Y = 10),
      ([Kt, X] = G(J)),
      (qt = `SelectContentImpl`),
      (Jt = p(`SelectContent.RemoveScroll`)),
      (Yt = B.forwardRef((e, t) => {
        const {
            __scopeSelect: n,
            position: r = `item-aligned`,
            onCloseAutoFocus: i,
            onEscapeKeyDown: a,
            onPointerDownOutside: o,
            side: s,
            sideOffset: l,
            align: u,
            alignOffset: d,
            arrowPadding: f,
            collisionBoundary: p,
            collisionPadding: m,
            sticky: h,
            hideWhenDetached: g,
            avoidCollisions: _,
            ...v
          } = e,
          y = q(J, n),
          [b, x] = B.useState(null),
          [S, w] = B.useState(null),
          ee = c(t, (e) => x(e)),
          [T, te] = B.useState(null),
          [E, ne] = B.useState(null),
          D = W(n),
          [O, k] = B.useState(!1),
          A = B.useRef(!1);
        B.useEffect(() => {
          if (b) return ye(b);
        }, [b]),
          de();
        const re = B.useCallback(
            (e) => {
              const [t, ...n] = D().map((e) => e.ref.current),
                [r] = n.slice(-1),
                i = document.activeElement;
              for (const n of e)
                if (
                  n === i ||
                  (n?.scrollIntoView({ block: `nearest` }),
                  n === t && S && (S.scrollTop = 0),
                  n === r && S && (S.scrollTop = S.scrollHeight),
                  n?.focus(),
                  document.activeElement !== i)
                )
                  return;
            },
            [D, S],
          ),
          ie = B.useCallback(() => re([T, b]), [re, T, b]);
        B.useEffect(() => {
          O && ie();
        }, [O, ie]);
        const { onOpenChange: j, triggerPointerDownPosRef: M } = y;
        B.useEffect(() => {
          if (b) {
            let e = { x: 0, y: 0 },
              t = (t) => {
                e = {
                  x: Math.abs(Math.round(t.pageX) - (M.current?.x ?? 0)),
                  y: Math.abs(Math.round(t.pageY) - (M.current?.y ?? 0)),
                };
              },
              n = (n) => {
                e.x <= 10 && e.y <= 10 ? n.preventDefault() : b.contains(n.target) || j(!1),
                  document.removeEventListener(`pointermove`, t),
                  (M.current = null);
              };
            return (
              M.current !== null &&
                (document.addEventListener(`pointermove`, t),
                document.addEventListener(`pointerup`, n, { capture: !0, once: !0 })),
              () => {
                document.removeEventListener(`pointermove`, t),
                  document.removeEventListener(`pointerup`, n, { capture: !0 });
              }
            );
          }
        }, [b, j, M]),
          B.useEffect(() => {
            const e = () => j(!1);
            return (
              window.addEventListener(`blur`, e),
              window.addEventListener(`resize`, e),
              () => {
                window.removeEventListener(`blur`, e), window.removeEventListener(`resize`, e);
              }
            );
          }, [j]);
        const [ae, oe] = Tt((e) => {
            const t = D().filter((e) => !e.disabled),
              n = Et(
                t,
                e,
                t.find((e) => e.ref.current === document.activeElement),
              );
            n && setTimeout(() => n.ref.current.focus());
          }),
          se = B.useCallback(
            (e, t, n) => {
              const r = !A.current && !n;
              ((y.value !== void 0 && y.value === t) || r) && (te(e), r && (A.current = !0));
            },
            [y.value],
          ),
          ce = B.useCallback(() => b?.focus(), [b]),
          le = B.useCallback(
            (e, t, n) => {
              const r = !A.current && !n;
              ((y.value !== void 0 && y.value === t) || r) && ne(e);
            },
            [y.value],
          ),
          ue = r === `popper` ? $t : Zt,
          fe =
            ue === $t
              ? {
                  side: s,
                  sideOffset: l,
                  align: u,
                  alignOffset: d,
                  arrowPadding: f,
                  collisionBoundary: p,
                  collisionPadding: m,
                  sticky: h,
                  hideWhenDetached: g,
                  avoidCollisions: _,
                }
              : {};
        return (0, V.jsx)(Kt, {
          scope: n,
          content: b,
          viewport: S,
          onViewportChange: w,
          itemRefCallback: se,
          selectedItem: T,
          onItemLeave: ce,
          itemTextRefCallback: le,
          focusSelectedItem: ie,
          selectedItemText: E,
          position: r,
          isPositioned: O,
          searchRef: ae,
          children: (0, V.jsx)(ge, {
            as: Jt,
            allowPinchZoom: !0,
            children: (0, V.jsx)(ve, {
              asChild: !0,
              trapped: y.open,
              onMountAutoFocus: (e) => {
                e.preventDefault();
              },
              onUnmountAutoFocus: C(i, (e) => {
                y.trigger?.focus({ preventScroll: !0 }), e.preventDefault();
              }),
              children: (0, V.jsx)(Ce, {
                asChild: !0,
                disableOutsidePointerEvents: !0,
                onEscapeKeyDown: a,
                onPointerDownOutside: o,
                onFocusOutside: (e) => e.preventDefault(),
                onDismiss: () => y.onOpenChange(!1),
                children: (0, V.jsx)(ue, {
                  role: `listbox`,
                  id: y.contentId,
                  'data-state': y.open ? `open` : `closed`,
                  dir: y.dir,
                  onContextMenu: (e) => e.preventDefault(),
                  ...v,
                  ...fe,
                  onPlaced: () => k(!0),
                  ref: ee,
                  style: { display: `flex`, flexDirection: `column`, outline: `none`, ...v.style },
                  onKeyDown: C(v.onKeyDown, (e) => {
                    const t = e.ctrlKey || e.altKey || e.metaKey;
                    if (
                      (e.key === `Tab` && e.preventDefault(),
                      !t && e.key.length === 1 && oe(e.key),
                      [`ArrowUp`, `ArrowDown`, `Home`, `End`].includes(e.key))
                    ) {
                      let t = D()
                        .filter((e) => !e.disabled)
                        .map((e) => e.ref.current);
                      if (
                        ([`ArrowUp`, `End`].includes(e.key) && (t = t.slice().reverse()),
                        [`ArrowUp`, `ArrowDown`].includes(e.key))
                      ) {
                        const n = e.target,
                          r = t.indexOf(n);
                        t = t.slice(r + 1);
                      }
                      setTimeout(() => re(t)), e.preventDefault();
                    }
                  }),
                }),
              }),
            }),
          }),
        });
      })),
      (Yt.displayName = qt),
      (Xt = `SelectItemAlignedPosition`),
      (Zt = B.forwardRef((e, t) => {
        const { __scopeSelect: n, onPlaced: r, ...i } = e,
          a = q(J, n),
          o = X(J, n),
          [s, l] = B.useState(null),
          [d, f] = B.useState(null),
          p = c(t, (e) => f(e)),
          m = W(n),
          h = B.useRef(!1),
          _ = B.useRef(!0),
          { viewport: v, selectedItem: y, selectedItemText: b, focusSelectedItem: x } = o,
          S = B.useCallback(() => {
            if (a.trigger && a.valueNode && s && d && v && y && b) {
              const e = a.trigger.getBoundingClientRect(),
                t = d.getBoundingClientRect(),
                n = a.valueNode.getBoundingClientRect(),
                i = b.getBoundingClientRect();
              if (a.dir !== `rtl`) {
                const r = i.left - t.left,
                  a = n.left - r,
                  o = e.left - a,
                  c = e.width + o,
                  l = Math.max(c, t.width),
                  u = window.innerWidth - Y,
                  d = ae(a, [Y, Math.max(Y, u - l)]);
                (s.style.minWidth = c + `px`), (s.style.left = d + `px`);
              } else {
                const r = t.right - i.right,
                  a = window.innerWidth - n.right - r,
                  o = window.innerWidth - e.right - a,
                  c = e.width + o,
                  l = Math.max(c, t.width),
                  u = window.innerWidth - Y,
                  d = ae(a, [Y, Math.max(Y, u - l)]);
                (s.style.minWidth = c + `px`), (s.style.right = d + `px`);
              }
              const o = m(),
                c = window.innerHeight - Y * 2,
                l = v.scrollHeight,
                u = window.getComputedStyle(d),
                f = Number.parseInt(u.borderTopWidth, 10),
                p = Number.parseInt(u.paddingTop, 10),
                g = Number.parseInt(u.borderBottomWidth, 10),
                _ = Number.parseInt(u.paddingBottom, 10),
                x = f + p + l + _ + g,
                S = Math.min(y.offsetHeight * 5, x),
                C = window.getComputedStyle(v),
                w = Number.parseInt(C.paddingTop, 10),
                ee = Number.parseInt(C.paddingBottom, 10),
                T = e.top + e.height / 2 - Y,
                te = c - T,
                E = y.offsetHeight / 2,
                ne = y.offsetTop + E,
                D = f + p + ne,
                O = x - D;
              if (D <= T) {
                const e = o.length > 0 && y === o[o.length - 1].ref.current;
                s.style.bottom = `0px`;
                const t = d.clientHeight - v.offsetTop - v.offsetHeight,
                  n = D + Math.max(te, E + (e ? ee : 0) + t + g);
                s.style.height = n + `px`;
              } else {
                const e = o.length > 0 && y === o[0].ref.current;
                s.style.top = `0px`;
                const t = Math.max(T, f + v.offsetTop + (e ? w : 0) + E) + O;
                (s.style.height = t + `px`), (v.scrollTop = D - T + v.offsetTop);
              }
              (s.style.margin = `${Y}px 0`),
                (s.style.minHeight = S + `px`),
                (s.style.maxHeight = c + `px`),
                r?.(),
                requestAnimationFrame(() => (h.current = !0));
            }
          }, [m, a.trigger, a.valueNode, s, d, v, y, b, a.dir, r]);
        g(() => S(), [S]);
        const [C, w] = B.useState();
        return (
          g(() => {
            d && w(window.getComputedStyle(d).zIndex);
          }, [d]),
          (0, V.jsx)(en, {
            scope: n,
            contentWrapper: s,
            shouldExpandOnScrollRef: h,
            onScrollButtonChange: B.useCallback(
              (e) => {
                e && _.current === !0 && (S(), x?.(), (_.current = !1));
              },
              [S, x],
            ),
            children: (0, V.jsx)(`div`, {
              ref: l,
              style: { display: `flex`, flexDirection: `column`, position: `fixed`, zIndex: C },
              children: (0, V.jsx)(u.div, {
                ...i,
                ref: p,
                style: { boxSizing: `border-box`, maxHeight: `100%`, ...i.style },
              }),
            }),
          })
        );
      })),
      (Zt.displayName = Xt),
      (Qt = `SelectPopperPosition`),
      ($t = B.forwardRef((e, t) => {
        const { __scopeSelect: n, align: r = `start`, collisionPadding: i = Y, ...a } = e,
          o = K(n);
        return (0, V.jsx)(me, {
          ...o,
          ...a,
          ref: t,
          align: r,
          collisionPadding: i,
          style: {
            boxSizing: `border-box`,
            ...a.style,
            '--radix-select-content-transform-origin': `var(--radix-popper-transform-origin)`,
            '--radix-select-content-available-width': `var(--radix-popper-available-width)`,
            '--radix-select-content-available-height': `var(--radix-popper-available-height)`,
            '--radix-select-trigger-width': `var(--radix-popper-anchor-width)`,
            '--radix-select-trigger-height': `var(--radix-popper-anchor-height)`,
          },
        });
      })),
      ($t.displayName = Qt),
      ([en, tn] = G(J, {})),
      (nn = `SelectViewport`),
      (rn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, nonce: r, ...i } = e,
          a = X(nn, n),
          o = tn(nn, n),
          s = c(t, a.onViewportChange),
          l = B.useRef(0);
        return (0, V.jsxs)(V.Fragment, {
          children: [
            (0, V.jsx)(`style`, {
              dangerouslySetInnerHTML: {
                __html: `[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}`,
              },
              nonce: r,
            }),
            (0, V.jsx)(U.Slot, {
              scope: n,
              children: (0, V.jsx)(u.div, {
                'data-radix-select-viewport': ``,
                role: `presentation`,
                ...i,
                ref: s,
                style: { position: `relative`, flex: 1, overflow: `hidden auto`, ...i.style },
                onScroll: C(i.onScroll, (e) => {
                  const t = e.currentTarget,
                    { contentWrapper: n, shouldExpandOnScrollRef: r } = o;
                  if (r?.current && n) {
                    const e = Math.abs(l.current - t.scrollTop);
                    if (e > 0) {
                      const r = window.innerHeight - Y * 2,
                        i = Number.parseFloat(n.style.minHeight),
                        a = Number.parseFloat(n.style.height),
                        o = Math.max(i, a);
                      if (o < r) {
                        const i = o + e,
                          a = Math.min(r, i),
                          s = i - a;
                        (n.style.height = a + `px`),
                          n.style.bottom === `0px` &&
                            ((t.scrollTop = s > 0 ? s : 0), (n.style.justifyContent = `flex-end`));
                      }
                    }
                  }
                  l.current = t.scrollTop;
                }),
              }),
            }),
          ],
        });
      })),
      (rn.displayName = nn),
      (an = `SelectGroup`),
      ([on, sn] = G(an)),
      (cn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, ...r } = e,
          i = E();
        return (0, V.jsx)(on, {
          scope: n,
          id: i,
          children: (0, V.jsx)(u.div, { role: `group`, 'aria-labelledby': i, ...r, ref: t }),
        });
      })),
      (cn.displayName = an),
      (ln = `SelectLabel`),
      (un = B.forwardRef((e, t) => {
        const { __scopeSelect: n, ...r } = e,
          i = sn(ln, n);
        return (0, V.jsx)(u.div, { id: i.id, ...r, ref: t });
      })),
      (un.displayName = ln),
      (Z = `SelectItem`),
      ([dn, fn] = G(Z)),
      (pn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, value: r, disabled: i = !1, textValue: a, ...o } = e,
          s = q(Z, n),
          l = X(Z, n),
          d = s.value === r,
          [f, p] = B.useState(a ?? ``),
          [m, h] = B.useState(!1),
          g = c(t, (e) => l.itemRefCallback?.(e, r, i)),
          _ = E(),
          v = B.useRef(`touch`),
          y = () => {
            i || (s.onValueChange(r), s.onOpenChange(!1));
          };
        if (r === ``)
          throw Error(
            `A <Select.Item /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.`,
          );
        return (0, V.jsx)(dn, {
          scope: n,
          value: r,
          disabled: i,
          textId: _,
          isSelected: d,
          onItemTextChange: B.useCallback((e) => {
            p((t) => t || (e?.textContent ?? ``).trim());
          }, []),
          children: (0, V.jsx)(U.ItemSlot, {
            scope: n,
            value: r,
            disabled: i,
            textValue: f,
            children: (0, V.jsx)(u.div, {
              role: `option`,
              'aria-labelledby': _,
              'data-highlighted': m ? `` : void 0,
              'aria-selected': d && m,
              'data-state': d ? `checked` : `unchecked`,
              'aria-disabled': i || void 0,
              'data-disabled': i ? `` : void 0,
              tabIndex: i ? void 0 : -1,
              ...o,
              ref: g,
              onFocus: C(o.onFocus, () => h(!0)),
              onBlur: C(o.onBlur, () => h(!1)),
              onClick: C(o.onClick, () => {
                v.current !== `mouse` && y();
              }),
              onPointerUp: C(o.onPointerUp, () => {
                v.current === `mouse` && y();
              }),
              onPointerDown: C(o.onPointerDown, (e) => {
                v.current = e.pointerType;
              }),
              onPointerMove: C(o.onPointerMove, (e) => {
                (v.current = e.pointerType),
                  i
                    ? l.onItemLeave?.()
                    : v.current === `mouse` && e.currentTarget.focus({ preventScroll: !0 });
              }),
              onPointerLeave: C(o.onPointerLeave, (e) => {
                e.currentTarget === document.activeElement && l.onItemLeave?.();
              }),
              onKeyDown: C(o.onKeyDown, (e) => {
                (l.searchRef?.current !== `` && e.key === ` `) ||
                  (At.includes(e.key) && y(), e.key === ` ` && e.preventDefault());
              }),
            }),
          }),
        });
      })),
      (pn.displayName = Z),
      (Q = `SelectItemText`),
      (mn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, className: r, style: i, ...a } = e,
          o = q(Q, n),
          s = X(Q, n),
          l = fn(Q, n),
          d = Ft(Q, n),
          [f, p] = B.useState(null),
          m = c(
            t,
            (e) => p(e),
            l.onItemTextChange,
            (e) => s.itemTextRefCallback?.(e, l.value, l.disabled),
          ),
          h = f?.textContent,
          _ = B.useMemo(
            () =>
              (0, V.jsx)(`option`, { value: l.value, disabled: l.disabled, children: h }, l.value),
            [l.disabled, l.value, h],
          ),
          { onNativeOptionAdd: v, onNativeOptionRemove: y } = d;
        return (
          g(() => (v(_), () => y(_)), [v, y, _]),
          (0, V.jsxs)(V.Fragment, {
            children: [
              (0, V.jsx)(u.span, { id: l.textId, ...a, ref: m }),
              l.isSelected && o.valueNode && !o.valueNodeHasChildren
                ? Ot.createPortal(a.children, o.valueNode)
                : null,
            ],
          })
        );
      })),
      (mn.displayName = Q),
      (hn = `SelectItemIndicator`),
      (gn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, ...r } = e;
        return fn(hn, n).isSelected
          ? (0, V.jsx)(u.span, { 'aria-hidden': !0, ...r, ref: t })
          : null;
      })),
      (gn.displayName = hn),
      (_n = `SelectScrollUpButton`),
      (vn = B.forwardRef((e, t) => {
        const n = X(_n, e.__scopeSelect),
          r = tn(_n, e.__scopeSelect),
          [i, a] = B.useState(!1),
          o = c(t, r.onScrollButtonChange);
        return (
          g(() => {
            if (n.viewport && n.isPositioned) {
              const e = () => {
                  a(t.scrollTop > 0);
                },
                t = n.viewport;
              return e(), t.addEventListener(`scroll`, e), () => t.removeEventListener(`scroll`, e);
            }
          }, [n.viewport, n.isPositioned]),
          i
            ? (0, V.jsx)(xn, {
                ...e,
                ref: o,
                onAutoScroll: () => {
                  const { viewport: e, selectedItem: t } = n;
                  e && t && (e.scrollTop -= t.offsetHeight);
                },
              })
            : null
        );
      })),
      (vn.displayName = _n),
      (yn = `SelectScrollDownButton`),
      (bn = B.forwardRef((e, t) => {
        const n = X(yn, e.__scopeSelect),
          r = tn(yn, e.__scopeSelect),
          [i, a] = B.useState(!1),
          o = c(t, r.onScrollButtonChange);
        return (
          g(() => {
            if (n.viewport && n.isPositioned) {
              const e = () => {
                  const e = t.scrollHeight - t.clientHeight;
                  a(Math.ceil(t.scrollTop) < e);
                },
                t = n.viewport;
              return e(), t.addEventListener(`scroll`, e), () => t.removeEventListener(`scroll`, e);
            }
          }, [n.viewport, n.isPositioned]),
          i
            ? (0, V.jsx)(xn, {
                ...e,
                ref: o,
                onAutoScroll: () => {
                  const { viewport: e, selectedItem: t } = n;
                  e && t && (e.scrollTop += t.offsetHeight);
                },
              })
            : null
        );
      })),
      (bn.displayName = yn),
      (xn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, onAutoScroll: r, ...i } = e,
          a = X(`SelectScrollButton`, n),
          o = B.useRef(null),
          s = W(n),
          c = B.useCallback(() => {
            o.current !== null && (window.clearInterval(o.current), (o.current = null));
          }, []);
        return (
          B.useEffect(() => () => c(), [c]),
          g(() => {
            s()
              .find((e) => e.ref.current === document.activeElement)
              ?.ref.current?.scrollIntoView({ block: `nearest` });
          }, [s]),
          (0, V.jsx)(u.div, {
            'aria-hidden': !0,
            ...i,
            ref: t,
            style: { flexShrink: 0, ...i.style },
            onPointerDown: C(i.onPointerDown, () => {
              o.current === null && (o.current = window.setInterval(r, 50));
            }),
            onPointerMove: C(i.onPointerMove, () => {
              a.onItemLeave?.(), o.current === null && (o.current = window.setInterval(r, 50));
            }),
            onPointerLeave: C(i.onPointerLeave, () => {
              c();
            }),
          })
        );
      })),
      (Sn = `SelectSeparator`),
      (Cn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, ...r } = e;
        return (0, V.jsx)(u.div, { 'aria-hidden': !0, ...r, ref: t });
      })),
      (Cn.displayName = Sn),
      (wn = `SelectArrow`),
      (Tn = B.forwardRef((e, t) => {
        const { __scopeSelect: n, ...r } = e,
          i = K(n),
          a = q(wn, n),
          o = X(wn, n);
        return a.open && o.position === `popper` ? (0, V.jsx)(ce, { ...i, ...r, ref: t }) : null;
      })),
      (Tn.displayName = wn),
      (En = `SelectBubbleInput`),
      (Dn = B.forwardRef(({ __scopeSelect: e, value: t, ...n }, r) => {
        const i = B.useRef(null),
          a = c(r, i),
          o = we(t);
        return (
          B.useEffect(() => {
            const e = i.current;
            if (!e) return;
            const n = window.HTMLSelectElement.prototype,
              r = Object.getOwnPropertyDescriptor(n, `value`).set;
            if (o !== t && r) {
              const n = new Event(`change`, { bubbles: !0 });
              r.call(e, t), e.dispatchEvent(n);
            }
          }, [o, t]),
          (0, V.jsx)(u.select, { ...n, style: { ...De, ...n.style }, ref: a, defaultValue: t })
        );
      })),
      (Dn.displayName = En),
      (On = It),
      (kn = Rt),
      (An = Bt),
      (jn = Ht),
      (Mn = Wt),
      (Nn = Gt),
      (Pn = rn),
      (Fn = pn),
      (In = mn);
  });
function Rn({ placeholder: e, children: t, triggerClassName: n, ...r }) {
  return (0, $.jsxs)(On, {
    ...r,
    children: [
      (0, $.jsxs)(kn, {
        'aria-label': r[`aria-label`],
        className: o(
          `inline-flex h-10 min-w-40 items-center justify-between gap-2 px-3`,
          `rounded-small border border-rule bg-surface-lift text-text`,
          `font-body text-body`,
          `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
          n,
        ),
        children: [
          (0, $.jsx)(An, { placeholder: e }),
          (0, $.jsx)(jn, {
            className: `text-text-muted`,
            children: (0, $.jsx)(`svg`, {
              width: `14`,
              height: `14`,
              viewBox: `0 0 14 14`,
              'aria-hidden': !0,
              children: (0, $.jsx)(`path`, {
                d: `M3.5 5L7 8.5L10.5 5`,
                stroke: `currentColor`,
                strokeWidth: `1.6`,
                fill: `none`,
                strokeLinecap: `square`,
              }),
            }),
          }),
        ],
      }),
      (0, $.jsx)(Mn, {
        children: (0, $.jsx)(Nn, {
          position: `popper`,
          sideOffset: 4,
          className: o(
            `z-[var(--ht-z-popover,800)] min-w-[var(--radix-select-trigger-width)]`,
            `rounded-small border border-rule bg-surface-lift text-text shadow-popover`,
            `overflow-hidden`,
          ),
          children: (0, $.jsx)(Pn, { className: `p-1`, children: t }),
        }),
      }),
    ],
  });
}
var zn,
  $,
  Bn,
  Vn = t(() => {
    Ln(),
      (zn = e(n(), 1)),
      a(),
      ($ = r()),
      (Bn = (0, zn.forwardRef)(({ children: e, className: t, ...n }, r) =>
        (0, $.jsx)(Fn, {
          ref: r,
          className: o(
            `relative flex h-9 items-center px-3 rounded-sharp cursor-pointer select-none`,
            `font-body text-body text-text`,
            `data-[highlighted]:bg-surface-sunk data-[highlighted]:outline-none`,
            `data-[state=checked]:font-medium data-[state=checked]:text-accent`,
            t,
          ),
          ...n,
          children: (0, $.jsx)(In, { children: e }),
        }),
      ));
  });
export { St as a, Ge as c, xt as i, Bn as n, Ct as o, Vn as r, We as s, Rn as t };
