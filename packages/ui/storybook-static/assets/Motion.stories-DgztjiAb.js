import { n as c, t as d, o as l, a as o, i as s, r as u } from './BreathingPulse-DU9iUJAV.js';
import { t as a, n as i } from './Button-C2dhS7Sh.js';
import { i as f, t as g, r as h, o as m, n as p } from './HeroMorph-23-1f4du.js';
import { n as _, t as v } from './StaggerList-L5k-O_VY.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function y({ open: e, children: t, className: n, ...r }) {
  const i = s();
  return (0, b.jsx)(l.div, {
    className: n,
    initial: !1,
    animate: e ? `open` : `closed`,
    variants: i
      ? { closed: { opacity: 0 }, open: { opacity: 1 } }
      : {
          closed: { opacity: 0, rotateX: -22, y: 24, transformPerspective: 1400 },
          open: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 1400 },
        },
    transition: f(m.hero, i),
    style: { transformOrigin: `top center` },
    ...r,
    children: t,
  });
}
var b,
  x = t(() => {
    o(), u(), h(), (b = r());
  }),
  S,
  C,
  w,
  T,
  E,
  D,
  O,
  k;
t(() => {
  (S = e(n(), 1)),
    i(),
    x(),
    _(),
    c(),
    p(),
    (C = r()),
    (w = { title: `Foundations/Motion` }),
    (T = {
      render: () => {
        const [e, t] = (0, S.useState)(!1);
        return (0, C.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 24, alignItems: `flex-start` },
          children: [
            (0, C.jsx)(a, { onClick: () => t((e) => !e), children: e ? `Close` : `Peel open` }),
            (0, C.jsxs)(y, {
              open: e,
              style: {
                width: 480,
                padding: 32,
                background: `var(--ht-bruise)`,
                color: `var(--ht-paper)`,
                border: `1px solid var(--ht-bruise)`,
              },
              children: [
                (0, C.jsxs)(`h3`, {
                  style: {
                    font: `italic 400 56px/0.95 var(--ht-font-display)`,
                    letterSpacing: `-0.025em`,
                    margin: 0,
                  },
                  children: [`Heaven or`, (0, C.jsx)(`br`, {}), `Las Vegas.`],
                }),
                (0, C.jsx)(`p`, {
                  style: { marginTop: 12, font: `450 17px/1.5 var(--ht-font-body)` },
                  children: `Cocteau Twins · 1990. The poster peels with the signature easing.`,
                }),
              ],
            }),
          ],
        });
      },
    }),
    (E = {
      render: () =>
        (0, C.jsx)(v, {
          timing: `standard`,
          children: Array.from({ length: 6 }).map((e, t) =>
            (0, C.jsxs)(
              `div`,
              {
                style: {
                  padding: 16,
                  background: `var(--ht-surface-lift)`,
                  border: `1px solid var(--ht-rule)`,
                  fontFamily: `var(--ht-font-body)`,
                  color: `var(--ht-text)`,
                },
                children: [`Item `, t + 1],
              },
              t,
            ),
          ),
        }),
    }),
    (D = {
      render: () =>
        (0, C.jsx)(d, {
          bpm: 124,
          shape: `tracking`,
          children: (0, C.jsx)(`span`, {
            style: { font: `italic 400 96px/1 var(--ht-font-display)`, color: `var(--ht-text)` },
            children: `Be the Cowboy`,
          }),
        }),
    }),
    (O = {
      render: () => {
        const [e, t] = (0, S.useState)(!1);
        return (0, C.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 24 },
          children: [
            (0, C.jsx)(a, { onClick: () => t((e) => !e), children: e ? `Shrink` : `Morph` }),
            (0, C.jsx)(g, {
              morphId: `hero-demo`,
              style: {
                width: e ? 480 : 160,
                height: e ? 480 : 160,
                background: `var(--ht-acid-lime)`,
              },
            }),
          ],
        });
      },
    }),
    (T.parameters = {
      ...T.parameters,
      docs: {
        ...T.parameters?.docs,
        source: {
          originalSource: `{
  render: () => {
    const [open, setOpen] = useState(false);
    return <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      alignItems: 'flex-start'
    }}>
        <Button onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Peel open'}</Button>
        <PosterPeel open={open} style={{
        width: 480,
        padding: 32,
        background: 'var(--ht-bruise)',
        color: 'var(--ht-paper)',
        border: '1px solid var(--ht-bruise)'
      }}>
          <h3 style={{
          font: 'italic 400 56px/0.95 var(--ht-font-display)',
          letterSpacing: '-0.025em',
          margin: 0
        }}>
            Heaven or
            <br />
            Las Vegas.
          </h3>
          <p style={{
          marginTop: 12,
          font: '450 17px/1.5 var(--ht-font-body)'
        }}>
            Cocteau Twins · 1990. The poster peels with the signature easing.
          </p>
        </PosterPeel>
      </div>;
  }
}`,
          ...T.parameters?.docs?.source,
        },
      },
    }),
    (E.parameters = {
      ...E.parameters,
      docs: {
        ...E.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <StaggerList timing="standard">
      {Array.from({
      length: 6
    }).map((_, i) =>
    // biome-ignore lint/suspicious/noArrayIndexKey: demo
    <div key={i} style={{
      padding: 16,
      background: 'var(--ht-surface-lift)',
      border: '1px solid var(--ht-rule)',
      fontFamily: 'var(--ht-font-body)',
      color: 'var(--ht-text)'
    }}>
          Item {i + 1}
        </div>)}
    </StaggerList>
}`,
          ...E.parameters?.docs?.source,
        },
      },
    }),
    (D.parameters = {
      ...D.parameters,
      docs: {
        ...D.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <BreathingPulse bpm={124} shape="tracking">
      <span style={{
      font: 'italic 400 96px/1 var(--ht-font-display)',
      color: 'var(--ht-text)'
    }}>
        Be the Cowboy
      </span>
    </BreathingPulse>
}`,
          ...D.parameters?.docs?.source,
        },
      },
    }),
    (O.parameters = {
      ...O.parameters,
      docs: {
        ...O.parameters?.docs,
        source: {
          originalSource: `{
  render: () => {
    const [big, setBig] = useState(false);
    return <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24
    }}>
        <Button onClick={() => setBig(b => !b)}>{big ? 'Shrink' : 'Morph'}</Button>
        <HeroMorph morphId="hero-demo" style={{
        width: big ? 480 : 160,
        height: big ? 480 : 160,
        background: 'var(--ht-acid-lime)'
      }} />
      </div>;
  }
}`,
          ...O.parameters?.docs?.source,
        },
      },
    }),
    (k = [`PosterPeelDemo`, `Stagger`, `Breathing`, `HeroMorphDemo`]);
})();
export {
  D as Breathing,
  O as HeroMorphDemo,
  T as PosterPeelDemo,
  E as Stagger,
  k as __namedExportsOrder,
  w as default,
};
