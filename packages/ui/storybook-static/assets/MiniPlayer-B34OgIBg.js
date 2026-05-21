import { n as o, t as s } from './BreathingPulse-DU9iUJAV.js';
import { r as a, n as i } from './HalftoneMark-XgIuCzeJ.js';
import { t as d, n as u } from './IconButton-teoWEoru.js';
import { n as c, t as l } from './Slider-DCcpZLTL.js';
import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { c as f, s as p } from './sampleData-l041XLhr.js';
function m(e) {
  return e == null
    ? `—:—`
    : `${Math.floor(e / 60)}:${Math.floor(e % 60)
        .toString()
        .padStart(2, `0`)}`;
}
function h({
  track: e,
  playing: t,
  progress: n = 0,
  onPlayPause: a,
  onPrev: o,
  onNext: c,
  onSeek: u,
  onExpand: f,
  visualizer: h,
  className: _,
}) {
  const v = t && e?.bpm ? e.bpm : 0,
    y = e?.durationSec ? e.durationSec * n : void 0;
  return (0, g.jsxs)(`div`, {
    className: r(`relative flex items-center gap-4 px-4 py-3`, `min-h-[72px]`, _),
    'aria-label': `Mini player`,
    children: [
      (0, g.jsx)(`span`, {
        'aria-hidden': !0,
        className: `absolute left-0 top-0 bottom-0 w-1`,
        style: { background: `var(--ht-accent)` },
        children: h,
      }),
      (0, g.jsxs)(`button`, {
        type: `button`,
        onClick: f,
        className: `flex items-center gap-3 min-w-0 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 rounded-small`,
        'aria-label': `Expand Now Playing`,
        children: [
          (0, g.jsx)(p, {
            src: e?.coverUrl,
            alt: e ? `${e.title} cover` : `No track playing`,
            size: 56,
            radius: `sharp`,
          }),
          (0, g.jsxs)(`div`, {
            className: `flex flex-col min-w-0 text-left`,
            children: [
              (0, g.jsx)(`span`, {
                className: `font-body font-medium text-body text-text truncate max-w-[40ch]`,
                children: e?.title ?? `Nothing playing`,
              }),
              (0, g.jsx)(`span`, {
                className: `font-body text-body-sm text-text-muted truncate`,
                children: e?.artistName ?? `Press play on anything.`,
              }),
            ],
          }),
        ],
      }),
      (0, g.jsxs)(`div`, {
        className: `flex-1 hidden md:flex flex-col gap-1 min-w-0 max-w-[640px] mx-auto`,
        children: [
          (0, g.jsxs)(`div`, {
            className: `flex items-center gap-1 justify-center`,
            children: [
              (0, g.jsx)(d, {
                label: `Previous`,
                variant: `ghost`,
                size: `sm`,
                onClick: o,
                children: (0, g.jsx)(`svg`, {
                  width: `14`,
                  height: `14`,
                  viewBox: `0 0 14 14`,
                  'aria-hidden': !0,
                  children: (0, g.jsx)(`path`, {
                    d: `M3 2v10M12 2L5 7l7 5V2Z`,
                    fill: `currentColor`,
                  }),
                }),
              }),
              (0, g.jsx)(d, {
                label: t ? `Pause` : `Play`,
                variant: `accent`,
                size: `md`,
                onClick: a,
                children: t
                  ? (0, g.jsxs)(`svg`, {
                      width: `14`,
                      height: `14`,
                      viewBox: `0 0 14 14`,
                      'aria-hidden': !0,
                      children: [
                        (0, g.jsx)(`rect`, {
                          x: `3`,
                          y: `2`,
                          width: `3`,
                          height: `10`,
                          fill: `currentColor`,
                        }),
                        (0, g.jsx)(`rect`, {
                          x: `8`,
                          y: `2`,
                          width: `3`,
                          height: `10`,
                          fill: `currentColor`,
                        }),
                      ],
                    })
                  : (0, g.jsx)(`svg`, {
                      width: `14`,
                      height: `14`,
                      viewBox: `0 0 14 14`,
                      'aria-hidden': !0,
                      children: (0, g.jsx)(`path`, {
                        d: `M3 2L11.5 7L3 12V2Z`,
                        fill: `currentColor`,
                      }),
                    }),
              }),
              (0, g.jsx)(d, {
                label: `Next`,
                variant: `ghost`,
                size: `sm`,
                onClick: c,
                children: (0, g.jsx)(`svg`, {
                  width: `14`,
                  height: `14`,
                  viewBox: `0 0 14 14`,
                  'aria-hidden': !0,
                  children: (0, g.jsx)(`path`, {
                    d: `M11 2v10M2 2l7 5-7 5V2Z`,
                    fill: `currentColor`,
                  }),
                }),
              }),
            ],
          }),
          (0, g.jsxs)(`div`, {
            className: `flex items-center gap-3`,
            children: [
              (0, g.jsx)(`span`, {
                className: `font-mono text-caption text-text-muted tabular-nums`,
                children: m(y),
              }),
              (0, g.jsx)(s, {
                bpm: v,
                shape: `width`,
                className: `flex-1`,
                children: (0, g.jsx)(l, {
                  value: [n * 100],
                  max: 100,
                  step: 0.1,
                  size: `seek`,
                  useAccent: !0,
                  onValueChange: (e) => u?.((e[0] ?? 0) / 100),
                  'aria-label': `Seek`,
                }),
              }),
              (0, g.jsx)(`span`, {
                className: `font-mono text-caption text-text-muted tabular-nums`,
                children: m(e?.durationSec),
              }),
            ],
          }),
        ],
      }),
      (0, g.jsxs)(`div`, {
        className: `flex items-center gap-2 shrink-0`,
        children: [
          e?.quality && (0, g.jsx)(i, { quality: e.quality, size: 16 }),
          (0, g.jsx)(d, {
            label: `Like`,
            variant: `ghost`,
            size: `sm`,
            children: (0, g.jsx)(`svg`, {
              width: `16`,
              height: `16`,
              viewBox: `0 0 16 16`,
              'aria-hidden': !0,
              children: (0, g.jsx)(`path`, {
                d: `M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z`,
                fill: `none`,
                stroke: `currentColor`,
                strokeWidth: `1.4`,
              }),
            }),
          }),
          (0, g.jsx)(d, {
            label: `Queue`,
            variant: `ghost`,
            size: `sm`,
            children: (0, g.jsx)(`svg`, {
              width: `16`,
              height: `16`,
              viewBox: `0 0 16 16`,
              'aria-hidden': !0,
              children: (0, g.jsx)(`path`, {
                d: `M2 4h12M2 8h12M2 12h8`,
                stroke: `currentColor`,
                strokeWidth: `1.4`,
                strokeLinecap: `square`,
              }),
            }),
          }),
        ],
      }),
    ],
  });
}
var g,
  _ = e(() => {
    a(), o(), u(), c(), n(), f(), (g = t());
  });
export { _ as n, h as t };
