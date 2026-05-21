import { n as a, r as o, t as s } from './dist-Bgq8Fmzx.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as i } from './react-dom-M8mDKnrF.js';
function c(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
  return (r) => {
    if ((e?.(r), n === !1 || !r.defaultPrevented)) return t?.(r);
  };
}
var l = t(() => {
  typeof window < `u` && window.document && window.document.createElement;
});
function u(e, t) {
  const n = p.createContext(t),
    r = (e) => {
      const { children: t, ...r } = e,
        i = p.useMemo(() => r, Object.values(r));
      return (0, m.jsx)(n.Provider, { value: i, children: t });
    };
  r.displayName = e + `Provider`;
  function i(r) {
    const i = p.useContext(n);
    if (i) return i;
    if (t !== void 0) return t;
    throw Error(`\`${r}\` must be used within \`${e}\``);
  }
  return [r, i];
}
function d(e, t = []) {
  let n = [];
  function r(t, r) {
    const i = p.createContext(r),
      a = n.length;
    n = [...n, r];
    const o = (t) => {
      const { scope: n, children: r, ...o } = t,
        s = n?.[e]?.[a] || i,
        c = p.useMemo(() => o, Object.values(o));
      return (0, m.jsx)(s.Provider, { value: c, children: r });
    };
    o.displayName = t + `Provider`;
    function s(n, o) {
      const s = o?.[e]?.[a] || i,
        c = p.useContext(s);
      if (c) return c;
      if (r !== void 0) return r;
      throw Error(`\`${n}\` must be used within \`${t}\``);
    }
    return [o, s];
  }
  const i = () => {
    const t = n.map((e) => p.createContext(e));
    return (n) => {
      const r = n?.[e] || t;
      return p.useMemo(() => ({ [`__scope${e}`]: { ...n, [e]: r } }), [n, r]);
    };
  };
  return (i.scopeName = e), [r, f(i, ...t)];
}
function f(...e) {
  const t = e[0];
  if (e.length === 1) return t;
  const n = () => {
    const n = e.map((e) => ({ useScope: e(), scopeName: e.scopeName }));
    return (e) => {
      const r = n.reduce((t, { useScope: n, scopeName: r }) => {
        const i = n(e)[`__scope${r}`];
        return { ...t, ...i };
      }, {});
      return p.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
    };
  };
  return (n.scopeName = t.scopeName), n;
}
var p,
  m,
  h = t(() => {
    (p = e(n(), 1)), (m = r());
  });
function g(e) {
  const t = _(e),
    n = S.forwardRef((e, n) => {
      const { children: r, ...i } = e,
        a = S.Children.toArray(r),
        o = a.find(y);
      if (o) {
        const e = o.props.children,
          r = a.map((t) =>
            t === o
              ? S.Children.count(e) > 1
                ? S.Children.only(null)
                : S.isValidElement(e)
                  ? e.props.children
                  : null
              : t,
          );
        return (0, C.jsx)(t, {
          ...i,
          ref: n,
          children: S.isValidElement(e) ? S.cloneElement(e, void 0, r) : null,
        });
      }
      return (0, C.jsx)(t, { ...i, ref: n, children: r });
    });
  return (n.displayName = `${e}.Slot`), n;
}
function _(e) {
  const t = S.forwardRef((e, t) => {
    const { children: n, ...r } = e;
    if (S.isValidElement(n)) {
      const e = x(n),
        i = b(r, n.props);
      return n.type !== S.Fragment && (i.ref = t ? s(t, e) : e), S.cloneElement(n, i);
    }
    return S.Children.count(n) > 1 ? S.Children.only(null) : null;
  });
  return (t.displayName = `${e}.SlotClone`), t;
}
function v(e) {
  const t = ({ children: e }) => (0, C.jsx)(C.Fragment, { children: e });
  return (t.displayName = `${e}.Slottable`), (t.__radixId = w), t;
}
function y(e) {
  return (
    S.isValidElement(e) &&
    typeof e.type == `function` &&
    `__radixId` in e.type &&
    e.type.__radixId === w
  );
}
function b(e, t) {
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
function x(e) {
  let t = Object.getOwnPropertyDescriptor(e.props, `ref`)?.get,
    n = t && `isReactWarning` in t && t.isReactWarning;
  return n
    ? e.ref
    : ((t = Object.getOwnPropertyDescriptor(e, `ref`)?.get),
      (n = t && `isReactWarning` in t && t.isReactWarning),
      n ? e.props.ref : e.props.ref || e.ref);
}
var S,
  C,
  w,
  T = t(() => {
    (S = e(n(), 1)), a(), (C = r()), (w = Symbol(`radix.slottable`));
  });
function E(e) {
  const t = e + `CollectionProvider`,
    [n, r] = d(t),
    [i, a] = n(t, { collectionRef: { current: null }, itemMap: new Map() }),
    s = (e) => {
      const { scope: t, children: n } = e,
        r = D.useRef(null),
        a = D.useRef(new Map()).current;
      return (0, O.jsx)(i, { scope: t, itemMap: a, collectionRef: r, children: n });
    };
  s.displayName = t;
  const c = e + `CollectionSlot`,
    l = g(c),
    u = D.forwardRef((e, t) => {
      const { scope: n, children: r } = e;
      return (0, O.jsx)(l, { ref: o(t, a(c, n).collectionRef), children: r });
    });
  u.displayName = c;
  const f = e + `CollectionItemSlot`,
    p = `data-radix-collection-item`,
    m = g(f),
    h = D.forwardRef((e, t) => {
      const { scope: n, children: r, ...i } = e,
        s = D.useRef(null),
        c = o(t, s),
        l = a(f, n);
      return (
        D.useEffect(() => (l.itemMap.set(s, { ref: s, ...i }), () => void l.itemMap.delete(s))),
        (0, O.jsx)(m, { [p]: ``, ref: c, children: r })
      );
    });
  h.displayName = f;
  function _(t) {
    const n = a(e + `CollectionConsumer`, t);
    return D.useCallback(() => {
      const e = n.collectionRef.current;
      if (!e) return [];
      const t = Array.from(e.querySelectorAll(`[${p}]`));
      return Array.from(n.itemMap.values()).sort(
        (e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current),
      );
    }, [n.collectionRef, n.itemMap]);
  }
  return [{ Provider: s, Slot: u, ItemSlot: h }, _, r];
}
var D,
  O,
  k = t(() => {
    (D = e(n(), 1)), h(), a(), T(), (O = r()), n(), r();
  }),
  A,
  j,
  M = t(() => {
    (A = e(n(), 1)), (j = globalThis?.document ? A.useLayoutEffect : () => {});
  });
function N(e, t) {
  e && F.flushSync(() => e.dispatchEvent(t));
}
var P,
  F,
  I,
  L,
  R = t(() => {
    (P = e(n(), 1)),
      (F = e(i(), 1)),
      T(),
      (I = r()),
      (L = [
        `a`,
        `button`,
        `div`,
        `form`,
        `h2`,
        `h3`,
        `img`,
        `input`,
        `label`,
        `li`,
        `nav`,
        `ol`,
        `p`,
        `select`,
        `span`,
        `svg`,
        `ul`,
      ].reduce((e, t) => {
        const n = g(`Primitive.${t}`),
          r = P.forwardRef((e, r) => {
            const { asChild: i, ...a } = e,
              o = i ? n : t;
            return (
              typeof window < `u` && (window[Symbol.for(`radix-ui`)] = !0),
              (0, I.jsx)(o, { ...a, ref: r })
            );
          });
        return (r.displayName = `Primitive.${t}`), { ...e, [t]: r };
      }, {}));
  });
function z({ prop: e, defaultProp: t, onChange: n = () => {}, caller: r }) {
  const [i, a, o] = B({ defaultProp: t, onChange: n }),
    s = e !== void 0,
    c = s ? e : i;
  {
    const t = H.useRef(e !== void 0);
    H.useEffect(() => {
      const e = t.current;
      e !== s &&
        console.warn(
          `${r} is changing from ${e ? `controlled` : `uncontrolled`} to ${s ? `controlled` : `uncontrolled`}. Components should not switch from controlled to uncontrolled (or vice versa). Decide between using a controlled or uncontrolled value for the lifetime of the component.`,
        ),
        (t.current = s);
    }, [s, r]);
  }
  return [
    c,
    H.useCallback(
      (t) => {
        if (s) {
          const n = V(t) ? t(e) : t;
          n !== e && o.current?.(n);
        } else a(t);
      },
      [s, e, a, o],
    ),
  ];
}
function B({ defaultProp: e, onChange: t }) {
  const [n, r] = H.useState(e),
    i = H.useRef(n),
    a = H.useRef(t);
  return (
    U(() => {
      a.current = t;
    }, [t]),
    H.useEffect(() => {
      i.current !== n && (a.current?.(n), (i.current = n));
    }, [n, i]),
    [n, r, a]
  );
}
function V(e) {
  return typeof e == `function`;
}
var H,
  U,
  W = t(() => {
    (H = e(n(), 1)), M(), n(), (U = H.useInsertionEffect || j);
  });
function G(e) {
  const [t, n] = K.useState(void 0);
  return (
    j(() => {
      if (e) {
        n({ width: e.offsetWidth, height: e.offsetHeight });
        const t = new ResizeObserver((t) => {
          if (!Array.isArray(t) || !t.length) return;
          let r = t[0],
            i,
            a;
          if (`borderBoxSize` in r) {
            const e = r.borderBoxSize,
              t = Array.isArray(e) ? e[0] : e;
            (i = t.inlineSize), (a = t.blockSize);
          } else (i = e.offsetWidth), (a = e.offsetHeight);
          n({ width: i, height: a });
        });
        return t.observe(e, { box: `border-box` }), () => t.unobserve(e);
      } else n(void 0);
    }, [e]),
    t
  );
}
var K,
  q = t(() => {
    (K = e(n(), 1)), M();
  });
export {
  h as _,
  L as a,
  M as c,
  k as d,
  g as f,
  d as g,
  u as h,
  z as i,
  j as l,
  T as m,
  G as n,
  N as o,
  v as p,
  W as r,
  R as s,
  q as t,
  E as u,
  c as v,
  l as y,
};
