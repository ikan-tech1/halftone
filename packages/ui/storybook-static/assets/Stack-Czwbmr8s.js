import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
function i({
  children: e,
  gap: t = 4,
  direction: n = `column`,
  align: i,
  justify: c,
  wrap: l,
  className: u,
  style: d,
  as: f = `div`,
}) {
  return (0, a.jsx)(f, {
    className: r(
      `flex`,
      n === `column` ? `flex-col` : `flex-row`,
      l && `flex-wrap`,
      i && o[i],
      c && s[c],
      u,
    ),
    style: { gap: `var(--ht-space-${t})`, ...d },
    children: e,
  });
}
var a,
  o,
  s,
  c = e(() => {
    n(),
      (a = t()),
      (o = {
        start: `items-start`,
        center: `items-center`,
        end: `items-end`,
        stretch: `items-stretch`,
        baseline: `items-baseline`,
      }),
      (s = {
        start: `justify-start`,
        center: `justify-center`,
        end: `justify-end`,
        between: `justify-between`,
        around: `justify-around`,
      });
  });
export { c as n, i as t };
