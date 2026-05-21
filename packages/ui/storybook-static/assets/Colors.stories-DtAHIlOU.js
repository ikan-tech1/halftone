import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
var n,
  r,
  i,
  a,
  o = e(() => {
    (n = {
      ink: `#0B0A07`,
      paper: `#F4EFE6`,
      risographOrange: `#FF4D2E`,
      acidLime: `#C8FF00`,
      cobalt: `#1E3FFF`,
      bruise: `#3B0F4A`,
      hotCoral: `#FF5B5B`,
      ochre: `#E2A93B`,
    }),
      n.paper,
      n.ink,
      n.bruise,
      (r = {
        surface: n.paper,
        surfaceSunk: `#EBE5D9`,
        surfaceLift: `#FFFBF3`,
        text: n.ink,
        textMuted: `#5A574F`,
        textInverse: n.paper,
        accent: n.risographOrange,
        accentText: n.paper,
        focus: n.cobalt,
        like: n.hotCoral,
        caption: n.ochre,
        ai: n.acidLime,
        rule: `#D7D1C3`,
        ruleStrong: `#A8A294`,
      }),
      (i = {
        surface: n.ink,
        surfaceSunk: `#1A1813`,
        surfaceLift: `#27241D`,
        text: n.paper,
        textMuted: `#A8A294`,
        textInverse: n.ink,
        accent: n.risographOrange,
        accentText: n.ink,
        focus: `#7AB6FF`,
        like: n.hotCoral,
        caption: n.ochre,
        ai: n.acidLime,
        rule: `#2D2A23`,
        ruleStrong: `#5A574F`,
      }),
      (a = {
        surface: n.bruise,
        surfaceSunk: `#2A0936`,
        surfaceLift: `#4E1A60`,
        text: `#F4EFE6`,
        textMuted: `#C7A8D5`,
        textInverse: n.bruise,
        accent: n.hotCoral,
        accentText: n.paper,
        focus: `#E2A93B`,
        like: n.hotCoral,
        caption: n.ochre,
        ai: n.acidLime,
        rule: `#5A1F6E`,
        ruleStrong: `#8E4FA1`,
      });
  });
function s({ name: e, value: t, hex: n }) {
  return (0, l.jsxs)(`div`, {
    style: { display: `flex`, gap: 12, alignItems: `center` },
    children: [
      (0, l.jsx)(`span`, {
        style: {
          display: `inline-block`,
          width: 56,
          height: 56,
          background: t,
          border: `1px solid var(--ht-rule)`,
        },
      }),
      (0, l.jsxs)(`div`, {
        style: { display: `flex`, flexDirection: `column`, gap: 2 },
        children: [
          (0, l.jsx)(`span`, {
            style: { font: `500 16px/1.3 var(--ht-font-body)`, color: `var(--ht-text)` },
            children: e,
          }),
          (0, l.jsx)(`span`, {
            style: {
              font: `400 11px/1.3 var(--ht-font-mono)`,
              letterSpacing: `0.06em`,
              color: `var(--ht-text-muted)`,
              textTransform: `uppercase`,
            },
            children: n ?? t,
          }),
        ],
      }),
    ],
  });
}
function c(e) {
  return e.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`);
}
var l, u, d, f, p, m, h;
e(() => {
  o(),
    (l = t()),
    (u = { title: `Foundations/Colors` }),
    (d = {
      render: () =>
        (0, l.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 32 },
          children: [
            (0, l.jsx)(`h2`, {
              style: {
                font: `italic 400 48px/1.05 var(--ht-font-display)`,
                letterSpacing: `-0.02em`,
              },
              children: `The eight house colors.`,
            }),
            (0, l.jsx)(`p`, {
              style: {
                font: `450 17px/1.5 var(--ht-font-body)`,
                color: `var(--ht-text-muted)`,
                maxWidth: `60ch`,
              },
              children: `Pure white and pure black are reserved for photographic content. The UI never uses them.`,
            }),
            (0, l.jsx)(`div`, {
              style: {
                display: `grid`,
                gridTemplateColumns: `repeat(auto-fill, minmax(260px, 1fr))`,
                gap: 20,
              },
              children: Object.entries(n).map(([e, t]) => (0, l.jsx)(s, { name: e, value: t }, e)),
            }),
          ],
        }),
    }),
    (f = {
      render: () =>
        (0, l.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 32 },
          children: [
            (0, l.jsx)(`h2`, {
              style: { font: `italic 400 48px/1.05 var(--ht-font-display)` },
              children: `Role tokens.`,
            }),
            (0, l.jsx)(`p`, {
              style: { font: `450 17px/1.5 var(--ht-font-body)`, color: `var(--ht-text-muted)` },
              children: `The Tailwind plugin rebinds these from the Vibrant palette when a track plays. Defaults here are the Newsprint canvas.`,
            }),
            (0, l.jsx)(`div`, {
              style: {
                display: `grid`,
                gridTemplateColumns: `repeat(auto-fill, minmax(260px, 1fr))`,
                gap: 20,
              },
              children: Object.entries(r).map(([e, t]) =>
                (0, l.jsx)(s, { name: `--ht-${c(e)}`, value: t, hex: t }, e),
              ),
            }),
          ],
        }),
    }),
    (p = {
      render: () =>
        (0, l.jsxs)(`div`, {
          'data-canvas': `press-black`,
          style: { background: `var(--ht-surface)`, color: `var(--ht-text)`, padding: 32 },
          children: [
            (0, l.jsx)(`h2`, {
              style: { font: `italic 400 48px/1.05 var(--ht-font-display)` },
              children: `Press Black canvas.`,
            }),
            (0, l.jsx)(`p`, {
              style: { font: `450 17px/1.5 var(--ht-font-body)`, color: `var(--ht-text-muted)` },
              children: `Nighttime / cinematic / visualizer.`,
            }),
            (0, l.jsx)(`div`, {
              style: {
                display: `grid`,
                gridTemplateColumns: `repeat(auto-fill, minmax(260px, 1fr))`,
                gap: 20,
                marginTop: 16,
              },
              children: Object.entries(i).map(([e, t]) =>
                (0, l.jsx)(s, { name: `--ht-${c(e)}`, value: t, hex: t }, e),
              ),
            }),
          ],
        }),
    }),
    (m = {
      render: () =>
        (0, l.jsxs)(`div`, {
          'data-canvas': `bruise`,
          style: { background: `var(--ht-surface)`, color: `var(--ht-text)`, padding: 32 },
          children: [
            (0, l.jsx)(`h2`, {
              style: { font: `italic 400 48px/1.05 var(--ht-font-display)` },
              children: `Bruise canvas.`,
            }),
            (0, l.jsx)(`p`, {
              style: { font: `450 17px/1.5 var(--ht-font-body)`, color: `var(--ht-text-muted)` },
              children: `Late-night listening. Set by time-of-day awareness.`,
            }),
            (0, l.jsx)(`div`, {
              style: {
                display: `grid`,
                gridTemplateColumns: `repeat(auto-fill, minmax(260px, 1fr))`,
                gap: 20,
                marginTop: 16,
              },
              children: Object.entries(a).map(([e, t]) =>
                (0, l.jsx)(s, { name: `--ht-${c(e)}`, value: t, hex: t }, e),
              ),
            }),
          ],
        }),
    }),
    (d.parameters = {
      ...d.parameters,
      docs: {
        ...d.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 32
  }}>
      <h2 style={{
      font: 'italic 400 48px/1.05 var(--ht-font-display)',
      letterSpacing: '-0.02em'
    }}>
        The eight house colors.
      </h2>
      <p style={{
      font: '450 17px/1.5 var(--ht-font-body)',
      color: 'var(--ht-text-muted)',
      maxWidth: '60ch'
    }}>
        Pure white and pure black are reserved for photographic content. The UI never uses them.
      </p>
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      gap: 20
    }}>
        {Object.entries(houseColors).map(([name, hex]) => <Swatch key={name} name={name} value={hex} />)}
      </div>
    </div>
}`,
          ...d.parameters?.docs?.source,
        },
      },
    }),
    (f.parameters = {
      ...f.parameters,
      docs: {
        ...f.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 32
  }}>
      <h2 style={{
      font: 'italic 400 48px/1.05 var(--ht-font-display)'
    }}>Role tokens.</h2>
      <p style={{
      font: '450 17px/1.5 var(--ht-font-body)',
      color: 'var(--ht-text-muted)'
    }}>
        The Tailwind plugin rebinds these from the Vibrant palette when a track plays. Defaults
        here are the Newsprint canvas.
      </p>
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      gap: 20
    }}>
        {Object.entries(roles).map(([name, hex]) => <Swatch key={name} name={\`--ht-\${kebab(name)}\`} value={hex} hex={hex as string} />)}
      </div>
    </div>
}`,
          ...f.parameters?.docs?.source,
        },
      },
    }),
    (p.parameters = {
      ...p.parameters,
      docs: {
        ...p.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div data-canvas="press-black" style={{
    background: 'var(--ht-surface)',
    color: 'var(--ht-text)',
    padding: 32
  }}>
      <h2 style={{
      font: 'italic 400 48px/1.05 var(--ht-font-display)'
    }}>Press Black canvas.</h2>
      <p style={{
      font: '450 17px/1.5 var(--ht-font-body)',
      color: 'var(--ht-text-muted)'
    }}>
        Nighttime / cinematic / visualizer.
      </p>
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      gap: 20,
      marginTop: 16
    }}>
        {Object.entries(darkRoles).map(([name, hex]) => <Swatch key={name} name={\`--ht-\${kebab(name)}\`} value={hex} hex={hex} />)}
      </div>
    </div>
}`,
          ...p.parameters?.docs?.source,
        },
      },
    }),
    (m.parameters = {
      ...m.parameters,
      docs: {
        ...m.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div data-canvas="bruise" style={{
    background: 'var(--ht-surface)',
    color: 'var(--ht-text)',
    padding: 32
  }}>
      <h2 style={{
      font: 'italic 400 48px/1.05 var(--ht-font-display)'
    }}>Bruise canvas.</h2>
      <p style={{
      font: '450 17px/1.5 var(--ht-font-body)',
      color: 'var(--ht-text-muted)'
    }}>
        Late-night listening. Set by time-of-day awareness.
      </p>
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      gap: 20,
      marginTop: 16
    }}>
        {Object.entries(bruiseRoles).map(([name, hex]) => <Swatch key={name} name={\`--ht-\${kebab(name)}\`} value={hex} hex={hex} />)}
      </div>
    </div>
}`,
          ...m.parameters?.docs?.source,
        },
      },
    }),
    (h = [`HouseColors`, `RoleTokens`, `PressBlackRoles`, `BruiseRoles`]);
})();
export {
  m as BruiseRoles,
  d as HouseColors,
  p as PressBlackRoles,
  f as RoleTokens,
  h as __namedExportsOrder,
  u as default,
};
