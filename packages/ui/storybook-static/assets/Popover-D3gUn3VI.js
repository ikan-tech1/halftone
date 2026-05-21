import { t as a, n as i } from './cn-DJfF_MAJ.js';
import {
  _ as c,
  g as d,
  r as ee,
  i as f,
  a as l,
  v as m,
  y as ne,
  m as p,
  s as te,
  f as u,
} from './dist-BH8YIHEa.js';
import { n as o, r as s } from './dist-Bgq8Fmzx.js';
import { o as ae, t as h, n as ie, a as re } from './dist-DUfsJjfT.js';
import {
  d as _,
  t as _e,
  f as ce,
  i as de,
  l as fe,
  c as g,
  r as ge,
  o as he,
  g as le,
  n as me,
  a as oe,
  m as pe,
  b as se,
  h as ue,
  p as v,
  u as ve,
  s as y,
  v as ye,
} from './es2015-eNTXdxiz.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function b(e) {
  return e ? `open` : `closed`;
}
var x,
  S,
  C,
  w,
  be,
  T,
  E,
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
  G,
  K,
  q,
  J,
  Y,
  X,
  xe = t(() => {
    (x = e(n(), 1)),
      ne(),
      o(),
      c(),
      se(),
      ue(),
      pe(),
      re(),
      ce(),
      he(),
      ie(),
      te(),
      p(),
      ee(),
      de(),
      _e(),
      (S = r()),
      (C = `Popover`),
      ([w, be] = d(C, [_])),
      (T = _()),
      ([E, D] = w(C)),
      (O = (e) => {
        const {
            __scopePopover: t,
            children: n,
            open: r,
            defaultOpen: i,
            onOpenChange: a,
            modal: o = !1,
          } = e,
          s = T(t),
          c = x.useRef(null),
          [l, u] = x.useState(!1),
          [d, p] = f({ prop: r, defaultProp: i ?? !1, onChange: a, caller: C });
        return (0, S.jsx)(ve, {
          ...s,
          children: (0, S.jsx)(E, {
            scope: t,
            contentId: ae(),
            triggerRef: c,
            open: d,
            onOpenChange: p,
            onOpenToggle: x.useCallback(() => p((e) => !e), [p]),
            hasCustomAnchor: l,
            onCustomAnchorAdd: x.useCallback(() => u(!0), []),
            onCustomAnchorRemove: x.useCallback(() => u(!1), []),
            modal: o,
            children: n,
          }),
        });
      }),
      (O.displayName = C),
      (k = `PopoverAnchor`),
      (A = x.forwardRef((e, t) => {
        const { __scopePopover: n, ...r } = e,
          i = D(k, n),
          a = T(n),
          { onCustomAnchorAdd: o, onCustomAnchorRemove: s } = i;
        return x.useEffect(() => (o(), () => s()), [o, s]), (0, S.jsx)(y, { ...a, ...r, ref: t });
      })),
      (A.displayName = k),
      (j = `PopoverTrigger`),
      (M = x.forwardRef((e, t) => {
        const { __scopePopover: n, ...r } = e,
          i = D(j, n),
          a = T(n),
          o = s(t, i.triggerRef),
          c = (0, S.jsx)(l.button, {
            type: `button`,
            'aria-haspopup': `dialog`,
            'aria-expanded': i.open,
            'aria-controls': i.contentId,
            'data-state': b(i.open),
            ...r,
            ref: o,
            onClick: m(e.onClick, i.onOpenToggle),
          });
        return i.hasCustomAnchor ? c : (0, S.jsx)(y, { asChild: !0, ...a, children: c });
      })),
      (M.displayName = j),
      (N = `PopoverPortal`),
      ([P, F] = w(N, { forceMount: void 0 })),
      (I = (e) => {
        const { __scopePopover: t, forceMount: n, children: r, container: i } = e,
          a = D(N, t);
        return (0, S.jsx)(P, {
          scope: t,
          forceMount: n,
          children: (0, S.jsx)(h, {
            present: n || a.open,
            children: (0, S.jsx)(oe, { asChild: !0, container: i, children: r }),
          }),
        });
      }),
      (I.displayName = N),
      (L = `PopoverContent`),
      (R = x.forwardRef((e, t) => {
        const n = F(L, e.__scopePopover),
          { forceMount: r = n.forceMount, ...i } = e,
          a = D(L, e.__scopePopover);
        return (0, S.jsx)(h, {
          present: r || a.open,
          children: a.modal ? (0, S.jsx)(B, { ...i, ref: t }) : (0, S.jsx)(V, { ...i, ref: t }),
        });
      })),
      (R.displayName = L),
      (z = u(`PopoverContent.RemoveScroll`)),
      (B = x.forwardRef((e, t) => {
        const n = D(L, e.__scopePopover),
          r = x.useRef(null),
          i = s(t, r),
          a = x.useRef(!1);
        return (
          x.useEffect(() => {
            const e = r.current;
            if (e) return ge(e);
          }, []),
          (0, S.jsx)(me, {
            as: z,
            allowPinchZoom: !0,
            children: (0, S.jsx)(H, {
              ...e,
              ref: i,
              trapFocus: n.open,
              disableOutsidePointerEvents: !0,
              onCloseAutoFocus: m(e.onCloseAutoFocus, (e) => {
                e.preventDefault(), a.current || n.triggerRef.current?.focus();
              }),
              onPointerDownOutside: m(
                e.onPointerDownOutside,
                (e) => {
                  const t = e.detail.originalEvent,
                    n = t.button === 0 && t.ctrlKey === !0;
                  a.current = t.button === 2 || n;
                },
                { checkForDefaultPrevented: !1 },
              ),
              onFocusOutside: m(e.onFocusOutside, (e) => e.preventDefault(), {
                checkForDefaultPrevented: !1,
              }),
            }),
          })
        );
      })),
      (V = x.forwardRef((e, t) => {
        const n = D(L, e.__scopePopover),
          r = x.useRef(!1),
          i = x.useRef(!1);
        return (0, S.jsx)(H, {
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
      (H = x.forwardRef((e, t) => {
        const {
            __scopePopover: n,
            trapFocus: r,
            onOpenAutoFocus: i,
            onCloseAutoFocus: a,
            disableOutsidePointerEvents: o,
            onEscapeKeyDown: s,
            onPointerDownOutside: c,
            onFocusOutside: l,
            onInteractOutside: u,
            ...d
          } = e,
          f = D(L, n),
          p = T(n);
        return (
          le(),
          (0, S.jsx)(v, {
            asChild: !0,
            loop: !0,
            trapped: r,
            onMountAutoFocus: i,
            onUnmountAutoFocus: a,
            children: (0, S.jsx)(ye, {
              asChild: !0,
              disableOutsidePointerEvents: o,
              onInteractOutside: u,
              onEscapeKeyDown: s,
              onPointerDownOutside: c,
              onFocusOutside: l,
              onDismiss: () => f.onOpenChange(!1),
              children: (0, S.jsx)(fe, {
                'data-state': b(f.open),
                role: `dialog`,
                id: f.contentId,
                ...p,
                ...d,
                ref: t,
                style: {
                  ...d.style,
                  '--radix-popover-content-transform-origin': `var(--radix-popper-transform-origin)`,
                  '--radix-popover-content-available-width': `var(--radix-popper-available-width)`,
                  '--radix-popover-content-available-height': `var(--radix-popper-available-height)`,
                  '--radix-popover-trigger-width': `var(--radix-popper-anchor-width)`,
                  '--radix-popover-trigger-height': `var(--radix-popper-anchor-height)`,
                },
              }),
            }),
          })
        );
      })),
      (U = `PopoverClose`),
      (W = x.forwardRef((e, t) => {
        const { __scopePopover: n, ...r } = e,
          i = D(U, n);
        return (0, S.jsx)(l.button, {
          type: `button`,
          ...r,
          ref: t,
          onClick: m(e.onClick, () => i.onOpenChange(!1)),
        });
      })),
      (W.displayName = U),
      (G = `PopoverArrow`),
      (K = x.forwardRef((e, t) => {
        const { __scopePopover: n, ...r } = e,
          i = T(n);
        return (0, S.jsx)(g, { ...i, ...r, ref: t });
      })),
      (K.displayName = G),
      (q = O),
      (J = M),
      (Y = I),
      (X = R);
  }),
  Z,
  Q,
  $,
  Se = t(() => {
    xe(),
      (Z = e(n(), 1)),
      i(),
      (Q = r()),
      ($ = (0, Z.forwardRef)(
        (
          {
            trigger: e,
            children: t,
            side: n = `bottom`,
            align: r = `center`,
            open: i,
            onOpenChange: o,
            width: s = 320,
          },
          c,
        ) =>
          (0, Q.jsxs)(q, {
            open: i,
            onOpenChange: o,
            children: [
              (0, Q.jsx)(J, { asChild: !0, children: e }),
              (0, Q.jsx)(Y, {
                children: (0, Q.jsx)(X, {
                  ref: c,
                  side: n,
                  align: r,
                  sideOffset: 6,
                  className: a(
                    `z-[var(--ht-z-popover,800)]`,
                    `rounded-card border border-rule-strong bg-surface-lift text-text shadow-popover`,
                    `p-4 outline-none`,
                  ),
                  style: { width: typeof s == `number` ? `${s}px` : s },
                  children: t,
                }),
              }),
            ],
          }),
      ));
  });
export { Se as n, $ as t };
