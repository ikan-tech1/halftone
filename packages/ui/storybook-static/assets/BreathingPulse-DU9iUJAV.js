import { t as a, C as i } from './iframe-WhH3z_XW.js';
import { a as e, i as n, s as r, c as t } from './preload-helper-DbRxMUml.js';
var o,
  s,
  c = n(() => {
    (o = t(i(), 1)), (s = (0, o.createContext)({}));
  });
function l(e) {
  const t = (0, u.useRef)(null);
  return t.current === null && (t.current = e()), t.current;
}
var u,
  d = n(() => {
    u = t(i(), 1);
  }),
  f,
  p,
  m = n(() => {
    (f = t(i(), 1)), (p = (0, f.createContext)(null));
  }),
  h,
  g,
  _ = n(() => {
    (h = t(i(), 1)),
      (g = (0, h.createContext)({
        transformPagePoint: (e) => e,
        isStatic: !1,
        reducedMotion: `never`,
      }));
  });
function ee(e = !0) {
  const t = (0, v.useContext)(p);
  if (t === null) return [!0, null];
  const { isPresent: n, onExitComplete: r, register: i } = t,
    a = (0, v.useId)();
  (0, v.useEffect)(() => {
    e && i(a);
  }, [e]);
  const o = (0, v.useCallback)(() => e && r && r(a), [a, r, e]);
  return !n && r ? [!1, o] : [!0];
}
var v,
  y = n(() => {
    (v = t(i(), 1)), m();
  }),
  b,
  x = n(() => {
    b = typeof window < `u`;
  }),
  te,
  ne,
  re = n(() => {
    (te = t(i(), 1)), x(), (ne = b ? te.useLayoutEffect : te.useEffect);
  }),
  S,
  ie = n(() => {
    S = (e) => e;
  }),
  ae,
  oe,
  se = n(() => {
    ie(), (ae = S), (oe = S);
  });
function ce(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
var le = n(() => {}),
  ue,
  de = n(() => {
    ue = (e, t, n) => {
      const r = t - e;
      return r === 0 ? 1 : (n - e) / r;
    };
  }),
  C,
  w,
  fe = n(() => {
    (C = (e) => e * 1e3), (w = (e) => e / 1e3);
  }),
  T = n(() => {
    se(), le(), ie(), de(), fe();
  }),
  pe,
  me = n(() => {
    pe = { skipAnimations: !1, useManualTiming: !1 };
  });
function he(e) {
  let t = new Set(),
    n = new Set(),
    r = !1,
    i = !1,
    a = new WeakSet(),
    o = { delta: 0, timestamp: 0, isProcessing: !1 };
  function s(t) {
    a.has(t) && (c.schedule(t), e()), t(o);
  }
  const c = {
    schedule: (e, i = !1, o = !1) => {
      const s = o && r ? t : n;
      return i && a.add(e), s.has(e) || s.add(e), e;
    },
    cancel: (e) => {
      n.delete(e), a.delete(e);
    },
    process: (e) => {
      if (((o = e), r)) {
        i = !0;
        return;
      }
      (r = !0), ([t, n] = [n, t]), t.forEach(s), t.clear(), (r = !1), i && ((i = !1), c.process(e));
    },
  };
  return c;
}
var ge = n(() => {});
function _e(e, t) {
  let n = !1,
    r = !0,
    i = { delta: 0, timestamp: 0, isProcessing: !1 },
    a = () => (n = !0),
    o = ve.reduce((e, t) => ((e[t] = he(a)), e), {}),
    { read: s, resolveKeyframes: c, update: l, preRender: u, render: d, postRender: f } = o,
    p = () => {
      const a = pe.useManualTiming ? i.timestamp : performance.now();
      (n = !1),
        (i.delta = r ? 1e3 / 60 : Math.max(Math.min(a - i.timestamp, ye), 1)),
        (i.timestamp = a),
        (i.isProcessing = !0),
        s.process(i),
        c.process(i),
        l.process(i),
        u.process(i),
        d.process(i),
        f.process(i),
        (i.isProcessing = !1),
        n && t && ((r = !1), e(p));
    },
    m = () => {
      (n = !0), (r = !0), i.isProcessing || e(p);
    };
  return {
    schedule: ve.reduce((e, t) => {
      const r = o[t];
      return (e[t] = (e, t = !1, i = !1) => (n || m(), r.schedule(e, t, i))), e;
    }, {}),
    cancel: (e) => {
      for (let t = 0; t < ve.length; t++) o[ve[t]].cancel(e);
    },
    state: i,
    steps: o,
  };
}
var ve,
  ye,
  be = n(() => {
    me(),
      ge(),
      (ve = [`read`, `resolveKeyframes`, `update`, `preRender`, `render`, `postRender`]),
      (ye = 40);
  }),
  E,
  D,
  O,
  xe,
  k = n(() => {
    T(),
      be(),
      ({
        schedule: E,
        cancel: D,
        state: O,
        steps: xe,
      } = _e(typeof requestAnimationFrame < `u` ? requestAnimationFrame : S, !0));
  }),
  Se,
  Ce,
  we = n(() => {
    (Se = t(i(), 1)), (Ce = (0, Se.createContext)({ strict: !1 }));
  }),
  Te,
  Ee,
  De = n(() => {
    (Te = {
      animation: [
        `animate`,
        `variants`,
        `whileHover`,
        `whileTap`,
        `exit`,
        `whileInView`,
        `whileFocus`,
        `whileDrag`,
      ],
      exit: [`exit`],
      drag: [`drag`, `dragControls`],
      focus: [`whileFocus`],
      hover: [`whileHover`, `onHoverStart`, `onHoverEnd`],
      tap: [`whileTap`, `onTap`, `onTapStart`, `onTapCancel`],
      pan: [`onPan`, `onPanStart`, `onPanSessionStart`, `onPanEnd`],
      inView: [`whileInView`, `onViewportEnter`, `onViewportLeave`],
      layout: [`layout`, `layoutId`],
    }),
      (Ee = {});
    for (const e in Te) Ee[e] = { isEnabled: (t) => Te[e].some((e) => !!t[e]) };
  });
function Oe(e) {
  for (const t in e) Ee[t] = { ...Ee[t], ...e[t] };
}
var ke = n(() => {
  De();
});
function Ae(e) {
  return (
    e.startsWith(`while`) ||
    (e.startsWith(`drag`) && e !== `draggable`) ||
    e.startsWith(`layout`) ||
    e.startsWith(`onTap`) ||
    e.startsWith(`onPan`) ||
    e.startsWith(`onLayout`) ||
    je.has(e)
  );
}
var je,
  Me = n(() => {
    je = new Set(
      `animate.exit.variants.initial.style.values.variants.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.ignoreStrict.viewport`.split(
        `.`,
      ),
    );
  }),
  Ne = e({ default: () => Pe }),
  Pe,
  Fe = n(() => {
    throw (
      ((Pe = {}),
      Error(
        `Could not resolve "@emotion/is-prop-valid" imported by "framer-motion". Is it installed?`,
      ))
    );
  });
function Ie(e) {
  e && (Re = (t) => (t.startsWith(`on`) ? !Ae(t) : e(t)));
}
function Le(e, t, n) {
  const r = {};
  for (const i in e)
    (i === `values` && typeof e.values == `object`) ||
      ((Re(i) ||
        (n === !0 && Ae(i)) ||
        (!t && !Ae(i)) ||
        (e.draggable && i.startsWith(`onDrag`))) &&
        (r[i] = e[i]));
  return r;
}
var Re,
  ze = n(() => {
    Me(), (Re = (e) => !Ae(e));
    try {
      Ie((Fe(), r(Ne)).default);
    } catch {}
  });
function Be(e) {
  if (typeof Proxy > `u`) return e;
  const t = new Map();
  return new Proxy((...t) => e(...t), {
    get: (n, r) => (r === `create` ? e : (t.has(r) || t.set(r, e(r)), t.get(r))),
  });
}
var Ve = n(() => {}),
  He,
  Ue,
  We = n(() => {
    (He = t(i(), 1)), (Ue = (0, He.createContext)({}));
  });
function Ge(e) {
  return typeof e == `string` || Array.isArray(e);
}
var Ke = n(() => {});
function qe(e) {
  return typeof e == `object` && !!e && typeof e.start == `function`;
}
var Je = n(() => {}),
  Ye,
  Xe,
  Ze = n(() => {
    (Ye = [`animate`, `whileInView`, `whileFocus`, `whileHover`, `whileTap`, `whileDrag`, `exit`]),
      (Xe = [`initial`, ...Ye]);
  });
function Qe(e) {
  return qe(e.animate) || Xe.some((t) => Ge(e[t]));
}
function $e(e) {
  return !!(Qe(e) || e.variants);
}
var et = n(() => {
  Je(), Ke(), Ze();
});
function tt(e, t) {
  if (Qe(e)) {
    const { initial: t, animate: n } = e;
    return { initial: t === !1 || Ge(t) ? t : void 0, animate: Ge(n) ? n : void 0 };
  }
  return e.inherit === !1 ? {} : t;
}
var nt = n(() => {
  Ke(), et();
});
function rt(e) {
  const { initial: t, animate: n } = tt(e, (0, at.useContext)(Ue));
  return (0, at.useMemo)(() => ({ initial: t, animate: n }), [it(t), it(n)]);
}
function it(e) {
  return Array.isArray(e) ? e.join(` `) : e;
}
var at,
  ot = n(() => {
    (at = t(i(), 1)), We(), nt();
  }),
  st,
  ct = n(() => {
    st = Symbol.for(`motionComponentSymbol`);
  });
function lt(e) {
  return e && typeof e == `object` && Object.prototype.hasOwnProperty.call(e, `current`);
}
var ut = n(() => {});
function dt(e, t, n) {
  return (0, ft.useCallback)(
    (r) => {
      r && e.onMount && e.onMount(r),
        t && (r ? t.mount(r) : t.unmount()),
        n && (typeof n == `function` ? n(r) : lt(n) && (n.current = r));
    },
    [t],
  );
}
var ft,
  pt = n(() => {
    (ft = t(i(), 1)), ut();
  }),
  mt,
  ht = n(() => {
    mt = (e) => e.replace(/([a-z])([A-Z])/gu, `$1-$2`).toLowerCase();
  }),
  gt,
  _t,
  vt = n(() => {
    ht(), (gt = `framerAppearId`), (_t = `data-` + mt(gt));
  }),
  yt,
  bt,
  xt = n(() => {
    be(), ({ schedule: yt, cancel: bt } = _e(queueMicrotask, !1));
  }),
  St,
  Ct,
  wt = n(() => {
    (St = t(i(), 1)), (Ct = (0, St.createContext)({}));
  });
function Tt(e, t, n, r, i) {
  const { visualElement: a } = (0, A.useContext)(Ue),
    o = (0, A.useContext)(Ce),
    s = (0, A.useContext)(p),
    c = (0, A.useContext)(g).reducedMotion,
    l = (0, A.useRef)(null);
  (r ||= o.renderer),
    !l.current &&
      r &&
      (l.current = r(e, {
        visualState: t,
        parent: a,
        props: n,
        presenceContext: s,
        blockInitialAnimation: s ? s.initial === !1 : !1,
        reducedMotionConfig: c,
      }));
  const u = l.current,
    d = (0, A.useContext)(Ct);
  u && !u.projection && i && (u.type === `html` || u.type === `svg`) && Et(l.current, n, i, d);
  const f = (0, A.useRef)(!1);
  (0, A.useInsertionEffect)(() => {
    u && f.current && u.update(n, s);
  });
  const m = n[_t],
    h = (0, A.useRef)(
      !!m &&
        !window.MotionHandoffIsComplete?.call(window, m) &&
        window.MotionHasOptimisedAnimation?.call(window, m),
    );
  return (
    ne(() => {
      u &&
        ((f.current = !0),
        (window.MotionIsMounted = !0),
        u.updateFeatures(),
        yt.render(u.render),
        h.current && u.animationState && u.animationState.animateChanges());
    }),
    (0, A.useEffect)(() => {
      u &&
        (!h.current && u.animationState && u.animationState.animateChanges(),
        (h.current &&=
          (queueMicrotask(() => {
            var e;
            (e = window.MotionHandoffMarkAsComplete) == null || e.call(window, m);
          }),
          !1)));
    }),
    u
  );
}
function Et(e, t, n, r) {
  const { layoutId: i, layout: a, drag: o, dragConstraints: s, layoutScroll: c, layoutRoot: l } = t;
  (e.projection = new n(e.latestValues, t[`data-framer-portal-id`] ? void 0 : Dt(e.parent))),
    e.projection.setOptions({
      layoutId: i,
      layout: a,
      alwaysMeasureLayout: !!o || (s && lt(s)),
      visualElement: e,
      animationType: typeof a == `string` ? a : `both`,
      initialPromotionConfig: r,
      layoutScroll: c,
      layoutRoot: l,
    });
}
function Dt(e) {
  if (e) return e.options.allowProjection === !1 ? Dt(e.parent) : e.projection;
}
var A,
  Ot = n(() => {
    (A = t(i(), 1)), m(), We(), re(), we(), _(), vt(), xt(), ut(), wt();
  });
function kt({
  preloadedFeatures: e,
  createVisualElement: t,
  useRender: n,
  useVisualState: r,
  Component: i,
}) {
  e && Oe(e);
  function a(a, o) {
    let s,
      c = { ...(0, Pt.useContext)(g), ...a, layoutId: At(a) },
      { isStatic: l } = c,
      u = rt(a),
      d = r(a, l);
    if (!l && b) {
      jt(c, e);
      const n = Mt(c);
      (s = n.MeasureLayout), (u.visualElement = Tt(i, d, c, t, n.ProjectionNode));
    }
    return (0, Nt.jsxs)(Ue.Provider, {
      value: u,
      children: [
        s && u.visualElement ? (0, Nt.jsx)(s, { visualElement: u.visualElement, ...c }) : null,
        n(i, a, dt(d, u.visualElement, o), d, l, u.visualElement),
      ],
    });
  }
  a.displayName = `motion.${typeof i == `string` ? i : `create(${i.displayName ?? i.name ?? ``})`}`;
  const o = (0, Pt.forwardRef)(a);
  return (o[st] = i), o;
}
function At({ layoutId: e }) {
  const t = (0, Pt.useContext)(s).id;
  return t && e !== void 0 ? t + `-` + e : e;
}
function jt(e, t) {
  (0, Pt.useContext)(Ce).strict;
}
function Mt(e) {
  const { drag: t, layout: n } = Ee;
  if (!t && !n) return {};
  const r = { ...t, ...n };
  return {
    MeasureLayout: t?.isEnabled(e) || n?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode,
  };
}
var Nt,
  Pt,
  Ft = n(() => {
    (Nt = a()), (Pt = t(i(), 1)), c(), we(), _(), We(), ot(), x(), De(), ke(), ct(), pt(), Ot();
  }),
  It,
  Lt = n(() => {
    It = [
      `animate`,
      `circle`,
      `defs`,
      `desc`,
      `ellipse`,
      `g`,
      `image`,
      `line`,
      `filter`,
      `marker`,
      `mask`,
      `metadata`,
      `path`,
      `pattern`,
      `polygon`,
      `polyline`,
      `rect`,
      `stop`,
      `switch`,
      `symbol`,
      `svg`,
      `text`,
      `tspan`,
      `use`,
      `view`,
    ];
  });
function Rt(e) {
  return typeof e != `string` || e.includes(`-`) ? !1 : !!(It.indexOf(e) > -1 || /[A-Z]/u.test(e));
}
var zt = n(() => {
  Lt();
});
function Bt(e) {
  const t = [{}, {}];
  return (
    e?.values.forEach((e, n) => {
      (t[0][n] = e.get()), (t[1][n] = e.getVelocity());
    }),
    t
  );
}
function Vt(e, t, n, r) {
  if (typeof t == `function`) {
    const [i, a] = Bt(r);
    t = t(n === void 0 ? e.custom : n, i, a);
  }
  if ((typeof t == `string` && (t = e.variants && e.variants[t]), typeof t == `function`)) {
    const [i, a] = Bt(r);
    t = t(n === void 0 ? e.custom : n, i, a);
  }
  return t;
}
var Ht = n(() => {}),
  Ut,
  Wt = n(() => {
    Ut = (e) => Array.isArray(e);
  }),
  Gt,
  Kt,
  qt = n(() => {
    Wt(),
      (Gt = (e) => !!(e && typeof e == `object` && e.mix && e.toValue)),
      (Kt = (e) => (Ut(e) ? e[e.length - 1] || 0 : e));
  }),
  j,
  M = n(() => {
    j = (e) => !!(e && e.getVelocity);
  });
function Jt(e) {
  const t = j(e) ? e.get() : e;
  return Gt(t) ? t.toValue() : t;
}
var Yt = n(() => {
  qt(), M();
});
function Xt({ scrapeMotionValuesFromProps: e, createRenderState: t, onUpdate: n }, r, i, a) {
  const o = { latestValues: Zt(r, i, a, e), renderState: t() };
  return (
    n && ((o.onMount = (e) => n({ props: r, current: e, ...o })), (o.onUpdate = (e) => n(e))), o
  );
}
function Zt(e, t, n, r) {
  const i = {},
    a = r(e, {});
  for (const e in a) i[e] = Jt(a[e]);
  let { initial: o, animate: s } = e,
    c = Qe(e),
    l = $e(e);
  t &&
    l &&
    !c &&
    e.inherit !== !1 &&
    (o === void 0 && (o = t.initial), s === void 0 && (s = t.animate));
  let u = n ? n.initial === !1 : !1;
  u ||= o === !1;
  const d = u ? s : o;
  if (d && typeof d != `boolean` && !qe(d)) {
    const t = Array.isArray(d) ? d : [d];
    for (let n = 0; n < t.length; n++) {
      const r = Vt(e, t[n]);
      if (r) {
        const { transitionEnd: e, transition: t, ...n } = r;
        for (const e in n) {
          let t = n[e];
          if (Array.isArray(t)) {
            const e = u ? t.length - 1 : 0;
            t = t[e];
          }
          t !== null && (i[e] = t);
        }
        for (const t in e) i[t] = e[t];
      }
    }
  }
  return i;
}
var Qt,
  $t,
  en = n(() => {
    (Qt = t(i(), 1)),
      Je(),
      We(),
      m(),
      et(),
      Ht(),
      d(),
      Yt(),
      ($t = (e) => (t, n) => {
        const r = (0, Qt.useContext)(Ue),
          i = (0, Qt.useContext)(p),
          a = () => Xt(e, t, r, i);
        return n ? a() : l(a);
      });
  }),
  tn,
  nn,
  N = n(() => {
    (tn = [
      `transformPerspective`,
      `x`,
      `y`,
      `z`,
      `translateX`,
      `translateY`,
      `translateZ`,
      `scale`,
      `scaleX`,
      `scaleY`,
      `rotate`,
      `rotateX`,
      `rotateY`,
      `rotateZ`,
      `skew`,
      `skewX`,
      `skewY`,
    ]),
      (nn = new Set(tn));
  }),
  rn,
  an,
  on,
  sn,
  cn,
  ln = n(() => {
    (rn = (e) => (t) => typeof t == `string` && t.startsWith(e)),
      (an = rn(`--`)),
      (on = rn(`var(--`)),
      (sn = (e) => (on(e) ? cn.test(e.split(`/*`)[0].trim()) : !1)),
      (cn = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu);
  }),
  un,
  dn = n(() => {
    un = (e, t) => (t && typeof e == `number` ? t.transform(e) : e);
  }),
  P,
  F = n(() => {
    P = (e, t, n) => (n > t ? t : n < e ? e : n);
  }),
  fn,
  pn,
  mn,
  hn = n(() => {
    F(),
      (fn = { test: (e) => typeof e == `number`, parse: Number.parseFloat, transform: (e) => e }),
      (pn = { ...fn, transform: (e) => P(0, 1, e) }),
      (mn = { ...fn, default: 1 });
  }),
  gn,
  I,
  L,
  R,
  _n,
  vn,
  yn,
  z = n(() => {
    (gn = (e) => ({
      test: (t) => typeof t == `string` && t.endsWith(e) && t.split(` `).length === 1,
      parse: Number.parseFloat,
      transform: (t) => `${t}${e}`,
    })),
      (I = gn(`deg`)),
      (L = gn(`%`)),
      (R = gn(`px`)),
      (_n = gn(`vh`)),
      (vn = gn(`vw`)),
      (yn = { ...L, parse: (e) => L.parse(e) / 100, transform: (e) => L.transform(e * 100) });
  }),
  bn,
  xn = n(() => {
    z(),
      (bn = {
        borderWidth: R,
        borderTopWidth: R,
        borderRightWidth: R,
        borderBottomWidth: R,
        borderLeftWidth: R,
        borderRadius: R,
        radius: R,
        borderTopLeftRadius: R,
        borderTopRightRadius: R,
        borderBottomRightRadius: R,
        borderBottomLeftRadius: R,
        width: R,
        maxWidth: R,
        height: R,
        maxHeight: R,
        top: R,
        right: R,
        bottom: R,
        left: R,
        padding: R,
        paddingTop: R,
        paddingRight: R,
        paddingBottom: R,
        paddingLeft: R,
        margin: R,
        marginTop: R,
        marginRight: R,
        marginBottom: R,
        marginLeft: R,
        backgroundPositionX: R,
        backgroundPositionY: R,
      });
  }),
  Sn,
  Cn = n(() => {
    hn(),
      z(),
      (Sn = {
        rotate: I,
        rotateX: I,
        rotateY: I,
        rotateZ: I,
        scale: mn,
        scaleX: mn,
        scaleY: mn,
        scaleZ: mn,
        skew: I,
        skewX: I,
        skewY: I,
        distance: R,
        translateX: R,
        translateY: R,
        translateZ: R,
        x: R,
        y: R,
        z: R,
        perspective: R,
        transformPerspective: R,
        opacity: pn,
        originX: yn,
        originY: yn,
        originZ: R,
      });
  }),
  wn,
  Tn = n(() => {
    hn(), (wn = { ...fn, transform: Math.round });
  }),
  En,
  Dn = n(() => {
    hn(),
      z(),
      xn(),
      Cn(),
      Tn(),
      (En = {
        ...bn,
        ...Sn,
        zIndex: wn,
        size: R,
        fillOpacity: pn,
        strokeOpacity: pn,
        numOctaves: wn,
      });
  });
function On(e, t, n) {
  let r = ``,
    i = !0;
  for (let a = 0; a < An; a++) {
    const o = tn[a],
      s = e[o];
    if (s === void 0) continue;
    let c = !0;
    if (
      ((c = typeof s == `number` ? s === +!!o.startsWith(`scale`) : Number.parseFloat(s) === 0),
      !c || n)
    ) {
      const e = un(s, En[o]);
      if (!c) {
        i = !1;
        const t = kn[o] || o;
        r += `${t}(${e}) `;
      }
      n && (t[o] = e);
    }
  }
  return (r = r.trim()), n ? (r = n(t, i ? `` : r)) : i && (r = `none`), r;
}
var kn,
  An,
  jn = n(() => {
    dn(),
      Dn(),
      N(),
      (kn = {
        x: `translateX`,
        y: `translateY`,
        z: `translateZ`,
        transformPerspective: `perspective`,
      }),
      (An = tn.length);
  });
function Mn(e, t, n) {
  let { style: r, vars: i, transformOrigin: a } = e,
    o = !1,
    s = !1;
  for (const e in t) {
    const n = t[e];
    if (nn.has(e)) {
      o = !0;
      continue;
    } else if (an(e)) {
      i[e] = n;
      continue;
    } else {
      const t = un(n, En[e]);
      e.startsWith(`origin`) ? ((s = !0), (a[e] = t)) : (r[e] = t);
    }
  }
  if (
    (t.transform || (o || n ? (r.transform = On(t, e.transform, n)) : (r.transform &&= `none`)), s)
  ) {
    const { originX: e = `50%`, originY: t = `50%`, originZ: n = 0 } = a;
    r.transformOrigin = `${e} ${t} ${n}`;
  }
}
var Nn = n(() => {
  ln(), dn(), Dn(), jn(), N();
});
function Pn(e, t, n = 1, r = 0, i = !0) {
  e.pathLength = 1;
  const a = i ? Fn : In;
  e[a.offset] = R.transform(-r);
  const o = R.transform(t),
    s = R.transform(n);
  e[a.array] = `${o} ${s}`;
}
var Fn,
  In,
  Ln = n(() => {
    z(),
      (Fn = { offset: `stroke-dashoffset`, array: `stroke-dasharray` }),
      (In = { offset: `strokeDashoffset`, array: `strokeDasharray` });
  });
function Rn(e, t, n) {
  return typeof e == `string` ? e : R.transform(t + n * e);
}
function zn(e, t, n) {
  return `${Rn(t, e.x, e.width)} ${Rn(n, e.y, e.height)}`;
}
var Bn = n(() => {
  z();
});
function Vn(
  e,
  {
    attrX: t,
    attrY: n,
    attrScale: r,
    originX: i,
    originY: a,
    pathLength: o,
    pathSpacing: s = 1,
    pathOffset: c = 0,
    ...l
  },
  u,
  d,
) {
  if ((Mn(e, l, d), u)) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  (e.attrs = e.style), (e.style = {});
  const { attrs: f, style: p, dimensions: m } = e;
  f.transform && (m && (p.transform = f.transform), delete f.transform),
    m &&
      (i !== void 0 || a !== void 0 || p.transform) &&
      (p.transformOrigin = zn(m, i === void 0 ? 0.5 : i, a === void 0 ? 0.5 : a)),
    t !== void 0 && (f.x = t),
    n !== void 0 && (f.y = n),
    r !== void 0 && (f.scale = r),
    o !== void 0 && Pn(f, o, s, c, !1);
}
var Hn = n(() => {
    Nn(), Ln(), Bn();
  }),
  Un,
  Wn = n(() => {
    Un = () => ({ style: {}, transform: {}, transformOrigin: {}, vars: {} });
  }),
  Gn,
  Kn = n(() => {
    Wn(), (Gn = () => ({ ...Un(), attrs: {} }));
  }),
  qn,
  Jn = n(() => {
    qn = (e) => typeof e == `string` && e.toLowerCase() === `svg`;
  });
function Yn(e, { style: t, vars: n }, r, i) {
  Object.assign(e.style, t, i && i.getProjectionStyles(r));
  for (const t in n) e.style.setProperty(t, n[t]);
}
var Xn = n(() => {}),
  Zn,
  Qn = n(() => {
    Zn = new Set([
      `baseFrequency`,
      `diffuseConstant`,
      `kernelMatrix`,
      `kernelUnitLength`,
      `keySplines`,
      `keyTimes`,
      `limitingConeAngle`,
      `markerHeight`,
      `markerWidth`,
      `numOctaves`,
      `targetX`,
      `targetY`,
      `surfaceScale`,
      `specularConstant`,
      `specularExponent`,
      `stdDeviation`,
      `tableValues`,
      `viewBox`,
      `gradientTransform`,
      `pathLength`,
      `startOffset`,
      `textLength`,
      `lengthAdjust`,
    ]);
  });
function $n(e, t, n, r) {
  Yn(e, t, void 0, r);
  for (const n in t.attrs) e.setAttribute(Zn.has(n) ? n : mt(n), t.attrs[n]);
}
var er = n(() => {
  ht(), Xn(), Qn();
});
function tr(e) {
  Object.assign(nr, e);
}
var nr,
  rr = n(() => {
    nr = {};
  });
function ir(e, { layout: t, layoutId: n }) {
  return (
    nn.has(e) || e.startsWith(`origin`) || ((t || n !== void 0) && (!!nr[e] || e === `opacity`))
  );
}
var ar = n(() => {
  rr(), N();
});
function or(e, t, n) {
  const { style: r } = e,
    i = {};
  for (const a in r)
    (j(r[a]) || (t.style && j(t.style[a])) || ir(a, e) || n?.getValue(a)?.liveStyle !== void 0) &&
      (i[a] = r[a]);
  return i;
}
var sr = n(() => {
  ar(), M();
});
function cr(e, t, n) {
  const r = or(e, t, n);
  for (const n in e)
    if (j(e[n]) || j(t[n])) {
      const t = tn.indexOf(n) === -1 ? n : `attr` + n.charAt(0).toUpperCase() + n.substring(1);
      r[t] = e[n];
    }
  return r;
}
var lr = n(() => {
  M(), N(), sr();
});
function ur(e, t) {
  try {
    t.dimensions = typeof e.getBBox == `function` ? e.getBBox() : e.getBoundingClientRect();
  } catch {
    t.dimensions = { x: 0, y: 0, width: 0, height: 0 };
  }
}
var dr,
  fr,
  pr = n(() => {
    k(),
      en(),
      N(),
      Hn(),
      Kn(),
      Jn(),
      er(),
      lr(),
      (dr = [`x`, `y`, `width`, `height`, `cx`, `cy`, `r`]),
      (fr = {
        useVisualState: $t({
          scrapeMotionValuesFromProps: cr,
          createRenderState: Gn,
          onUpdate: ({ props: e, prevProps: t, current: n, renderState: r, latestValues: i }) => {
            if (!n) return;
            let a = !!e.drag;
            if (!a) {
              for (const e in i)
                if (nn.has(e)) {
                  a = !0;
                  break;
                }
            }
            if (!a) return;
            let o = !t;
            if (t)
              for (let n = 0; n < dr.length; n++) {
                const r = dr[n];
                e[r] !== t[r] && (o = !0);
              }
            o &&
              E.read(() => {
                ur(n, r),
                  E.render(() => {
                    Vn(r, i, qn(n.tagName), e.transformTemplate), $n(n, r);
                  });
              });
          },
        }),
      });
  }),
  mr,
  hr = n(() => {
    en(),
      sr(),
      Wn(),
      (mr = { useVisualState: $t({ scrapeMotionValuesFromProps: or, createRenderState: Un }) });
  });
function gr(e, t, n) {
  for (const r in t) !j(t[r]) && !ir(r, n) && (e[r] = t[r]);
}
function _r({ transformTemplate: e }, t) {
  return (0, br.useMemo)(() => {
    const n = Un();
    return Mn(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function vr(e, t) {
  const n = e.style || {},
    r = {};
  return gr(r, n, e), Object.assign(r, _r(e, t)), r;
}
function yr(e, t) {
  const n = {},
    r = vr(e, t);
  return (
    e.drag &&
      e.dragListener !== !1 &&
      ((n.draggable = !1),
      (r.userSelect = r.WebkitUserSelect = r.WebkitTouchCallout = `none`),
      (r.touchAction = e.drag === !0 ? `none` : `pan-${e.drag === `x` ? `y` : `x`}`)),
    e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0),
    (n.style = r),
    n
  );
}
var br,
  xr = n(() => {
    (br = t(i(), 1)), ar(), M(), Nn(), Wn();
  });
function Sr(e, t, n, r) {
  const i = (0, Cr.useMemo)(() => {
    const n = Gn();
    return Vn(n, t, qn(r), e.transformTemplate), { ...n.attrs, style: { ...n.style } };
  }, [t]);
  if (e.style) {
    const t = {};
    gr(t, e.style, e), (i.style = { ...t, ...i.style });
  }
  return i;
}
var Cr,
  wr = n(() => {
    (Cr = t(i(), 1)), xr(), Hn(), Kn(), Jn();
  });
function Tr(e = !1) {
  return (t, n, r, { latestValues: i }, a) => {
    const o = (Rt(t) ? Sr : yr)(n, i, a, t),
      s = Le(n, typeof t == `string`, e),
      c = t === Er.Fragment ? {} : { ...s, ...o, ref: r },
      { children: l } = n,
      u = (0, Er.useMemo)(() => (j(l) ? l.get() : l), [l]);
    return (0, Er.createElement)(t, { ...c, children: u });
  };
}
var Er,
  Dr = n(() => {
    (Er = t(i(), 1)), xr(), ze(), zt(), wr(), M();
  });
function Or(e, t) {
  return (n, { forwardMotionProps: r } = { forwardMotionProps: !1 }) =>
    kt({
      ...(Rt(n) ? fr : mr),
      preloadedFeatures: e,
      useRender: Tr(r),
      createVisualElement: t,
      Component: n,
    });
}
var kr = n(() => {
  Ft(), zt(), pr(), hr(), Dr();
});
function Ar(e, t) {
  if (!Array.isArray(t)) return !1;
  const n = t.length;
  if (n !== e.length) return !1;
  for (let r = 0; r < n; r++) if (t[r] !== e[r]) return !1;
  return !0;
}
var jr = n(() => {});
function Mr(e, t, n) {
  const r = e.getProps();
  return Vt(r, t, n === void 0 ? r.custom : n, e);
}
var Nr = n(() => {
    Ht();
  }),
  Pr,
  Fr = n(() => {
    T(), (Pr = ce(() => window.ScrollTimeline !== void 0));
  }),
  Ir,
  Lr = n(() => {
    Fr(),
      (Ir = class {
        constructor(e) {
          (this.stop = () => this.runAll(`stop`)), (this.animations = e.filter(Boolean));
        }
        get finished() {
          return Promise.all(this.animations.map((e) => (`finished` in e ? e.finished : e)));
        }
        getAll(e) {
          return this.animations[0][e];
        }
        setAll(e, t) {
          for (let n = 0; n < this.animations.length; n++) this.animations[n][e] = t;
        }
        attachTimeline(e, t) {
          const n = this.animations.map((n) => {
            if (Pr() && n.attachTimeline) return n.attachTimeline(e);
            if (typeof t == `function`) return t(n);
          });
          return () => {
            n.forEach((e, t) => {
              e && e(), this.animations[t].stop();
            });
          };
        }
        get time() {
          return this.getAll(`time`);
        }
        set time(e) {
          this.setAll(`time`, e);
        }
        get speed() {
          return this.getAll(`speed`);
        }
        set speed(e) {
          this.setAll(`speed`, e);
        }
        get startTime() {
          return this.getAll(`startTime`);
        }
        get duration() {
          let e = 0;
          for (let t = 0; t < this.animations.length; t++)
            e = Math.max(e, this.animations[t].duration);
          return e;
        }
        runAll(e) {
          this.animations.forEach((t) => t[e]());
        }
        flatten() {
          this.runAll(`flatten`);
        }
        play() {
          this.runAll(`play`);
        }
        pause() {
          this.runAll(`pause`);
        }
        cancel() {
          this.runAll(`cancel`);
        }
        complete() {
          this.runAll(`complete`);
        }
      });
  }),
  Rr,
  zr = n(() => {
    Lr(),
      (Rr = class extends Ir {
        then(e, t) {
          return Promise.all(this.animations).then(e).catch(t);
        }
      });
  });
function Br(e, t) {
  return e ? e[t] || e.default || e : void 0;
}
var Vr = n(() => {});
function Hr(e) {
  let t = 0,
    n = e.next(t);
  while (!n.done && t < 2e4) (t += 50), (n = e.next(t));
  return t >= 2e4 ? 1 / 0 : t;
}
var Ur,
  Wr = n(() => {
    Ur = 2e4;
  });
function Gr(e) {
  return typeof e == `function`;
}
var Kr = n(() => {});
function qr(e, t) {
  (e.timeline = t), (e.onfinish = null);
}
var Jr = n(() => {}),
  Yr,
  Xr = n(() => {
    Yr = (e) => Array.isArray(e) && typeof e[0] == `number`;
  }),
  Zr,
  Qr = n(() => {
    Zr = { linearEasing: void 0 };
  });
function $r(e, t) {
  const n = ce(e);
  return () => Zr[t] ?? n();
}
var ei = n(() => {
    T(), Qr();
  }),
  ti,
  ni = n(() => {
    ei(),
      (ti = $r(() => {
        try {
          document.createElement(`div`).animate({ opacity: 0 }, { easing: `linear(0, 1)` });
        } catch {
          return !1;
        }
        return !0;
      }, `linearEasing`));
  }),
  ri,
  ii = n(() => {
    T(),
      (ri = (e, t, n = 10) => {
        let r = ``,
          i = Math.max(Math.round(t / n), 2);
        for (let t = 0; t < i; t++) r += e(ue(0, i - 1, t)) + `, `;
        return `linear(${r.substring(0, r.length - 2)})`;
      });
  });
function ai(e) {
  return !!(
    (typeof e == `function` && ti()) ||
    !e ||
    (typeof e == `string` && (e in ci || ti())) ||
    Yr(e) ||
    (Array.isArray(e) && e.every(ai))
  );
}
function oi(e, t) {
  if (e)
    return typeof e == `function` && ti()
      ? ri(e, t)
      : Yr(e)
        ? si(e)
        : Array.isArray(e)
          ? e.map((e) => oi(e, t) || ci.easeOut)
          : ci[e];
}
var si,
  ci,
  li = n(() => {
    Xr(),
      ni(),
      ii(),
      (si = ([e, t, n, r]) => `cubic-bezier(${e}, ${t}, ${n}, ${r})`),
      (ci = {
        linear: `linear`,
        ease: `ease`,
        easeIn: `ease-in`,
        easeOut: `ease-out`,
        easeInOut: `ease-in-out`,
        circIn: si([0, 0.65, 0.55, 1]),
        circOut: si([0.55, 0, 1, 0.45]),
        backIn: si([0.31, 0.01, 0.66, -0.59]),
        backOut: si([0.33, 1.53, 0.69, 0.99]),
      });
  });
function ui() {
  return B.x || B.y;
}
var B,
  di = n(() => {
    B = { x: !1, y: !1 };
  });
function fi(e, t, n) {
  if (e instanceof Element) return [e];
  if (typeof e == `string`) {
    let r = document;
    t && (r = t.current);
    const i = n?.[e] ?? r.querySelectorAll(e);
    return i ? Array.from(i) : [];
  }
  return Array.from(e);
}
var pi = n(() => {});
function mi(e, t) {
  const n = fi(e),
    r = new AbortController();
  return [n, { passive: !0, ...t, signal: r.signal }, () => r.abort()];
}
var hi = n(() => {
  pi();
});
function gi(e) {
  return (t) => {
    t.pointerType === `touch` || ui() || e(t);
  };
}
function _i(e, t, n = {}) {
  const [r, i, a] = mi(e, n),
    o = gi((e) => {
      const { target: n } = e,
        r = t(e);
      if (typeof r != `function` || !n) return;
      const a = gi((e) => {
        r(e), n.removeEventListener(`pointerleave`, a);
      });
      n.addEventListener(`pointerleave`, a, i);
    });
  return (
    r.forEach((e) => {
      e.addEventListener(`pointerenter`, o, i);
    }),
    a
  );
}
var vi = n(() => {
    di(), hi();
  }),
  yi,
  bi = n(() => {
    yi = (e, t) => (t ? (e === t ? !0 : yi(e, t.parentElement)) : !1);
  }),
  xi,
  Si = n(() => {
    xi = (e) =>
      e.pointerType === `mouse` ? typeof e.button != `number` || e.button <= 0 : e.isPrimary !== !1;
  });
function Ci(e) {
  return wi.has(e.tagName) || e.tabIndex !== -1;
}
var wi,
  Ti = n(() => {
    wi = new Set([`BUTTON`, `INPUT`, `SELECT`, `TEXTAREA`, `A`]);
  }),
  Ei,
  Di = n(() => {
    Ei = new WeakSet();
  });
function Oi(e) {
  return (t) => {
    t.key === `Enter` && e(t);
  };
}
function ki(e, t) {
  e.dispatchEvent(new PointerEvent(`pointer` + t, { isPrimary: !0, bubbles: !0 }));
}
var Ai,
  ji = n(() => {
    Di(),
      (Ai = (e, t) => {
        const n = e.currentTarget;
        if (!n) return;
        const r = Oi(() => {
          if (Ei.has(n)) return;
          ki(n, `down`);
          const e = Oi(() => {
            ki(n, `up`);
          });
          n.addEventListener(`keyup`, e, t), n.addEventListener(`blur`, () => ki(n, `cancel`), t);
        });
        n.addEventListener(`keydown`, r, t),
          n.addEventListener(`blur`, () => n.removeEventListener(`keydown`, r), t);
      });
  });
function Mi(e) {
  return xi(e) && !ui();
}
function Ni(e, t, n = {}) {
  const [r, i, a] = mi(e, n),
    o = (e) => {
      const r = e.currentTarget;
      if (!Mi(e) || Ei.has(r)) return;
      Ei.add(r);
      const a = t(e),
        o = (e, t) => {
          window.removeEventListener(`pointerup`, s),
            window.removeEventListener(`pointercancel`, c),
            !(!Mi(e) || !Ei.has(r)) &&
              (Ei.delete(r), typeof a == `function` && a(e, { success: t }));
        },
        s = (e) => {
          o(e, n.useGlobalTarget || yi(r, e.target));
        },
        c = (e) => {
          o(e, !1);
        };
      window.addEventListener(`pointerup`, s, i), window.addEventListener(`pointercancel`, c, i);
    };
  return (
    r.forEach((e) => {
      !Ci(e) && e.getAttribute(`tabindex`) === null && (e.tabIndex = 0),
        (n.useGlobalTarget ? window : e).addEventListener(`pointerdown`, o, i),
        e.addEventListener(`focus`, (e) => Ai(e, i), i);
    }),
    a
  );
}
var Pi = n(() => {
    di(), bi(), Si(), hi(), Ti(), ji(), Di();
  }),
  Fi = n(() => {
    Lr();
  }),
  Ii = n(() => {
    Fi();
  });
function Li(e) {
  return e === `x` || e === `y`
    ? B[e]
      ? null
      : ((B[e] = !0),
        () => {
          B[e] = !1;
        })
    : B.x || B.y
      ? null
      : ((B.x = B.y = !0),
        () => {
          B.x = B.y = !1;
        });
}
var Ri = n(() => {
    di();
  }),
  V = n(() => {
    zr(),
      Vr(),
      Wr(),
      T(),
      Kr(),
      Jr(),
      li(),
      ii(),
      vi(),
      Pi(),
      Xr(),
      pi(),
      Qr(),
      ni(),
      Fr(),
      Ii(),
      di(),
      Ri(),
      bi(),
      Si();
  }),
  zi,
  Bi = n(() => {
    N(), (zi = new Set([`width`, `height`, `top`, `left`, `right`, `bottom`, ...tn]));
  });
function Vi() {
  Hi = void 0;
}
var Hi,
  H,
  Ui = n(() => {
    me(),
      k(),
      (H = {
        now: () => (
          Hi === void 0 &&
            H.set(O.isProcessing || pe.useManualTiming ? O.timestamp : performance.now()),
          Hi
        ),
        set: (e) => {
          (Hi = e), queueMicrotask(Vi);
        },
      });
  });
function Wi(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Gi(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
var Ki = n(() => {}),
  qi,
  Ji = n(() => {
    Ki(),
      (qi = class {
        constructor() {
          this.subscriptions = [];
        }
        add(e) {
          return Wi(this.subscriptions, e), () => Gi(this.subscriptions, e);
        }
        notify(e, t, n) {
          const r = this.subscriptions.length;
          if (r)
            if (r === 1) this.subscriptions[0](e, t, n);
            else
              for (let i = 0; i < r; i++) {
                const r = this.subscriptions[i];
                r && r(e, t, n);
              }
        }
        getSize() {
          return this.subscriptions.length;
        }
        clear() {
          this.subscriptions.length = 0;
        }
      });
  });
function Yi(e, t) {
  return t ? (1e3 / t) * e : 0;
}
var Xi = n(() => {});
function Zi(e, t) {
  return new ta(e, t);
}
var Qi,
  $i,
  ea,
  ta,
  na = n(() => {
    Ui(),
      Ji(),
      Xi(),
      k(),
      (Qi = 30),
      ($i = (e) => !isNaN(Number.parseFloat(e))),
      (ea = { current: void 0 }),
      (ta = class {
        constructor(e, t = {}) {
          (this.version = `11.18.2`),
            (this.canTrackVelocity = null),
            (this.events = {}),
            (this.updateAndNotify = (e, t = !0) => {
              const n = H.now();
              this.updatedAt !== n && this.setPrevFrameValue(),
                (this.prev = this.current),
                this.setCurrent(e),
                this.current !== this.prev &&
                  this.events.change &&
                  this.events.change.notify(this.current),
                t && this.events.renderRequest && this.events.renderRequest.notify(this.current);
            }),
            (this.hasAnimated = !1),
            this.setCurrent(e),
            (this.owner = t.owner);
        }
        setCurrent(e) {
          (this.current = e),
            (this.updatedAt = H.now()),
            this.canTrackVelocity === null &&
              e !== void 0 &&
              (this.canTrackVelocity = $i(this.current));
        }
        setPrevFrameValue(e = this.current) {
          (this.prevFrameValue = e), (this.prevUpdatedAt = this.updatedAt);
        }
        onChange(e) {
          return this.on(`change`, e);
        }
        on(e, t) {
          this.events[e] || (this.events[e] = new qi());
          const n = this.events[e].add(t);
          return e === `change`
            ? () => {
                n(),
                  E.read(() => {
                    this.events.change.getSize() || this.stop();
                  });
              }
            : n;
        }
        clearListeners() {
          for (const e in this.events) this.events[e].clear();
        }
        attach(e, t) {
          (this.passiveEffect = e), (this.stopPassiveEffect = t);
        }
        set(e, t = !0) {
          !t || !this.passiveEffect
            ? this.updateAndNotify(e, t)
            : this.passiveEffect(e, this.updateAndNotify);
        }
        setWithVelocity(e, t, n) {
          this.set(t),
            (this.prev = void 0),
            (this.prevFrameValue = e),
            (this.prevUpdatedAt = this.updatedAt - n);
        }
        jump(e, t = !0) {
          this.updateAndNotify(e),
            (this.prev = e),
            (this.prevUpdatedAt = this.prevFrameValue = void 0),
            t && this.stop(),
            this.stopPassiveEffect && this.stopPassiveEffect();
        }
        get() {
          return ea.current && ea.current.push(this), this.current;
        }
        getPrevious() {
          return this.prev;
        }
        getVelocity() {
          const e = H.now();
          if (!this.canTrackVelocity || this.prevFrameValue === void 0 || e - this.updatedAt > Qi)
            return 0;
          const t = Math.min(this.updatedAt - this.prevUpdatedAt, Qi);
          return Yi(Number.parseFloat(this.current) - Number.parseFloat(this.prevFrameValue), t);
        }
        start(e) {
          return (
            this.stop(),
            new Promise((t) => {
              (this.hasAnimated = !0),
                (this.animation = e(t)),
                this.events.animationStart && this.events.animationStart.notify();
            }).then(() => {
              this.events.animationComplete && this.events.animationComplete.notify(),
                this.clearAnimation();
            })
          );
        }
        stop() {
          this.animation &&
            (this.animation.stop(),
            this.events.animationCancel && this.events.animationCancel.notify()),
            this.clearAnimation();
        }
        isAnimating() {
          return !!this.animation;
        }
        clearAnimation() {
          delete this.animation;
        }
        destroy() {
          this.clearListeners(), this.stop(), this.stopPassiveEffect && this.stopPassiveEffect();
        }
      });
  });
function ra(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Zi(n));
}
function ia(e, t) {
  let { transitionEnd: n = {}, transition: r = {}, ...i } = Mr(e, t) || {};
  i = { ...i, ...n };
  for (const t in i) ra(e, t, Kt(i[t]));
}
var aa = n(() => {
  qt(), na(), Nr();
});
function oa(e) {
  return !!(j(e) && e.add);
}
var sa = n(() => {
  M();
});
function ca(e, t) {
  const n = e.getValue(`willChange`);
  if (oa(n)) return n.add(t);
}
var la = n(() => {
  sa();
});
function ua(e) {
  return e.props[_t];
}
var da = n(() => {
    vt();
  }),
  fa,
  pa = n(() => {
    fa = { current: !1 };
  });
function ma(e, t, n, r, i) {
  let a,
    o,
    s = 0;
  do (o = t + (n - t) / 2), (a = ga(o, r, i) - e), a > 0 ? (n = o) : (t = o);
  while (Math.abs(a) > _a && ++s < va);
  return o;
}
function ha(e, t, n, r) {
  if (e === t && n === r) return S;
  const i = (t) => ma(t, 0, 1, e, n);
  return (e) => (e === 0 || e === 1 ? e : ga(i(e), t, r));
}
var ga,
  _a,
  va,
  ya = n(() => {
    T(),
      (ga = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e),
      (_a = 1e-7),
      (va = 12);
  }),
  ba,
  xa = n(() => {
    ba = (e) => (t) => (t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2);
  }),
  Sa,
  Ca = n(() => {
    Sa = (e) => (t) => 1 - e(1 - t);
  }),
  wa,
  Ta,
  Ea,
  Da = n(() => {
    ya(), xa(), Ca(), (wa = ha(0.33, 1.53, 0.69, 0.99)), (Ta = Sa(wa)), (Ea = ba(Ta));
  }),
  Oa,
  ka = n(() => {
    Da(), (Oa = (e) => ((e *= 2) < 1 ? 0.5 * Ta(e) : 0.5 * (2 - 2 ** (-10 * (e - 1)))));
  }),
  Aa,
  ja,
  Ma,
  Na = n(() => {
    xa(), Ca(), (Aa = (e) => 1 - Math.sin(Math.acos(e))), (ja = Sa(Aa)), (Ma = ba(Aa));
  }),
  Pa,
  Fa = n(() => {
    Pa = (e) => /^0[^.\s]+$/u.test(e);
  });
function Ia(e) {
  return typeof e == `number` ? e === 0 : e === null ? !0 : e === `none` || e === `0` || Pa(e);
}
var La = n(() => {
    Fa();
  }),
  Ra,
  za = n(() => {
    Ra = (e) => Math.round(e * 1e5) / 1e5;
  }),
  Ba,
  Va = n(() => {
    Ba = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
  });
function Ha(e) {
  return e == null;
}
var Ua = n(() => {}),
  Wa,
  Ga = n(() => {
    Wa =
      /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu;
  }),
  Ka,
  qa,
  Ja = n(() => {
    Va(),
      Ua(),
      Ga(),
      (Ka = (e, t) => (n) =>
        !!(
          (typeof n == `string` && Wa.test(n) && n.startsWith(e)) ||
          (t && !Ha(n) && Object.prototype.hasOwnProperty.call(n, t))
        )),
      (qa = (e, t, n) => (r) => {
        if (typeof r != `string`) return r;
        const [i, a, o, s] = r.match(Ba);
        return {
          [e]: Number.parseFloat(i),
          [t]: Number.parseFloat(a),
          [n]: Number.parseFloat(o),
          alpha: s === void 0 ? 1 : Number.parseFloat(s),
        };
      });
  }),
  Ya,
  Xa,
  Za,
  Qa = n(() => {
    F(),
      hn(),
      za(),
      Ja(),
      (Ya = (e) => P(0, 255, e)),
      (Xa = { ...fn, transform: (e) => Math.round(Ya(e)) }),
      (Za = {
        test: Ka(`rgb`, `red`),
        parse: qa(`red`, `green`, `blue`),
        transform: ({ red: e, green: t, blue: n, alpha: r = 1 }) =>
          `rgba(` +
          Xa.transform(e) +
          `, ` +
          Xa.transform(t) +
          `, ` +
          Xa.transform(n) +
          `, ` +
          Ra(pn.transform(r)) +
          `)`,
      });
  });
function $a(e) {
  let t = ``,
    n = ``,
    r = ``,
    i = ``;
  return (
    e.length > 5
      ? ((t = e.substring(1, 3)),
        (n = e.substring(3, 5)),
        (r = e.substring(5, 7)),
        (i = e.substring(7, 9)))
      : ((t = e.substring(1, 2)),
        (n = e.substring(2, 3)),
        (r = e.substring(3, 4)),
        (i = e.substring(4, 5)),
        (t += t),
        (n += n),
        (r += r),
        (i += i)),
    {
      red: Number.parseInt(t, 16),
      green: Number.parseInt(n, 16),
      blue: Number.parseInt(r, 16),
      alpha: i ? Number.parseInt(i, 16) / 255 : 1,
    }
  );
}
var eo,
  to = n(() => {
    Qa(), Ja(), (eo = { test: Ka(`#`), parse: $a, transform: Za.transform });
  }),
  no,
  ro = n(() => {
    hn(),
      z(),
      za(),
      Ja(),
      (no = {
        test: Ka(`hsl`, `hue`),
        parse: qa(`hue`, `saturation`, `lightness`),
        transform: ({ hue: e, saturation: t, lightness: n, alpha: r = 1 }) =>
          `hsla(` +
          Math.round(e) +
          `, ` +
          L.transform(Ra(t)) +
          `, ` +
          L.transform(Ra(n)) +
          `, ` +
          Ra(pn.transform(r)) +
          `)`,
      });
  }),
  U,
  io = n(() => {
    to(),
      ro(),
      Qa(),
      (U = {
        test: (e) => Za.test(e) || eo.test(e) || no.test(e),
        parse: (e) => (Za.test(e) ? Za.parse(e) : no.test(e) ? no.parse(e) : eo.parse(e)),
        transform: (e) =>
          typeof e == `string` ? e : e.hasOwnProperty(`red`) ? Za.transform(e) : no.transform(e),
      });
  }),
  ao,
  oo = n(() => {
    ao =
      /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
  });
function so(e) {
  return (
    isNaN(e) && typeof e == `string` && (e.match(Ba)?.length || 0) + (e.match(ao)?.length || 0) > 0
  );
}
function co(e) {
  let t = e.toString(),
    n = [],
    r = { color: [], number: [], var: [] },
    i = [],
    a = 0;
  return {
    values: n,
    split: t
      .replace(
        vo,
        (e) => (
          U.test(e)
            ? (r.color.push(a), i.push(mo), n.push(U.parse(e)))
            : e.startsWith(go)
              ? (r.var.push(a), i.push(ho), n.push(e))
              : (r.number.push(a), i.push(po), n.push(Number.parseFloat(e))),
          ++a,
          _o
        ),
      )
      .split(_o),
    indexes: r,
    types: i,
  };
}
function lo(e) {
  return co(e).values;
}
function uo(e) {
  const { split: t, types: n } = co(e),
    r = t.length;
  return (e) => {
    let i = ``;
    for (let a = 0; a < r; a++)
      if (((i += t[a]), e[a] !== void 0)) {
        const t = n[a];
        t === po ? (i += Ra(e[a])) : t === mo ? (i += U.transform(e[a])) : (i += e[a]);
      }
    return i;
  };
}
function fo(e) {
  const t = lo(e);
  return uo(e)(t.map(yo));
}
var po,
  mo,
  ho,
  go,
  _o,
  vo,
  yo,
  W,
  G = n(() => {
    io(),
      oo(),
      Va(),
      za(),
      (po = `number`),
      (mo = `color`),
      (ho = `var`),
      (go = `var(`),
      (_o = '${}'),
      (vo =
        /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu),
      (yo = (e) => (typeof e == `number` ? 0 : e)),
      (W = { test: so, parse: lo, createTransformer: uo, getAnimatableNone: fo });
  });
function bo(e) {
  const [t, n] = e.slice(0, -1).split(`(`);
  if (t === `drop-shadow`) return e;
  const [r] = n.match(Ba) || [];
  if (!r) return e;
  let i = n.replace(r, ``),
    a = +!!xo.has(t);
  return r !== n && (a *= 100), t + `(` + a + i + `)`;
}
var xo,
  So,
  Co,
  wo = n(() => {
    G(),
      Va(),
      (xo = new Set([`brightness`, `contrast`, `saturate`, `opacity`])),
      (So = /\b([a-z-]*)\(.*?\)/gu),
      (Co = {
        ...W,
        getAnimatableNone: (e) => {
          const t = e.match(So);
          return t ? t.map(bo).join(` `) : e;
        },
      });
  }),
  To,
  Eo,
  Do = n(() => {
    io(),
      wo(),
      Dn(),
      (To = {
        ...En,
        color: U,
        backgroundColor: U,
        outlineColor: U,
        fill: U,
        stroke: U,
        borderColor: U,
        borderTopColor: U,
        borderRightColor: U,
        borderBottomColor: U,
        borderLeftColor: U,
        filter: Co,
        WebkitFilter: Co,
      }),
      (Eo = (e) => To[e]);
  });
function Oo(e, t) {
  let n = Eo(e);
  return n !== Co && (n = W), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
var ko = n(() => {
  G(), wo(), Do();
});
function Ao(e, t, n) {
  let r = 0,
    i;
  while (r < e.length && !i) {
    const t = e[r];
    typeof t == `string` && !jo.has(t) && co(t).values.length && (i = e[r]), r++;
  }
  if (i && n) for (const r of t) e[r] = Oo(n, i);
}
var jo,
  Mo = n(() => {
    G(), ko(), (jo = new Set([`auto`, `none`, `0`]));
  });
function No(e) {
  const t = [];
  return (
    Ro.forEach((n) => {
      const r = e.getValue(n);
      r !== void 0 && (t.push([n, r.get()]), r.set(+!!n.startsWith(`scale`)));
    }),
    t
  );
}
var Po,
  Fo,
  Io,
  Lo,
  Ro,
  zo,
  Bo = n(() => {
    hn(),
      z(),
      N(),
      (Po = (e) => e === fn || e === R),
      (Fo = (e, t) => Number.parseFloat(e.split(`, `)[t])),
      (Io =
        (e, t) =>
        (n, { transform: r }) => {
          if (r === `none` || !r) return 0;
          const i = r.match(/^matrix3d\((.+)\)$/u);
          if (i) return Fo(i[1], t);
          {
            const t = r.match(/^matrix\((.+)\)$/u);
            return t ? Fo(t[1], e) : 0;
          }
        }),
      (Lo = new Set([`x`, `y`, `z`])),
      (Ro = tn.filter((e) => !Lo.has(e))),
      (zo = {
        width: ({ x: e }, { paddingLeft: t = `0`, paddingRight: n = `0` }) =>
          e.max - e.min - Number.parseFloat(t) - Number.parseFloat(n),
        height: ({ y: e }, { paddingTop: t = `0`, paddingBottom: n = `0` }) =>
          e.max - e.min - Number.parseFloat(t) - Number.parseFloat(n),
        top: (e, { top: t }) => Number.parseFloat(t),
        left: (e, { left: t }) => Number.parseFloat(t),
        bottom: ({ y: e }, { top: t }) => Number.parseFloat(t) + (e.max - e.min),
        right: ({ x: e }, { left: t }) => Number.parseFloat(t) + (e.max - e.min),
        x: Io(4, 13),
        y: Io(5, 14),
      }),
      (zo.translateX = zo.x),
      (zo.translateY = zo.y);
  });
function Vo() {
  if (Ko) {
    const e = Array.from(Wo).filter((e) => e.needsMeasurement),
      t = new Set(e.map((e) => e.element)),
      n = new Map();
    t.forEach((e) => {
      const t = No(e);
      t.length && (n.set(e, t), e.render());
    }),
      e.forEach((e) => e.measureInitialState()),
      t.forEach((e) => {
        e.render();
        const t = n.get(e);
        t &&
          t.forEach(([t, n]) => {
            var r;
            (r = e.getValue(t)) == null || r.set(n);
          });
      }),
      e.forEach((e) => e.measureEndState()),
      e.forEach((e) => {
        e.suspendedScrollY !== void 0 && window.scrollTo(0, e.suspendedScrollY);
      });
  }
  (Ko = !1), (Go = !1), Wo.forEach((e) => e.complete()), Wo.clear();
}
function Ho() {
  Wo.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ko = !0);
  });
}
function Uo() {
  Ho(), Vo();
}
var Wo,
  Go,
  Ko,
  qo,
  Jo = n(() => {
    Bo(),
      k(),
      (Wo = new Set()),
      (Go = !1),
      (Ko = !1),
      (qo = class {
        constructor(e, t, n, r, i, a = !1) {
          (this.isComplete = !1),
            (this.isAsync = !1),
            (this.needsMeasurement = !1),
            (this.isScheduled = !1),
            (this.unresolvedKeyframes = [...e]),
            (this.onComplete = t),
            (this.name = n),
            (this.motionValue = r),
            (this.element = i),
            (this.isAsync = a);
        }
        scheduleResolve() {
          (this.isScheduled = !0),
            this.isAsync
              ? (Wo.add(this), Go || ((Go = !0), E.read(Ho), E.resolveKeyframes(Vo)))
              : (this.readKeyframes(), this.complete());
        }
        readKeyframes() {
          const { unresolvedKeyframes: e, name: t, element: n, motionValue: r } = this;
          for (let i = 0; i < e.length; i++)
            if (e[i] === null)
              if (i === 0) {
                const i = r?.get(),
                  a = e[e.length - 1];
                if (i !== void 0) e[0] = i;
                else if (n && t) {
                  const r = n.readValue(t, a);
                  r != null && (e[0] = r);
                }
                e[0] === void 0 && (e[0] = a), r && i === void 0 && r.set(e[0]);
              } else e[i] = e[i - 1];
        }
        setFinalKeyframe() {}
        measureInitialState() {}
        renderEndStyles() {}
        measureEndState() {}
        complete() {
          (this.isComplete = !0),
            this.onComplete(this.unresolvedKeyframes, this.finalKeyframe),
            Wo.delete(this);
        }
        cancel() {
          this.isComplete || ((this.isScheduled = !1), Wo.delete(this));
        }
        resume() {
          this.isComplete || this.scheduleResolve();
        }
      });
  }),
  Yo,
  Xo = n(() => {
    Yo = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e);
  });
function Zo(e) {
  const t = $o.exec(e);
  if (!t) return [,];
  const [, n, r, i] = t;
  return [`--${n ?? r}`, i];
}
function Qo(e, t, n = 1) {
  oe(
    n <= es,
    `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`,
  );
  const [r, i] = Zo(e);
  if (!r) return;
  const a = window.getComputedStyle(t).getPropertyValue(r);
  if (a) {
    const e = a.trim();
    return Yo(e) ? Number.parseFloat(e) : e;
  }
  return sn(i) ? Qo(i, t, n + 1) : i;
}
var $o,
  es,
  ts = n(() => {
    T(), Xo(), ln(), ($o = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u), (es = 4);
  }),
  ns,
  rs = n(() => {
    ns = (e) => (t) => t.test(e);
  }),
  is,
  as = n(() => {
    is = { test: (e) => e === `auto`, parse: (e) => e };
  }),
  os,
  ss,
  cs = n(() => {
    hn(), z(), rs(), as(), (os = [fn, R, L, I, vn, _n, is]), (ss = (e) => os.find(ns(e)));
  }),
  ls,
  us = n(() => {
    La(),
      Bi(),
      Mo(),
      Jo(),
      ts(),
      ln(),
      Bo(),
      cs(),
      (ls = class extends qo {
        constructor(e, t, n, r, i) {
          super(e, t, n, r, i, !0);
        }
        readKeyframes() {
          const { unresolvedKeyframes: e, element: t, name: n } = this;
          if (!t || !t.current) return;
          super.readKeyframes();
          for (let n = 0; n < e.length; n++) {
            let r = e[n];
            if (typeof r == `string` && ((r = r.trim()), sn(r))) {
              const i = Qo(r, t.current);
              i !== void 0 && (e[n] = i), n === e.length - 1 && (this.finalKeyframe = r);
            }
          }
          if ((this.resolveNoneKeyframes(), !zi.has(n) || e.length !== 2)) return;
          const [r, i] = e,
            a = ss(r),
            o = ss(i);
          if (a !== o)
            if (Po(a) && Po(o))
              for (let t = 0; t < e.length; t++) {
                const n = e[t];
                typeof n == `string` && (e[t] = Number.parseFloat(n));
              }
            else this.needsMeasurement = !0;
        }
        resolveNoneKeyframes() {
          const { unresolvedKeyframes: e, name: t } = this,
            n = [];
          for (let t = 0; t < e.length; t++) Ia(e[t]) && n.push(t);
          n.length && Ao(e, n, t);
        }
        measureInitialState() {
          const { element: e, unresolvedKeyframes: t, name: n } = this;
          if (!e || !e.current) return;
          n === `height` && (this.suspendedScrollY = window.pageYOffset),
            (this.measuredOrigin = zo[n](
              e.measureViewportBox(),
              window.getComputedStyle(e.current),
            )),
            (t[0] = this.measuredOrigin);
          const r = t[t.length - 1];
          r !== void 0 && e.getValue(n, r).jump(r, !1);
        }
        measureEndState() {
          const { element: e, name: t, unresolvedKeyframes: n } = this;
          if (!e || !e.current) return;
          const r = e.getValue(t);
          r && r.jump(this.measuredOrigin, !1);
          const i = n.length - 1,
            a = n[i];
          (n[i] = zo[t](e.measureViewportBox(), window.getComputedStyle(e.current))),
            a !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = a),
            this.removedTransforms?.length &&
              this.removedTransforms.forEach(([t, n]) => {
                e.getValue(t).set(n);
              }),
            this.resolveNoneKeyframes();
        }
      });
  }),
  ds,
  fs = n(() => {
    G(),
      (ds = (e, t) =>
        t === `zIndex`
          ? !1
          : !!(
              typeof e == `number` ||
              Array.isArray(e) ||
              (typeof e == `string` && (W.test(e) || e === `0`) && !e.startsWith(`url(`))
            ));
  });
function ps(e) {
  const t = e[0];
  if (e.length === 1) return !0;
  for (let n = 0; n < e.length; n++) if (e[n] !== t) return !0;
}
function ms(e, t, n, r) {
  const i = e[0];
  if (i === null) return !1;
  if (t === `display` || t === `visibility`) return !0;
  const a = e[e.length - 1],
    o = ds(i, t),
    s = ds(a, t);
  return (
    ae(
      o === s,
      `You are trying to animate ${t} from "${i}" to "${a}". ${i} is not an animatable value - to enable this animation set ${i} to a value animatable to ${a} via the \`style\` property.`,
    ),
    !o || !s ? !1 : ps(e) || ((n === `spring` || Gr(n)) && r)
  );
}
var hs = n(() => {
  V(), T(), fs();
});
function gs(e, { repeat: t, repeatType: n = `loop` }, r) {
  const i = e.filter(_s),
    a = t && n !== `loop` && t % 2 == 1 ? 0 : i.length - 1;
  return !a || r === void 0 ? i[a] : r;
}
var _s,
  vs = n(() => {
    _s = (e) => e !== null;
  }),
  ys,
  bs,
  xs = n(() => {
    Ui(),
      Jo(),
      pa(),
      hs(),
      vs(),
      (ys = 40),
      (bs = class {
        constructor({
          autoplay: e = !0,
          delay: t = 0,
          type: n = `keyframes`,
          repeat: r = 0,
          repeatDelay: i = 0,
          repeatType: a = `loop`,
          ...o
        }) {
          (this.isStopped = !1),
            (this.hasAttemptedResolve = !1),
            (this.createdAt = H.now()),
            (this.options = {
              autoplay: e,
              delay: t,
              type: n,
              repeat: r,
              repeatDelay: i,
              repeatType: a,
              ...o,
            }),
            this.updateFinishedPromise();
        }
        calcStartTime() {
          return this.resolvedAt && this.resolvedAt - this.createdAt > ys
            ? this.resolvedAt
            : this.createdAt;
        }
        get resolved() {
          return !this._resolved && !this.hasAttemptedResolve && Uo(), this._resolved;
        }
        onKeyframesResolved(e, t) {
          (this.resolvedAt = H.now()), (this.hasAttemptedResolve = !0);
          const {
            name: n,
            type: r,
            velocity: i,
            delay: a,
            onComplete: o,
            onUpdate: s,
            isGenerator: c,
          } = this.options;
          if (!c && !ms(e, n, r, i))
            if (fa.current || !a) {
              s && s(gs(e, this.options, t)), o && o(), this.resolveFinishedPromise();
              return;
            } else this.options.duration = 0;
          const l = this.initPlayback(e, t);
          l !== !1 &&
            ((this._resolved = { keyframes: e, finalKeyframe: t, ...l }), this.onPostResolved());
        }
        onPostResolved() {}
        then(e, t) {
          return this.currentFinishedPromise.then(e, t);
        }
        flatten() {
          (this.options.type = `keyframes`), (this.options.ease = `linear`);
        }
        updateFinishedPromise() {
          this.currentFinishedPromise = new Promise((e) => {
            this.resolveFinishedPromise = e;
          });
        }
      });
  }),
  K,
  q = n(() => {
    K = (e, t, n) => e + (t - e) * n;
  });
function Ss(e, t, n) {
  return (
    n < 0 && (n += 1),
    n > 1 && --n,
    n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e
  );
}
function Cs({ hue: e, saturation: t, lightness: n, alpha: r }) {
  (e /= 360), (t /= 100), (n /= 100);
  let i = 0,
    a = 0,
    o = 0;
  if (!t) i = a = o = n;
  else {
    const r = n < 0.5 ? n * (1 + t) : n + t - n * t,
      s = 2 * n - r;
    (i = Ss(s, r, e + 1 / 3)), (a = Ss(s, r, e)), (o = Ss(s, r, e - 1 / 3));
  }
  return {
    red: Math.round(i * 255),
    green: Math.round(a * 255),
    blue: Math.round(o * 255),
    alpha: r,
  };
}
var ws = n(() => {});
function Ts(e, t) {
  return (n) => (n > 0 ? t : e);
}
var Es = n(() => {});
function Ds(e) {
  const t = As(e);
  if ((ae(!!t, `'${e}' is not an animatable color. Use the equivalent color code instead.`), !t))
    return !1;
  let n = t.parse(e);
  return t === no && (n = Cs(n)), n;
}
var Os,
  ks,
  As,
  js,
  Ms = n(() => {
    q(),
      T(),
      ws(),
      to(),
      Qa(),
      ro(),
      Es(),
      (Os = (e, t, n) => {
        const r = e * e,
          i = n * (t * t - r) + r;
        return i < 0 ? 0 : Math.sqrt(i);
      }),
      (ks = [eo, Za, no]),
      (As = (e) => ks.find((t) => t.test(e))),
      (js = (e, t) => {
        const n = Ds(e),
          r = Ds(t);
        if (!n || !r) return Ts(e, t);
        const i = { ...n };
        return (e) => (
          (i.red = Os(n.red, r.red, e)),
          (i.green = Os(n.green, r.green, e)),
          (i.blue = Os(n.blue, r.blue, e)),
          (i.alpha = K(n.alpha, r.alpha, e)),
          Za.transform(i)
        );
      });
  }),
  Ns,
  Ps,
  Fs = n(() => {
    (Ns = (e, t) => (n) => t(e(n))), (Ps = (...e) => e.reduce(Ns));
  });
function Is(e, t) {
  return Ls.has(e) ? (n) => (n <= 0 ? e : t) : (n) => (n >= 1 ? t : e);
}
var Ls,
  Rs = n(() => {
    Ls = new Set([`none`, `hidden`]);
  });
function zs(e, t) {
  return (n) => K(e, t, n);
}
function Bs(e) {
  return typeof e == `number`
    ? zs
    : typeof e == `string`
      ? sn(e)
        ? Ts
        : U.test(e)
          ? js
          : Ws
      : Array.isArray(e)
        ? Vs
        : typeof e == `object`
          ? U.test(e)
            ? js
            : Hs
          : Ts;
}
function Vs(e, t) {
  const n = [...e],
    r = n.length,
    i = e.map((e, n) => Bs(e)(e, t[n]));
  return (e) => {
    for (let t = 0; t < r; t++) n[t] = i[t](e);
    return n;
  };
}
function Hs(e, t) {
  const n = { ...e, ...t },
    r = {};
  for (const i in n) e[i] !== void 0 && t[i] !== void 0 && (r[i] = Bs(e[i])(e[i], t[i]));
  return (e) => {
    for (const t in r) n[t] = r[t](e);
    return n;
  };
}
function Us(e, t) {
  const n = [],
    r = { color: 0, var: 0, number: 0 };
  for (let i = 0; i < t.values.length; i++) {
    const a = t.types[i],
      o = e.indexes[a][r[a]];
    (n[i] = e.values[o] ?? 0), r[a]++;
  }
  return n;
}
var Ws,
  Gs = n(() => {
    q(),
      Ms(),
      Fs(),
      T(),
      io(),
      G(),
      ln(),
      Rs(),
      Es(),
      (Ws = (e, t) => {
        const n = W.createTransformer(t),
          r = co(e),
          i = co(t);
        return r.indexes.var.length === i.indexes.var.length &&
          r.indexes.color.length === i.indexes.color.length &&
          r.indexes.number.length >= i.indexes.number.length
          ? (Ls.has(e) && !i.values.length) || (Ls.has(t) && !r.values.length)
            ? Is(e, t)
            : Ps(Vs(Us(r, i), i.values), n)
          : (ae(
              !0,
              `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`,
            ),
            Ts(e, t));
      });
  });
function Ks(e, t, n) {
  return typeof e == `number` && typeof t == `number` && typeof n == `number`
    ? K(e, t, n)
    : Bs(e)(e, t);
}
var qs = n(() => {
  Gs(), q();
});
function Js(e, t, n) {
  const r = Math.max(t - Ys, 0);
  return Yi(n - e(r), t - r);
}
var Ys,
  Xs = n(() => {
    Xi(), (Ys = 5);
  }),
  J,
  Zs = n(() => {
    J = {
      stiffness: 100,
      damping: 10,
      mass: 1,
      velocity: 0,
      duration: 800,
      bounce: 0.3,
      visualDuration: 0.3,
      restSpeed: { granular: 0.01, default: 2 },
      restDelta: { granular: 0.005, default: 0.5 },
      minDuration: 0.01,
      maxDuration: 10,
      minDamping: 0.05,
      maxDamping: 1,
    };
  });
function Qs({
  duration: e = J.duration,
  bounce: t = J.bounce,
  velocity: n = J.velocity,
  mass: r = J.mass,
}) {
  let i, a;
  ae(e <= C(J.maxDuration), `Spring duration must be 10 seconds or less`);
  let o = 1 - t;
  (o = P(J.minDamping, J.maxDamping, o)),
    (e = P(J.minDuration, J.maxDuration, w(e))),
    o < 1
      ? ((i = (t) => {
          const r = t * o,
            i = r * e,
            a = r - n,
            s = ec(t, o),
            c = Math.exp(-i);
          return tc - (a / s) * c;
        }),
        (a = (t) => {
          const r = t * o * e,
            a = r * n + n,
            s = o ** 2 * t ** 2 * e,
            c = Math.exp(-r),
            l = ec(t ** 2, o);
          return ((-i(t) + tc > 0 ? -1 : 1) * ((a - s) * c)) / l;
        }))
      : ((i = (t) => {
          const r = Math.exp(-t * e),
            i = (t - n) * e + 1;
          return -tc + r * i;
        }),
        (a = (t) => Math.exp(-t * e) * ((n - t) * (e * e))));
  const s = 5 / e,
    c = $s(i, a, s);
  if (((e = C(e)), isNaN(c))) return { stiffness: J.stiffness, damping: J.damping, duration: e };
  {
    const t = c ** 2 * r;
    return { stiffness: t, damping: o * 2 * Math.sqrt(r * t), duration: e };
  }
}
function $s(e, t, n) {
  let r = n;
  for (let n = 1; n < nc; n++) r -= e(r) / t(r);
  return r;
}
function ec(e, t) {
  return e * Math.sqrt(1 - t * t);
}
var tc,
  nc,
  rc = n(() => {
    T(), F(), Zs(), (tc = 0.001), (nc = 12);
  });
function ic(e, t) {
  return t.some((t) => e[t] !== void 0);
}
function ac(e) {
  let t = {
    velocity: J.velocity,
    stiffness: J.stiffness,
    damping: J.damping,
    mass: J.mass,
    isResolvedFromDuration: !1,
    ...e,
  };
  if (!ic(e, cc) && ic(e, sc))
    if (e.visualDuration) {
      const n = e.visualDuration,
        r = (2 * Math.PI) / (n * 1.2),
        i = r * r,
        a = 2 * P(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(i);
      t = { ...t, mass: J.mass, stiffness: i, damping: a };
    } else {
      const n = Qs(e);
      (t = { ...t, ...n, mass: J.mass }), (t.isResolvedFromDuration = !0);
    }
  return t;
}
function oc(e = J.visualDuration, t = J.bounce) {
  let n = typeof e == `object` ? e : { visualDuration: e, keyframes: [0, 1], bounce: t },
    { restSpeed: r, restDelta: i } = n,
    a = n.keyframes[0],
    o = n.keyframes[n.keyframes.length - 1],
    s = { done: !1, value: a },
    {
      stiffness: c,
      damping: l,
      mass: u,
      duration: d,
      velocity: f,
      isResolvedFromDuration: p,
    } = ac({ ...n, velocity: -w(n.velocity || 0) }),
    m = f || 0,
    h = l / (2 * Math.sqrt(c * u)),
    g = o - a,
    _ = w(Math.sqrt(c / u)),
    ee = Math.abs(g) < 5;
  (r ||= ee ? J.restSpeed.granular : J.restSpeed.default),
    (i ||= ee ? J.restDelta.granular : J.restDelta.default);
  let v;
  if (h < 1) {
    const e = ec(_, h);
    v = (t) =>
      o - Math.exp(-h * _ * t) * (((m + h * _ * g) / e) * Math.sin(e * t) + g * Math.cos(e * t));
  } else if (h === 1) v = (e) => o - Math.exp(-_ * e) * (g + (m + _ * g) * e);
  else {
    const e = _ * Math.sqrt(h * h - 1);
    v = (t) => {
      const n = Math.exp(-h * _ * t),
        r = Math.min(e * t, 300);
      return o - (n * ((m + h * _ * g) * Math.sinh(r) + e * g * Math.cosh(r))) / e;
    };
  }
  const y = {
    calculatedDuration: (p && d) || null,
    next: (e) => {
      const t = v(e);
      if (p) s.done = e >= d;
      else {
        let n = 0;
        h < 1 && (n = e === 0 ? C(m) : Js(v, e, t));
        const a = Math.abs(n) <= r,
          c = Math.abs(o - t) <= i;
        s.done = a && c;
      }
      return (s.value = s.done ? o : t), s;
    },
    toString: () => {
      const e = Math.min(Hr(y), Ur),
        t = ri((t) => y.next(e * t).value, e, 30);
      return e + `ms ` + t;
    },
  };
  return y;
}
var sc,
  cc,
  lc = n(() => {
    V(),
      T(),
      F(),
      Xs(),
      Zs(),
      rc(),
      (sc = [`duration`, `bounce`]),
      (cc = [`stiffness`, `damping`, `mass`]);
  });
function uc({
  keyframes: e,
  velocity: t = 0,
  power: n = 0.8,
  timeConstant: r = 325,
  bounceDamping: i = 10,
  bounceStiffness: a = 500,
  modifyTarget: o,
  min: s,
  max: c,
  restDelta: l = 0.5,
  restSpeed: u,
}) {
  let d = e[0],
    f = { done: !1, value: d },
    p = (e) => (s !== void 0 && e < s) || (c !== void 0 && e > c),
    m = (e) => (s === void 0 ? c : c === void 0 || Math.abs(s - e) < Math.abs(c - e) ? s : c),
    h = n * t,
    g = d + h,
    _ = o === void 0 ? g : o(g);
  _ !== g && (h = _ - d);
  let ee = (e) => -h * Math.exp(-e / r),
    v = (e) => _ + ee(e),
    y = (e) => {
      const t = ee(e),
        n = v(e);
      (f.done = Math.abs(t) <= l), (f.value = f.done ? _ : n);
    },
    b,
    x,
    te = (e) => {
      p(f.value) &&
        ((b = e),
        (x = oc({
          keyframes: [f.value, m(f.value)],
          velocity: Js(v, e, f.value),
          damping: i,
          stiffness: a,
          restDelta: l,
          restSpeed: u,
        })));
    };
  return (
    te(0),
    {
      calculatedDuration: null,
      next: (e) => {
        let t = !1;
        return (
          !x && b === void 0 && ((t = !0), y(e), te(e)),
          b !== void 0 && e >= b ? x.next(e - b) : (!t && y(e), f)
        );
      },
    }
  );
}
var dc = n(() => {
    lc(), Xs();
  }),
  fc,
  pc,
  mc,
  hc = n(() => {
    ya(), (fc = ha(0.42, 0, 1, 1)), (pc = ha(0, 0, 0.58, 1)), (mc = ha(0.42, 0, 0.58, 1));
  }),
  gc,
  _c = n(() => {
    gc = (e) => Array.isArray(e) && typeof e[0] != `number`;
  }),
  vc,
  yc,
  bc = n(() => {
    V(),
      T(),
      ka(),
      Da(),
      Na(),
      ya(),
      hc(),
      (vc = {
        linear: S,
        easeIn: fc,
        easeInOut: mc,
        easeOut: pc,
        circIn: Aa,
        circInOut: Ma,
        circOut: ja,
        backIn: Ta,
        backInOut: Ea,
        backOut: wa,
        anticipate: Oa,
      }),
      (yc = (e) => {
        if (Yr(e)) {
          oe(e.length === 4, `Cubic bezier arrays must contain four numerical values.`);
          const [t, n, r, i] = e;
          return ha(t, n, r, i);
        } else if (typeof e == `string`)
          return oe(vc[e] !== void 0, `Invalid easing type '${e}'`), vc[e];
        return e;
      });
  });
function xc(e, t, n) {
  const r = [],
    i = n || Ks,
    a = e.length - 1;
  for (let n = 0; n < a; n++) {
    let a = i(e[n], e[n + 1]);
    t && (a = Ps(Array.isArray(t) ? t[n] || S : t, a)), r.push(a);
  }
  return r;
}
function Sc(e, t, { clamp: n = !0, ease: r, mixer: i } = {}) {
  const a = e.length;
  if ((oe(a === t.length, `Both input and output ranges must be the same length`), a === 1))
    return () => t[0];
  if (a === 2 && t[0] === t[1]) return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[a - 1] && ((e = [...e].reverse()), (t = [...t].reverse()));
  const s = xc(t, r, i),
    c = s.length,
    l = (n) => {
      if (o && n < e[0]) return t[0];
      let r = 0;
      if (c > 1) for (; r < e.length - 2 && !(n < e[r + 1]); r++);
      const i = ue(e[r], e[r + 1], n);
      return s[r](i);
    };
  return n ? (t) => l(P(e[0], e[a - 1], t)) : l;
}
var Cc = n(() => {
  T(), F(), qs(), Fs();
});
function wc(e, t) {
  const n = e[e.length - 1];
  for (let r = 1; r <= t; r++) {
    const i = ue(0, t, r);
    e.push(K(n, 1, i));
  }
}
var Tc = n(() => {
  T(), q();
});
function Ec(e) {
  const t = [0];
  return wc(t, e.length - 1), t;
}
var Dc = n(() => {
  Tc();
});
function Oc(e, t) {
  return e.map((e) => e * t);
}
var kc = n(() => {});
function Ac(e, t) {
  return e.map(() => t || mc).splice(0, e.length - 1);
}
function jc({ duration: e = 300, keyframes: t, times: n, ease: r = `easeInOut` }) {
  const i = gc(r) ? r.map(yc) : yc(r),
    a = { done: !1, value: t[0] },
    o = Sc(Oc(n && n.length === t.length ? n : Ec(t), e), t, {
      ease: Array.isArray(i) ? i : Ac(t, i),
    });
  return { calculatedDuration: e, next: (t) => ((a.value = o(t)), (a.done = t >= e), a) };
}
var Mc = n(() => {
    hc(), _c(), bc(), Cc(), Dc(), kc();
  }),
  Nc,
  Pc = n(() => {
    Ui(),
      k(),
      (Nc = (e) => {
        const t = ({ timestamp: t }) => e(t);
        return {
          start: () => E.update(t, !0),
          stop: () => D(t),
          now: () => (O.isProcessing ? O.timestamp : H.now()),
        };
      });
  }),
  Fc,
  Ic,
  Lc,
  Rc = n(() => {
    V(),
      T(),
      Jo(),
      F(),
      qs(),
      Fs(),
      dc(),
      Mc(),
      lc(),
      xs(),
      Pc(),
      vs(),
      (Fc = { decay: uc, inertia: uc, tween: jc, keyframes: jc, spring: oc }),
      (Ic = (e) => e / 100),
      (Lc = class extends bs {
        constructor(e) {
          super(e),
            (this.holdTime = null),
            (this.cancelTime = null),
            (this.currentTime = 0),
            (this.playbackSpeed = 1),
            (this.pendingPlayState = `running`),
            (this.startTime = null),
            (this.state = `idle`),
            (this.stop = () => {
              if ((this.resolver.cancel(), (this.isStopped = !0), this.state === `idle`)) return;
              this.teardown();
              const { onStop: e } = this.options;
              e && e();
            });
          const { name: t, motionValue: n, element: r, keyframes: i } = this.options,
            a = r?.KeyframeResolver || qo,
            o = (e, t) => this.onKeyframesResolved(e, t);
          (this.resolver = new a(i, o, t, n, r)), this.resolver.scheduleResolve();
        }
        flatten() {
          super.flatten(),
            this._resolved &&
              Object.assign(this._resolved, this.initPlayback(this._resolved.keyframes));
        }
        initPlayback(e) {
          let {
              type: t = `keyframes`,
              repeat: n = 0,
              repeatDelay: r = 0,
              repeatType: i,
              velocity: a = 0,
            } = this.options,
            o = Gr(t) ? t : Fc[t] || jc,
            s,
            c;
          o !== jc && typeof e[0] != `number` && ((s = Ps(Ic, Ks(e[0], e[1]))), (e = [0, 100]));
          const l = o({ ...this.options, keyframes: e });
          i === `mirror` && (c = o({ ...this.options, keyframes: [...e].reverse(), velocity: -a })),
            l.calculatedDuration === null && (l.calculatedDuration = Hr(l));
          const { calculatedDuration: u } = l,
            d = u + r,
            f = d * (n + 1) - r;
          return {
            generator: l,
            mirroredGenerator: c,
            mapPercentToKeyframes: s,
            calculatedDuration: u,
            resolvedDuration: d,
            totalDuration: f,
          };
        }
        onPostResolved() {
          const { autoplay: e = !0 } = this.options;
          this.play(),
            this.pendingPlayState === `paused` || !e
              ? this.pause()
              : (this.state = this.pendingPlayState);
        }
        tick(e, t = !1) {
          const { resolved: n } = this;
          if (!n) {
            const { keyframes: e } = this.options;
            return { done: !0, value: e[e.length - 1] };
          }
          const {
            finalKeyframe: r,
            generator: i,
            mirroredGenerator: a,
            mapPercentToKeyframes: o,
            keyframes: s,
            calculatedDuration: c,
            totalDuration: l,
            resolvedDuration: u,
          } = n;
          if (this.startTime === null) return i.next(0);
          const { delay: d, repeat: f, repeatType: p, repeatDelay: m, onUpdate: h } = this.options;
          this.speed > 0
            ? (this.startTime = Math.min(this.startTime, e))
            : this.speed < 0 && (this.startTime = Math.min(e - l / this.speed, this.startTime)),
            t
              ? (this.currentTime = e)
              : this.holdTime === null
                ? (this.currentTime = Math.round(e - this.startTime) * this.speed)
                : (this.currentTime = this.holdTime);
          const g = this.currentTime - d * (this.speed >= 0 ? 1 : -1),
            _ = this.speed >= 0 ? g < 0 : g > l;
          (this.currentTime = Math.max(g, 0)),
            this.state === `finished` && this.holdTime === null && (this.currentTime = l);
          let ee = this.currentTime,
            v = i;
          if (f) {
            let e = Math.min(this.currentTime, l) / u,
              t = Math.floor(e),
              n = e % 1;
            !n && e >= 1 && (n = 1),
              n === 1 && t--,
              (t = Math.min(t, f + 1)),
              t % 2 &&
                (p === `reverse` ? ((n = 1 - n), m && (n -= m / u)) : p === `mirror` && (v = a)),
              (ee = P(0, 1, n) * u);
          }
          const y = _ ? { done: !1, value: s[0] } : v.next(ee);
          o && (y.value = o(y.value));
          let { done: b } = y;
          !_ && c !== null && (b = this.speed >= 0 ? this.currentTime >= l : this.currentTime <= 0);
          const x =
            this.holdTime === null &&
            (this.state === `finished` || (this.state === `running` && b));
          return (
            x && r !== void 0 && (y.value = gs(s, this.options, r)),
            h && h(y.value),
            x && this.finish(),
            y
          );
        }
        get duration() {
          const { resolved: e } = this;
          return e ? w(e.calculatedDuration) : 0;
        }
        get time() {
          return w(this.currentTime);
        }
        set time(e) {
          (e = C(e)),
            (this.currentTime = e),
            this.holdTime !== null || this.speed === 0
              ? (this.holdTime = e)
              : this.driver && (this.startTime = this.driver.now() - e / this.speed);
        }
        get speed() {
          return this.playbackSpeed;
        }
        set speed(e) {
          const t = this.playbackSpeed !== e;
          (this.playbackSpeed = e), t && (this.time = w(this.currentTime));
        }
        play() {
          if ((this.resolver.isScheduled || this.resolver.resume(), !this._resolved)) {
            this.pendingPlayState = `running`;
            return;
          }
          if (this.isStopped) return;
          const { driver: e = Nc, onPlay: t, startTime: n } = this.options;
          (this.driver ||= e((e) => this.tick(e))), t && t();
          const r = this.driver.now();
          this.holdTime === null
            ? this.startTime
              ? this.state === `finished` && (this.startTime = r)
              : (this.startTime = n ?? this.calcStartTime())
            : (this.startTime = r - this.holdTime),
            this.state === `finished` && this.updateFinishedPromise(),
            (this.cancelTime = this.startTime),
            (this.holdTime = null),
            (this.state = `running`),
            this.driver.start();
        }
        pause() {
          if (!this._resolved) {
            this.pendingPlayState = `paused`;
            return;
          }
          (this.state = `paused`), (this.holdTime = this.currentTime ?? 0);
        }
        complete() {
          this.state !== `running` && this.play(),
            (this.pendingPlayState = this.state = `finished`),
            (this.holdTime = null);
        }
        finish() {
          this.teardown(), (this.state = `finished`);
          const { onComplete: e } = this.options;
          e && e();
        }
        cancel() {
          this.cancelTime !== null && this.tick(this.cancelTime),
            this.teardown(),
            this.updateFinishedPromise();
        }
        teardown() {
          (this.state = `idle`),
            this.stopDriver(),
            this.resolveFinishedPromise(),
            this.updateFinishedPromise(),
            (this.startTime = this.cancelTime = null),
            this.resolver.cancel();
        }
        stopDriver() {
          this.driver &&= (this.driver.stop(), void 0);
        }
        sample(e) {
          return (this.startTime = 0), this.tick(e, !0);
        }
      });
  }),
  zc,
  Bc = n(() => {
    zc = new Set([`opacity`, `clipPath`, `filter`, `transform`]);
  });
function Vc(
  e,
  t,
  n,
  {
    delay: r = 0,
    duration: i = 300,
    repeat: a = 0,
    repeatType: o = `loop`,
    ease: s = `easeInOut`,
    times: c,
  } = {},
) {
  const l = { [t]: n };
  c && (l.offset = c);
  const u = oi(s, i);
  return (
    Array.isArray(u) && (l.easing = u),
    e.animate(l, {
      delay: r,
      duration: i,
      easing: Array.isArray(u) ? `linear` : u,
      fill: `both`,
      iterations: a + 1,
      direction: o === `reverse` ? `alternate` : `normal`,
    })
  );
}
var Hc = n(() => {
    V();
  }),
  Uc,
  Wc = n(() => {
    T(), (Uc = ce(() => Object.hasOwnProperty.call(Element.prototype, `animate`)));
  });
function Gc(e) {
  return Gr(e.type) || e.type === `spring` || !ai(e.ease);
}
function Kc(e, t) {
  let n = new Lc({ ...t, keyframes: e, repeat: 0, delay: 0, isGenerator: !0 }),
    r = { done: !1, value: e[0] },
    i = [],
    a = 0;
  while (!r.done && a < Yc) (r = n.sample(a)), i.push(r.value), (a += Jc);
  return { times: void 0, keyframes: i, duration: a - Jc, ease: `linear` };
}
function qc(e) {
  return e in Xc;
}
var Jc,
  Yc,
  Xc,
  Zc,
  Qc = n(() => {
    V(),
      T(),
      ka(),
      Da(),
      Na(),
      us(),
      xs(),
      Rc(),
      Bc(),
      Hc(),
      vs(),
      Wc(),
      (Jc = 10),
      (Yc = 2e4),
      (Xc = { anticipate: Oa, backInOut: Ea, circInOut: Ma }),
      (Zc = class extends bs {
        constructor(e) {
          super(e);
          const { name: t, motionValue: n, element: r, keyframes: i } = this.options;
          (this.resolver = new ls(i, (e, t) => this.onKeyframesResolved(e, t), t, n, r)),
            this.resolver.scheduleResolve();
        }
        initPlayback(e, t) {
          let {
            duration: n = 300,
            times: r,
            ease: i,
            type: a,
            motionValue: o,
            name: s,
            startTime: c,
          } = this.options;
          if (!o.owner || !o.owner.current) return !1;
          if ((typeof i == `string` && ti() && qc(i) && (i = Xc[i]), Gc(this.options))) {
            const { onComplete: t, onUpdate: o, motionValue: s, element: c, ...l } = this.options,
              u = Kc(e, l);
            (e = u.keyframes),
              e.length === 1 && (e[1] = e[0]),
              (n = u.duration),
              (r = u.times),
              (i = u.ease),
              (a = `keyframes`);
          }
          const l = Vc(o.owner.current, s, e, { ...this.options, duration: n, times: r, ease: i });
          return (
            (l.startTime = c ?? this.calcStartTime()),
            this.pendingTimeline
              ? (qr(l, this.pendingTimeline), (this.pendingTimeline = void 0))
              : (l.onfinish = () => {
                  const { onComplete: n } = this.options;
                  o.set(gs(e, this.options, t)),
                    n && n(),
                    this.cancel(),
                    this.resolveFinishedPromise();
                }),
            { animation: l, duration: n, times: r, type: a, ease: i, keyframes: e }
          );
        }
        get duration() {
          const { resolved: e } = this;
          if (!e) return 0;
          const { duration: t } = e;
          return w(t);
        }
        get time() {
          const { resolved: e } = this;
          if (!e) return 0;
          const { animation: t } = e;
          return w(t.currentTime || 0);
        }
        set time(e) {
          const { resolved: t } = this;
          if (!t) return;
          const { animation: n } = t;
          n.currentTime = C(e);
        }
        get speed() {
          const { resolved: e } = this;
          if (!e) return 1;
          const { animation: t } = e;
          return t.playbackRate;
        }
        set speed(e) {
          const { resolved: t } = this;
          if (!t) return;
          const { animation: n } = t;
          n.playbackRate = e;
        }
        get state() {
          const { resolved: e } = this;
          if (!e) return `idle`;
          const { animation: t } = e;
          return t.playState;
        }
        get startTime() {
          const { resolved: e } = this;
          if (!e) return null;
          const { animation: t } = e;
          return t.startTime;
        }
        attachTimeline(e) {
          if (!this._resolved) this.pendingTimeline = e;
          else {
            const { resolved: t } = this;
            if (!t) return S;
            const { animation: n } = t;
            qr(n, e);
          }
          return S;
        }
        play() {
          if (this.isStopped) return;
          const { resolved: e } = this;
          if (!e) return;
          const { animation: t } = e;
          t.playState === `finished` && this.updateFinishedPromise(), t.play();
        }
        pause() {
          const { resolved: e } = this;
          if (!e) return;
          const { animation: t } = e;
          t.pause();
        }
        stop() {
          if ((this.resolver.cancel(), (this.isStopped = !0), this.state === `idle`)) return;
          this.resolveFinishedPromise(), this.updateFinishedPromise();
          const { resolved: e } = this;
          if (!e) return;
          const { animation: t, keyframes: n, duration: r, type: i, ease: a, times: o } = e;
          if (t.playState === `idle` || t.playState === `finished`) return;
          if (this.time) {
            const { motionValue: e, onUpdate: t, onComplete: s, element: c, ...l } = this.options,
              u = new Lc({
                ...l,
                keyframes: n,
                duration: r,
                type: i,
                ease: a,
                times: o,
                isGenerator: !0,
              }),
              d = C(this.time);
            e.setWithVelocity(u.sample(d - Jc).value, u.sample(d).value, Jc);
          }
          const { onStop: s } = this.options;
          s && s(), this.cancel();
        }
        complete() {
          const { resolved: e } = this;
          e && e.animation.finish();
        }
        cancel() {
          const { resolved: e } = this;
          e && e.animation.cancel();
        }
        static supports(e) {
          const { motionValue: t, name: n, repeatDelay: r, repeatType: i, damping: a, type: o } = e;
          if (!t || !t.owner || !(t.owner.current instanceof HTMLElement)) return !1;
          const { onUpdate: s, transformTemplate: c } = t.owner.getProps();
          return (
            Uc() && n && zc.has(n) && !s && !c && !r && i !== `mirror` && a !== 0 && o !== `inertia`
          );
        }
      });
  }),
  $c,
  el,
  tl,
  nl,
  rl,
  il = n(() => {
    N(),
      ($c = { type: `spring`, stiffness: 500, damping: 25, restSpeed: 10 }),
      (el = (e) => ({
        type: `spring`,
        stiffness: 550,
        damping: e === 0 ? 2 * Math.sqrt(550) : 30,
        restSpeed: 10,
      })),
      (tl = { type: `keyframes`, duration: 0.8 }),
      (nl = { type: `keyframes`, ease: [0.25, 0.1, 0.35, 1], duration: 0.3 }),
      (rl = (e, { keyframes: t }) =>
        t.length > 2 ? tl : nn.has(e) ? (e.startsWith(`scale`) ? el(t[1]) : $c) : nl);
  });
function al({
  when: e,
  delay: t,
  delayChildren: n,
  staggerChildren: r,
  staggerDirection: i,
  repeat: a,
  repeatType: o,
  repeatDelay: s,
  from: c,
  elapsed: l,
  ...u
}) {
  return !!Object.keys(u).length;
}
var ol = n(() => {}),
  sl,
  cl = n(() => {
    V(),
      T(),
      k(),
      me(),
      pa(),
      Qc(),
      Rc(),
      vs(),
      il(),
      ol(),
      (sl =
        (e, t, n, r = {}, i, a) =>
        (o) => {
          let s = Br(r, e) || {},
            c = s.delay || r.delay || 0,
            { elapsed: l = 0 } = r;
          l -= C(c);
          let u = {
            keyframes: Array.isArray(n) ? n : [null, n],
            ease: `easeOut`,
            velocity: t.getVelocity(),
            ...s,
            delay: -l,
            onUpdate: (e) => {
              t.set(e), s.onUpdate && s.onUpdate(e);
            },
            onComplete: () => {
              o(), s.onComplete && s.onComplete();
            },
            name: e,
            motionValue: t,
            element: a ? void 0 : i,
          };
          al(s) || (u = { ...u, ...rl(e, u) }),
            (u.duration &&= C(u.duration)),
            (u.repeatDelay &&= C(u.repeatDelay)),
            u.from !== void 0 && (u.keyframes[0] = u.from);
          let d = !1;
          if (
            ((u.type === !1 || (u.duration === 0 && !u.repeatDelay)) &&
              ((u.duration = 0), u.delay === 0 && (d = !0)),
            (fa.current || pe.skipAnimations) && ((d = !0), (u.duration = 0), (u.delay = 0)),
            d && !a && t.get() !== void 0)
          ) {
            const e = gs(u.keyframes, s);
            if (e !== void 0)
              return (
                E.update(() => {
                  u.onUpdate(e), u.onComplete();
                }),
                new Rr([])
              );
          }
          return !a && Zc.supports(u) ? new Zc(u) : new Lc(u);
        });
  });
function ll({ protectedKeys: e, needsAnimating: t }, n) {
  const r = e.hasOwnProperty(n) && t[n] !== !0;
  return (t[n] = !1), r;
}
function ul(e, t, { delay: n = 0, transitionOverride: r, type: i } = {}) {
  let { transition: a = e.getDefaultTransition(), transitionEnd: o, ...s } = t;
  r && (a = r);
  const c = [],
    l = i && e.animationState && e.animationState.getState()[i];
  for (const t in s) {
    const r = e.getValue(t, e.latestValues[t] ?? null),
      i = s[t];
    if (i === void 0 || (l && ll(l, t))) continue;
    let o = { delay: n, ...Br(a || {}, t) },
      u = !1;
    if (window.MotionHandoffAnimation) {
      const n = ua(e);
      if (n) {
        const e = window.MotionHandoffAnimation(n, t, E);
        e !== null && ((o.startTime = e), (u = !0));
      }
    }
    ca(e, t), r.start(sl(t, r, i, e.shouldReduceMotion && zi.has(t) ? { type: !1 } : o, e, u));
    const d = r.animation;
    d && c.push(d);
  }
  return (
    o &&
      Promise.all(c).then(() => {
        E.update(() => {
          o && ia(e, o);
        });
      }),
    c
  );
}
var dl = n(() => {
  V(), Bi(), aa(), la(), da(), cl(), k();
});
function fl(e, t, n = {}) {
  let r = Mr(e, t, n.type === `exit` ? e.presenceContext?.custom : void 0),
    { transition: i = e.getDefaultTransition() || {} } = r || {};
  n.transitionOverride && (i = n.transitionOverride);
  const a = r ? () => Promise.all(ul(e, r, n)) : () => Promise.resolve(),
    o =
      e.variantChildren && e.variantChildren.size
        ? (r = 0) => {
            const { delayChildren: a = 0, staggerChildren: o, staggerDirection: s } = i;
            return pl(e, t, a + r, o, s, n);
          }
        : () => Promise.resolve(),
    { when: s } = i;
  if (s) {
    const [e, t] = s === `beforeChildren` ? [a, o] : [o, a];
    return e().then(() => t());
  } else return Promise.all([a(), o(n.delay)]);
}
function pl(e, t, n = 0, r = 0, i = 1, a) {
  const o = [],
    s = (e.variantChildren.size - 1) * r,
    c = i === 1 ? (e = 0) => e * r : (e = 0) => s - e * r;
  return (
    Array.from(e.variantChildren)
      .sort(ml)
      .forEach((e, r) => {
        e.notify(`AnimationStart`, t),
          o.push(fl(e, t, { ...a, delay: n + c(r) }).then(() => e.notify(`AnimationComplete`, t)));
      }),
    Promise.all(o)
  );
}
function ml(e, t) {
  return e.sortNodePosition(t);
}
var hl = n(() => {
  Nr(), dl();
});
function gl(e, t, n = {}) {
  e.notify(`AnimationStart`, t);
  let r;
  if (Array.isArray(t)) {
    const i = t.map((t) => fl(e, t, n));
    r = Promise.all(i);
  } else if (typeof t == `string`) r = fl(e, t, n);
  else {
    const i = typeof t == `function` ? Mr(e, t, n.custom) : t;
    r = Promise.all(ul(e, i, n));
  }
  return r.then(() => {
    e.notify(`AnimationComplete`, t);
  });
}
var _l = n(() => {
  Nr(), dl(), hl();
});
function vl(e) {
  if (!e) return;
  if (!e.isControllingVariants) {
    const t = (e.parent && vl(e.parent)) || {};
    return e.props.initial !== void 0 && (t.initial = e.props.initial), t;
  }
  const t = {};
  for (let n = 0; n < yl; n++) {
    const r = Xe[n],
      i = e.props[r];
    (Ge(i) || i === !1) && (t[r] = i);
  }
  return t;
}
var yl,
  bl = n(() => {
    Ke(), Ze(), (yl = Xe.length);
  });
function xl(e) {
  return (t) => Promise.all(t.map(({ animation: t, options: n }) => gl(e, t, n)));
}
function Sl(e) {
  let t = xl(e),
    n = Tl(),
    r = !0,
    i = (t) => (n, r) => {
      const i = Mr(e, r, t === `exit` ? e.presenceContext?.custom : void 0);
      if (i) {
        const { transition: e, transitionEnd: t, ...r } = i;
        n = { ...n, ...r, ...t };
      }
      return n;
    };
  function a(n) {
    t = n(e);
  }
  function o(a) {
    let { props: o } = e,
      s = vl(e.parent) || {},
      c = [],
      l = new Set(),
      u = {},
      d = 1 / 0;
    for (let t = 0; t < Dl; t++) {
      const f = El[t],
        p = n[f],
        m = o[f] === void 0 ? s[f] : o[f],
        h = Ge(m),
        g = f === a ? p.isActive : null;
      g === !1 && (d = t);
      let _ = m === s[f] && m !== o[f] && h;
      if (
        (_ && r && e.manuallyAnimateOnMount && (_ = !1),
        (p.protectedKeys = { ...u }),
        (!p.isActive && g === null) || (!m && !p.prevProp) || qe(m) || typeof m == `boolean`)
      )
        continue;
      let ee = Cl(p.prevProp, m),
        v = ee || (f === a && p.isActive && !_ && h) || (t > d && h),
        y = !1,
        b = Array.isArray(m) ? m : [m],
        x = b.reduce(i(f), {});
      g === !1 && (x = {});
      const { prevResolvedValues: te = {} } = p,
        ne = { ...te, ...x },
        re = (t) => {
          (v = !0), l.has(t) && ((y = !0), l.delete(t)), (p.needsAnimating[t] = !0);
          const n = e.getValue(t);
          n && (n.liveStyle = !1);
        };
      for (const e in ne) {
        const t = x[e],
          n = te[e];
        if (u.hasOwnProperty(e)) continue;
        let r = !1;
        (r = Ut(t) && Ut(n) ? !Ar(t, n) : t !== n),
          r
            ? t == null
              ? l.add(e)
              : re(e)
            : t !== void 0 && l.has(e)
              ? re(e)
              : (p.protectedKeys[e] = !0);
      }
      (p.prevProp = m),
        (p.prevResolvedValues = x),
        p.isActive && (u = { ...u, ...x }),
        r && e.blockInitialAnimation && (v = !1),
        v && (!(_ && ee) || y) && c.push(...b.map((e) => ({ animation: e, options: { type: f } })));
    }
    if (l.size) {
      const t = {};
      l.forEach((n) => {
        const r = e.getBaseTarget(n),
          i = e.getValue(n);
        i && (i.liveStyle = !0), (t[n] = r ?? null);
      }),
        c.push({ animation: t });
    }
    let f = !!c.length;
    return (
      r && (o.initial === !1 || o.initial === o.animate) && !e.manuallyAnimateOnMount && (f = !1),
      (r = !1),
      f ? t(c) : Promise.resolve()
    );
  }
  function s(t, r) {
    var i;
    if (n[t].isActive === r) return Promise.resolve();
    (i = e.variantChildren) == null || i.forEach((e) => e.animationState?.setActive(t, r)),
      (n[t].isActive = r);
    const a = o(t);
    for (const e in n) n[e].protectedKeys = {};
    return a;
  }
  return {
    animateChanges: o,
    setActive: s,
    setAnimateFunction: a,
    getState: () => n,
    reset: () => {
      (n = Tl()), (r = !0);
    },
  };
}
function Cl(e, t) {
  return typeof t == `string` ? t !== e : Array.isArray(t) ? !Ar(t, e) : !1;
}
function wl(e = !1) {
  return { isActive: e, protectedKeys: {}, needsAnimating: {}, prevResolvedValues: {} };
}
function Tl() {
  return {
    animate: wl(!0),
    whileInView: wl(),
    whileHover: wl(),
    whileTap: wl(),
    whileDrag: wl(),
    whileFocus: wl(),
    exit: wl(),
  };
}
var El,
  Dl,
  Ol = n(() => {
    Je(), Wt(), jr(), Ke(), Nr(), Ze(), _l(), bl(), (El = [...Ye].reverse()), (Dl = Ye.length);
  }),
  Y,
  kl = n(() => {
    Y = class {
      constructor(e) {
        (this.isMounted = !1), (this.node = e);
      }
      update() {}
    };
  }),
  Al,
  jl = n(() => {
    Je(),
      Ol(),
      kl(),
      (Al = class extends Y {
        constructor(e) {
          super(e), (e.animationState ||= Sl(e));
        }
        updateAnimationControlsSubscription() {
          const { animate: e } = this.node.getProps();
          qe(e) && (this.unmountControls = e.subscribe(this.node));
        }
        mount() {
          this.updateAnimationControlsSubscription();
        }
        update() {
          const { animate: e } = this.node.getProps(),
            { animate: t } = this.node.prevProps || {};
          e !== t && this.updateAnimationControlsSubscription();
        }
        unmount() {
          var e;
          this.node.animationState.reset(), (e = this.unmountControls) == null || e.call(this);
        }
      });
  }),
  Ml,
  Nl,
  Pl = n(() => {
    kl(),
      (Ml = 0),
      (Nl = class extends Y {
        constructor() {
          super(...arguments), (this.id = Ml++);
        }
        update() {
          if (!this.node.presenceContext) return;
          const { isPresent: e, onExitComplete: t } = this.node.presenceContext,
            { isPresent: n } = this.node.prevPresenceContext || {};
          if (!this.node.animationState || e === n) return;
          const r = this.node.animationState.setActive(`exit`, !e);
          t && !e && r.then(() => t(this.id));
        }
        mount() {
          const { register: e } = this.node.presenceContext || {};
          e && (this.unmount = e(this.id));
        }
        unmount() {}
      });
  }),
  Fl,
  Il = n(() => {
    jl(), Pl(), (Fl = { animation: { Feature: Al }, exit: { Feature: Nl } });
  });
function Ll(e, t, n, r = { passive: !0 }) {
  return e.addEventListener(t, n, r), () => e.removeEventListener(t, n);
}
var Rl = n(() => {});
function zl(e) {
  return { point: { x: e.pageX, y: e.pageY } };
}
var Bl,
  Vl = n(() => {
    V(), (Bl = (e) => (t) => xi(t) && e(t, zl(t)));
  });
function Hl(e, t, n, r) {
  return Ll(e, t, Bl(n), r);
}
var Ul = n(() => {
  Rl(), Vl();
});
function Wl(e, t) {
  const n = Gl(e.x, t.x),
    r = Gl(e.y, t.y);
  return Math.sqrt(n ** 2 + r ** 2);
}
var Gl,
  Kl = n(() => {
    Gl = (e, t) => Math.abs(e - t);
  });
function ql(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Jl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Yl({ point: e }, t) {
  return { point: e, delta: Jl(e, Zl(t)), offset: Jl(e, Xl(t)), velocity: Ql(t, 0.1) };
}
function Xl(e) {
  return e[0];
}
function Zl(e) {
  return e[e.length - 1];
}
function Ql(e, t) {
  if (e.length < 2) return { x: 0, y: 0 };
  let n = e.length - 1,
    r = null,
    i = Zl(e);
  while (n >= 0 && ((r = e[n]), !(i.timestamp - r.timestamp > C(t)))) n--;
  if (!r) return { x: 0, y: 0 };
  const a = w(i.timestamp - r.timestamp);
  if (a === 0) return { x: 0, y: 0 };
  const o = { x: (i.x - r.x) / a, y: (i.y - r.y) / a };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
var $l,
  eu = n(() => {
    V(),
      T(),
      Ul(),
      Vl(),
      Kl(),
      Fs(),
      k(),
      ($l = class {
        constructor(
          e,
          t,
          { transformPagePoint: n, contextWindow: r, dragSnapToOrigin: i = !1 } = {},
        ) {
          if (
            ((this.startEvent = null),
            (this.lastMoveEvent = null),
            (this.lastMoveEventInfo = null),
            (this.handlers = {}),
            (this.contextWindow = window),
            (this.updatePoint = () => {
              if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
              const e = Yl(this.lastMoveEventInfo, this.history),
                t = this.startEvent !== null,
                n = Wl(e.offset, { x: 0, y: 0 }) >= 3;
              if (!t && !n) return;
              const { point: r } = e,
                { timestamp: i } = O;
              this.history.push({ ...r, timestamp: i });
              const { onStart: a, onMove: o } = this.handlers;
              t || (a && a(this.lastMoveEvent, e), (this.startEvent = this.lastMoveEvent)),
                o && o(this.lastMoveEvent, e);
            }),
            (this.handlePointerMove = (e, t) => {
              (this.lastMoveEvent = e),
                (this.lastMoveEventInfo = ql(t, this.transformPagePoint)),
                E.update(this.updatePoint, !0);
            }),
            (this.handlePointerUp = (e, t) => {
              this.end();
              const { onEnd: n, onSessionEnd: r, resumeAnimation: i } = this.handlers;
              if (
                (this.dragSnapToOrigin && i && i(), !(this.lastMoveEvent && this.lastMoveEventInfo))
              )
                return;
              const a = Yl(
                e.type === `pointercancel`
                  ? this.lastMoveEventInfo
                  : ql(t, this.transformPagePoint),
                this.history,
              );
              this.startEvent && n && n(e, a), r && r(e, a);
            }),
            !xi(e))
          )
            return;
          (this.dragSnapToOrigin = i),
            (this.handlers = t),
            (this.transformPagePoint = n),
            (this.contextWindow = r || window);
          const a = ql(zl(e), this.transformPagePoint),
            { point: o } = a,
            { timestamp: s } = O;
          this.history = [{ ...o, timestamp: s }];
          const { onSessionStart: c } = t;
          c && c(e, Yl(a, this.history)),
            (this.removeListeners = Ps(
              Hl(this.contextWindow, `pointermove`, this.handlePointerMove),
              Hl(this.contextWindow, `pointerup`, this.handlePointerUp),
              Hl(this.contextWindow, `pointercancel`, this.handlePointerUp),
            ));
        }
        updateHandlers(e) {
          this.handlers = e;
        }
        end() {
          this.removeListeners && this.removeListeners(), D(this.updatePoint);
        }
      });
  });
function X(e) {
  return e.max - e.min;
}
function tu(e, t, n) {
  return Math.abs(e - t) <= n;
}
function nu(e, t, n, r = 0.5) {
  (e.origin = r),
    (e.originPoint = K(t.min, t.max, e.origin)),
    (e.scale = X(n) / X(t)),
    (e.translate = K(n.min, n.max, e.origin) - e.originPoint),
    ((e.scale >= lu && e.scale <= uu) || isNaN(e.scale)) && (e.scale = 1),
    ((e.translate >= fu && e.translate <= pu) || isNaN(e.translate)) && (e.translate = 0);
}
function ru(e, t, n, r) {
  nu(e.x, t.x, n.x, r ? r.originX : void 0), nu(e.y, t.y, n.y, r ? r.originY : void 0);
}
function iu(e, t, n) {
  (e.min = n.min + t.min), (e.max = e.min + X(t));
}
function au(e, t, n) {
  iu(e.x, t.x, n.x), iu(e.y, t.y, n.y);
}
function ou(e, t, n) {
  (e.min = t.min - n.min), (e.max = e.min + X(t));
}
function su(e, t, n) {
  ou(e.x, t.x, n.x), ou(e.y, t.y, n.y);
}
var cu,
  lu,
  uu,
  du,
  fu,
  pu,
  mu = n(() => {
    q(), (cu = 1e-4), (lu = 1 - cu), (uu = 1 + cu), (du = 0.01), (fu = 0 - du), (pu = 0 + du);
  });
function hu(e, { min: t, max: n }, r) {
  return (
    t !== void 0 && e < t
      ? (e = r ? K(t, e, r.min) : Math.max(e, t))
      : n !== void 0 && e > n && (e = r ? K(n, e, r.max) : Math.min(e, n)),
    e
  );
}
function gu(e, t, n) {
  return {
    min: t === void 0 ? void 0 : e.min + t,
    max: n === void 0 ? void 0 : e.max + n - (e.max - e.min),
  };
}
function _u(e, { top: t, left: n, bottom: r, right: i }) {
  return { x: gu(e.x, n, i), y: gu(e.y, t, r) };
}
function vu(e, t) {
  let n = t.min - e.min,
    r = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, r] = [r, n]), { min: n, max: r };
}
function yu(e, t) {
  return { x: vu(e.x, t.x), y: vu(e.y, t.y) };
}
function bu(e, t) {
  let n = 0.5,
    r = X(e),
    i = X(t);
  return (
    i > r ? (n = ue(t.min, t.max - r, e.min)) : r > i && (n = ue(e.min, e.max - i, t.min)),
    P(0, 1, n)
  );
}
function xu(e, t) {
  const n = {};
  return (
    t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n
  );
}
function Su(e = Tu) {
  return (
    e === !1 ? (e = 0) : e === !0 && (e = Tu),
    { x: Cu(e, `left`, `right`), y: Cu(e, `top`, `bottom`) }
  );
}
function Cu(e, t, n) {
  return { min: wu(e, t), max: wu(e, n) };
}
function wu(e, t) {
  return typeof e == `number` ? e : e[t] || 0;
}
var Tu,
  Eu = n(() => {
    T(), mu(), F(), q(), (Tu = 0.35);
  }),
  Du,
  Ou,
  ku,
  Z,
  Au = n(() => {
    (Du = () => ({ translate: 0, scale: 1, origin: 0, originPoint: 0 })),
      (Ou = () => ({ x: Du(), y: Du() })),
      (ku = () => ({ min: 0, max: 0 })),
      (Z = () => ({ x: ku(), y: ku() }));
  });
function Q(e) {
  return [e(`x`), e(`y`)];
}
var ju = n(() => {});
function Mu({ top: e, left: t, right: n, bottom: r }) {
  return { x: { min: t, max: n }, y: { min: e, max: r } };
}
function Nu({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Pu(e, t) {
  if (!t) return e;
  const n = t({ x: e.left, y: e.top }),
    r = t({ x: e.right, y: e.bottom });
  return { top: n.y, left: n.x, bottom: r.y, right: r.x };
}
var Fu = n(() => {});
function Iu(e) {
  return e === void 0 || e === 1;
}
function Lu({ scale: e, scaleX: t, scaleY: n }) {
  return !Iu(e) || !Iu(t) || !Iu(n);
}
function Ru(e) {
  return Lu(e) || zu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function zu(e) {
  return Bu(e.x) || Bu(e.y);
}
function Bu(e) {
  return e && e !== `0%`;
}
var Vu = n(() => {});
function Hu(e, t, n) {
  return n + t * (e - n);
}
function Uu(e, t, n, r, i) {
  return i !== void 0 && (e = Hu(e, i, r)), Hu(e, n, r) + t;
}
function Wu(e, t = 0, n = 1, r, i) {
  (e.min = Uu(e.min, t, n, r, i)), (e.max = Uu(e.max, t, n, r, i));
}
function Gu(e, { x: t, y: n }) {
  Wu(e.x, t.translate, t.scale, t.originPoint), Wu(e.y, n.translate, n.scale, n.originPoint);
}
function Ku(e, t, n, r = !1) {
  const i = n.length;
  if (!i) return;
  t.x = t.y = 1;
  let a, o;
  for (let s = 0; s < i; s++) {
    (a = n[s]), (o = a.projectionDelta);
    const { visualElement: i } = a.options;
    (i && i.props.style && i.props.style.display === `contents`) ||
      (r &&
        a.options.layoutScroll &&
        a.scroll &&
        a !== a.root &&
        Yu(e, { x: -a.scroll.offset.x, y: -a.scroll.offset.y }),
      o && ((t.x *= o.x.scale), (t.y *= o.y.scale), Gu(e, o)),
      r && Ru(a.latestValues) && Yu(e, a.latestValues));
  }
  t.x < Zu && t.x > Xu && (t.x = 1), t.y < Zu && t.y > Xu && (t.y = 1);
}
function qu(e, t) {
  (e.min += t), (e.max += t);
}
function Ju(e, t, n, r, i = 0.5) {
  Wu(e, t, n, K(e.min, e.max, i), r);
}
function Yu(e, t) {
  Ju(e.x, t.x, t.scaleX, t.scale, t.originX), Ju(e.y, t.y, t.scaleY, t.scale, t.originY);
}
var Xu,
  Zu,
  Qu = n(() => {
    q(), Vu(), (Xu = 0.999999999999), (Zu = 1.0000000000001);
  });
function $u(e, t) {
  return Mu(Pu(e.getBoundingClientRect(), t));
}
function ed(e, t, n) {
  const r = $u(e, n),
    { scroll: i } = t;
  return i && (qu(r.x, i.offset.x), qu(r.y, i.offset.y)), r;
}
var td = n(() => {
    Fu(), Qu();
  }),
  nd,
  rd = n(() => {
    nd = ({ current: e }) => (e ? e.ownerDocument.defaultView : null);
  });
function id(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function ad(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? (n = `y`) : Math.abs(e.x) > t && (n = `x`), n;
}
var od,
  sd,
  cd = n(() => {
    T(),
      V(),
      eu(),
      ut(),
      Ul(),
      Eu(),
      Au(),
      ju(),
      td(),
      Vl(),
      Fu(),
      Rl(),
      mu(),
      q(),
      z(),
      cl(),
      rd(),
      la(),
      k(),
      (od = new WeakMap()),
      (sd = class {
        constructor(e) {
          (this.openDragLock = null),
            (this.isDragging = !1),
            (this.currentDirection = null),
            (this.originPoint = { x: 0, y: 0 }),
            (this.constraints = !1),
            (this.hasMutatedConstraints = !1),
            (this.elastic = Z()),
            (this.visualElement = e);
        }
        start(e, { snapToCursor: t = !1 } = {}) {
          const { presenceContext: n } = this.visualElement;
          if (n && n.isPresent === !1) return;
          const r = (e) => {
              const { dragSnapToOrigin: n } = this.getProps();
              n ? this.pauseAnimation() : this.stopAnimation(), t && this.snapToCursor(zl(e).point);
            },
            i = (e, t) => {
              const { drag: n, dragPropagation: r, onDragStart: i } = this.getProps();
              if (
                n &&
                !r &&
                (this.openDragLock && this.openDragLock(),
                (this.openDragLock = Li(n)),
                !this.openDragLock)
              )
                return;
              (this.isDragging = !0),
                (this.currentDirection = null),
                this.resolveConstraints(),
                this.visualElement.projection &&
                  ((this.visualElement.projection.isAnimationBlocked = !0),
                  (this.visualElement.projection.target = void 0)),
                Q((e) => {
                  let t = this.getAxisMotionValue(e).get() || 0;
                  if (L.test(t)) {
                    const { projection: n } = this.visualElement;
                    if (n && n.layout) {
                      const r = n.layout.layoutBox[e];
                      r && (t = X(r) * (Number.parseFloat(t) / 100));
                    }
                  }
                  this.originPoint[e] = t;
                }),
                i && E.postRender(() => i(e, t)),
                ca(this.visualElement, `transform`);
              const { animationState: a } = this.visualElement;
              a && a.setActive(`whileDrag`, !0);
            },
            a = (e, t) => {
              const {
                dragPropagation: n,
                dragDirectionLock: r,
                onDirectionLock: i,
                onDrag: a,
              } = this.getProps();
              if (!n && !this.openDragLock) return;
              const { offset: o } = t;
              if (r && this.currentDirection === null) {
                (this.currentDirection = ad(o)),
                  this.currentDirection !== null && i && i(this.currentDirection);
                return;
              }
              this.updateAxis(`x`, t.point, o),
                this.updateAxis(`y`, t.point, o),
                this.visualElement.render(),
                a && a(e, t);
            },
            o = (e, t) => this.stop(e, t),
            s = () =>
              Q(
                (e) =>
                  this.getAnimationState(e) === `paused` &&
                  this.getAxisMotionValue(e).animation?.play(),
              ),
            { dragSnapToOrigin: c } = this.getProps();
          this.panSession = new $l(
            e,
            { onSessionStart: r, onStart: i, onMove: a, onSessionEnd: o, resumeAnimation: s },
            {
              transformPagePoint: this.visualElement.getTransformPagePoint(),
              dragSnapToOrigin: c,
              contextWindow: nd(this.visualElement),
            },
          );
        }
        stop(e, t) {
          const n = this.isDragging;
          if ((this.cancel(), !n)) return;
          const { velocity: r } = t;
          this.startAnimation(r);
          const { onDragEnd: i } = this.getProps();
          i && E.postRender(() => i(e, t));
        }
        cancel() {
          this.isDragging = !1;
          const { projection: e, animationState: t } = this.visualElement;
          e && (e.isAnimationBlocked = !1),
            this.panSession && this.panSession.end(),
            (this.panSession = void 0);
          const { dragPropagation: n } = this.getProps();
          !n && this.openDragLock && (this.openDragLock(), (this.openDragLock = null)),
            t && t.setActive(`whileDrag`, !1);
        }
        updateAxis(e, t, n) {
          const { drag: r } = this.getProps();
          if (!n || !id(e, r, this.currentDirection)) return;
          let i = this.getAxisMotionValue(e),
            a = this.originPoint[e] + n[e];
          this.constraints &&
            this.constraints[e] &&
            (a = hu(a, this.constraints[e], this.elastic[e])),
            i.set(a);
        }
        resolveConstraints() {
          const { dragConstraints: e, dragElastic: t } = this.getProps(),
            n =
              this.visualElement.projection && !this.visualElement.projection.layout
                ? this.visualElement.projection.measure(!1)
                : this.visualElement.projection?.layout,
            r = this.constraints;
          e && lt(e)
            ? (this.constraints ||= this.resolveRefConstraints())
            : e && n
              ? (this.constraints = _u(n.layoutBox, e))
              : (this.constraints = !1),
            (this.elastic = Su(t)),
            r !== this.constraints &&
              n &&
              this.constraints &&
              !this.hasMutatedConstraints &&
              Q((e) => {
                this.constraints !== !1 &&
                  this.getAxisMotionValue(e) &&
                  (this.constraints[e] = xu(n.layoutBox[e], this.constraints[e]));
              });
        }
        resolveRefConstraints() {
          const { dragConstraints: e, onMeasureDragConstraints: t } = this.getProps();
          if (!e || !lt(e)) return !1;
          const n = e.current;
          oe(
            n !== null,
            "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.",
          );
          const { projection: r } = this.visualElement;
          if (!r || !r.layout) return !1;
          let i = ed(n, r.root, this.visualElement.getTransformPagePoint()),
            a = yu(r.layout.layoutBox, i);
          if (t) {
            const e = t(Nu(a));
            (this.hasMutatedConstraints = !!e), e && (a = Mu(e));
          }
          return a;
        }
        startAnimation(e) {
          const {
              drag: t,
              dragMomentum: n,
              dragElastic: r,
              dragTransition: i,
              dragSnapToOrigin: a,
              onDragTransitionEnd: o,
            } = this.getProps(),
            s = this.constraints || {},
            c = Q((o) => {
              if (!id(o, t, this.currentDirection)) return;
              let c = (s && s[o]) || {};
              a && (c = { min: 0, max: 0 });
              const l = r ? 200 : 1e6,
                u = r ? 40 : 1e7,
                d = {
                  type: `inertia`,
                  velocity: n ? e[o] : 0,
                  bounceStiffness: l,
                  bounceDamping: u,
                  timeConstant: 750,
                  restDelta: 1,
                  restSpeed: 10,
                  ...i,
                  ...c,
                };
              return this.startAxisValueAnimation(o, d);
            });
          return Promise.all(c).then(o);
        }
        startAxisValueAnimation(e, t) {
          const n = this.getAxisMotionValue(e);
          return ca(this.visualElement, e), n.start(sl(e, n, 0, t, this.visualElement, !1));
        }
        stopAnimation() {
          Q((e) => this.getAxisMotionValue(e).stop());
        }
        pauseAnimation() {
          Q((e) => this.getAxisMotionValue(e).animation?.pause());
        }
        getAnimationState(e) {
          return this.getAxisMotionValue(e).animation?.state;
        }
        getAxisMotionValue(e) {
          const t = `_drag${e.toUpperCase()}`,
            n = this.visualElement.getProps();
          return n[t] || this.visualElement.getValue(e, (n.initial ? n.initial[e] : void 0) || 0);
        }
        snapToCursor(e) {
          Q((t) => {
            const { drag: n } = this.getProps();
            if (!id(t, n, this.currentDirection)) return;
            const { projection: r } = this.visualElement,
              i = this.getAxisMotionValue(t);
            if (r && r.layout) {
              const { min: n, max: a } = r.layout.layoutBox[t];
              i.set(e[t] - K(n, a, 0.5));
            }
          });
        }
        scalePositionWithinConstraints() {
          if (!this.visualElement.current) return;
          const { drag: e, dragConstraints: t } = this.getProps(),
            { projection: n } = this.visualElement;
          if (!lt(t) || !n || !this.constraints) return;
          this.stopAnimation();
          const r = { x: 0, y: 0 };
          Q((e) => {
            const t = this.getAxisMotionValue(e);
            if (t && this.constraints !== !1) {
              const n = t.get();
              r[e] = bu({ min: n, max: n }, this.constraints[e]);
            }
          });
          const { transformTemplate: i } = this.visualElement.getProps();
          (this.visualElement.current.style.transform = i ? i({}, ``) : `none`),
            n.root && n.root.updateScroll(),
            n.updateLayout(),
            this.resolveConstraints(),
            Q((t) => {
              if (!id(t, e, null)) return;
              const n = this.getAxisMotionValue(t),
                { min: i, max: a } = this.constraints[t];
              n.set(K(i, a, r[t]));
            });
        }
        addListeners() {
          if (!this.visualElement.current) return;
          od.set(this.visualElement, this);
          const e = this.visualElement.current,
            t = Hl(e, `pointerdown`, (e) => {
              const { drag: t, dragListener: n = !0 } = this.getProps();
              t && n && this.start(e);
            }),
            n = () => {
              const { dragConstraints: e } = this.getProps();
              lt(e) && e.current && (this.constraints = this.resolveRefConstraints());
            },
            { projection: r } = this.visualElement,
            i = r.addEventListener(`measure`, n);
          r && !r.layout && (r.root && r.root.updateScroll(), r.updateLayout()), E.read(n);
          const a = Ll(window, `resize`, () => this.scalePositionWithinConstraints()),
            o = r.addEventListener(`didUpdate`, ({ delta: e, hasLayoutChanged: t }) => {
              this.isDragging &&
                t &&
                (Q((t) => {
                  const n = this.getAxisMotionValue(t);
                  n && ((this.originPoint[t] += e[t].translate), n.set(n.get() + e[t].translate));
                }),
                this.visualElement.render());
            });
          return () => {
            a(), t(), i(), o && o();
          };
        }
        getProps() {
          const e = this.visualElement.getProps(),
            {
              drag: t = !1,
              dragDirectionLock: n = !1,
              dragPropagation: r = !1,
              dragConstraints: i = !1,
              dragElastic: a = Tu,
              dragMomentum: o = !0,
            } = e;
          return {
            ...e,
            drag: t,
            dragDirectionLock: n,
            dragPropagation: r,
            dragConstraints: i,
            dragElastic: a,
            dragMomentum: o,
          };
        }
      });
  }),
  ld,
  ud = n(() => {
    kl(),
      T(),
      cd(),
      (ld = class extends Y {
        constructor(e) {
          super(e),
            (this.removeGroupControls = S),
            (this.removeListeners = S),
            (this.controls = new sd(e));
        }
        mount() {
          const { dragControls: e } = this.node.getProps();
          e && (this.removeGroupControls = e.subscribe(this.controls)),
            (this.removeListeners = this.controls.addListeners() || S);
        }
        unmount() {
          this.removeGroupControls(), this.removeListeners();
        }
      });
  }),
  dd,
  fd,
  pd = n(() => {
    eu(),
      Ul(),
      kl(),
      T(),
      rd(),
      k(),
      (dd = (e) => (t, n) => {
        e && E.postRender(() => e(t, n));
      }),
      (fd = class extends Y {
        constructor() {
          super(...arguments), (this.removePointerDownListener = S);
        }
        onPointerDown(e) {
          this.session = new $l(e, this.createPanHandlers(), {
            transformPagePoint: this.node.getTransformPagePoint(),
            contextWindow: nd(this.node),
          });
        }
        createPanHandlers() {
          const {
            onPanSessionStart: e,
            onPanStart: t,
            onPan: n,
            onPanEnd: r,
          } = this.node.getProps();
          return {
            onSessionStart: dd(e),
            onStart: dd(t),
            onMove: n,
            onEnd: (e, t) => {
              delete this.session, r && E.postRender(() => r(e, t));
            },
          };
        }
        mount() {
          this.removePointerDownListener = Hl(this.node.current, `pointerdown`, (e) =>
            this.onPointerDown(e),
          );
        }
        update() {
          this.session && this.session.updateHandlers(this.createPanHandlers());
        }
        unmount() {
          this.removePointerDownListener(), this.session && this.session.end();
        }
      });
  }),
  md,
  hd = n(() => {
    md = { hasAnimatedSinceResize: !0, hasEverUpdated: !1 };
  });
function gd(e, t) {
  return t.max === t.min ? 0 : (e / (t.max - t.min)) * 100;
}
var _d,
  vd = n(() => {
    z(),
      (_d = {
        correct: (e, t) => {
          if (!t.target) return e;
          if (typeof e == `string`)
            if (R.test(e)) e = Number.parseFloat(e);
            else return e;
          return `${gd(e, t.target.x)}% ${gd(e, t.target.y)}%`;
        },
      });
  }),
  yd,
  bd = n(() => {
    q(),
      G(),
      (yd = {
        correct: (e, { treeScale: t, projectionDelta: n }) => {
          const r = e,
            i = W.parse(e);
          if (i.length > 5) return r;
          const a = W.createTransformer(e),
            o = typeof i[0] == `number` ? 0 : 1,
            s = n.x.scale * t.x,
            c = n.y.scale * t.y;
          (i[0 + o] /= s), (i[1 + o] /= c);
          const l = K(s, c, 0.5);
          return (
            typeof i[2 + o] == `number` && (i[2 + o] /= l),
            typeof i[3 + o] == `number` && (i[3 + o] /= l),
            a(i)
          );
        },
      });
  });
function xd(e) {
  const [t, n] = ee(),
    r = (0, Cd.useContext)(s);
  return (0, Sd.jsx)(wd, {
    ...e,
    layoutGroup: r,
    switchLayoutGroup: (0, Cd.useContext)(Ct),
    isPresent: t,
    safeToRemove: n,
  });
}
var Sd,
  Cd,
  wd,
  Td,
  Ed = n(() => {
    (Sd = a()),
      (Cd = t(i(), 1)),
      y(),
      c(),
      wt(),
      hd(),
      vd(),
      bd(),
      rr(),
      xt(),
      k(),
      (wd = class extends Cd.Component {
        componentDidMount() {
          const {
              visualElement: e,
              layoutGroup: t,
              switchLayoutGroup: n,
              layoutId: r,
            } = this.props,
            { projection: i } = e;
          tr(Td),
            i &&
              (t.group && t.group.add(i),
              n && n.register && r && n.register(i),
              i.root.didUpdate(),
              i.addEventListener(`animationComplete`, () => {
                this.safeToRemove();
              }),
              i.setOptions({ ...i.options, onExitComplete: () => this.safeToRemove() })),
            (md.hasEverUpdated = !0);
        }
        getSnapshotBeforeUpdate(e) {
          const { layoutDependency: t, visualElement: n, drag: r, isPresent: i } = this.props,
            a = n.projection;
          return a
            ? ((a.isPresent = i),
              r || e.layoutDependency !== t || t === void 0 ? a.willUpdate() : this.safeToRemove(),
              e.isPresent !== i &&
                (i
                  ? a.promote()
                  : a.relegate() ||
                    E.postRender(() => {
                      const e = a.getStack();
                      (!e || !e.members.length) && this.safeToRemove();
                    })),
              null)
            : null;
        }
        componentDidUpdate() {
          const { projection: e } = this.props.visualElement;
          e &&
            (e.root.didUpdate(),
            yt.postRender(() => {
              !e.currentAnimation && e.isLead() && this.safeToRemove();
            }));
        }
        componentWillUnmount() {
          const { visualElement: e, layoutGroup: t, switchLayoutGroup: n } = this.props,
            { projection: r } = e;
          r &&
            (r.scheduleCheckAfterUnmount(),
            t && t.group && t.group.remove(r),
            n && n.deregister && n.deregister(r));
        }
        safeToRemove() {
          const { safeToRemove: e } = this.props;
          e && e();
        }
        render() {
          return null;
        }
      }),
      (Td = {
        borderRadius: {
          ..._d,
          applyTo: [
            `borderTopLeftRadius`,
            `borderTopRightRadius`,
            `borderBottomLeftRadius`,
            `borderBottomRightRadius`,
          ],
        },
        borderTopLeftRadius: _d,
        borderTopRightRadius: _d,
        borderBottomLeftRadius: _d,
        borderBottomRightRadius: _d,
        boxShadow: yd,
      });
  });
function Dd(e, t, n) {
  const r = j(e) ? e : Zi(e);
  return r.start(sl(``, r, t, n)), r.animation;
}
var Od = n(() => {
  na(), M(), cl();
});
function kd(e) {
  return e instanceof SVGElement && e.tagName !== `svg`;
}
var Ad = n(() => {}),
  jd,
  Md = n(() => {
    jd = (e, t) => e.depth - t.depth;
  }),
  Nd,
  Pd = n(() => {
    Ki(),
      Md(),
      (Nd = class {
        constructor() {
          (this.children = []), (this.isDirty = !1);
        }
        add(e) {
          Wi(this.children, e), (this.isDirty = !0);
        }
        remove(e) {
          Gi(this.children, e), (this.isDirty = !0);
        }
        forEach(e) {
          this.isDirty && this.children.sort(jd), (this.isDirty = !1), this.children.forEach(e);
        }
      });
  });
function Fd(e, t) {
  const n = H.now(),
    r = ({ timestamp: i }) => {
      const a = i - n;
      a >= t && (D(r), e(a - t));
    };
  return E.read(r, !0), () => D(r);
}
var Id = n(() => {
  Ui(), k();
});
function Ld(e, t, n, r, i, a) {
  i
    ? ((e.opacity = K(0, n.opacity === void 0 ? 1 : n.opacity, Wd(r))),
      (e.opacityExit = K(t.opacity === void 0 ? 1 : t.opacity, 0, Gd(r))))
    : a &&
      (e.opacity = K(
        t.opacity === void 0 ? 1 : t.opacity,
        n.opacity === void 0 ? 1 : n.opacity,
        r,
      ));
  for (let i = 0; i < Vd; i++) {
    let a = `border${Bd[i]}Radius`,
      o = Rd(t, a),
      s = Rd(n, a);
    (o === void 0 && s === void 0) ||
      ((o ||= 0),
      (s ||= 0),
      o === 0 || s === 0 || Ud(o) === Ud(s)
        ? ((e[a] = Math.max(K(Hd(o), Hd(s), r), 0)), (L.test(s) || L.test(o)) && (e[a] += `%`))
        : (e[a] = s));
  }
  (t.rotate || n.rotate) && (e.rotate = K(t.rotate || 0, n.rotate || 0, r));
}
function Rd(e, t) {
  return e[t] === void 0 ? e.borderRadius : e[t];
}
function zd(e, t, n) {
  return (r) => (r < e ? 0 : r > t ? 1 : n(ue(e, t, r)));
}
var Bd,
  Vd,
  Hd,
  Ud,
  Wd,
  Gd,
  Kd = n(() => {
    T(),
      Na(),
      q(),
      z(),
      (Bd = [`TopLeft`, `TopRight`, `BottomLeft`, `BottomRight`]),
      (Vd = Bd.length),
      (Hd = (e) => (typeof e == `string` ? Number.parseFloat(e) : e)),
      (Ud = (e) => typeof e == `number` || R.test(e)),
      (Wd = zd(0, 0.5, ja)),
      (Gd = zd(0.5, 0.95, S));
  });
function qd(e, t) {
  (e.min = t.min), (e.max = t.max);
}
function $(e, t) {
  qd(e.x, t.x), qd(e.y, t.y);
}
function Jd(e, t) {
  (e.translate = t.translate),
    (e.scale = t.scale),
    (e.originPoint = t.originPoint),
    (e.origin = t.origin);
}
var Yd = n(() => {});
function Xd(e, t, n, r, i) {
  return (e -= t), (e = Hu(e, 1 / n, r)), i !== void 0 && (e = Hu(e, 1 / i, r)), e;
}
function Zd(e, t = 0, n = 1, r = 0.5, i, a = e, o = e) {
  if (
    (L.test(t) && ((t = Number.parseFloat(t)), (t = K(o.min, o.max, t / 100) - o.min)),
    typeof t != `number`)
  )
    return;
  let s = K(a.min, a.max, r);
  e === a && (s -= t), (e.min = Xd(e.min, t, n, s, i)), (e.max = Xd(e.max, t, n, s, i));
}
function Qd(e, t, [n, r, i], a, o) {
  Zd(e, t[n], t[r], t[i], t.scale, a, o);
}
function $d(e, t, n, r) {
  Qd(e.x, t, ef, n ? n.x : void 0, r ? r.x : void 0),
    Qd(e.y, t, tf, n ? n.y : void 0, r ? r.y : void 0);
}
var ef,
  tf,
  nf = n(() => {
    q(), z(), Qu(), (ef = [`x`, `scaleX`, `originX`]), (tf = [`y`, `scaleY`, `originY`]);
  });
function rf(e) {
  return e.translate === 0 && e.scale === 1;
}
function af(e) {
  return rf(e.x) && rf(e.y);
}
function of(e, t) {
  return e.min === t.min && e.max === t.max;
}
function sf(e, t) {
  return of(e.x, t.x) && of(e.y, t.y);
}
function cf(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function lf(e, t) {
  return cf(e.x, t.x) && cf(e.y, t.y);
}
function uf(e) {
  return X(e.x) / X(e.y);
}
function df(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
var ff = n(() => {
    mu();
  }),
  pf,
  mf = n(() => {
    Ki(),
      (pf = class {
        constructor() {
          this.members = [];
        }
        add(e) {
          Wi(this.members, e), e.scheduleRender();
        }
        remove(e) {
          if (
            (Gi(this.members, e), e === this.prevLead && (this.prevLead = void 0), e === this.lead)
          ) {
            const e = this.members[this.members.length - 1];
            e && this.promote(e);
          }
        }
        relegate(e) {
          const t = this.members.findIndex((t) => e === t);
          if (t === 0) return !1;
          let n;
          for (let e = t; e >= 0; e--) {
            const t = this.members[e];
            if (t.isPresent !== !1) {
              n = t;
              break;
            }
          }
          return n ? (this.promote(n), !0) : !1;
        }
        promote(e, t) {
          const n = this.lead;
          if (e !== n && ((this.prevLead = n), (this.lead = e), e.show(), n)) {
            n.instance && n.scheduleRender(),
              e.scheduleRender(),
              (e.resumeFrom = n),
              t && (e.resumeFrom.preserveOpacity = !0),
              n.snapshot &&
                ((e.snapshot = n.snapshot),
                (e.snapshot.latestValues = n.animationValues || n.latestValues)),
              e.root && e.root.isUpdating && (e.isLayoutDirty = !0);
            const { crossfade: r } = e.options;
            r === !1 && n.hide();
          }
        }
        exitAnimationComplete() {
          this.members.forEach((e) => {
            const { options: t, resumingFrom: n } = e;
            t.onExitComplete && t.onExitComplete(),
              n && n.options.onExitComplete && n.options.onExitComplete();
          });
        }
        scheduleRender() {
          this.members.forEach((e) => {
            e.instance && e.scheduleRender(!1);
          });
        }
        removeLeadSnapshot() {
          this.lead && this.lead.snapshot && (this.lead.snapshot = void 0);
        }
      });
  });
function hf(e, t, n) {
  let r = ``,
    i = e.x.translate / t.x,
    a = e.y.translate / t.y,
    o = n?.z || 0;
  if (
    ((i || a || o) && (r = `translate3d(${i}px, ${a}px, ${o}px) `),
    (t.x !== 1 || t.y !== 1) && (r += `scale(${1 / t.x}, ${1 / t.y}) `),
    n)
  ) {
    const { transformPerspective: e, rotate: t, rotateX: i, rotateY: a, skewX: o, skewY: s } = n;
    e && (r = `perspective(${e}px) ${r}`),
      t && (r += `rotate(${t}deg) `),
      i && (r += `rotateX(${i}deg) `),
      a && (r += `rotateY(${a}deg) `),
      o && (r += `skewX(${o}deg) `),
      s && (r += `skewY(${s}deg) `);
  }
  const s = e.x.scale * t.x,
    c = e.y.scale * t.y;
  return (s !== 1 || c !== 1) && (r += `scale(${s}, ${c})`), r || `none`;
}
var gf = n(() => {});
function _f(e, t, n, r) {
  const { latestValues: i } = t;
  i[e] && ((n[e] = i[e]), t.setStaticValue(e, 0), r && (r[e] = 0));
}
function vf(e) {
  if (((e.hasCheckedOptimisedAppear = !0), e.root === e)) return;
  const { visualElement: t } = e.options;
  if (!t) return;
  const n = ua(t);
  if (window.MotionHasOptimisedAnimation(n, `transform`)) {
    const { layout: t, layoutId: r } = e.options;
    window.MotionCancelOptimisedAnimation(n, `transform`, E, !(t || r));
  }
  const { parent: r } = e;
  r && !r.hasCheckedOptimisedAppear && vf(r);
}
function yf({
  attachResizeListener: e,
  defaultParent: t,
  measureScroll: n,
  checkIsScrollRoot: r,
  resetTransform: i,
}) {
  return class {
    constructor(e = {}, n = t?.()) {
      (this.id = Kf++),
        (this.animationId = 0),
        (this.children = new Set()),
        (this.options = {}),
        (this.isTreeAnimating = !1),
        (this.isAnimationBlocked = !1),
        (this.isLayoutDirty = !1),
        (this.isProjectionDirty = !1),
        (this.isSharedProjectionDirty = !1),
        (this.isTransformDirty = !1),
        (this.updateManuallyBlocked = !1),
        (this.updateBlockedByResize = !1),
        (this.isUpdating = !1),
        (this.isSVG = !1),
        (this.needsReset = !1),
        (this.shouldResetTransform = !1),
        (this.hasCheckedOptimisedAppear = !1),
        (this.treeScale = { x: 1, y: 1 }),
        (this.eventHandlers = new Map()),
        (this.hasTreeAnimated = !1),
        (this.updateScheduled = !1),
        (this.scheduleUpdate = () => this.update()),
        (this.projectionUpdateScheduled = !1),
        (this.checkUpdateFailed = () => {
          this.isUpdating && ((this.isUpdating = !1), this.clearAllSnapshots());
        }),
        (this.updateProjection = () => {
          (this.projectionUpdateScheduled = !1),
            Hf && (Vf.totalNodes = Vf.resolvedTargetDeltas = Vf.recalculatedProjection = 0),
            this.nodes.forEach(Sf),
            this.nodes.forEach(kf),
            this.nodes.forEach(Af),
            this.nodes.forEach(Cf),
            Hf && window.MotionDebug.record(Vf);
        }),
        (this.resolvedRelativeTargetAt = 0),
        (this.hasProjected = !1),
        (this.isVisible = !0),
        (this.animationProgress = 0),
        (this.sharedNodes = new Map()),
        (this.latestValues = e),
        (this.root = n ? n.root || n : this),
        (this.path = n ? [...n.path, n] : []),
        (this.parent = n),
        (this.depth = n ? n.depth + 1 : 0);
      for (let e = 0; e < this.path.length; e++) this.path[e].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Nd());
    }
    addEventListener(e, t) {
      return (
        this.eventHandlers.has(e) || this.eventHandlers.set(e, new qi()),
        this.eventHandlers.get(e).add(t)
      );
    }
    notifyListeners(e, ...t) {
      const n = this.eventHandlers.get(e);
      n && n.notify(...t);
    }
    hasListeners(e) {
      return this.eventHandlers.has(e);
    }
    mount(t, n = this.root.hasTreeAnimated) {
      if (this.instance) return;
      (this.isSVG = kd(t)), (this.instance = t);
      const { layoutId: r, layout: i, visualElement: a } = this.options;
      if (
        (a && !a.current && a.mount(t),
        this.root.nodes.add(this),
        this.parent && this.parent.children.add(this),
        n && (i || r) && (this.isLayoutDirty = !0),
        e)
      ) {
        let n,
          r = () => (this.root.updateBlockedByResize = !1);
        e(t, () => {
          (this.root.updateBlockedByResize = !0),
            n && n(),
            (n = Fd(r, 250)),
            md.hasAnimatedSinceResize && ((md.hasAnimatedSinceResize = !1), this.nodes.forEach(Of));
        });
      }
      r && this.root.registerSharedNode(r, this),
        this.options.animate !== !1 &&
          a &&
          (r || i) &&
          this.addEventListener(
            `didUpdate`,
            ({ delta: e, hasLayoutChanged: t, hasRelativeTargetChanged: n, layout: r }) => {
              if (this.isTreeAnimationBlocked()) {
                (this.target = void 0), (this.relativeTarget = void 0);
                return;
              }
              const i = this.options.transition || a.getDefaultTransition() || qf,
                { onLayoutAnimationStart: o, onLayoutAnimationComplete: s } = a.getProps(),
                c = !this.targetLayout || !lf(this.targetLayout, r) || n,
                l = !t && n;
              if (
                this.options.layoutRoot ||
                (this.resumeFrom && this.resumeFrom.instance) ||
                l ||
                (t && (c || !this.currentAnimation))
              ) {
                this.resumeFrom &&
                  ((this.resumingFrom = this.resumeFrom),
                  (this.resumingFrom.resumingFrom = void 0)),
                  this.setAnimationOrigin(e, l);
                const t = { ...Br(i, `layout`), onPlay: o, onComplete: s };
                (a.shouldReduceMotion || this.options.layoutRoot) && ((t.delay = 0), (t.type = !1)),
                  this.startAnimation(t);
              } else
                t || Of(this),
                  this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
              this.targetLayout = r;
            },
          );
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const e = this.getStack();
      e && e.remove(this),
        this.parent && this.parent.children.delete(this),
        (this.instance = void 0),
        D(this.updateProjection);
    }
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    isTreeAnimationBlocked() {
      return this.isAnimationBlocked || (this.parent && this.parent.isTreeAnimationBlocked()) || !1;
    }
    startUpdate() {
      this.isUpdateBlocked() ||
        ((this.isUpdating = !0), this.nodes && this.nodes.forEach(jf), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: e } = this.options;
      return e && e.getProps().transformTemplate;
    }
    willUpdate(e = !0) {
      if (((this.root.hasTreeAnimated = !0), this.root.isUpdateBlocked())) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (
        (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && vf(this),
        !this.root.isUpdating && this.root.startUpdate(),
        this.isLayoutDirty)
      )
        return;
      this.isLayoutDirty = !0;
      for (let e = 0; e < this.path.length; e++) {
        const t = this.path[e];
        (t.shouldResetTransform = !0),
          t.updateScroll(`snapshot`),
          t.options.layoutRoot && t.willUpdate(!1);
      }
      const { layoutId: t, layout: n } = this.options;
      if (t === void 0 && !n) return;
      const r = this.getTransformTemplate();
      (this.prevTransformTemplateValue = r ? r(this.latestValues, ``) : void 0),
        this.updateSnapshot(),
        e && this.notifyListeners(`willUpdate`);
    }
    update() {
      if (((this.updateScheduled = !1), this.isUpdateBlocked())) {
        this.unblockUpdate(), this.clearAllSnapshots(), this.nodes.forEach(Tf);
        return;
      }
      this.isUpdating || this.nodes.forEach(Ef),
        (this.isUpdating = !1),
        this.nodes.forEach(Df),
        this.nodes.forEach(bf),
        this.nodes.forEach(xf),
        this.clearAllSnapshots();
      const e = H.now();
      (O.delta = P(0, 1e3 / 60, e - O.timestamp)),
        (O.timestamp = e),
        (O.isProcessing = !0),
        xe.update.process(O),
        xe.preRender.process(O),
        xe.render.process(O),
        (O.isProcessing = !1);
    }
    didUpdate() {
      this.updateScheduled || ((this.updateScheduled = !0), yt.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(wf), this.sharedNodes.forEach(Mf);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled ||
        ((this.projectionUpdateScheduled = !0), E.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      E.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure());
    }
    updateLayout() {
      if (
        !this.instance ||
        (this.updateScroll(),
        !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)
      )
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let e = 0; e < this.path.length; e++) this.path[e].updateScroll();
      const e = this.layout;
      (this.layout = this.measure(!1)),
        (this.layoutCorrected = Z()),
        (this.isLayoutDirty = !1),
        (this.projectionDelta = void 0),
        this.notifyListeners(`measure`, this.layout.layoutBox);
      const { visualElement: t } = this.options;
      t && t.notify(`LayoutMeasure`, this.layout.layoutBox, e ? e.layoutBox : void 0);
    }
    updateScroll(e = `measure`) {
      let t = !!(this.options.layoutScroll && this.instance);
      if (
        (this.scroll &&
          this.scroll.animationId === this.root.animationId &&
          this.scroll.phase === e &&
          (t = !1),
        t)
      ) {
        const t = r(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: e,
          isRoot: t,
          offset: n(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : t,
        };
      }
    }
    resetTransform() {
      if (!i) return;
      const e = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
        t = this.projectionDelta && !af(this.projectionDelta),
        n = this.getTransformTemplate(),
        r = n ? n(this.latestValues, ``) : void 0,
        a = r !== this.prevTransformTemplateValue;
      e &&
        (t || Ru(this.latestValues) || a) &&
        (i(this.instance, r), (this.shouldResetTransform = !1), this.scheduleRender());
    }
    measure(e = !0) {
      let t = this.measurePageBox(),
        n = this.removeElementScroll(t);
      return (
        e && (n = this.removeTransform(n)),
        Rf(n),
        {
          animationId: this.root.animationId,
          measuredBox: t,
          layoutBox: n,
          latestValues: {},
          source: this.id,
        }
      );
    }
    measurePageBox() {
      const { visualElement: e } = this.options;
      if (!e) return Z();
      const t = e.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Bf))) {
        const { scroll: e } = this.root;
        e && (qu(t.x, e.offset.x), qu(t.y, e.offset.y));
      }
      return t;
    }
    removeElementScroll(e) {
      const t = Z();
      if (($(t, e), this.scroll?.wasRoot)) return t;
      for (let n = 0; n < this.path.length; n++) {
        const r = this.path[n],
          { scroll: i, options: a } = r;
        r !== this.root &&
          i &&
          a.layoutScroll &&
          (i.wasRoot && $(t, e), qu(t.x, i.offset.x), qu(t.y, i.offset.y));
      }
      return t;
    }
    applyTransform(e, t = !1) {
      const n = Z();
      $(n, e);
      for (let e = 0; e < this.path.length; e++) {
        const r = this.path[e];
        !t &&
          r.options.layoutScroll &&
          r.scroll &&
          r !== r.root &&
          Yu(n, { x: -r.scroll.offset.x, y: -r.scroll.offset.y }),
          Ru(r.latestValues) && Yu(n, r.latestValues);
      }
      return Ru(this.latestValues) && Yu(n, this.latestValues), n;
    }
    removeTransform(e) {
      const t = Z();
      $(t, e);
      for (let e = 0; e < this.path.length; e++) {
        const n = this.path[e];
        if (!n.instance || !Ru(n.latestValues)) continue;
        Lu(n.latestValues) && n.updateSnapshot();
        const r = Z();
        $(r, n.measurePageBox()),
          $d(t, n.latestValues, n.snapshot ? n.snapshot.layoutBox : void 0, r);
      }
      return Ru(this.latestValues) && $d(t, this.latestValues), t;
    }
    setTargetDelta(e) {
      (this.targetDelta = e), this.root.scheduleUpdateProjection(), (this.isProjectionDirty = !0);
    }
    setOptions(e) {
      this.options = {
        ...this.options,
        ...e,
        crossfade: e.crossfade === void 0 ? !0 : e.crossfade,
      };
    }
    clearMeasurements() {
      (this.scroll = void 0),
        (this.layout = void 0),
        (this.snapshot = void 0),
        (this.prevTransformTemplateValue = void 0),
        (this.targetDelta = void 0),
        (this.target = void 0),
        (this.isLayoutDirty = !1);
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent &&
        this.relativeParent.resolvedRelativeTargetAt !== O.timestamp &&
        this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(e = !1) {
      const t = this.getLead();
      (this.isProjectionDirty ||= t.isProjectionDirty),
        (this.isTransformDirty ||= t.isTransformDirty),
        (this.isSharedProjectionDirty ||= t.isSharedProjectionDirty);
      const n = !!this.resumingFrom || this !== t;
      if (
        !(
          e ||
          (n && this.isSharedProjectionDirty) ||
          this.isProjectionDirty ||
          this.parent?.isProjectionDirty ||
          this.attemptToResolveRelativeTarget ||
          this.root.updateBlockedByResize
        )
      )
        return;
      const { layout: r, layoutId: i } = this.options;
      if (!(!this.layout || !(r || i))) {
        if (
          ((this.resolvedRelativeTargetAt = O.timestamp), !this.targetDelta && !this.relativeTarget)
        ) {
          const e = this.getClosestProjectingParent();
          e && e.layout && this.animationProgress !== 1
            ? ((this.relativeParent = e),
              this.forceRelativeParentToResolveTarget(),
              (this.relativeTarget = Z()),
              (this.relativeTargetOrigin = Z()),
              su(this.relativeTargetOrigin, this.layout.layoutBox, e.layout.layoutBox),
              $(this.relativeTarget, this.relativeTargetOrigin))
            : (this.relativeParent = this.relativeTarget = void 0);
        }
        if (!(!this.relativeTarget && !this.targetDelta)) {
          if (
            (this.target || ((this.target = Z()), (this.targetWithTransforms = Z())),
            this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.relativeParent &&
            this.relativeParent.target
              ? (this.forceRelativeParentToResolveTarget(),
                au(this.target, this.relativeTarget, this.relativeParent.target))
              : this.targetDelta
                ? (this.resumingFrom
                    ? (this.target = this.applyTransform(this.layout.layoutBox))
                    : $(this.target, this.layout.layoutBox),
                  Gu(this.target, this.targetDelta))
                : $(this.target, this.layout.layoutBox),
            this.attemptToResolveRelativeTarget)
          ) {
            this.attemptToResolveRelativeTarget = !1;
            const e = this.getClosestProjectingParent();
            e &&
            !!e.resumingFrom == !!this.resumingFrom &&
            !e.options.layoutScroll &&
            e.target &&
            this.animationProgress !== 1
              ? ((this.relativeParent = e),
                this.forceRelativeParentToResolveTarget(),
                (this.relativeTarget = Z()),
                (this.relativeTargetOrigin = Z()),
                su(this.relativeTargetOrigin, this.target, e.target),
                $(this.relativeTarget, this.relativeTargetOrigin))
              : (this.relativeParent = this.relativeTarget = void 0);
          }
          Hf && Vf.resolvedTargetDeltas++;
        }
      }
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Lu(this.parent.latestValues) || zu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!(
        (this.relativeTarget || this.targetDelta || this.options.layoutRoot) &&
        this.layout
      );
    }
    calcProjection() {
      let e = this.getLead(),
        t = !!this.resumingFrom || this !== e,
        n = !0;
      if (
        ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (n = !1),
        t && (this.isSharedProjectionDirty || this.isTransformDirty) && (n = !1),
        this.resolvedRelativeTargetAt === O.timestamp && (n = !1),
        n)
      )
        return;
      const { layout: r, layoutId: i } = this.options;
      if (
        ((this.isTreeAnimating = !!(
          (this.parent && this.parent.isTreeAnimating) ||
          this.currentAnimation ||
          this.pendingAnimation
        )),
        this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0),
        !this.layout || !(r || i))
      )
        return;
      $(this.layoutCorrected, this.layout.layoutBox);
      const a = this.treeScale.x,
        o = this.treeScale.y;
      Ku(this.layoutCorrected, this.treeScale, this.path, t),
        e.layout &&
          !e.target &&
          (this.treeScale.x !== 1 || this.treeScale.y !== 1) &&
          ((e.target = e.layout.layoutBox), (e.targetWithTransforms = Z()));
      const { target: s } = e;
      if (!s) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta
        ? this.createProjectionDeltas()
        : (Jd(this.prevProjectionDelta.x, this.projectionDelta.x),
          Jd(this.prevProjectionDelta.y, this.projectionDelta.y)),
        ru(this.projectionDelta, this.layoutCorrected, s, this.latestValues),
        (this.treeScale.x !== a ||
          this.treeScale.y !== o ||
          !df(this.projectionDelta.x, this.prevProjectionDelta.x) ||
          !df(this.projectionDelta.y, this.prevProjectionDelta.y)) &&
          ((this.hasProjected = !0),
          this.scheduleRender(),
          this.notifyListeners(`projectionUpdate`, s)),
        Hf && Vf.recalculatedProjection++;
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(e = !0) {
      var t;
      if (((t = this.options.visualElement) == null || t.scheduleRender(), e)) {
        const e = this.getStack();
        e && e.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      (this.prevProjectionDelta = Ou()),
        (this.projectionDelta = Ou()),
        (this.projectionDeltaWithTransform = Ou());
    }
    setAnimationOrigin(e, t = !1) {
      const n = this.snapshot,
        r = n ? n.latestValues : {},
        i = { ...this.latestValues },
        a = Ou();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) &&
        (this.relativeTarget = this.relativeTargetOrigin = void 0),
        (this.attemptToResolveRelativeTarget = !t);
      const o = Z(),
        s = (n ? n.source : void 0) !== (this.layout ? this.layout.source : void 0),
        c = this.getStack(),
        l = !c || c.members.length <= 1,
        u = !!(s && !l && this.options.crossfade === !0 && !this.path.some(If));
      this.animationProgress = 0;
      let d;
      (this.mixTargetDelta = (t) => {
        const n = t / 1e3;
        Nf(a.x, e.x, n),
          Nf(a.y, e.y, n),
          this.setTargetDelta(a),
          this.relativeTarget &&
            this.relativeTargetOrigin &&
            this.layout &&
            this.relativeParent &&
            this.relativeParent.layout &&
            (su(o, this.layout.layoutBox, this.relativeParent.layout.layoutBox),
            Ff(this.relativeTarget, this.relativeTargetOrigin, o, n),
            d && sf(this.relativeTarget, d) && (this.isProjectionDirty = !1),
            (d ||= Z()),
            $(d, this.relativeTarget)),
          s && ((this.animationValues = i), Ld(i, r, this.latestValues, n, u, l)),
          this.root.scheduleUpdateProjection(),
          this.scheduleRender(),
          (this.animationProgress = n);
      }),
        this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(e) {
      this.notifyListeners(`animationStart`),
        this.currentAnimation && this.currentAnimation.stop(),
        this.resumingFrom &&
          this.resumingFrom.currentAnimation &&
          this.resumingFrom.currentAnimation.stop(),
        (this.pendingAnimation &&= (D(this.pendingAnimation), void 0)),
        (this.pendingAnimation = E.update(() => {
          (md.hasAnimatedSinceResize = !0),
            (this.currentAnimation = Dd(0, Gf, {
              ...e,
              onUpdate: (t) => {
                this.mixTargetDelta(t), e.onUpdate && e.onUpdate(t);
              },
              onComplete: () => {
                e.onComplete && e.onComplete(), this.completeAnimation();
              },
            })),
            this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation),
            (this.pendingAnimation = void 0);
        }));
    }
    completeAnimation() {
      this.resumingFrom &&
        ((this.resumingFrom.currentAnimation = void 0),
        (this.resumingFrom.preserveOpacity = void 0));
      const e = this.getStack();
      e && e.exitAnimationComplete(),
        (this.resumingFrom = this.currentAnimation = this.animationValues = void 0),
        this.notifyListeners(`animationComplete`);
    }
    finishAnimation() {
      this.currentAnimation &&
        (this.mixTargetDelta && this.mixTargetDelta(Gf), this.currentAnimation.stop()),
        this.completeAnimation();
    }
    applyTransformsToTarget() {
      let e = this.getLead(),
        { targetWithTransforms: t, target: n, layout: r, latestValues: i } = e;
      if (!(!t || !n || !r)) {
        if (
          this !== e &&
          this.layout &&
          r &&
          zf(this.options.animationType, this.layout.layoutBox, r.layoutBox)
        ) {
          n = this.target || Z();
          const t = X(this.layout.layoutBox.x);
          (n.x.min = e.target.x.min), (n.x.max = n.x.min + t);
          const r = X(this.layout.layoutBox.y);
          (n.y.min = e.target.y.min), (n.y.max = n.y.min + r);
        }
        $(t, n), Yu(t, i), ru(this.projectionDeltaWithTransform, this.layoutCorrected, t, i);
      }
    }
    registerSharedNode(e, t) {
      this.sharedNodes.has(e) || this.sharedNodes.set(e, new pf()), this.sharedNodes.get(e).add(t);
      const n = t.options.initialPromotionConfig;
      t.promote({
        transition: n ? n.transition : void 0,
        preserveFollowOpacity:
          n && n.shouldPreserveFollowOpacity ? n.shouldPreserveFollowOpacity(t) : void 0,
      });
    }
    isLead() {
      const e = this.getStack();
      return e ? e.lead === this : !0;
    }
    getLead() {
      const { layoutId: e } = this.options;
      return (e && this.getStack()?.lead) || this;
    }
    getPrevLead() {
      const { layoutId: e } = this.options;
      return e ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: e } = this.options;
      if (e) return this.root.sharedNodes.get(e);
    }
    promote({ needsReset: e, transition: t, preserveFollowOpacity: n } = {}) {
      const r = this.getStack();
      r && r.promote(this, n),
        e && ((this.projectionDelta = void 0), (this.needsReset = !0)),
        t && this.setOptions({ transition: t });
    }
    relegate() {
      const e = this.getStack();
      return e ? e.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: e } = this.options;
      if (!e) return;
      let t = !1,
        { latestValues: n } = e;
      if (
        ((n.z || n.rotate || n.rotateX || n.rotateY || n.rotateZ || n.skewX || n.skewY) && (t = !0),
        !t)
      )
        return;
      const r = {};
      n.z && _f(`z`, e, r, this.animationValues);
      for (let t = 0; t < Uf.length; t++)
        _f(`rotate${Uf[t]}`, e, r, this.animationValues),
          _f(`skew${Uf[t]}`, e, r, this.animationValues);
      e.render();
      for (const t in r)
        e.setStaticValue(t, r[t]), this.animationValues && (this.animationValues[t] = r[t]);
      e.scheduleRender();
    }
    getProjectionStyles(e) {
      if (!this.instance || this.isSVG) return;
      if (!this.isVisible) return Wf;
      const t = { visibility: `` },
        n = this.getTransformTemplate();
      if (this.needsReset)
        return (
          (this.needsReset = !1),
          (t.opacity = ``),
          (t.pointerEvents = Jt(e?.pointerEvents) || ``),
          (t.transform = n ? n(this.latestValues, ``) : `none`),
          t
        );
      const r = this.getLead();
      if (!this.projectionDelta || !this.layout || !r.target) {
        const t = {};
        return (
          this.options.layoutId &&
            ((t.opacity = this.latestValues.opacity === void 0 ? 1 : this.latestValues.opacity),
            (t.pointerEvents = Jt(e?.pointerEvents) || ``)),
          this.hasProjected &&
            !Ru(this.latestValues) &&
            ((t.transform = n ? n({}, ``) : `none`), (this.hasProjected = !1)),
          t
        );
      }
      const i = r.animationValues || r.latestValues;
      this.applyTransformsToTarget(),
        (t.transform = hf(this.projectionDeltaWithTransform, this.treeScale, i)),
        n && (t.transform = n(i, t.transform));
      const { x: a, y: o } = this.projectionDelta;
      (t.transformOrigin = `${a.origin * 100}% ${o.origin * 100}% 0`),
        r.animationValues
          ? (t.opacity =
              r === this
                ? (i.opacity ?? this.latestValues.opacity ?? 1)
                : this.preserveOpacity
                  ? this.latestValues.opacity
                  : i.opacityExit)
          : (t.opacity =
              r === this
                ? i.opacity === void 0
                  ? ``
                  : i.opacity
                : i.opacityExit === void 0
                  ? 0
                  : i.opacityExit);
      for (const e in nr) {
        if (i[e] === void 0) continue;
        const { correct: n, applyTo: a } = nr[e],
          o = t.transform === `none` ? i[e] : n(i[e], r);
        if (a) {
          const e = a.length;
          for (let n = 0; n < e; n++) t[a[n]] = o;
        } else t[e] = o;
      }
      return (
        this.options.layoutId &&
          (t.pointerEvents = r === this ? Jt(e?.pointerEvents) || `` : `none`),
        t
      );
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    resetTree() {
      this.root.nodes.forEach((e) => e.currentAnimation?.stop()),
        this.root.nodes.forEach(Tf),
        this.root.sharedNodes.clear();
    }
  };
}
function bf(e) {
  e.updateLayout();
}
function xf(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners(`didUpdate`)) {
    const { layoutBox: n, measuredBox: r } = e.layout,
      { animationType: i } = e.options,
      a = t.source !== e.layout.source;
    i === `size`
      ? Q((e) => {
          const r = a ? t.measuredBox[e] : t.layoutBox[e],
            i = X(r);
          (r.min = n[e].min), (r.max = r.min + i);
        })
      : zf(i, t.layoutBox, n) &&
        Q((r) => {
          const i = a ? t.measuredBox[r] : t.layoutBox[r],
            o = X(n[r]);
          (i.max = i.min + o),
            e.relativeTarget &&
              !e.currentAnimation &&
              ((e.isProjectionDirty = !0), (e.relativeTarget[r].max = e.relativeTarget[r].min + o));
        });
    const o = Ou();
    ru(o, n, t.layoutBox);
    const s = Ou();
    a ? ru(s, e.applyTransform(r, !0), t.measuredBox) : ru(s, n, t.layoutBox);
    let c = !af(o),
      l = !1;
    if (!e.resumeFrom) {
      const r = e.getClosestProjectingParent();
      if (r && !r.resumeFrom) {
        const { snapshot: i, layout: a } = r;
        if (i && a) {
          const o = Z();
          su(o, t.layoutBox, i.layoutBox);
          const s = Z();
          su(s, n, a.layoutBox),
            lf(o, s) || (l = !0),
            r.options.layoutRoot &&
              ((e.relativeTarget = s), (e.relativeTargetOrigin = o), (e.relativeParent = r));
        }
      }
    }
    e.notifyListeners(`didUpdate`, {
      layout: n,
      snapshot: t,
      delta: s,
      layoutDelta: o,
      hasLayoutChanged: c,
      hasRelativeTargetChanged: l,
    });
  } else if (e.isLead()) {
    const { onExitComplete: t } = e.options;
    t && t();
  }
  e.options.transition = void 0;
}
function Sf(e) {
  Hf && Vf.totalNodes++,
    e.parent &&
      (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty),
      (e.isSharedProjectionDirty ||= !!(
        e.isProjectionDirty ||
        e.parent.isProjectionDirty ||
        e.parent.isSharedProjectionDirty
      )),
      (e.isTransformDirty ||= e.parent.isTransformDirty));
}
function Cf(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function wf(e) {
  e.clearSnapshot();
}
function Tf(e) {
  e.clearMeasurements();
}
function Ef(e) {
  e.isLayoutDirty = !1;
}
function Df(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify(`BeforeLayoutMeasure`), e.resetTransform();
}
function Of(e) {
  e.finishAnimation(),
    (e.targetDelta = e.relativeTarget = e.target = void 0),
    (e.isProjectionDirty = !0);
}
function kf(e) {
  e.resolveTargetDelta();
}
function Af(e) {
  e.calcProjection();
}
function jf(e) {
  e.resetSkewAndRotation();
}
function Mf(e) {
  e.removeLeadSnapshot();
}
function Nf(e, t, n) {
  (e.translate = K(t.translate, 0, n)),
    (e.scale = K(t.scale, 1, n)),
    (e.origin = t.origin),
    (e.originPoint = t.originPoint);
}
function Pf(e, t, n, r) {
  (e.min = K(t.min, n.min, r)), (e.max = K(t.max, n.max, r));
}
function Ff(e, t, n, r) {
  Pf(e.x, t.x, n.x, r), Pf(e.y, t.y, n.y, r);
}
function If(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
function Lf(e) {
  (e.min = Yf(e.min)), (e.max = Yf(e.max));
}
function Rf(e) {
  Lf(e.x), Lf(e.y);
}
function zf(e, t, n) {
  return e === `position` || (e === `preserve-aspect` && !tu(uf(t), uf(n), 0.2));
}
function Bf(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
var Vf,
  Hf,
  Uf,
  Wf,
  Gf,
  Kf,
  qf,
  Jf,
  Yf,
  Xf = n(() => {
    V(),
      T(),
      Od(),
      da(),
      k(),
      xt(),
      Ui(),
      Ad(),
      Pd(),
      F(),
      Id(),
      q(),
      Ji(),
      Yt(),
      Kd(),
      Yd(),
      Qu(),
      mu(),
      nf(),
      Au(),
      ff(),
      mf(),
      rr(),
      gf(),
      ju(),
      Vu(),
      hd(),
      (Vf = {
        type: `projectionFrame`,
        totalNodes: 0,
        resolvedTargetDeltas: 0,
        recalculatedProjection: 0,
      }),
      (Hf = typeof window < `u` && window.MotionDebug !== void 0),
      (Uf = [``, `X`, `Y`, `Z`]),
      (Wf = { visibility: `hidden` }),
      (Gf = 1e3),
      (Kf = 0),
      (qf = { duration: 0.45, ease: [0.4, 0, 0.1, 1] }),
      (Jf = (e) =>
        typeof navigator < `u` &&
        navigator.userAgent &&
        navigator.userAgent.toLowerCase().includes(e)),
      (Yf = Jf(`applewebkit/`) && !Jf(`chrome/`) ? Math.round : S);
  }),
  Zf,
  Qf = n(() => {
    Xf(),
      Rl(),
      (Zf = yf({
        attachResizeListener: (e, t) => Ll(e, `resize`, t),
        measureScroll: () => ({
          x: document.documentElement.scrollLeft || document.body.scrollLeft,
          y: document.documentElement.scrollTop || document.body.scrollTop,
        }),
        checkIsScrollRoot: () => !0,
      }));
  }),
  $f,
  ep,
  tp = n(() => {
    Xf(),
      Qf(),
      ($f = { current: void 0 }),
      (ep = yf({
        measureScroll: (e) => ({ x: e.scrollLeft, y: e.scrollTop }),
        defaultParent: () => {
          if (!$f.current) {
            const e = new Zf({});
            e.mount(window), e.setOptions({ layoutScroll: !0 }), ($f.current = e);
          }
          return $f.current;
        },
        resetTransform: (e, t) => {
          e.style.transform = t === void 0 ? `none` : t;
        },
        checkIsScrollRoot: (e) => window.getComputedStyle(e).position === `fixed`,
      }));
  }),
  np,
  rp = n(() => {
    ud(),
      pd(),
      Ed(),
      tp(),
      (np = { pan: { Feature: fd }, drag: { Feature: ld, ProjectionNode: ep, MeasureLayout: xd } });
  });
function ip(e, t, n) {
  const { props: r } = e;
  e.animationState && r.whileHover && e.animationState.setActive(`whileHover`, n === `Start`);
  const i = r[`onHover` + n];
  i && E.postRender(() => i(t, zl(t)));
}
var ap,
  op = n(() => {
    kl(),
      V(),
      Vl(),
      k(),
      (ap = class extends Y {
        mount() {
          const { current: e } = this.node;
          e &&
            (this.unmount = _i(
              e,
              (e) => (ip(this.node, e, `Start`), (e) => ip(this.node, e, `End`)),
            ));
        }
        unmount() {}
      });
  }),
  sp,
  cp = n(() => {
    Rl(),
      kl(),
      Fs(),
      (sp = class extends Y {
        constructor() {
          super(...arguments), (this.isActive = !1);
        }
        onFocus() {
          let e = !1;
          try {
            e = this.node.current.matches(`:focus-visible`);
          } catch {
            e = !0;
          }
          !e ||
            !this.node.animationState ||
            (this.node.animationState.setActive(`whileFocus`, !0), (this.isActive = !0));
        }
        onBlur() {
          !this.isActive ||
            !this.node.animationState ||
            (this.node.animationState.setActive(`whileFocus`, !1), (this.isActive = !1));
        }
        mount() {
          this.unmount = Ps(
            Ll(this.node.current, `focus`, () => this.onFocus()),
            Ll(this.node.current, `blur`, () => this.onBlur()),
          );
        }
        unmount() {}
      });
  });
function lp(e, t, n) {
  const { props: r } = e;
  e.animationState && r.whileTap && e.animationState.setActive(`whileTap`, n === `Start`);
  const i = r[`onTap` + (n === `End` ? `` : n)];
  i && E.postRender(() => i(t, zl(t)));
}
var up,
  dp = n(() => {
    kl(),
      V(),
      Vl(),
      k(),
      (up = class extends Y {
        mount() {
          const { current: e } = this.node;
          e &&
            (this.unmount = Ni(
              e,
              (e) => (
                lp(this.node, e, `Start`),
                (e, { success: t }) => lp(this.node, e, t ? `End` : `Cancel`)
              ),
              { useGlobalTarget: this.node.props.globalTapTarget },
            ));
        }
        unmount() {}
      });
  });
function fp({ root: e, ...t }) {
  const n = e || document;
  hp.has(n) || hp.set(n, {});
  const r = hp.get(n),
    i = JSON.stringify(t);
  return r[i] || (r[i] = new IntersectionObserver(_p, { root: e, ...t })), r[i];
}
function pp(e, t, n) {
  const r = fp(t);
  return (
    mp.set(e, n),
    r.observe(e),
    () => {
      mp.delete(e), r.unobserve(e);
    }
  );
}
var mp,
  hp,
  gp,
  _p,
  vp = n(() => {
    (mp = new WeakMap()),
      (hp = new WeakMap()),
      (gp = (e) => {
        const t = mp.get(e.target);
        t && t(e);
      }),
      (_p = (e) => {
        e.forEach(gp);
      });
  });
function yp({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
var bp,
  xp,
  Sp = n(() => {
    kl(),
      vp(),
      (bp = { some: 0, all: 1 }),
      (xp = class extends Y {
        constructor() {
          super(...arguments), (this.hasEnteredView = !1), (this.isInView = !1);
        }
        startObserver() {
          this.unmount();
          const { viewport: e = {} } = this.node.getProps(),
            { root: t, margin: n, amount: r = `some`, once: i } = e,
            a = {
              root: t ? t.current : void 0,
              rootMargin: n,
              threshold: typeof r == `number` ? r : bp[r],
            };
          return pp(this.node.current, a, (e) => {
            const { isIntersecting: t } = e;
            if (this.isInView === t || ((this.isInView = t), i && !t && this.hasEnteredView))
              return;
            t && (this.hasEnteredView = !0),
              this.node.animationState && this.node.animationState.setActive(`whileInView`, t);
            const { onViewportEnter: n, onViewportLeave: r } = this.node.getProps(),
              a = t ? n : r;
            a && a(e);
          });
        }
        mount() {
          this.startObserver();
        }
        update() {
          if (typeof IntersectionObserver > `u`) return;
          const { props: e, prevProps: t } = this.node;
          [`amount`, `margin`, `root`].some(yp(e, t)) && this.startObserver();
        }
        unmount() {}
      });
  }),
  Cp,
  wp = n(() => {
    op(),
      cp(),
      dp(),
      Sp(),
      (Cp = {
        inView: { Feature: xp },
        tap: { Feature: up },
        focus: { Feature: sp },
        hover: { Feature: ap },
      });
  }),
  Tp,
  Ep = n(() => {
    tp(), Ed(), (Tp = { layout: { ProjectionNode: ep, MeasureLayout: xd } });
  }),
  Dp,
  Op,
  kp = n(() => {
    (Dp = { current: null }), (Op = { current: !1 });
  });
function Ap() {
  if (((Op.current = !0), b))
    if (window.matchMedia) {
      const e = window.matchMedia(`(prefers-reduced-motion)`),
        t = () => (Dp.current = e.matches);
      e.addListener(t), t();
    } else Dp.current = !1;
}
var jp = n(() => {
    x(), kp();
  }),
  Mp,
  Np,
  Pp = n(() => {
    io(), G(), cs(), rs(), (Mp = [...os, U, W]), (Np = (e) => Mp.find(ns(e)));
  }),
  Fp,
  Ip = n(() => {
    Fp = new WeakMap();
  });
function Lp(e, t, n) {
  for (const r in t) {
    const i = t[r],
      a = n[r];
    if (j(i)) e.addValue(r, i);
    else if (j(a)) e.addValue(r, Zi(i, { owner: e }));
    else if (a !== i)
      if (e.hasValue(r)) {
        const t = e.getValue(r);
        t.liveStyle === !0 ? t.jump(i) : t.hasAnimated || t.set(i);
      } else {
        const t = e.getStaticValue(r);
        e.addValue(r, Zi(t === void 0 ? i : t, { owner: e }));
      }
  }
  for (const r in n) t[r] === void 0 && e.removeValue(r);
  return t;
}
var Rp = n(() => {
    na(), M();
  }),
  zp,
  Bp,
  Vp = n(() => {
    Ui(),
      De(),
      Au(),
      Xo(),
      Fa(),
      jp(),
      kp(),
      Ji(),
      na(),
      G(),
      M(),
      ko(),
      Pp(),
      N(),
      Ip(),
      et(),
      Jo(),
      Rp(),
      Ht(),
      k(),
      (zp = [
        `AnimationStart`,
        `AnimationComplete`,
        `Update`,
        `BeforeLayoutMeasure`,
        `LayoutMeasure`,
        `LayoutAnimationStart`,
        `LayoutAnimationComplete`,
      ]),
      (Bp = class {
        scrapeMotionValuesFromProps(e, t, n) {
          return {};
        }
        constructor(
          {
            parent: e,
            props: t,
            presenceContext: n,
            reducedMotionConfig: r,
            blockInitialAnimation: i,
            visualState: a,
          },
          o = {},
        ) {
          (this.current = null),
            (this.children = new Set()),
            (this.isVariantNode = !1),
            (this.isControllingVariants = !1),
            (this.shouldReduceMotion = null),
            (this.values = new Map()),
            (this.KeyframeResolver = qo),
            (this.features = {}),
            (this.valueSubscriptions = new Map()),
            (this.prevMotionValues = {}),
            (this.events = {}),
            (this.propEventSubscriptions = {}),
            (this.notifyUpdate = () => this.notify(`Update`, this.latestValues)),
            (this.render = () => {
              this.current &&
                (this.triggerBuild(),
                this.renderInstance(
                  this.current,
                  this.renderState,
                  this.props.style,
                  this.projection,
                ));
            }),
            (this.renderScheduledAt = 0),
            (this.scheduleRender = () => {
              const e = H.now();
              this.renderScheduledAt < e &&
                ((this.renderScheduledAt = e), E.render(this.render, !1, !0));
            });
          const { latestValues: s, renderState: c, onUpdate: l } = a;
          (this.onUpdate = l),
            (this.latestValues = s),
            (this.baseTarget = { ...s }),
            (this.initialValues = t.initial ? { ...s } : {}),
            (this.renderState = c),
            (this.parent = e),
            (this.props = t),
            (this.presenceContext = n),
            (this.depth = e ? e.depth + 1 : 0),
            (this.reducedMotionConfig = r),
            (this.options = o),
            (this.blockInitialAnimation = !!i),
            (this.isControllingVariants = Qe(t)),
            (this.isVariantNode = $e(t)),
            this.isVariantNode && (this.variantChildren = new Set()),
            (this.manuallyAnimateOnMount = !!(e && e.current));
          const { willChange: u, ...d } = this.scrapeMotionValuesFromProps(t, {}, this);
          for (const e in d) {
            const t = d[e];
            s[e] !== void 0 && j(t) && t.set(s[e], !1);
          }
        }
        mount(e) {
          (this.current = e),
            Fp.set(e, this),
            this.projection && !this.projection.instance && this.projection.mount(e),
            this.parent &&
              this.isVariantNode &&
              !this.isControllingVariants &&
              (this.removeFromVariantTree = this.parent.addVariantChild(this)),
            this.values.forEach((e, t) => this.bindToMotionValue(t, e)),
            Op.current || Ap(),
            (this.shouldReduceMotion =
              this.reducedMotionConfig === `never`
                ? !1
                : this.reducedMotionConfig === `always`
                  ? !0
                  : Dp.current),
            this.parent && this.parent.children.add(this),
            this.update(this.props, this.presenceContext);
        }
        unmount() {
          Fp.delete(this.current),
            this.projection && this.projection.unmount(),
            D(this.notifyUpdate),
            D(this.render),
            this.valueSubscriptions.forEach((e) => e()),
            this.valueSubscriptions.clear(),
            this.removeFromVariantTree && this.removeFromVariantTree(),
            this.parent && this.parent.children.delete(this);
          for (const e in this.events) this.events[e].clear();
          for (const e in this.features) {
            const t = this.features[e];
            t && (t.unmount(), (t.isMounted = !1));
          }
          this.current = null;
        }
        bindToMotionValue(e, t) {
          this.valueSubscriptions.has(e) && this.valueSubscriptions.get(e)();
          let n = nn.has(e),
            r = t.on(`change`, (t) => {
              (this.latestValues[e] = t),
                this.props.onUpdate && E.preRender(this.notifyUpdate),
                n && this.projection && (this.projection.isTransformDirty = !0);
            }),
            i = t.on(`renderRequest`, this.scheduleRender),
            a;
          window.MotionCheckAppearSync && (a = window.MotionCheckAppearSync(this, e, t)),
            this.valueSubscriptions.set(e, () => {
              r(), i(), a && a(), t.owner && t.stop();
            });
        }
        sortNodePosition(e) {
          return !this.current || !this.sortInstanceNodePosition || this.type !== e.type
            ? 0
            : this.sortInstanceNodePosition(this.current, e.current);
        }
        updateFeatures() {
          let e = `animation`;
          for (e in Ee) {
            const t = Ee[e];
            if (!t) continue;
            const { isEnabled: n, Feature: r } = t;
            if (
              (!this.features[e] && r && n(this.props) && (this.features[e] = new r(this)),
              this.features[e])
            ) {
              const t = this.features[e];
              t.isMounted ? t.update() : (t.mount(), (t.isMounted = !0));
            }
          }
        }
        triggerBuild() {
          this.build(this.renderState, this.latestValues, this.props);
        }
        measureViewportBox() {
          return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Z();
        }
        getStaticValue(e) {
          return this.latestValues[e];
        }
        setStaticValue(e, t) {
          this.latestValues[e] = t;
        }
        update(e, t) {
          (e.transformTemplate || this.props.transformTemplate) && this.scheduleRender(),
            (this.prevProps = this.props),
            (this.props = e),
            (this.prevPresenceContext = this.presenceContext),
            (this.presenceContext = t);
          for (let t = 0; t < zp.length; t++) {
            const n = zp[t];
            this.propEventSubscriptions[n] &&
              (this.propEventSubscriptions[n](), delete this.propEventSubscriptions[n]);
            const r = e[`on` + n];
            r && (this.propEventSubscriptions[n] = this.on(n, r));
          }
          (this.prevMotionValues = Lp(
            this,
            this.scrapeMotionValuesFromProps(e, this.prevProps, this),
            this.prevMotionValues,
          )),
            this.handleChildMotionValue && this.handleChildMotionValue(),
            this.onUpdate && this.onUpdate(this);
        }
        getProps() {
          return this.props;
        }
        getVariant(e) {
          return this.props.variants ? this.props.variants[e] : void 0;
        }
        getDefaultTransition() {
          return this.props.transition;
        }
        getTransformPagePoint() {
          return this.props.transformPagePoint;
        }
        getClosestVariantNode() {
          return this.isVariantNode
            ? this
            : this.parent
              ? this.parent.getClosestVariantNode()
              : void 0;
        }
        addVariantChild(e) {
          const t = this.getClosestVariantNode();
          if (t)
            return t.variantChildren && t.variantChildren.add(e), () => t.variantChildren.delete(e);
        }
        addValue(e, t) {
          const n = this.values.get(e);
          t !== n &&
            (n && this.removeValue(e),
            this.bindToMotionValue(e, t),
            this.values.set(e, t),
            (this.latestValues[e] = t.get()));
        }
        removeValue(e) {
          this.values.delete(e);
          const t = this.valueSubscriptions.get(e);
          t && (t(), this.valueSubscriptions.delete(e)),
            delete this.latestValues[e],
            this.removeValueFromRenderState(e, this.renderState);
        }
        hasValue(e) {
          return this.values.has(e);
        }
        getValue(e, t) {
          if (this.props.values && this.props.values[e]) return this.props.values[e];
          let n = this.values.get(e);
          return (
            n === void 0 &&
              t !== void 0 &&
              ((n = Zi(t === null ? void 0 : t, { owner: this })), this.addValue(e, n)),
            n
          );
        }
        readValue(e, t) {
          let n =
            this.latestValues[e] !== void 0 || !this.current
              ? this.latestValues[e]
              : (this.getBaseTargetFromProps(this.props, e) ??
                this.readValueFromInstance(this.current, e, this.options));
          return (
            n != null &&
              (typeof n == `string` && (Yo(n) || Pa(n))
                ? (n = Number.parseFloat(n))
                : !Np(n) && W.test(t) && (n = Oo(e, t)),
              this.setBaseTarget(e, j(n) ? n.get() : n)),
            j(n) ? n.get() : n
          );
        }
        setBaseTarget(e, t) {
          this.baseTarget[e] = t;
        }
        getBaseTarget(e) {
          let { initial: t } = this.props,
            n;
          if (typeof t == `string` || typeof t == `object`) {
            const r = Vt(this.props, t, this.presenceContext?.custom);
            r && (n = r[e]);
          }
          if (t && n !== void 0) return n;
          const r = this.getBaseTargetFromProps(this.props, e);
          return r !== void 0 && !j(r)
            ? r
            : this.initialValues[e] !== void 0 && n === void 0
              ? void 0
              : this.baseTarget[e];
        }
        on(e, t) {
          return this.events[e] || (this.events[e] = new qi()), this.events[e].add(t);
        }
        notify(e, ...t) {
          this.events[e] && this.events[e].notify(...t);
        }
      });
  }),
  Hp,
  Up = n(() => {
    Vp(),
      us(),
      M(),
      (Hp = class extends Bp {
        constructor() {
          super(...arguments), (this.KeyframeResolver = ls);
        }
        sortInstanceNodePosition(e, t) {
          return e.compareDocumentPosition(t) & 2 ? 1 : -1;
        }
        getBaseTargetFromProps(e, t) {
          return e.style ? e.style[t] : void 0;
        }
        removeValueFromRenderState(e, { vars: t, style: n }) {
          delete t[e], delete n[e];
        }
        handleChildMotionValue() {
          this.childSubscription && (this.childSubscription(), delete this.childSubscription);
          const { children: e } = this.props;
          j(e) &&
            (this.childSubscription = e.on(`change`, (e) => {
              this.current && (this.current.textContent = `${e}`);
            }));
        }
      });
  });
function Wp(e) {
  return window.getComputedStyle(e);
}
var Gp,
  Kp = n(() => {
    td(),
      Up(),
      ln(),
      Do(),
      Nn(),
      N(),
      Xn(),
      sr(),
      (Gp = class extends Hp {
        constructor() {
          super(...arguments), (this.type = `html`), (this.renderInstance = Yn);
        }
        readValueFromInstance(e, t) {
          if (nn.has(t)) {
            const e = Eo(t);
            return (e && e.default) || 0;
          } else {
            const n = Wp(e),
              r = (an(t) ? n.getPropertyValue(t) : n[t]) || 0;
            return typeof r == `string` ? r.trim() : r;
          }
        }
        measureInstanceViewportBox(e, { transformPagePoint: t }) {
          return $u(e, t);
        }
        build(e, t, n) {
          Mn(e, t, n.transformTemplate);
        }
        scrapeMotionValuesFromProps(e, t, n) {
          return or(e, t, n);
        }
      });
  }),
  qp,
  Jp = n(() => {
    Au(),
      Up(),
      ht(),
      Do(),
      N(),
      Hn(),
      Qn(),
      Jn(),
      er(),
      lr(),
      (qp = class extends Hp {
        constructor() {
          super(...arguments),
            (this.type = `svg`),
            (this.isSVGTag = !1),
            (this.measureInstanceViewportBox = Z);
        }
        getBaseTargetFromProps(e, t) {
          return e[t];
        }
        readValueFromInstance(e, t) {
          if (nn.has(t)) {
            const e = Eo(t);
            return (e && e.default) || 0;
          }
          return (t = Zn.has(t) ? t : mt(t)), e.getAttribute(t);
        }
        scrapeMotionValuesFromProps(e, t, n) {
          return cr(e, t, n);
        }
        build(e, t, n) {
          Vn(e, t, this.isSVGTag, n.transformTemplate);
        }
        renderInstance(e, t, n, r) {
          $n(e, t, n, r);
        }
        mount(e) {
          (this.isSVGTag = qn(e.tagName)), super.mount(e);
        }
      });
  }),
  Yp,
  Xp,
  Zp = n(() => {
    (Yp = t(i(), 1)),
      Kp(),
      Jp(),
      zt(),
      (Xp = (e, t) => (Rt(e) ? new qp(t) : new Gp(t, { allowProjection: e !== Yp.Fragment })));
  }),
  Qp,
  $p = n(() => {
    Il(), rp(), wp(), Ep(), kr(), Zp(), (Qp = Or({ ...Fl, ...Cp, ...np, ...Tp }, Xp));
  }),
  em,
  tm = n(() => {
    Ve(), $p(), (em = Be(Qp));
  }),
  nm = n(() => {
    c(),
      d(),
      m(),
      _(),
      y(),
      re(),
      k(),
      we(),
      ke(),
      ze(),
      Ve(),
      kr(),
      tm(),
      Il(),
      wp(),
      Zp(),
      rp(),
      Ep(),
      na(),
      T(),
      V(),
      Xi(),
      F(),
      Cc(),
      Dc(),
      M(),
      Rc(),
      Bc(),
      ht(),
      N(),
      Ki(),
      Yt(),
      jp(),
      kp(),
      Qc(),
      aa(),
      _l(),
      lc(),
      _c(),
      Tc(),
      q(),
      Ip(),
      dl(),
      Ad(),
      Jp(),
      Kp(),
      Au(),
      Vp(),
      Od(),
      Hc(),
      xn(),
      vs(),
      Wc(),
      Rl(),
      Ft(),
      ct(),
      Me(),
      rr(),
      tp(),
      jn(),
      me(),
      pa(),
      io(),
      G(),
      z(),
      rc(),
      vt(),
      da(),
      We(),
      wt(),
      Pd(),
      en(),
      Id(),
      dc(),
      Mc(),
      bc(),
      Ui(),
      qs(),
      Fs(),
      be(),
      ka(),
      Da(),
      Na(),
      ya(),
      hc(),
      xa(),
      Ca(),
      Kl(),
      mu(),
      Ul(),
      Vl(),
      x();
  });
function rm() {
  const e = () => {
      if (typeof window > `u`) return !1;
      if (typeof document < `u`) {
        const e = document.documentElement.getAttribute(`data-motion`);
        if (e === `reduced`) return !0;
        if (e === `full`) return !1;
      }
      return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
    },
    [t, n] = (0, im.useState)(e);
  return (
    (0, im.useEffect)(() => {
      if (typeof window > `u`) return;
      const t = window.matchMedia(`(prefers-reduced-motion: reduce)`),
        r = () => n(e());
      t.addEventListener(`change`, r);
      const i = new MutationObserver(r);
      return (
        i.observe(document.documentElement, { attributes: !0, attributeFilter: [`data-motion`] }),
        () => {
          t.removeEventListener(`change`, r), i.disconnect();
        }
      );
    }, []),
    t
  );
}
var im,
  am = n(() => {
    im = t(i(), 1);
  });
function om({
  bpm: e,
  shape: t = `tracking`,
  intensity: n = 0.4,
  children: r,
  className: i,
  style: a,
}) {
  const o = rm(),
    s = e > 0 ? 60 / e : 0,
    c = e > 0 && !o,
    l = Math.max(0, Math.min(1, n));
  if (t === `tracking`) {
    const e = 0.01 * l;
    return (0, sm.jsx)(em.span, {
      className: i,
      animate: c ? { letterSpacing: [`${-e}em`, `${e}em`, `${-e}em`] } : {},
      transition: c ? { duration: s, ease: `easeInOut`, repeat: 1 / 0 } : {},
      style: { display: `inline-block`, ...a },
      children: r,
    });
  }
  if (t === `width`) {
    const e = 0.02 * l;
    return (0, sm.jsx)(em.div, {
      className: i,
      animate: c ? { scaleX: [1, 1 + e, 1] } : {},
      transition: c ? { duration: s, ease: `easeInOut`, repeat: 1 / 0 } : {},
      style: { transformOrigin: `left center`, ...a },
      children: r,
    });
  }
  const u = 0.006 * l;
  return (0, sm.jsx)(em.div, {
    className: i,
    animate: c ? { scale: [1, 1 + u, 1] } : {},
    transition: c ? { duration: s, ease: `easeInOut`, repeat: 1 / 0 } : {},
    style: a,
    children: r,
  });
}
var sm,
  cm = n(() => {
    nm(), am(), (sm = a());
  });
export { nm as a, rm as i, cm as n, em as o, am as r, om as t };
