import { t as a, n as i } from './HeroMorph-23-1f4du.js';
import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { c as o, s } from './sampleData-l041XLhr.js';
function c({
  album: e,
  variant: t = `default`,
  size: n = 200,
  morphId: i,
  onClick: o,
  caption: c,
  className: u,
}) {
  const d = (0, l.jsx)(s, {
      src: e.coverUrl,
      alt: `${e.title} by ${e.artistName}`,
      size: t === `default` ? n : Math.max(n, 320),
      radius: `sharp`,
    }),
    f = i ? (0, l.jsx)(a, { morphId: i, children: d }) : d;
  return t === `default`
    ? (0, l.jsxs)(`button`, {
        type: `button`,
        onClick: o,
        className: r(
          `group block text-left`,
          `transition-transform duration-micro ease-confident hover:-translate-y-0.5`,
          u,
        ),
        children: [
          f,
          (0, l.jsxs)(`div`, {
            className: `mt-3 flex flex-col gap-1 max-w-full`,
            children: [
              (0, l.jsx)(`span`, {
                className: `font-body font-semibold text-text truncate block`,
                style: { fontSize: `var(--ht-size-body)` },
                children: e.title,
              }),
              (0, l.jsx)(`span`, {
                className: `font-body text-text-muted truncate block`,
                style: { fontSize: `var(--ht-size-body-sm)` },
                children: e.artistName,
              }),
              c,
            ],
          }),
        ],
      })
    : t === `hero`
      ? (0, l.jsxs)(`button`, {
          type: `button`,
          onClick: o,
          className: r(`relative group block text-left overflow-visible`, u),
          style: { minHeight: 380 },
          children: [
            (0, l.jsx)(`div`, {
              style: { position: `relative`, display: `inline-block` },
              children: f,
            }),
            (0, l.jsxs)(`div`, {
              className: `absolute -bottom-4 left-0 right-0 pointer-events-none`,
              style: { transform: `translateY(50%)` },
              children: [
                (0, l.jsx)(`span`, {
                  className: `font-display italic text-text leading-hero block`,
                  style: {
                    fontSize: `var(--ht-size-display)`,
                    letterSpacing: `-0.025em`,
                    marginLeft: `-12px`,
                    mixBlendMode: `multiply`,
                  },
                  children: e.title,
                }),
                (0, l.jsxs)(`span`, {
                  className: `font-mono text-caption text-text-muted tracking-loose mt-2 block`,
                  children: [e.artistName.toUpperCase(), e.year ? ` · ${e.year}` : ``],
                }),
              ],
            }),
          ],
        })
      : (0, l.jsxs)(`article`, {
          className: r(
            `grid items-center gap-6 md:gap-12`,
            `md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]`,
            u,
          ),
          children: [
            (0, l.jsx)(`div`, { className: `relative`, children: f }),
            (0, l.jsxs)(`div`, {
              className: `flex flex-col gap-3`,
              children: [
                (0, l.jsxs)(`span`, {
                  className: `font-mono text-caption uppercase tracking-loose text-caption`,
                  children: [`Album · `, e.year ?? ``],
                }),
                (0, l.jsx)(`h3`, {
                  className: `font-display italic text-text leading-display`,
                  style: { fontSize: `var(--ht-size-hero)`, letterSpacing: `-0.02em` },
                  children: e.title,
                }),
                (0, l.jsx)(`span`, {
                  className: `font-body text-body-lg text-text`,
                  children: e.artistName,
                }),
                c,
                o &&
                  (0, l.jsx)(`button`, {
                    type: `button`,
                    onClick: o,
                    className: `self-start mt-2 font-body font-medium text-body underline-offset-4 hover:underline text-accent`,
                    children: `Play album →`,
                  }),
              ],
            }),
          ],
        });
}
var l,
  u = e(() => {
    i(), n(), o(), (l = t());
  });
export { u as n, c as t };
