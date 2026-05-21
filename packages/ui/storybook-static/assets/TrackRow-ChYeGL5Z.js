import { r as a, n as i } from './HalftoneMark-XgIuCzeJ.js';
import { n as o, t as s } from './IconButton-teoWEoru.js';
import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { c, s as l } from './sampleData-l041XLhr.js';
function u({
  active: e = !0,
  size: t = `md`,
  color: n = `var(--ht-accent)`,
  className: i,
  style: a,
  label: o = e ? `Playing` : `Paused`,
}) {
  const { box: s, bar: c, gap: l } = f[t];
  return (0, d.jsxs)(`span`, {
    className: r(`inline-flex items-end`, i),
    role: `img`,
    'aria-label': o,
    style: { width: s, height: s, gap: l, color: n, ...a },
    children: [
      [0, 1, 2].map((t) =>
        (0, d.jsx)(
          `span`,
          {
            'aria-hidden': !0,
            style: {
              width: c,
              background: n,
              height: `40%`,
              animation: e ? `ht-bar-${t} 0.9s ease-in-out infinite` : `none`,
              transformOrigin: `bottom`,
              display: `block`,
            },
          },
          t,
        ),
      ),
      (0, d.jsx)(`style`, {
        children: `
        @keyframes ht-bar-0 { 0%, 100% { height: 40% } 50% { height: 95% } }
        @keyframes ht-bar-1 { 0%, 100% { height: 75% } 25% { height: 30% } 75% { height: 100% } }
        @keyframes ht-bar-2 { 0%, 100% { height: 55% } 40% { height: 90% } 80% { height: 20% } }
        @media (prefers-reduced-motion: reduce) {
          [aria-label="Playing"] > span { animation: none !important; height: 60% !important; }
        }
      `,
      }),
    ],
  });
}
var d,
  f,
  p = e(() => {
    n(),
      (d = t()),
      (f = {
        sm: { box: 14, bar: 2, gap: 2 },
        md: { box: 18, bar: 3, gap: 2 },
        lg: { box: 24, bar: 4, gap: 3 },
      });
  });
function m(e) {
  return !e || e < 0
    ? `—`
    : `${Math.floor(e / 60)}:${Math.floor(e % 60)
        .toString()
        .padStart(2, `0`)}`;
}
function h({
  track: e,
  index: t,
  active: n,
  playing: a,
  showIndex: o = !0,
  showTechnical: c = !1,
  showAlbum: d = !0,
  onPlay: f,
  onLike: p,
  onContextMenu: h,
  liked: _,
  trailingAction: v,
  className: y,
}) {
  const b = e.title.charAt(0),
    x = e.title.slice(1);
  return (0, g.jsxs)(`div`, {
    className: r(
      `group grid items-center gap-4 py-2 px-3 rounded-sharp`,
      `hover:bg-surface-sunk`,
      n && `bg-surface-sunk`,
      `transition-colors duration-micro ease-confident`,
      y,
    ),
    style: {
      gridTemplateColumns:
        o && c && d
          ? `28px 56px minmax(0, 1.8fr) minmax(0, 1.4fr) 110px 56px 80px`
          : o && d
            ? `28px 56px minmax(0, 1.8fr) minmax(0, 1.4fr) 56px 80px`
            : d
              ? `56px minmax(0, 1.8fr) minmax(0, 1.4fr) 56px 80px`
              : `56px minmax(0, 1fr) 56px 80px`,
    },
    'data-active': n || void 0,
    onDoubleClick: f,
    children: [
      o &&
        (0, g.jsxs)(`div`, {
          className: `text-right`,
          children: [
            n
              ? (0, g.jsx)(u, { active: !!a, size: `sm`, color: `var(--ht-accent)` })
              : (0, g.jsx)(`span`, {
                  className: `font-mono text-caption text-text-muted tabular-nums group-hover:hidden`,
                  children: t ?? ``,
                }),
            !n &&
              (0, g.jsx)(`button`, {
                type: `button`,
                onClick: f,
                'aria-label': `Play ${e.title}`,
                className: `hidden group-hover:inline-flex items-center justify-center text-text`,
                children: (0, g.jsx)(`svg`, {
                  width: `14`,
                  height: `14`,
                  viewBox: `0 0 14 14`,
                  'aria-hidden': !0,
                  children: (0, g.jsx)(`path`, { d: `M3 2L11.5 7L3 12V2Z`, fill: `currentColor` }),
                }),
              }),
          ],
        }),
      (0, g.jsx)(l, {
        src: e.coverUrl,
        alt: `${e.albumName ?? e.title} cover`,
        size: 48,
        radius: `sharp`,
      }),
      (0, g.jsxs)(`div`, {
        className: `min-w-0 flex flex-col gap-0.5`,
        children: [
          (0, g.jsxs)(`div`, {
            className: `flex items-baseline gap-2 min-w-0`,
            children: [
              (0, g.jsx)(`span`, {
                'aria-hidden': !0,
                className: r(`font-display italic shrink-0`, n ? `text-accent` : `text-text`),
                style: { fontSize: `var(--ht-size-subhero)`, lineHeight: `1` },
                children: b,
              }),
              (0, g.jsx)(`span`, {
                className: r(`font-body font-medium truncate`, `text-text`),
                style: { fontSize: `var(--ht-size-body)` },
                title: e.title,
                children: x,
              }),
              e.quality && (0, g.jsx)(i, { quality: e.quality, size: 14 }),
            ],
          }),
          (0, g.jsx)(`span`, {
            className: `font-body text-body-sm text-text-muted truncate`,
            title: e.artistName,
            children: e.artistName,
          }),
        ],
      }),
      d &&
        (0, g.jsx)(`div`, {
          className: `font-body text-body-sm text-text-muted truncate`,
          title: e.albumName,
          children: e.albumName ?? `—`,
        }),
      c &&
        (0, g.jsxs)(`div`, {
          className: `flex items-center gap-2`,
          children: [
            e.bpm &&
              (0, g.jsxs)(`span`, {
                className: `font-mono text-caption text-text-muted tabular-nums`,
                children: [Math.round(e.bpm), ` BPM`],
              }),
            e.musicalKey &&
              (0, g.jsx)(`span`, {
                className: `font-mono text-caption text-caption`,
                children: e.musicalKey,
              }),
          ],
        }),
      (0, g.jsx)(s, {
        label: _ ? `Unlike` : `Like`,
        variant: `ghost`,
        size: `sm`,
        onClick: p,
        className: r(`opacity-0 group-hover:opacity-100`, _ && `opacity-100`),
        children: (0, g.jsx)(`svg`, {
          width: `16`,
          height: `16`,
          viewBox: `0 0 16 16`,
          'aria-hidden': !0,
          children: (0, g.jsx)(`path`, {
            d: `M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z`,
            fill: _ ? `var(--ht-like)` : `none`,
            stroke: _ ? `var(--ht-like)` : `currentColor`,
            strokeWidth: `1.4`,
          }),
        }),
      }),
      (0, g.jsxs)(`div`, {
        className: `flex items-center justify-end gap-2`,
        children: [
          (0, g.jsx)(`span`, {
            className: `font-mono text-caption text-text-muted tabular-nums`,
            children: m(e.durationSec),
          }),
          v ??
            (0, g.jsx)(s, {
              label: `More actions`,
              variant: `ghost`,
              size: `sm`,
              onClick: h,
              className: `opacity-0 group-hover:opacity-100`,
              children: (0, g.jsxs)(`svg`, {
                width: `14`,
                height: `14`,
                viewBox: `0 0 14 14`,
                'aria-hidden': !0,
                children: [
                  (0, g.jsx)(`circle`, { cx: `2.5`, cy: `7`, r: `1.2`, fill: `currentColor` }),
                  (0, g.jsx)(`circle`, { cx: `7`, cy: `7`, r: `1.2`, fill: `currentColor` }),
                  (0, g.jsx)(`circle`, { cx: `11.5`, cy: `7`, r: `1.2`, fill: `currentColor` }),
                ],
              }),
            }),
        ],
      }),
    ],
  });
}
var g,
  _ = e(() => {
    a(), o(), n(), c(), p(), (g = t());
  });
export { _ as n, h as t };
