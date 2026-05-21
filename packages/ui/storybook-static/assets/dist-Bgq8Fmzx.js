import { C as n } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function r(e, t) {
  if (typeof e == `function`) return e(t);
  e != null && (e.current = t);
}
function i(...e) {
  return (t) => {
    let n = !1,
      i = e.map((e) => {
        const i = r(e, t);
        return !n && typeof i == `function` && (n = !0), i;
      });
    if (n)
      return () => {
        for (let t = 0; t < i.length; t++) {
          const n = i[t];
          typeof n == `function` ? n() : r(e[t], null);
        }
      };
  };
}
function a(...e) {
  return o.useCallback(i(...e), e);
}
var o,
  s = t(() => {
    o = e(n(), 1);
  });
export { s as n, a as r, i as t };
