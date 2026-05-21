import { i as e } from './preload-helper-DbRxMUml.js';
var t,
  n,
  r = e(() => {
    (t = (e, t) => {
      const n = e.replace(/\s+/g, `-`);
      return t ? `control-${t}-${n}` : `control-${n}`;
    }),
      (n = (e, t) => {
        const n = e.replace(/\s+/g, `-`);
        return t ? `set-${t}-${n}` : `set-${n}`;
      });
  });
export { n, r, t };
