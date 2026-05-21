import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
function i({
  variant: e = `wordmark`,
  size: t = 32,
  color: n,
  accent: i,
  className: o,
  style: l,
  title: u = c,
}) {
  return e === `wordmark`
    ? (0, s.jsx)(`span`, {
        className: r(o),
        style: {
          fontFamily: `var(--ht-font-display)`,
          fontStyle: `italic`,
          fontWeight: 400,
          fontSize: t,
          lineHeight: 1,
          letterSpacing: `-0.04em`,
          color: n ?? `var(--ht-text)`,
          ...l,
        },
        'aria-label': u ?? void 0,
        role: u ? `img` : void 0,
        children: `halftone`,
      })
    : e === `glyph`
      ? (0, s.jsx)(a, { size: t, color: n ?? `currentColor`, title: u, className: o, style: l })
      : e === `app-icon`
        ? (0, s.jsx)(`span`, {
            className: r(o),
            style: {
              display: `inline-flex`,
              alignItems: `center`,
              justifyContent: `center`,
              width: t,
              height: t,
              background: i ?? `var(--ht-accent)`,
              color: `var(--ht-paper)`,
              borderRadius: Math.round(t * 0.22),
              ...l,
            },
            'aria-label': u ?? void 0,
            role: u ? `img` : void 0,
            children: (0, s.jsx)(a, {
              size: Math.round(t * 0.66),
              color: `currentColor`,
              title: null,
            }),
          })
        : (0, s.jsxs)(`span`, {
            className: r(o),
            style: {
              display: `inline-flex`,
              alignItems: `baseline`,
              gap: Math.round(t * 0.4),
              color: n ?? `var(--ht-text)`,
              ...l,
            },
            'aria-label': u ?? void 0,
            role: u ? `img` : void 0,
            children: [
              (0, s.jsx)(a, { size: t, color: `currentColor`, title: null }),
              (0, s.jsx)(`span`, {
                style: {
                  fontFamily: `var(--ht-font-display)`,
                  fontStyle: `italic`,
                  fontWeight: 400,
                  fontSize: t,
                  lineHeight: 1,
                  letterSpacing: `-0.04em`,
                },
                children: `halftone`,
              }),
            ],
          });
}
function a({ size: e, color: t, title: n, className: r, style: i }) {
  return (0, s.jsxs)(`svg`, {
    width: e,
    height: e,
    viewBox: `0 0 64 64`,
    xmlns: `http://www.w3.org/2000/svg`,
    role: n ? `img` : `presentation`,
    'aria-label': n ?? void 0,
    'aria-hidden': n ? void 0 : !0,
    className: r,
    style: i,
    children: [
      n && (0, s.jsx)(`title`, { children: n }),
      [
        { cx: 12, cy: 12, r: 2.4 },
        { cx: 32, cy: 12, r: 3.4 },
        { cx: 52, cy: 12, r: 4.6 },
        { cx: 12, cy: 32, r: 3 },
        { cx: 32, cy: 32, r: 5.4 },
        { cx: 52, cy: 32, r: 7.6 },
        { cx: 12, cy: 52, r: 2.4 },
        { cx: 32, cy: 52, r: 3.4 },
        { cx: 52, cy: 52, r: 4.6 },
      ].map((e) =>
        (0, s.jsx)(`circle`, { cx: e.cx, cy: e.cy, r: e.r, fill: t }, `${e.cx}-${e.cy}`),
      ),
    ],
  });
}
function o({ quality: e, size: t = 16, className: n }) {
  const r = {
      'hi-res': `var(--ht-acid-lime)`,
      lossless: `var(--ht-cobalt)`,
      lossy: `var(--ht-text-muted)`,
    },
    i = { 'hi-res': `Hi-res lossless`, lossless: `Lossless`, lossy: `Lossy` };
  return (0, s.jsx)(`span`, {
    className: n,
    style: { display: `inline-flex`, alignItems: `center`, gap: 4, color: r[e] },
    'aria-label': i[e],
    title: i[e],
    children: (0, s.jsx)(a, { size: t, color: `currentColor`, title: null }),
  });
}
var s,
  c,
  l = e(() => {
    n(), (s = t()), (c = `halftone`);
  });
export { o as n, l as r, i as t };
