import { n as o, t as s } from './TrackRow-ChYeGL5Z.js';
import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function c({
  lines: e,
  currentTimeSec: t,
  karaoke: n = !0,
  height: r,
  fontSize: i = 36,
  className: o,
  style: s,
  maxChars: c = 28,
}) {
  let d = (0, l.useRef)(null),
    f = (0, l.useRef)(null),
    p = -1;
  for (let n = 0; n < e.length && (e[n]?.startSec ?? 0) <= t; n++) p = n;
  const m = e[p],
    h = e[p + 1],
    g = h && m ? Math.max(0.4, h.startSec - m.startSec) : 3,
    _ = m ? Math.max(0, t - m.startSec) : 0,
    v = Math.max(0, Math.min(1, _ / g));
  return (
    (0, l.useEffect)(() => {
      if (!f.current || !d.current) return;
      const e = d.current,
        t = f.current,
        n = t.offsetTop - e.clientHeight / 2 + t.clientHeight / 2;
      e.scrollTo({ top: n, behavior: `smooth` });
    }, [p]),
    (0, u.jsx)(`div`, {
      ref: d,
      className: a(
        `h-full w-full overflow-y-auto px-6 py-12`,
        `flex flex-col items-center gap-6 text-center`,
        o,
      ),
      style: { height: r, ...s },
      'aria-live': `polite`,
      'aria-atomic': `false`,
      children: e.map((e, t) => {
        const r = t === p,
          a = t < p;
        return (0, u.jsxs)(
          `p`,
          {
            ref: r ? f : void 0,
            className: `m-0 font-display italic text-text leading-[1.15] transition-opacity duration-standard ease-poster`,
            style: {
              fontSize: i,
              maxWidth: `${c}ch`,
              opacity: r ? 1 : a ? 0.25 : 0.4,
              position: `relative`,
            },
            children: [
              (0, u.jsx)(`span`, { children: e.text }),
              r &&
                n &&
                (0, u.jsx)(`span`, {
                  'aria-hidden': !0,
                  style: {
                    position: `absolute`,
                    left: 0,
                    top: 0,
                    bottom: 0,
                    color: `var(--ht-hot-coral)`,
                    overflow: `hidden`,
                    whiteSpace: `pre`,
                    width: `${v * 100}%`,
                    transition: `width 80ms linear`,
                  },
                  children: e.text,
                }),
            ],
          },
          `${e.startSec}-${t}`,
        );
      }),
    })
  );
}
var l,
  u,
  d = t(() => {
    (l = e(n(), 1)), i(), (u = r());
  });
function f({ current: e, upcoming: t, history: n = [], className: r, onSelect: i }) {
  return (0, p.jsxs)(`div`, {
    className: a(`flex flex-col gap-6`, r),
    children: [
      n.length > 0 &&
        (0, p.jsxs)(`section`, {
          children: [
            (0, p.jsx)(`h4`, {
              className: `font-mono text-micro uppercase tracking-loose text-text-muted mb-2`,
              children: `Recently played`,
            }),
            (0, p.jsx)(`div`, {
              className: `flex flex-col gap-1`,
              children: n.map((e) =>
                (0, p.jsx)(
                  s,
                  { track: e, showIndex: !1, showAlbum: !1, onPlay: () => i?.(e, `history`) },
                  e.id,
                ),
              ),
            }),
          ],
        }),
      e &&
        (0, p.jsxs)(`section`, {
          children: [
            (0, p.jsx)(`h4`, {
              className: `font-mono text-micro uppercase tracking-loose text-caption mb-2`,
              children: `Now`,
            }),
            (0, p.jsx)(s, {
              track: e,
              showIndex: !1,
              showAlbum: !1,
              active: !0,
              playing: !0,
              onPlay: () => i?.(e, `now`),
            }),
          ],
        }),
      (0, p.jsxs)(`section`, {
        children: [
          (0, p.jsx)(`h4`, {
            className: `font-mono text-micro uppercase tracking-loose text-text-muted mb-2`,
            children: `Up next`,
          }),
          (0, p.jsx)(`div`, {
            className: `flex flex-col gap-1`,
            children: t.map((e) =>
              (0, p.jsx)(
                s,
                { track: e, showIndex: !1, showAlbum: !1, onPlay: () => i?.(e, `next`) },
                e.id,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
var p,
  m = t(() => {
    i(), o(), (p = r());
  });
function h({
  peaks: e,
  progress: t,
  height: n = 56,
  playedColor: r = `var(--ht-cobalt)`,
  unplayedColor: i = `var(--ht-rule-strong)`,
  onSeek: o,
  className: s,
  style: c,
  label: l = `Seek`,
}) {
  const u = (0, _.useRef)(null),
    d = (0, _.useId)(),
    f = e.length,
    p = f * 3,
    m = n / 2,
    h = (e) => {
      if (!o || !u.current) return;
      const t = u.current.getBoundingClientRect();
      o(Math.max(0, Math.min(1, (e - t.left) / t.width)));
    },
    g = (e) => h(e.clientX),
    y = (e) => {
      if (!o) return;
      const n = e.shiftKey ? 0.1 : 0.02;
      e.key === `ArrowRight` || e.key === `ArrowUp`
        ? (e.preventDefault(), o(Math.min(1, t + n)))
        : e.key === `ArrowLeft` || e.key === `ArrowDown`
          ? (e.preventDefault(), o(Math.max(0, t - n)))
          : e.key === `Home`
            ? (e.preventDefault(), o(0))
            : e.key === `End` && (e.preventDefault(), o(1));
    },
    b = [];
  for (let t = 0; t < f; t++) {
    const r = Math.max(0.02, Math.min(1, e[t] ?? 0)) * (n - 4),
      i = t * 3,
      a = m - r / 2;
    b.push(`M${i} ${a}h2v${r}h-2z`);
  }
  const x = b.join(``);
  return (0, v.jsx)(`div`, {
    ref: u,
    role: `slider`,
    'aria-label': l,
    'aria-valuemin': 0,
    'aria-valuemax': 1,
    'aria-valuenow': t,
    tabIndex: o ? 0 : -1,
    onClick: o ? g : void 0,
    onKeyDown: o ? y : void 0,
    className: a(
      `block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2`,
      s,
    ),
    style: { height: n, ...c },
    children: (0, v.jsxs)(`svg`, {
      'aria-hidden': !0,
      width: `100%`,
      height: n,
      viewBox: `0 0 ${p} ${n}`,
      preserveAspectRatio: `none`,
      style: { display: `block` },
      children: [
        (0, v.jsx)(`title`, { children: l }),
        (0, v.jsx)(`defs`, {
          children: (0, v.jsx)(`clipPath`, {
            id: d,
            children: (0, v.jsx)(`rect`, {
              x: 0,
              y: 0,
              width: p * Math.max(0, Math.min(1, t)),
              height: n,
            }),
          }),
        }),
        (0, v.jsx)(`path`, { d: x, fill: i }),
        (0, v.jsx)(`path`, { d: x, fill: r, clipPath: `url(#${d})` }),
      ],
    }),
  });
}
function g(e = 320, t = 1) {
  let n = new Float32Array(e),
    r = t;
  for (let t = 0; t < e; t++) {
    r = (r * 9301 + 49297) % 233280;
    const e = r / 233280,
      i = 0.55 + 0.3 * Math.sin(t / 12) + 0.2 * Math.sin(t / 4);
    n[t] = Math.max(0.06, Math.min(1, i * (0.7 + 0.6 * e)));
  }
  return n;
}
var _,
  v,
  y = t(() => {
    (_ = e(n(), 1)), i(), (v = r());
  });
export { m as a, f as i, g as n, c as o, y as r, d as s, h as t };
