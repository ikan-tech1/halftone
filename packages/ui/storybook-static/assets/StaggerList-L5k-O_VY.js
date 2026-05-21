import { r as a, o as i, a as n, i as r } from './BreathingPulse-DU9iUJAV.js';
import { r as c, s as l, a as o, c as s } from './HeroMorph-23-1f4du.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
function u({ children: e, timing: t = `standard`, fromY: n = 16, className: a, as: c = `ul` }) {
  const l = r(),
    u = l ? 0 : s[t],
    f = l ? 0 : n,
    p = { hidden: {}, visible: { transition: { staggerChildren: u, delayChildren: 0.02 } } },
    m = { hidden: { opacity: 0, y: f }, visible: { opacity: 1, y: 0, transition: o.gentle } },
    h = i[c];
  return (0, d.jsx)(h, {
    className: a,
    variants: p,
    initial: `hidden`,
    animate: `visible`,
    children: Array.isArray(e)
      ? e.map((e, t) =>
          (0, d.jsx)(i.li, { variants: m, style: { listStyle: `none` }, children: e }, t),
        )
      : (0, d.jsx)(i.li, { variants: m, style: { listStyle: `none` }, children: e }),
  });
}
var d,
  f = e(() => {
    n(), l(), a(), c(), (d = t());
  });
export { f as n, u as t };
