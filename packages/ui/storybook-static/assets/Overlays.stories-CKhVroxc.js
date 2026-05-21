import { n as l, t as u } from './Button-C2dhS7Sh.js';
import { n as Oe, t as ke } from './Popover-D3gUn3VI.js';
import { n as a, t as o } from './cn-DJfF_MAJ.js';
import {
  v as C,
  r as S,
  h as _,
  o as b,
  _ as d,
  m as ee,
  a as f,
  g,
  f as h,
  d as m,
  u as ne,
  c as p,
  s as te,
  i as v,
  y as w,
  p as x,
  l as y,
} from './dist-BH8YIHEa.js';
import { r as c, n as s } from './dist-Bgq8Fmzx.js';
import { t as De, r as Ee, i as Te } from './dist-D7ZK5rlg.js';
import { r as D, o as E, t as O, n as T, i as ie, a as re } from './dist-DUfsJjfT.js';
import {
  v as Ce,
  u as Se,
  o as _e,
  _ as ae,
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
  y as we,
  t as xe,
  r as ye,
} from './es2015-eNTXdxiz.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as i } from './react-dom-M8mDKnrF.js';
function Ae(e) {
  return e ? `open` : `closed`;
}
var k,
  A,
  je,
  Me,
  Ne,
  Pe,
  j,
  Fe,
  Ie,
  Le,
  Re,
  ze,
  Be,
  Ve,
  He,
  Ue,
  We,
  Ge,
  M,
  Ke,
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
  N,
  pt,
  mt,
  ht = t(() => {
    (k = e(n(), 1)),
      w(),
      s(),
      d(),
      re(),
      S(),
      se(),
      he(),
      _e(),
      T(),
      te(),
      fe(),
      xe(),
      pe(),
      ee(),
      (A = r()),
      (je = `Dialog`),
      ([Me, Ne] = g(je)),
      ([Pe, j] = Me(je)),
      (Fe = (e) => {
        const {
            __scopeDialog: t,
            children: n,
            open: r,
            defaultOpen: i,
            onOpenChange: a,
            modal: o = !0,
          } = e,
          s = k.useRef(null),
          c = k.useRef(null),
          [l, u] = v({ prop: r, defaultProp: i ?? !1, onChange: a, caller: je });
        return (0, A.jsx)(Pe, {
          scope: t,
          triggerRef: s,
          contentRef: c,
          contentId: E(),
          titleId: E(),
          descriptionId: E(),
          open: l,
          onOpenChange: u,
          onOpenToggle: k.useCallback(() => u((e) => !e), [u]),
          modal: o,
          children: n,
        });
      }),
      (Fe.displayName = je),
      (Ie = `DialogTrigger`),
      (Le = k.forwardRef((e, t) => {
        const { __scopeDialog: n, ...r } = e,
          i = j(Ie, n),
          a = c(t, i.triggerRef);
        return (0, A.jsx)(f.button, {
          type: `button`,
          'aria-haspopup': `dialog`,
          'aria-expanded': i.open,
          'aria-controls': i.contentId,
          'data-state': Ae(i.open),
          ...r,
          ref: a,
          onClick: C(e.onClick, i.onOpenToggle),
        });
      })),
      (Le.displayName = Ie),
      (Re = `DialogPortal`),
      ([ze, Be] = Me(Re, { forceMount: void 0 })),
      (Ve = (e) => {
        const { __scopeDialog: t, forceMount: n, children: r, container: i } = e,
          a = j(Re, t);
        return (0, A.jsx)(ze, {
          scope: t,
          forceMount: n,
          children: k.Children.map(r, (e) =>
            (0, A.jsx)(O, {
              present: n || a.open,
              children: (0, A.jsx)(oe, { asChild: !0, container: i, children: e }),
            }),
          ),
        });
      }),
      (Ve.displayName = Re),
      (He = `DialogOverlay`),
      (Ue = k.forwardRef((e, t) => {
        const n = Be(He, e.__scopeDialog),
          { forceMount: r = n.forceMount, ...i } = e,
          a = j(He, e.__scopeDialog);
        return a.modal
          ? (0, A.jsx)(O, { present: r || a.open, children: (0, A.jsx)(Ge, { ...i, ref: t }) })
          : null;
      })),
      (Ue.displayName = He),
      (We = h(`DialogOverlay.RemoveScroll`)),
      (Ge = k.forwardRef((e, t) => {
        const { __scopeDialog: n, ...r } = e,
          i = j(He, n);
        return (0, A.jsx)(ge, {
          as: We,
          allowPinchZoom: !0,
          shards: [i.contentRef],
          children: (0, A.jsx)(f.div, {
            'data-state': Ae(i.open),
            ...r,
            ref: t,
            style: { pointerEvents: `auto`, ...r.style },
          }),
        });
      })),
      (M = `DialogContent`),
      (Ke = k.forwardRef((e, t) => {
        const n = Be(M, e.__scopeDialog),
          { forceMount: r = n.forceMount, ...i } = e,
          a = j(M, e.__scopeDialog);
        return (0, A.jsx)(O, {
          present: r || a.open,
          children: a.modal ? (0, A.jsx)(qe, { ...i, ref: t }) : (0, A.jsx)(Je, { ...i, ref: t }),
        });
      })),
      (Ke.displayName = M),
      (qe = k.forwardRef((e, t) => {
        const n = j(M, e.__scopeDialog),
          r = k.useRef(null),
          i = c(t, n.contentRef, r);
        return (
          k.useEffect(() => {
            const e = r.current;
            if (e) return ye(e);
          }, []),
          (0, A.jsx)(Ye, {
            ...e,
            ref: i,
            trapFocus: n.open,
            disableOutsidePointerEvents: !0,
            onCloseAutoFocus: C(e.onCloseAutoFocus, (e) => {
              e.preventDefault(), n.triggerRef.current?.focus();
            }),
            onPointerDownOutside: C(e.onPointerDownOutside, (e) => {
              const t = e.detail.originalEvent,
                n = t.button === 0 && t.ctrlKey === !0;
              (t.button === 2 || n) && e.preventDefault();
            }),
            onFocusOutside: C(e.onFocusOutside, (e) => e.preventDefault()),
          })
        );
      })),
      (Je = k.forwardRef((e, t) => {
        const n = j(M, e.__scopeDialog),
          r = k.useRef(!1),
          i = k.useRef(!1);
        return (0, A.jsx)(Ye, {
          ...e,
          ref: t,
          trapFocus: !1,
          disableOutsidePointerEvents: !1,
          onCloseAutoFocus: (t) => {
            e.onCloseAutoFocus?.(t),
              t.defaultPrevented ||
                (r.current || n.triggerRef.current?.focus(), t.preventDefault()),
              (r.current = !1),
              (i.current = !1);
          },
          onInteractOutside: (t) => {
            e.onInteractOutside?.(t),
              t.defaultPrevented ||
                ((r.current = !0),
                t.detail.originalEvent.type === `pointerdown` && (i.current = !0));
            const a = t.target;
            n.triggerRef.current?.contains(a) && t.preventDefault(),
              t.detail.originalEvent.type === `focusin` && i.current && t.preventDefault();
          },
        });
      })),
      (Ye = k.forwardRef((e, t) => {
        const { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, ...o } = e,
          s = j(M, n),
          l = k.useRef(null),
          u = c(t, l);
        return (
          de(),
          (0, A.jsxs)(A.Fragment, {
            children: [
              (0, A.jsx)(ve, {
                asChild: !0,
                loop: !0,
                trapped: r,
                onMountAutoFocus: i,
                onUnmountAutoFocus: a,
                children: (0, A.jsx)(Ce, {
                  role: `dialog`,
                  id: s.contentId,
                  'aria-describedby': s.descriptionId,
                  'aria-labelledby': s.titleId,
                  'data-state': Ae(s.open),
                  ...o,
                  ref: u,
                  onDismiss: () => s.onOpenChange(!1),
                }),
              }),
              (0, A.jsxs)(A.Fragment, {
                children: [
                  (0, A.jsx)(at, { titleId: s.titleId }),
                  (0, A.jsx)(st, { contentRef: l, descriptionId: s.descriptionId }),
                ],
              }),
            ],
          })
        );
      })),
      (Xe = `DialogTitle`),
      (Ze = k.forwardRef((e, t) => {
        const { __scopeDialog: n, ...r } = e,
          i = j(Xe, n);
        return (0, A.jsx)(f.h2, { id: i.titleId, ...r, ref: t });
      })),
      (Ze.displayName = Xe),
      (Qe = `DialogDescription`),
      ($e = k.forwardRef((e, t) => {
        const { __scopeDialog: n, ...r } = e,
          i = j(Qe, n);
        return (0, A.jsx)(f.p, { id: i.descriptionId, ...r, ref: t });
      })),
      ($e.displayName = Qe),
      (et = `DialogClose`),
      (tt = k.forwardRef((e, t) => {
        const { __scopeDialog: n, ...r } = e,
          i = j(et, n);
        return (0, A.jsx)(f.button, {
          type: `button`,
          ...r,
          ref: t,
          onClick: C(e.onClick, () => i.onOpenChange(!1)),
        });
      })),
      (tt.displayName = et),
      (nt = `DialogTitleWarning`),
      ([rt, it] = _(nt, { contentName: M, titleName: Xe, docsSlug: `dialog` })),
      (at = ({ titleId: e }) => {
        const t = it(nt),
          n = `\`${t.contentName}\` requires a \`${t.titleName}\` for the component to be accessible for screen reader users.

If you want to hide the \`${t.titleName}\`, you can wrap it with our VisuallyHidden component.

For more information, see https://radix-ui.com/primitives/docs/components/${t.docsSlug}`;
        return (
          k.useEffect(() => {
            e && (document.getElementById(e) || console.error(n));
          }, [n, e]),
          null
        );
      }),
      (ot = `DialogDescriptionWarning`),
      (st = ({ contentRef: e, descriptionId: t }) => {
        const n = `Warning: Missing \`Description\` or \`aria-describedby={undefined}\` for {${it(ot).contentName}}.`;
        return (
          k.useEffect(() => {
            const r = e.current?.getAttribute(`aria-describedby`);
            t && r && (document.getElementById(t) || console.warn(n));
          }, [n, e, t]),
          null
        );
      }),
      (ct = Fe),
      (lt = Le),
      (ut = Ve),
      (dt = Ue),
      (ft = Ke),
      (N = Ze),
      (pt = $e),
      (mt = tt);
  });
function gt({
  open: e,
  onOpenChange: t,
  title: n,
  description: r,
  size: i = `md`,
  trigger: a,
  children: s,
  footer: c,
}) {
  return (0, P.jsxs)(ct, {
    open: e,
    onOpenChange: t,
    children: [
      a && (0, P.jsx)(lt, { asChild: !0, children: a }),
      (0, P.jsxs)(ut, {
        children: [
          (0, P.jsx)(dt, {
            className: o(
              `fixed inset-0 z-[var(--ht-z-overlay)]`,
              `data-[state=open]:animate-in data-[state=open]:fade-in`,
            ),
            style: { background: `color-mix(in oklab, var(--ht-ink) 60%, transparent)` },
          }),
          (0, P.jsxs)(ft, {
            className: o(
              `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[var(--ht-z-modal)]`,
              `w-[92vw] bg-surface text-text border border-rule-strong shadow-sheet`,
              `rounded-sheet ht-grain`,
              `flex flex-col gap-4 p-6`,
              vt[i],
            ),
            'aria-describedby': r ? `modal-desc` : void 0,
            children: [
              (0, P.jsx)(N, {
                className: `font-display italic text-section text-text leading-heading`,
                children: n,
              }),
              r &&
                (0, P.jsx)(pt, {
                  id: `modal-desc`,
                  className: `font-body text-body-sm text-text-muted`,
                  children: r,
                }),
              (0, P.jsx)(`div`, { className: `font-body text-body text-text`, children: s }),
              c && (0, P.jsx)(`div`, { className: `flex justify-end gap-2 mt-4`, children: c }),
              (0, P.jsx)(mt, {
                'aria-label': `Close`,
                className: o(
                  `absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center`,
                  `rounded-small text-text-muted hover:bg-surface-sunk`,
                  `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
                ),
                children: (0, P.jsx)(`svg`, {
                  width: `14`,
                  height: `14`,
                  viewBox: `0 0 14 14`,
                  'aria-hidden': !0,
                  children: (0, P.jsx)(`path`, {
                    d: `M3 3L11 11M11 3L3 11`,
                    stroke: `currentColor`,
                    strokeWidth: `1.6`,
                    strokeLinecap: `square`,
                  }),
                }),
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
var _t,
  P,
  vt,
  yt = t(() => {
    ht(),
      (_t = e(n(), 1)),
      a(),
      (P = r()),
      (vt = {
        sm: `max-w-[480px]`,
        md: `max-w-[640px]`,
        lg: `max-w-[880px]`,
        full: `max-w-[95vw]`,
      }),
      (0, _t.forwardRef)(({ children: e, className: t }, n) =>
        (0, P.jsx)(N, {
          ref: n,
          className: o(`font-display italic text-section leading-heading text-text`, t),
          children: e,
        }),
      );
  });
function bt({
  open: e,
  onOpenChange: t,
  title: n,
  hideTitle: r,
  side: i = `right`,
  trigger: a,
  children: s,
  size: c = 480,
}) {
  const l =
    i === `right` || i === `left`
      ? { width: typeof c == `number` ? `${c}px` : c, maxWidth: `92vw` }
      : { height: typeof c == `number` ? `${c}px` : c, maxHeight: `92vh` };
  return (0, F.jsxs)(ct, {
    open: e,
    onOpenChange: t,
    children: [
      a && (0, F.jsx)(lt, { asChild: !0, children: a }),
      (0, F.jsxs)(ut, {
        children: [
          (0, F.jsx)(dt, {
            className: `fixed inset-0 z-[var(--ht-z-overlay)]`,
            style: { background: `color-mix(in oklab, var(--ht-ink) 50%, transparent)` },
          }),
          (0, F.jsxs)(ft, {
            className: o(
              `fixed z-[var(--ht-z-modal)] bg-surface text-text border-rule-strong shadow-sheet`,
              `flex flex-col p-6 outline-none`,
              `transition-transform duration-standard ease-poster`,
              `data-[state=closed]:animate-out data-[state=open]:animate-in`,
              xt[i],
            ),
            style: { ...l, transform: e === !1 ? St[i] : void 0 },
            children: [
              r
                ? (0, F.jsx)(N, { className: `sr-only`, children: n })
                : (0, F.jsx)(N, {
                    className: `font-display italic text-section text-text leading-heading mb-4`,
                    children: n,
                  }),
              (0, F.jsx)(`div`, { className: `flex-1 overflow-y-auto`, children: s }),
            ],
          }),
        ],
      }),
    ],
  });
}
var F,
  xt,
  St,
  Ct = t(() => {
    ht(),
      a(),
      (F = r()),
      (xt = {
        right: `top-0 right-0 h-full border-l`,
        left: `top-0 left-0 h-full border-r`,
        bottom: `bottom-0 left-0 right-0 border-t`,
        top: `top-0 left-0 right-0 border-b`,
      }),
      (St = {
        right: `translate(100%, 0)`,
        left: `translate(-100%, 0)`,
        bottom: `translate(0, 100%)`,
        top: `translate(0, -100%)`,
      });
  });
function wt(e, t) {
  const n = Math.abs(t.top - e.y),
    r = Math.abs(t.bottom - e.y),
    i = Math.abs(t.right - e.x),
    a = Math.abs(t.left - e.x);
  switch (Math.min(n, r, i, a)) {
    case a:
      return `left`;
    case i:
      return `right`;
    case n:
      return `top`;
    case r:
      return `bottom`;
    default:
      throw Error(`unreachable`);
  }
}
function Tt(e, t, n = 5) {
  const r = [];
  switch (t) {
    case `top`:
      r.push({ x: e.x - n, y: e.y + n }, { x: e.x + n, y: e.y + n });
      break;
    case `bottom`:
      r.push({ x: e.x - n, y: e.y - n }, { x: e.x + n, y: e.y - n });
      break;
    case `left`:
      r.push({ x: e.x + n, y: e.y - n }, { x: e.x + n, y: e.y + n });
      break;
    case `right`:
      r.push({ x: e.x - n, y: e.y - n }, { x: e.x - n, y: e.y + n });
      break;
  }
  return r;
}
function Et(e) {
  const { top: t, right: n, bottom: r, left: i } = e;
  return [
    { x: i, y: t },
    { x: n, y: t },
    { x: n, y: r },
    { x: i, y: r },
  ];
}
function Dt(e, t) {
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
function Ot(e) {
  const t = e.slice();
  return t.sort((e, t) => (e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y))), kt(t);
}
function kt(e) {
  if (e.length <= 1) return e.slice();
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const r = e[n];
    while (t.length >= 2) {
      const e = t[t.length - 1],
        n = t[t.length - 2];
      if ((e.x - n.x) * (r.y - n.y) >= (e.y - n.y) * (r.x - n.x)) t.pop();
      else break;
    }
    t.push(r);
  }
  t.pop();
  const n = [];
  for (let t = e.length - 1; t >= 0; t--) {
    const r = e[t];
    while (n.length >= 2) {
      const e = n[n.length - 1],
        t = n[n.length - 2];
      if ((e.x - t.x) * (r.y - t.y) >= (e.y - t.y) * (r.x - t.x)) n.pop();
      else break;
    }
    n.push(r);
  }
  return (
    n.pop(),
    t.length === 1 && n.length === 1 && t[0].x === n[0].x && t[0].y === n[0].y ? t : t.concat(n)
  );
}
var I,
  L,
  At,
  jt,
  Mt,
  Nt,
  Pt,
  Ft,
  It,
  Lt,
  Rt,
  R,
  zt,
  z,
  Bt,
  Vt,
  Ht,
  Ut,
  Wt,
  Gt,
  Kt,
  B,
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
  cn = t(() => {
    (I = e(n(), 1)),
      w(),
      s(),
      d(),
      se(),
      re(),
      ue(),
      _e(),
      T(),
      te(),
      ee(),
      S(),
      Te(),
      (L = r()),
      ([At, jt] = g(`Tooltip`, [le])),
      (Mt = le()),
      (Nt = `TooltipProvider`),
      (Pt = 700),
      (Ft = `tooltip.open`),
      ([It, Lt] = At(Nt)),
      (Rt = (e) => {
        const {
            __scopeTooltip: t,
            delayDuration: n = Pt,
            skipDelayDuration: r = 300,
            disableHoverableContent: i = !1,
            children: a,
          } = e,
          o = I.useRef(!0),
          s = I.useRef(!1),
          c = I.useRef(0);
        return (
          I.useEffect(() => {
            const e = c.current;
            return () => window.clearTimeout(e);
          }, []),
          (0, L.jsx)(It, {
            scope: t,
            isOpenDelayedRef: o,
            delayDuration: n,
            onOpen: I.useCallback(() => {
              window.clearTimeout(c.current), (o.current = !1);
            }, []),
            onClose: I.useCallback(() => {
              window.clearTimeout(c.current),
                (c.current = window.setTimeout(() => (o.current = !0), r));
            }, [r]),
            isPointerInTransitRef: s,
            onPointerInTransitChange: I.useCallback((e) => {
              s.current = e;
            }, []),
            disableHoverableContent: i,
            children: a,
          })
        );
      }),
      (Rt.displayName = Nt),
      (R = `Tooltip`),
      ([zt, z] = At(R)),
      (Bt = (e) => {
        const {
            __scopeTooltip: t,
            children: n,
            open: r,
            defaultOpen: i,
            onOpenChange: a,
            disableHoverableContent: o,
            delayDuration: s,
          } = e,
          c = Lt(R, e.__scopeTooltip),
          l = Mt(t),
          [u, d] = I.useState(null),
          f = E(),
          p = I.useRef(0),
          m = o ?? c.disableHoverableContent,
          h = s ?? c.delayDuration,
          g = I.useRef(!1),
          [_, y] = v({
            prop: r,
            defaultProp: i ?? !1,
            onChange: (e) => {
              e ? (c.onOpen(), document.dispatchEvent(new CustomEvent(Ft))) : c.onClose(), a?.(e);
            },
            caller: R,
          }),
          ee = I.useMemo(() => (_ ? (g.current ? `delayed-open` : `instant-open`) : `closed`), [_]),
          b = I.useCallback(() => {
            window.clearTimeout(p.current), (p.current = 0), (g.current = !1), y(!0);
          }, [y]),
          x = I.useCallback(() => {
            window.clearTimeout(p.current), (p.current = 0), y(!1);
          }, [y]),
          S = I.useCallback(() => {
            window.clearTimeout(p.current),
              (p.current = window.setTimeout(() => {
                (g.current = !0), y(!0), (p.current = 0);
              }, h));
          }, [h, y]);
        return (
          I.useEffect(
            () => () => {
              p.current &&= (window.clearTimeout(p.current), 0);
            },
            [],
          ),
          (0, L.jsx)(Se, {
            ...l,
            children: (0, L.jsx)(zt, {
              scope: t,
              contentId: f,
              open: _,
              stateAttribute: ee,
              trigger: u,
              onTriggerChange: d,
              onTriggerEnter: I.useCallback(() => {
                c.isOpenDelayedRef.current ? S() : b();
              }, [c.isOpenDelayedRef, S, b]),
              onTriggerLeave: I.useCallback(() => {
                m ? x() : (window.clearTimeout(p.current), (p.current = 0));
              }, [x, m]),
              onOpen: b,
              onClose: x,
              disableHoverableContent: m,
              children: n,
            }),
          })
        );
      }),
      (Bt.displayName = R),
      (Vt = `TooltipTrigger`),
      (Ht = I.forwardRef((e, t) => {
        const { __scopeTooltip: n, ...r } = e,
          i = z(Vt, n),
          a = Lt(Vt, n),
          o = Mt(n),
          s = c(t, I.useRef(null), i.onTriggerChange),
          l = I.useRef(!1),
          u = I.useRef(!1),
          d = I.useCallback(() => (l.current = !1), []);
        return (
          I.useEffect(() => () => document.removeEventListener(`pointerup`, d), [d]),
          (0, L.jsx)(be, {
            asChild: !0,
            ...o,
            children: (0, L.jsx)(f.button, {
              'aria-describedby': i.open ? i.contentId : void 0,
              'data-state': i.stateAttribute,
              ...r,
              ref: s,
              onPointerMove: C(e.onPointerMove, (e) => {
                e.pointerType !== `touch` &&
                  !u.current &&
                  !a.isPointerInTransitRef.current &&
                  (i.onTriggerEnter(), (u.current = !0));
              }),
              onPointerLeave: C(e.onPointerLeave, () => {
                i.onTriggerLeave(), (u.current = !1);
              }),
              onPointerDown: C(e.onPointerDown, () => {
                i.open && i.onClose(),
                  (l.current = !0),
                  document.addEventListener(`pointerup`, d, { once: !0 });
              }),
              onFocus: C(e.onFocus, () => {
                l.current || i.onOpen();
              }),
              onBlur: C(e.onBlur, i.onClose),
              onClick: C(e.onClick, i.onClose),
            }),
          })
        );
      })),
      (Ht.displayName = Vt),
      (Ut = `TooltipPortal`),
      ([Wt, Gt] = At(Ut, { forceMount: void 0 })),
      (Kt = (e) => {
        const { __scopeTooltip: t, forceMount: n, children: r, container: i } = e,
          a = z(Ut, t);
        return (0, L.jsx)(Wt, {
          scope: t,
          forceMount: n,
          children: (0, L.jsx)(O, {
            present: n || a.open,
            children: (0, L.jsx)(oe, { asChild: !0, container: i, children: r }),
          }),
        });
      }),
      (Kt.displayName = Ut),
      (B = `TooltipContent`),
      (qt = I.forwardRef((e, t) => {
        const n = Gt(B, e.__scopeTooltip),
          { forceMount: r = n.forceMount, side: i = `top`, ...a } = e,
          o = z(B, e.__scopeTooltip);
        return (0, L.jsx)(O, {
          present: r || o.open,
          children: o.disableHoverableContent
            ? (0, L.jsx)(Qt, { side: i, ...a, ref: t })
            : (0, L.jsx)(Jt, { side: i, ...a, ref: t }),
        });
      })),
      (Jt = I.forwardRef((e, t) => {
        const n = z(B, e.__scopeTooltip),
          r = Lt(B, e.__scopeTooltip),
          i = I.useRef(null),
          a = c(t, i),
          [o, s] = I.useState(null),
          { trigger: l, onClose: u } = n,
          d = i.current,
          { onPointerInTransitChange: f } = r,
          p = I.useCallback(() => {
            s(null), f(!1);
          }, [f]),
          m = I.useCallback(
            (e, t) => {
              const n = e.currentTarget,
                r = { x: e.clientX, y: e.clientY },
                i = Tt(r, wt(r, n.getBoundingClientRect())),
                a = Et(t.getBoundingClientRect());
              s(Ot([...i, ...a])), f(!0);
            },
            [f],
          );
        return (
          I.useEffect(() => () => p(), [p]),
          I.useEffect(() => {
            if (l && d) {
              const e = (e) => m(e, d),
                t = (e) => m(e, l);
              return (
                l.addEventListener(`pointerleave`, e),
                d.addEventListener(`pointerleave`, t),
                () => {
                  l.removeEventListener(`pointerleave`, e),
                    d.removeEventListener(`pointerleave`, t);
                }
              );
            }
          }, [l, d, m, p]),
          I.useEffect(() => {
            if (o) {
              const e = (e) => {
                const t = e.target,
                  n = { x: e.clientX, y: e.clientY },
                  r = l?.contains(t) || d?.contains(t),
                  i = !Dt(n, o);
                r ? p() : i && (p(), u());
              };
              return (
                document.addEventListener(`pointermove`, e),
                () => document.removeEventListener(`pointermove`, e)
              );
            }
          }, [l, d, o, u, p]),
          (0, L.jsx)(Qt, { ...e, ref: a })
        );
      })),
      ([Yt, Xt] = At(R, { isInside: !1 })),
      (Zt = x(`TooltipContent`)),
      (Qt = I.forwardRef((e, t) => {
        const {
            __scopeTooltip: n,
            children: r,
            'aria-label': i,
            onEscapeKeyDown: a,
            onPointerDownOutside: o,
            ...s
          } = e,
          c = z(B, n),
          l = Mt(n),
          { onClose: u } = c;
        return (
          I.useEffect(
            () => (document.addEventListener(Ft, u), () => document.removeEventListener(Ft, u)),
            [u],
          ),
          I.useEffect(() => {
            if (c.trigger) {
              const e = (e) => {
                e.target?.contains(c.trigger) && u();
              };
              return (
                window.addEventListener(`scroll`, e, { capture: !0 }),
                () => window.removeEventListener(`scroll`, e, { capture: !0 })
              );
            }
          }, [c.trigger, u]),
          (0, L.jsx)(Ce, {
            asChild: !0,
            disableOutsidePointerEvents: !1,
            onEscapeKeyDown: a,
            onPointerDownOutside: o,
            onFocusOutside: (e) => e.preventDefault(),
            onDismiss: u,
            children: (0, L.jsxs)(me, {
              'data-state': c.stateAttribute,
              ...l,
              ...s,
              ref: t,
              style: {
                ...s.style,
                '--radix-tooltip-content-transform-origin': `var(--radix-popper-transform-origin)`,
                '--radix-tooltip-content-available-width': `var(--radix-popper-available-width)`,
                '--radix-tooltip-content-available-height': `var(--radix-popper-available-height)`,
                '--radix-tooltip-trigger-width': `var(--radix-popper-anchor-width)`,
                '--radix-tooltip-trigger-height': `var(--radix-popper-anchor-height)`,
              },
              children: [
                (0, L.jsx)(Zt, { children: r }),
                (0, L.jsx)(Yt, {
                  scope: n,
                  isInside: !0,
                  children: (0, L.jsx)(De, { id: c.contentId, role: `tooltip`, children: i || r }),
                }),
              ],
            }),
          })
        );
      })),
      (qt.displayName = B),
      ($t = `TooltipArrow`),
      (en = I.forwardRef((e, t) => {
        const { __scopeTooltip: n, ...r } = e,
          i = Mt(n);
        return Xt($t, n).isInside ? null : (0, L.jsx)(ce, { ...i, ...r, ref: t });
      })),
      (en.displayName = $t),
      (tn = Rt),
      (nn = Bt),
      (rn = Ht),
      (an = Kt),
      (on = qt),
      (sn = en);
  });
function ln({ content: e, side: t = `top`, delay: n = 200, children: r }) {
  return (0, V.jsx)(tn, {
    delayDuration: n,
    children: (0, V.jsxs)(nn, {
      children: [
        (0, V.jsx)(rn, { asChild: !0, children: r }),
        (0, V.jsx)(an, {
          children: (0, V.jsxs)(on, {
            side: t,
            sideOffset: 6,
            className: o(
              `z-[var(--ht-z-tooltip)] px-2 py-1`,
              `rounded-sharp border border-rule-strong bg-surface text-text`,
              `font-mono text-caption shadow-popover`,
              `data-[state=open]:animate-in data-[state=closed]:animate-out`,
            ),
            children: [e, (0, V.jsx)(sn, { style: { fill: `var(--ht-surface)` } })],
          }),
        }),
      ],
    }),
  });
}
var V,
  un = t(() => {
    cn(), a(), (V = r());
  });
function dn(e) {
  const t = [];
  return (
    Array.from(e.childNodes).forEach((e) => {
      if ((e.nodeType === e.TEXT_NODE && e.textContent && t.push(e.textContent), mn(e))) {
        const n = e.ariaHidden || e.hidden || e.style.display === `none`,
          r = e.dataset.radixToastAnnounceExclude === ``;
        if (!n)
          if (r) {
            const n = e.dataset.radixToastAnnounceAlt;
            n && t.push(n);
          } else t.push(...dn(e));
      }
    }),
    t
  );
}
function fn(e, t, n, { discrete: r }) {
  const i = n.originalEvent.currentTarget,
    a = new CustomEvent(e, { bubbles: !0, cancelable: !0, detail: n });
  t && i.addEventListener(e, t, { once: !0 }), r ? b(i, a) : i.dispatchEvent(a);
}
function pn(e = () => {}) {
  const t = ie(e);
  y(() => {
    let e = 0,
      n = 0;
    return (
      (e = window.requestAnimationFrame(() => (n = window.requestAnimationFrame(t)))),
      () => {
        window.cancelAnimationFrame(e), window.cancelAnimationFrame(n);
      }
    );
  }, [t]);
}
function mn(e) {
  return e.nodeType === e.ELEMENT_NODE;
}
function hn(e) {
  const t = [],
    n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (e) => {
        const t = e.tagName === `INPUT` && e.type === `hidden`;
        return e.disabled || e.hidden || t
          ? NodeFilter.FILTER_SKIP
          : e.tabIndex >= 0
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_SKIP;
      },
    });
  while (n.nextNode()) t.push(n.currentNode);
  return t;
}
function gn(e) {
  const t = document.activeElement;
  return e.some((e) => (e === t ? !0 : (e.focus(), document.activeElement !== t)));
}
var H,
  _n,
  U,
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
  W,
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
    (H = e(n(), 1)),
      (_n = e(i(), 1)),
      w(),
      s(),
      m(),
      d(),
      se(),
      _e(),
      T(),
      te(),
      D(),
      S(),
      p(),
      Te(),
      (U = r()),
      (vn = `ToastProvider`),
      ([yn, bn, xn] = ne(`Toast`)),
      ([Sn, Cn] = g(`Toast`, [xn])),
      ([wn, Tn] = Sn(vn)),
      (En = (e) => {
        const {
            __scopeToast: t,
            label: n = `Notification`,
            duration: r = 5e3,
            swipeDirection: i = `right`,
            swipeThreshold: a = 50,
            children: o,
          } = e,
          [s, c] = H.useState(null),
          [l, u] = H.useState(0),
          d = H.useRef(!1),
          f = H.useRef(!1);
        return (
          n.trim() ||
            console.error(
              `Invalid prop \`label\` supplied to \`${vn}\`. Expected non-empty \`string\`.`,
            ),
          (0, U.jsx)(yn.Provider, {
            scope: t,
            children: (0, U.jsx)(wn, {
              scope: t,
              label: n,
              duration: r,
              swipeDirection: i,
              swipeThreshold: a,
              toastCount: l,
              viewport: s,
              onViewportChange: c,
              onToastAdd: H.useCallback(() => u((e) => e + 1), []),
              onToastRemove: H.useCallback(() => u((e) => e - 1), []),
              isFocusedToastEscapeKeyDownRef: d,
              isClosePausedRef: f,
              children: o,
            }),
          })
        );
      }),
      (En.displayName = vn),
      (Dn = `ToastViewport`),
      (On = [`F8`]),
      (kn = `toast.viewportPause`),
      (An = `toast.viewportResume`),
      (jn = H.forwardRef((e, t) => {
        const { __scopeToast: n, hotkey: r = On, label: i = `Notifications ({hotkey})`, ...a } = e,
          o = Tn(Dn, n),
          s = bn(n),
          l = H.useRef(null),
          u = H.useRef(null),
          d = H.useRef(null),
          p = H.useRef(null),
          m = c(t, p, o.onViewportChange),
          h = r.join(`+`).replace(/Key/g, ``).replace(/Digit/g, ``),
          g = o.toastCount > 0;
        H.useEffect(() => {
          const e = (e) => {
            r.length !== 0 && r.every((t) => e[t] || e.code === t) && p.current?.focus();
          };
          return (
            document.addEventListener(`keydown`, e),
            () => document.removeEventListener(`keydown`, e)
          );
        }, [r]),
          H.useEffect(() => {
            const e = l.current,
              t = p.current;
            if (g && e && t) {
              const n = () => {
                  if (!o.isClosePausedRef.current) {
                    const e = new CustomEvent(kn);
                    t.dispatchEvent(e), (o.isClosePausedRef.current = !0);
                  }
                },
                r = () => {
                  if (o.isClosePausedRef.current) {
                    const e = new CustomEvent(An);
                    t.dispatchEvent(e), (o.isClosePausedRef.current = !1);
                  }
                },
                i = (t) => {
                  e.contains(t.relatedTarget) || r();
                },
                a = () => {
                  e.contains(document.activeElement) || r();
                };
              return (
                e.addEventListener(`focusin`, n),
                e.addEventListener(`focusout`, i),
                e.addEventListener(`pointermove`, n),
                e.addEventListener(`pointerleave`, a),
                window.addEventListener(`blur`, n),
                window.addEventListener(`focus`, r),
                () => {
                  e.removeEventListener(`focusin`, n),
                    e.removeEventListener(`focusout`, i),
                    e.removeEventListener(`pointermove`, n),
                    e.removeEventListener(`pointerleave`, a),
                    window.removeEventListener(`blur`, n),
                    window.removeEventListener(`focus`, r);
                }
              );
            }
          }, [g, o.isClosePausedRef]);
        const _ = H.useCallback(
          ({ tabbingDirection: e }) => {
            const t = s().map((t) => {
              const n = t.ref.current,
                r = [n, ...hn(n)];
              return e === `forwards` ? r : r.reverse();
            });
            return (e === `forwards` ? t.reverse() : t).flat();
          },
          [s],
        );
        return (
          H.useEffect(() => {
            const e = p.current;
            if (e) {
              const t = (t) => {
                const n = t.altKey || t.ctrlKey || t.metaKey;
                if (t.key === `Tab` && !n) {
                  const n = document.activeElement,
                    r = t.shiftKey;
                  if (t.target === e && r) {
                    u.current?.focus();
                    return;
                  }
                  const i = _({ tabbingDirection: r ? `backwards` : `forwards` }),
                    a = i.findIndex((e) => e === n);
                  gn(i.slice(a + 1))
                    ? t.preventDefault()
                    : r
                      ? u.current?.focus()
                      : d.current?.focus();
                }
              };
              return e.addEventListener(`keydown`, t), () => e.removeEventListener(`keydown`, t);
            }
          }, [s, _]),
          (0, U.jsxs)(ae, {
            ref: l,
            role: `region`,
            'aria-label': i.replace(`{hotkey}`, h),
            tabIndex: -1,
            style: { pointerEvents: g ? void 0 : `none` },
            children: [
              g &&
                (0, U.jsx)(Nn, {
                  ref: u,
                  onFocusFromOutsideViewport: () => {
                    gn(_({ tabbingDirection: `forwards` }));
                  },
                }),
              (0, U.jsx)(yn.Slot, {
                scope: n,
                children: (0, U.jsx)(f.ol, { tabIndex: -1, ...a, ref: m }),
              }),
              g &&
                (0, U.jsx)(Nn, {
                  ref: d,
                  onFocusFromOutsideViewport: () => {
                    gn(_({ tabbingDirection: `backwards` }));
                  },
                }),
            ],
          })
        );
      })),
      (jn.displayName = Dn),
      (Mn = `ToastFocusProxy`),
      (Nn = H.forwardRef((e, t) => {
        const { __scopeToast: n, onFocusFromOutsideViewport: r, ...i } = e,
          a = Tn(Mn, n);
        return (0, U.jsx)(Ee, {
          tabIndex: 0,
          ...i,
          ref: t,
          style: { position: `fixed` },
          onFocus: (e) => {
            const t = e.relatedTarget;
            a.viewport?.contains(t) || r();
          },
        });
      })),
      (Nn.displayName = Mn),
      (W = `Toast`),
      (Pn = `toast.swipeStart`),
      (Fn = `toast.swipeMove`),
      (In = `toast.swipeCancel`),
      (Ln = `toast.swipeEnd`),
      (Rn = H.forwardRef((e, t) => {
        const { forceMount: n, open: r, defaultOpen: i, onOpenChange: a, ...o } = e,
          [s, c] = v({ prop: r, defaultProp: i ?? !0, onChange: a, caller: W });
        return (0, U.jsx)(O, {
          present: n || s,
          children: (0, U.jsx)(Vn, {
            open: s,
            ...o,
            ref: t,
            onClose: () => c(!1),
            onPause: ie(e.onPause),
            onResume: ie(e.onResume),
            onSwipeStart: C(e.onSwipeStart, (e) => {
              e.currentTarget.setAttribute(`data-swipe`, `start`);
            }),
            onSwipeMove: C(e.onSwipeMove, (e) => {
              const { x: t, y: n } = e.detail.delta;
              e.currentTarget.setAttribute(`data-swipe`, `move`),
                e.currentTarget.style.setProperty(`--radix-toast-swipe-move-x`, `${t}px`),
                e.currentTarget.style.setProperty(`--radix-toast-swipe-move-y`, `${n}px`);
            }),
            onSwipeCancel: C(e.onSwipeCancel, (e) => {
              e.currentTarget.setAttribute(`data-swipe`, `cancel`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-move-x`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-move-y`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-end-x`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-end-y`);
            }),
            onSwipeEnd: C(e.onSwipeEnd, (e) => {
              const { x: t, y: n } = e.detail.delta;
              e.currentTarget.setAttribute(`data-swipe`, `end`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-move-x`),
                e.currentTarget.style.removeProperty(`--radix-toast-swipe-move-y`),
                e.currentTarget.style.setProperty(`--radix-toast-swipe-end-x`, `${t}px`),
                e.currentTarget.style.setProperty(`--radix-toast-swipe-end-y`, `${n}px`),
                c(!1);
            }),
          }),
        });
      })),
      (Rn.displayName = W),
      ([zn, Bn] = Sn(W, { onClose() {} })),
      (Vn = H.forwardRef((e, t) => {
        const {
            __scopeToast: n,
            type: r = `foreground`,
            duration: i,
            open: a,
            onClose: o,
            onEscapeKeyDown: s,
            onPause: l,
            onResume: u,
            onSwipeStart: d,
            onSwipeMove: p,
            onSwipeCancel: m,
            onSwipeEnd: h,
            ...g
          } = e,
          _ = Tn(W, n),
          [v, y] = H.useState(null),
          ee = c(t, (e) => y(e)),
          b = H.useRef(null),
          x = H.useRef(null),
          S = i || _.duration,
          te = H.useRef(0),
          ne = H.useRef(S),
          w = H.useRef(0),
          { onToastAdd: re, onToastRemove: T } = _,
          E = ie(() => {
            v?.contains(document.activeElement) && _.viewport?.focus(), o();
          }),
          D = H.useCallback(
            (e) => {
              !e ||
                e === 1 / 0 ||
                (window.clearTimeout(w.current),
                (te.current = new Date().getTime()),
                (w.current = window.setTimeout(E, e)));
            },
            [E],
          );
        H.useEffect(() => {
          const e = _.viewport;
          if (e) {
            const t = () => {
                D(ne.current), u?.();
              },
              n = () => {
                const e = new Date().getTime() - te.current;
                (ne.current -= e), window.clearTimeout(w.current), l?.();
              };
            return (
              e.addEventListener(kn, n),
              e.addEventListener(An, t),
              () => {
                e.removeEventListener(kn, n), e.removeEventListener(An, t);
              }
            );
          }
        }, [_.viewport, S, l, u, D]),
          H.useEffect(() => {
            a && !_.isClosePausedRef.current && D(S);
          }, [a, S, _.isClosePausedRef, D]),
          H.useEffect(() => (re(), () => T()), [re, T]);
        const O = H.useMemo(() => (v ? dn(v) : null), [v]);
        return _.viewport
          ? (0, U.jsxs)(U.Fragment, {
              children: [
                O &&
                  (0, U.jsx)(Hn, {
                    __scopeToast: n,
                    role: `status`,
                    'aria-live': r === `foreground` ? `assertive` : `polite`,
                    children: O,
                  }),
                (0, U.jsx)(zn, {
                  scope: n,
                  onClose: E,
                  children: _n.createPortal(
                    (0, U.jsx)(yn.ItemSlot, {
                      scope: n,
                      children: (0, U.jsx)(we, {
                        asChild: !0,
                        onEscapeKeyDown: C(s, () => {
                          _.isFocusedToastEscapeKeyDownRef.current || E(),
                            (_.isFocusedToastEscapeKeyDownRef.current = !1);
                        }),
                        children: (0, U.jsx)(f.li, {
                          tabIndex: 0,
                          'data-state': a ? `open` : `closed`,
                          'data-swipe-direction': _.swipeDirection,
                          ...g,
                          ref: ee,
                          style: { userSelect: `none`, touchAction: `none`, ...e.style },
                          onKeyDown: C(e.onKeyDown, (e) => {
                            e.key === `Escape` &&
                              (s?.(e.nativeEvent),
                              e.nativeEvent.defaultPrevented ||
                                ((_.isFocusedToastEscapeKeyDownRef.current = !0), E()));
                          }),
                          onPointerDown: C(e.onPointerDown, (e) => {
                            e.button === 0 && (b.current = { x: e.clientX, y: e.clientY });
                          }),
                          onPointerMove: C(e.onPointerMove, (e) => {
                            if (!b.current) return;
                            const t = e.clientX - b.current.x,
                              n = e.clientY - b.current.y,
                              r = !!x.current,
                              i = [`left`, `right`].includes(_.swipeDirection),
                              a = [`left`, `up`].includes(_.swipeDirection) ? Math.min : Math.max,
                              o = i ? a(0, t) : 0,
                              s = i ? 0 : a(0, n),
                              c = e.pointerType === `touch` ? 10 : 2,
                              l = { x: o, y: s },
                              u = { originalEvent: e, delta: l };
                            r
                              ? ((x.current = l), fn(Fn, p, u, { discrete: !1 }))
                              : Qn(l, _.swipeDirection, c)
                                ? ((x.current = l),
                                  fn(Pn, d, u, { discrete: !1 }),
                                  e.target.setPointerCapture(e.pointerId))
                                : (Math.abs(t) > c || Math.abs(n) > c) && (b.current = null);
                          }),
                          onPointerUp: C(e.onPointerUp, (e) => {
                            const t = x.current,
                              n = e.target;
                            if (
                              (n.hasPointerCapture(e.pointerId) &&
                                n.releasePointerCapture(e.pointerId),
                              (x.current = null),
                              (b.current = null),
                              t)
                            ) {
                              const n = e.currentTarget,
                                r = { originalEvent: e, delta: t };
                              Qn(t, _.swipeDirection, _.swipeThreshold)
                                ? fn(Ln, h, r, { discrete: !0 })
                                : fn(In, m, r, { discrete: !0 }),
                                n.addEventListener(`click`, (e) => e.preventDefault(), {
                                  once: !0,
                                });
                            }
                          }),
                        }),
                      }),
                    }),
                    _.viewport,
                  ),
                }),
              ],
            })
          : null;
      })),
      (Hn = (e) => {
        const { __scopeToast: t, children: n, ...r } = e,
          i = Tn(W, t),
          [a, o] = H.useState(!1),
          [s, c] = H.useState(!1);
        return (
          pn(() => o(!0)),
          H.useEffect(() => {
            const e = window.setTimeout(() => c(!0), 1e3);
            return () => window.clearTimeout(e);
          }, []),
          s
            ? null
            : (0, U.jsx)(oe, {
                asChild: !0,
                children: (0, U.jsx)(Ee, {
                  ...r,
                  children: a && (0, U.jsxs)(U.Fragment, { children: [i.label, ` `, n] }),
                }),
              })
        );
      }),
      (Un = `ToastTitle`),
      (Wn = H.forwardRef((e, t) => {
        const { __scopeToast: n, ...r } = e;
        return (0, U.jsx)(f.div, { ...r, ref: t });
      })),
      (Wn.displayName = Un),
      (Gn = `ToastDescription`),
      (Kn = H.forwardRef((e, t) => {
        const { __scopeToast: n, ...r } = e;
        return (0, U.jsx)(f.div, { ...r, ref: t });
      })),
      (Kn.displayName = Gn),
      (qn = `ToastAction`),
      (Jn = H.forwardRef((e, t) => {
        const { altText: n, ...r } = e;
        return n.trim()
          ? (0, U.jsx)(Zn, { altText: n, asChild: !0, children: (0, U.jsx)(Xn, { ...r, ref: t }) })
          : (console.error(
              `Invalid prop \`altText\` supplied to \`${qn}\`. Expected non-empty \`string\`.`,
            ),
            null);
      })),
      (Jn.displayName = qn),
      (Yn = `ToastClose`),
      (Xn = H.forwardRef((e, t) => {
        const { __scopeToast: n, ...r } = e,
          i = Bn(Yn, n);
        return (0, U.jsx)(Zn, {
          asChild: !0,
          children: (0, U.jsx)(f.button, {
            type: `button`,
            ...r,
            ref: t,
            onClick: C(e.onClick, i.onClose),
          }),
        });
      })),
      (Xn.displayName = Yn),
      (Zn = H.forwardRef((e, t) => {
        const { __scopeToast: n, altText: r, ...i } = e;
        return (0, U.jsx)(f.div, {
          'data-radix-toast-announce-exclude': ``,
          'data-radix-toast-announce-alt': r || void 0,
          ...i,
          ref: t,
        });
      })),
      (Qn = (e, t, n = 0) => {
        const r = Math.abs(e.x),
          i = Math.abs(e.y),
          a = r > i;
        return t === `left` || t === `right` ? a && r > n : !a && i > n;
      }),
      ($n = En),
      (er = jn),
      (tr = Rn),
      (nr = Wn),
      (rr = Kn),
      (ir = Jn),
      (ar = Xn);
  }),
  sr,
  G,
  cr,
  lr,
  ur,
  dr,
  fr = t(() => {
    or(),
      (sr = e(n(), 1)),
      a(),
      (G = r()),
      (cr = (0, sr.forwardRef)(({ className: e, ...t }, n) =>
        (0, G.jsx)(er, {
          ref: n,
          className: o(
            `fixed bottom-4 right-4 z-[var(--ht-z-toast)]`,
            `flex flex-col gap-2 w-[380px] max-w-[92vw] outline-none m-0 p-0 list-none`,
            e,
          ),
          ...t,
        }),
      )),
      (lr = {
        info: `var(--ht-cobalt)`,
        success: `var(--ht-acid-lime)`,
        warning: `var(--ht-ochre)`,
        error: `var(--ht-hot-coral)`,
      }),
      (ur = (0, sr.forwardRef)(
        ({ title: e, description: t, action: n, tone: r = `info`, className: i, ...a }, s) =>
          (0, G.jsxs)(tr, {
            ref: s,
            className: o(
              `relative flex items-start gap-3 p-4 pr-8`,
              `bg-surface-lift border border-rule shadow-paper`,
              `data-[state=open]:animate-in data-[state=closed]:animate-out`,
              i,
            ),
            style: { borderRadius: `var(--ht-radius-card)` },
            ...a,
            children: [
              (0, G.jsx)(`span`, {
                'aria-hidden': !0,
                className: `mt-1.5 h-2 w-2 rounded-pill shrink-0`,
                style: { background: lr[r] },
              }),
              (0, G.jsxs)(`div`, {
                className: `flex flex-col gap-1 flex-1 min-w-0`,
                children: [
                  (0, G.jsx)(nr, {
                    className: `font-body font-medium text-body text-text`,
                    children: e,
                  }),
                  t &&
                    (0, G.jsx)(rr, {
                      className: `font-body text-body-sm text-text-muted`,
                      children: t,
                    }),
                  n &&
                    (0, G.jsx)(ir, {
                      altText: typeof n == `string` ? n : `Action`,
                      asChild: !0,
                      children: (0, G.jsx)(`div`, { className: `mt-2`, children: n }),
                    }),
                ],
              }),
              (0, G.jsx)(ar, {
                'aria-label': `Dismiss`,
                className: o(
                  `absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center`,
                  `rounded-small text-text-muted hover:bg-surface-sunk`,
                  `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
                ),
                children: (0, G.jsx)(`svg`, {
                  width: `12`,
                  height: `12`,
                  viewBox: `0 0 12 12`,
                  'aria-hidden': !0,
                  children: (0, G.jsx)(`path`, {
                    d: `M3 3L9 9M9 3L3 9`,
                    stroke: `currentColor`,
                    strokeWidth: `1.4`,
                    strokeLinecap: `square`,
                  }),
                }),
              }),
            ],
          }),
      )),
      (dr = $n);
  });
function pr({
  open: e,
  onOpenChange: t,
  placeholder: n = `Search or ask.`,
  hint: r,
  children: i,
  onQueryChange: a,
  onSubmit: s,
}) {
  const [c, l] = (0, gr.useState)(``),
    u = (0, gr.useRef)(null);
  return (
    (0, gr.useEffect)(() => {
      e && requestAnimationFrame(() => u.current?.focus()), e || l(``);
    }, [e]),
    (0, K.jsx)(ct, {
      open: e,
      onOpenChange: t,
      children: (0, K.jsxs)(ut, {
        children: [
          (0, K.jsx)(dt, {
            className: `fixed inset-0 z-[var(--ht-z-overlay)]`,
            style: { background: `color-mix(in oklab, var(--ht-ink) 55%, transparent)` },
          }),
          (0, K.jsxs)(ft, {
            className: o(
              `fixed left-1/2 top-[12vh] -translate-x-1/2 z-[var(--ht-z-command-palette)]`,
              `w-[92vw] max-w-[680px]`,
              `bg-surface text-text border border-rule-strong shadow-sheet`,
              `rounded-card overflow-hidden`,
            ),
            children: [
              (0, K.jsx)(N, { className: `sr-only`, children: `Command palette` }),
              (0, K.jsxs)(`div`, {
                className: `flex items-center gap-3 px-5 py-4 border-b border-rule`,
                children: [
                  (0, K.jsx)(`span`, {
                    'aria-hidden': !0,
                    className: `text-text-muted`,
                    children: (0, K.jsxs)(`svg`, {
                      width: `20`,
                      height: `20`,
                      viewBox: `0 0 20 20`,
                      'aria-hidden': !0,
                      children: [
                        (0, K.jsx)(`circle`, {
                          cx: `8.5`,
                          cy: `8.5`,
                          r: `5`,
                          stroke: `currentColor`,
                          strokeWidth: `1.6`,
                          fill: `none`,
                        }),
                        (0, K.jsx)(`path`, {
                          d: `M12.5 12.5L17 17`,
                          stroke: `currentColor`,
                          strokeWidth: `1.6`,
                          strokeLinecap: `square`,
                        }),
                      ],
                    }),
                  }),
                  (0, K.jsx)(`input`, {
                    ref: u,
                    value: c,
                    onChange: (e) => {
                      l(e.target.value), a?.(e.target.value);
                    },
                    onKeyDown: (e) => {
                      e.key === `Enter` && (e.preventDefault(), s?.(c));
                    },
                    placeholder: n,
                    className: o(
                      `flex-1 min-w-0 bg-transparent outline-none`,
                      `font-body text-body-lg text-text placeholder:text-text-muted`,
                    ),
                    'aria-label': `Search or ask Halftone`,
                    autoComplete: `off`,
                    spellCheck: !1,
                  }),
                  (0, K.jsx)(`kbd`, {
                    className: o(
                      `font-mono text-micro tracking-loose px-2 py-1`,
                      `rounded-sharp border border-rule text-text-muted`,
                    ),
                    children: `ESC`,
                  }),
                ],
              }),
              r &&
                (0, K.jsx)(`div`, {
                  className: `font-mono text-micro uppercase tracking-loose text-text-muted px-5 pt-3`,
                  children: r,
                }),
              (0, K.jsx)(`div`, { className: `max-h-[60vh] overflow-y-auto p-2`, children: i }),
            ],
          }),
        ],
      }),
    })
  );
}
function mr({ label: e, caption: t, icon: n, shortcut: r, onSelect: i, active: a }) {
  return (0, K.jsxs)(`button`, {
    type: `button`,
    onClick: i,
    className: o(
      `flex w-full items-center gap-3 px-3 py-2 text-left`,
      `rounded-sharp font-body text-body text-text`,
      a ? `bg-surface-sunk` : `hover:bg-surface-sunk`,
      `focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
    ),
    children: [
      n &&
        (0, K.jsx)(`span`, {
          'aria-hidden': !0,
          className: `shrink-0 text-text-muted`,
          children: n,
        }),
      (0, K.jsxs)(`span`, {
        className: `flex-1 min-w-0 flex flex-col`,
        children: [
          (0, K.jsx)(`span`, { className: `truncate`, children: e }),
          t &&
            (0, K.jsx)(`span`, {
              className: `font-mono text-caption text-text-muted truncate`,
              children: t,
            }),
        ],
      }),
      r &&
        (0, K.jsx)(`kbd`, {
          className: `font-mono text-micro tracking-loose px-2 py-1 rounded-sharp border border-rule text-text-muted`,
          children: r,
        }),
    ],
  });
}
function hr({ children: e }) {
  return (0, K.jsx)(`div`, {
    className: `font-mono text-micro uppercase tracking-[0.08em] text-text-muted px-3 py-2 mt-2 first:mt-0`,
    children: e,
  });
}
var gr,
  K,
  _r = t(() => {
    ht(), (gr = e(n(), 1)), a(), (K = r());
  }),
  vr,
  q,
  yr,
  br,
  xr,
  Sr,
  J,
  Y,
  X,
  Z,
  Q,
  $,
  Cr;
t(() => {
  (vr = e(n(), 1)),
    yt(),
    Ct(),
    un(),
    Oe(),
    fr(),
    l(),
    _r(),
    (q = r()),
    ({ expect: yr, userEvent: br, within: xr } = __STORYBOOK_MODULE_TEST__),
    (Sr = { title: `Primitives/Overlays` }),
    (J = {
      name: `Modal`,
      render: () => {
        const [e, t] = (0, vr.useState)(!1);
        return (0, q.jsxs)(q.Fragment, {
          children: [
            (0, q.jsx)(u, { onClick: () => t(!0), children: `Open modal` }),
            (0, q.jsx)(gt, {
              open: e,
              onOpenChange: t,
              title: `Remove this playlist?`,
              description: `It will be gone for everyone you've shared it with.`,
              footer: (0, q.jsxs)(q.Fragment, {
                children: [
                  (0, q.jsx)(u, {
                    variant: `secondary`,
                    onClick: () => t(!1),
                    children: `Keep it`,
                  }),
                  (0, q.jsx)(u, {
                    variant: `destructive`,
                    onClick: () => t(!1),
                    children: `Remove`,
                  }),
                ],
              }),
              children: (0, q.jsx)(`p`, { children: `This action can't be undone.` }),
            }),
          ],
        });
      },
      play: async ({ canvasElement: e }) => {
        const t = xr(e.ownerDocument.body);
        await br.click(await t.findByRole(`button`, { name: /open modal/i })),
          await yr(await t.findByRole(`dialog`)).toBeInTheDocument();
      },
    }),
    (Y = {
      name: `Sheet`,
      render: () => {
        const [e, t] = (0, vr.useState)(!1);
        return (0, q.jsxs)(q.Fragment, {
          children: [
            (0, q.jsx)(u, { onClick: () => t(!0), children: `Open queue` }),
            (0, q.jsx)(bt, {
              open: e,
              onOpenChange: t,
              title: `Up next`,
              side: `right`,
              size: 420,
              children: (0, q.jsxs)(`ol`, {
                style: {
                  display: `flex`,
                  flexDirection: `column`,
                  gap: 12,
                  padding: 0,
                  listStyle: `none`,
                },
                children: [
                  (0, q.jsx)(`li`, { children: `Heaven or Las Vegas — Cocteau Twins` }),
                  (0, q.jsx)(`li`, { children: `Crystalline — Björk` }),
                  (0, q.jsx)(`li`, { children: `Cellophane — FKA Twigs` }),
                  (0, q.jsx)(`li`, { children: `Sunfish — Nala Sinephro` }),
                ],
              }),
            }),
          ],
        });
      },
    }),
    (X = {
      name: `Tooltip`,
      render: () =>
        (0, q.jsx)(ln, {
          content: `124 BPM · F# minor · 1990`,
          children: (0, q.jsx)(u, { variant: `ghost`, children: `Hover me` }),
        }),
    }),
    (Z = {
      name: `Popover`,
      render: () =>
        (0, q.jsxs)(ke, {
          trigger: (0, q.jsx)(u, { variant: `ghost`, children: `Why am I hearing this?` }),
          width: 360,
          children: [
            (0, q.jsx)(`h4`, {
              style: { font: `italic 400 24px/1.15 var(--ht-font-display)`, margin: 0 },
              children: `Because you've played Nala Sinephro twice this week.`,
            }),
            (0, q.jsx)(`p`, {
              style: {
                marginTop: 12,
                font: `450 14px/1.5 var(--ht-font-body)`,
                color: `var(--ht-text-muted)`,
              },
              children: `This sits next to her records on the same shelf — same cluster, +18° on the chrome rotation.`,
            }),
          ],
        }),
    }),
    (Q = {
      name: `Toast`,
      render: () => {
        const [e, t] = (0, vr.useState)(!1);
        return (0, q.jsxs)(dr, {
          swipeDirection: `right`,
          children: [
            (0, q.jsx)(u, { onClick: () => t((e) => !e), children: `Show toast` }),
            (0, q.jsx)(ur, {
              open: e,
              onOpenChange: t,
              title: `Saved to your library.`,
              description: `You can change this in Settings → Library.`,
              tone: `success`,
            }),
            (0, q.jsx)(cr, {}),
          ],
        });
      },
    }),
    ($ = {
      name: `CommandPalette`,
      render: () => {
        const [e, t] = (0, vr.useState)(!0);
        return (0, q.jsxs)(q.Fragment, {
          children: [
            (0, q.jsx)(u, { onClick: () => t(!0), children: `Open Cmd-K` }),
            (0, q.jsxs)(pr, {
              open: e,
              onOpenChange: t,
              placeholder: `Search or ask.`,
              hint: `TRY: "ambient for rain" · "play me something like this but faster"`,
              children: [
                (0, q.jsx)(hr, { children: `Tracks` }),
                (0, q.jsx)(mr, {
                  label: `Heaven or Las Vegas`,
                  caption: `Cocteau Twins · 4AD · 1990`,
                  shortcut: `↵`,
                }),
                (0, q.jsx)(mr, { label: `Cellophane`, caption: `FKA Twigs · YOUNG · 2019` }),
                (0, q.jsx)(hr, { children: `Ask the DJ` }),
                (0, q.jsx)(mr, {
                  label: `"Play me something like this but slower"`,
                  caption: `Streams from Sonnet 4.6 — sub-second`,
                }),
              ],
            }),
          ],
        });
      },
    }),
    (J.parameters = {
      ...J.parameters,
      docs: {
        ...J.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Modal',
  render: () => {
    const [open, setOpen] = useState(false);
    return <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} onOpenChange={setOpen} title="Remove this playlist?" description="It will be gone for everyone you've shared it with." footer={<>
              <Button variant="secondary" onClick={() => setOpen(false)}>Keep it</Button>
              <Button variant="destructive" onClick={() => setOpen(false)}>Remove</Button>
            </>}>
          <p>This action can't be undone.</p>
        </Modal>
      </>;
  },
  play: async ({
    canvasElement
  }) => {
    const c = within(canvasElement.ownerDocument.body);
    await userEvent.click(await c.findByRole('button', {
      name: /open modal/i
    }));
    await expect(await c.findByRole('dialog')).toBeInTheDocument();
  }
}`,
          ...J.parameters?.docs?.source,
        },
      },
    }),
    (Y.parameters = {
      ...Y.parameters,
      docs: {
        ...Y.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Sheet',
  render: () => {
    const [open, setOpen] = useState(false);
    return <>
        <Button onClick={() => setOpen(true)}>Open queue</Button>
        <Sheet open={open} onOpenChange={setOpen} title="Up next" side="right" size={420}>
          <ol style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: 0,
          listStyle: 'none'
        }}>
            <li>Heaven or Las Vegas — Cocteau Twins</li>
            <li>Crystalline — Björk</li>
            <li>Cellophane — FKA Twigs</li>
            <li>Sunfish — Nala Sinephro</li>
          </ol>
        </Sheet>
      </>;
  }
}`,
          ...Y.parameters?.docs?.source,
        },
      },
    }),
    (X.parameters = {
      ...X.parameters,
      docs: {
        ...X.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Tooltip',
  render: () => <Tooltip content="124 BPM · F# minor · 1990">
      <Button variant="ghost">Hover me</Button>
    </Tooltip>
}`,
          ...X.parameters?.docs?.source,
        },
      },
    }),
    (Z.parameters = {
      ...Z.parameters,
      docs: {
        ...Z.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Popover',
  render: () => <Popover trigger={<Button variant="ghost">Why am I hearing this?</Button>} width={360}>
      <h4 style={{
      font: 'italic 400 24px/1.15 var(--ht-font-display)',
      margin: 0
    }}>
        Because you've played Nala Sinephro twice this week.
      </h4>
      <p style={{
      marginTop: 12,
      font: '450 14px/1.5 var(--ht-font-body)',
      color: 'var(--ht-text-muted)'
    }}>
        This sits next to her records on the same shelf — same cluster, +18° on the chrome rotation.
      </p>
    </Popover>
}`,
          ...Z.parameters?.docs?.source,
        },
      },
    }),
    (Q.parameters = {
      ...Q.parameters,
      docs: {
        ...Q.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Toast',
  render: () => {
    const [open, setOpen] = useState(false);
    return <ToastProvider swipeDirection="right">
        <Button onClick={() => setOpen(o => !o)}>Show toast</Button>
        <Toast open={open} onOpenChange={setOpen} title="Saved to your library." description="You can change this in Settings → Library." tone="success" />
        <ToastViewport />
      </ToastProvider>;
  }
}`,
          ...Q.parameters?.docs?.source,
        },
      },
    }),
    ($.parameters = {
      ...$.parameters,
      docs: {
        ...$.parameters?.docs,
        source: {
          originalSource: `{
  name: 'CommandPalette',
  render: () => {
    const [open, setOpen] = useState(true);
    return <>
        <Button onClick={() => setOpen(true)}>Open Cmd-K</Button>
        <CommandPalette open={open} onOpenChange={setOpen} placeholder="Search or ask." hint='TRY: "ambient for rain" · "play me something like this but faster"'>
          <CommandGroupHeader>Tracks</CommandGroupHeader>
          <CommandItem label="Heaven or Las Vegas" caption="Cocteau Twins · 4AD · 1990" shortcut="↵" />
          <CommandItem label="Cellophane" caption="FKA Twigs · YOUNG · 2019" />
          <CommandGroupHeader>Ask the DJ</CommandGroupHeader>
          <CommandItem label='"Play me something like this but slower"' caption="Streams from Sonnet 4.6 — sub-second" />
        </CommandPalette>
      </>;
  }
}`,
          ...$.parameters?.docs?.source,
        },
      },
    }),
    (Cr = [
      `ModalStory`,
      `SheetStory`,
      `TooltipStory`,
      `PopoverStory`,
      `ToastStory`,
      `CommandPaletteStory`,
    ]);
})();
export {
  $ as CommandPaletteStory,
  J as ModalStory,
  Z as PopoverStory,
  Y as SheetStory,
  Q as ToastStory,
  X as TooltipStory,
  Cr as __namedExportsOrder,
  Sr as default,
};
