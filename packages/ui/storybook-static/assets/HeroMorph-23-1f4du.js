import { r as a, o as i, a as n, i as r } from './BreathingPulse-DU9iUJAV.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
var o,
  s,
  c,
  l,
  u = e(() => {
    (o = {
      poster: `cubic-bezier(0.16, 1.04, 0.32, 1.02)`,
      confident: `cubic-bezier(0.2, 0.8, 0.2, 1)`,
      out: `cubic-bezier(0.0, 0.0, 0.2, 1)`,
      in: `cubic-bezier(0.4, 0.0, 1, 1)`,
      linear: `linear`,
    }),
      (s = {
        instant: 0,
        flash: 80,
        micro: 120,
        reveal: 220,
        standard: 280,
        expand: 380,
        hero: 520,
        ambient: 6e3,
      }),
      (c = {
        snappy: { type: `spring`, stiffness: 500, damping: 35, mass: 0.8 },
        gentle: { type: `spring`, stiffness: 220, damping: 28, mass: 1 },
        overshoot: { type: `spring`, stiffness: 320, damping: 18, mass: 1 },
        poster: { type: `spring`, stiffness: 240, damping: 22, mass: 1.1 },
      }),
      (l = { tight: 0.024, standard: 0.05, editorial: 0.09 });
  });
function d(e, t) {
  return t ? { type: `tween`, duration: 0 } : e;
}
var f,
  p,
  m = e(() => {
    u(),
      (f = { snappy: c.snappy, gentle: c.gentle, overshoot: c.overshoot, poster: c.poster }),
      (p = {
        micro: { type: `tween`, duration: s.micro / 1e3, ease: o.confident },
        standard: { type: `tween`, duration: s.standard / 1e3, ease: o.poster },
        hero: { type: `tween`, duration: s.hero / 1e3, ease: o.poster },
        expand: { type: `tween`, duration: s.expand / 1e3, ease: o.poster },
      });
  });
function h({ morphId: e, children: t, className: n, style: a, ...o }) {
  const s = r();
  return (0, g.jsx)(i.div, {
    layoutId: e,
    className: n,
    style: a,
    transition: d(f.poster, s),
    ...o,
    children: t,
  });
}
var g,
  _ = e(() => {
    n(), a(), m(), (g = t());
  });
export { f as a, l as c, d as i, _ as n, p as o, m as r, u as s, h as t };
