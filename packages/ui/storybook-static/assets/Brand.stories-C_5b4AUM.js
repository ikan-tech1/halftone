import { t as i, n, r } from './HalftoneMark-XgIuCzeJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
var a, o, s, c, l, u, d, f;
e(() => {
  r(),
    (a = t()),
    (o = { title: `Foundations/Brand` }),
    (s = {
      render: () =>
        (0, a.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 24 },
          children: [
            (0, a.jsx)(i, { variant: `wordmark`, size: 32 }),
            (0, a.jsx)(i, { variant: `wordmark`, size: 64 }),
            (0, a.jsx)(i, { variant: `wordmark`, size: 120 }),
          ],
        }),
    }),
    (c = {
      render: () =>
        (0, a.jsxs)(`div`, {
          style: { display: `flex`, gap: 24, alignItems: `center` },
          children: [
            (0, a.jsx)(i, { variant: `glyph`, size: 48 }),
            (0, a.jsx)(i, { variant: `glyph`, size: 96 }),
            (0, a.jsx)(i, { variant: `glyph`, size: 160 }),
          ],
        }),
    }),
    (l = { render: () => (0, a.jsx)(i, { variant: `lockup`, size: 48 }) }),
    (u = {
      render: () =>
        (0, a.jsxs)(`div`, {
          style: { display: `flex`, gap: 24, alignItems: `center` },
          children: [
            (0, a.jsx)(i, { variant: `app-icon`, size: 64 }),
            (0, a.jsx)(i, { variant: `app-icon`, size: 128, accent: `var(--ht-bruise)` }),
            (0, a.jsx)(i, { variant: `app-icon`, size: 192, accent: `var(--ht-acid-lime)` }),
          ],
        }),
    }),
    (d = {
      render: () =>
        (0, a.jsxs)(`div`, {
          style: { display: `flex`, flexDirection: `column`, gap: 16 },
          children: [
            (0, a.jsxs)(`div`, {
              style: { display: `flex`, gap: 12, alignItems: `center` },
              children: [
                (0, a.jsx)(n, { quality: `hi-res` }),
                (0, a.jsx)(`span`, {
                  style: { font: `450 17px var(--ht-font-body)` },
                  children: `Hi-res lossless`,
                }),
              ],
            }),
            (0, a.jsxs)(`div`, {
              style: { display: `flex`, gap: 12, alignItems: `center` },
              children: [
                (0, a.jsx)(n, { quality: `lossless` }),
                (0, a.jsx)(`span`, {
                  style: { font: `450 17px var(--ht-font-body)` },
                  children: `Lossless (FLAC / ALAC)`,
                }),
              ],
            }),
            (0, a.jsxs)(`div`, {
              style: { display: `flex`, gap: 12, alignItems: `center` },
              children: [
                (0, a.jsx)(n, { quality: `lossy` }),
                (0, a.jsx)(`span`, {
                  style: { font: `450 17px var(--ht-font-body)` },
                  children: `Lossy`,
                }),
              ],
            }),
          ],
        }),
    }),
    (s.parameters = {
      ...s.parameters,
      docs: {
        ...s.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 24
  }}>
      <HalftoneMark variant="wordmark" size={32} />
      <HalftoneMark variant="wordmark" size={64} />
      <HalftoneMark variant="wordmark" size={120} />
    </div>
}`,
          ...s.parameters?.docs?.source,
        },
      },
    }),
    (c.parameters = {
      ...c.parameters,
      docs: {
        ...c.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24,
    alignItems: 'center'
  }}>
      <HalftoneMark variant="glyph" size={48} />
      <HalftoneMark variant="glyph" size={96} />
      <HalftoneMark variant="glyph" size={160} />
    </div>
}`,
          ...c.parameters?.docs?.source,
        },
      },
    }),
    (l.parameters = {
      ...l.parameters,
      docs: {
        ...l.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <HalftoneMark variant="lockup" size={48} />
}`,
          ...l.parameters?.docs?.source,
        },
      },
    }),
    (u.parameters = {
      ...u.parameters,
      docs: {
        ...u.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24,
    alignItems: 'center'
  }}>
      <HalftoneMark variant="app-icon" size={64} />
      <HalftoneMark variant="app-icon" size={128} accent="var(--ht-bruise)" />
      <HalftoneMark variant="app-icon" size={192} accent="var(--ht-acid-lime)" />
    </div>
}`,
          ...u.parameters?.docs?.source,
        },
      },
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
    gap: 16
  }}>
      <div style={{
      display: 'flex',
      gap: 12,
      alignItems: 'center'
    }}>
        <LosslessBadge quality="hi-res" />
        <span style={{
        font: '450 17px var(--ht-font-body)'
      }}>Hi-res lossless</span>
      </div>
      <div style={{
      display: 'flex',
      gap: 12,
      alignItems: 'center'
    }}>
        <LosslessBadge quality="lossless" />
        <span style={{
        font: '450 17px var(--ht-font-body)'
      }}>Lossless (FLAC / ALAC)</span>
      </div>
      <div style={{
      display: 'flex',
      gap: 12,
      alignItems: 'center'
    }}>
        <LosslessBadge quality="lossy" />
        <span style={{
        font: '450 17px var(--ht-font-body)'
      }}>Lossy</span>
      </div>
    </div>
}`,
          ...d.parameters?.docs?.source,
        },
      },
    }),
    (f = [`Wordmark`, `Glyph`, `Lockup`, `AppIcon`, `LosslessBadges`]);
})();
export {
  u as AppIcon,
  c as Glyph,
  l as Lockup,
  d as LosslessBadges,
  s as Wordmark,
  f as __namedExportsOrder,
  o as default,
};
