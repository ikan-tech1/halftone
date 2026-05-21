import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
function o({
  src: e,
  alt: t,
  size: n,
  radius: r = `sharp`,
  fallbackColor: i,
  className: o,
  style: l,
  intrinsicSize: u,
}) {
  const [d, f] = (0, s.useState)(!1),
    [p, m] = (0, s.useState)(!1),
    h = Math.max(n, u ?? n),
    g = r === `card` ? `var(--ht-radius-card)` : `var(--ht-radius-sharp)`,
    _ = i ?? `var(--ht-ochre)`;
  return (0, c.jsxs)(`span`, {
    className: a(`relative inline-block overflow-hidden align-bottom`, o),
    style: { width: n, height: n, borderRadius: g, background: _, ...l },
    children: [
      (!d || p) &&
        (0, c.jsx)(`span`, {
          'aria-hidden': !0,
          className: `absolute inset-0 pointer-events-none`,
          style: {
            background: _,
            backgroundImage: `radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--ht-ink) 20%, transparent) 22%, transparent 26%)`,
            backgroundSize: `14px 14px`,
            opacity: p ? 1 : 0.6,
            transition: `opacity var(--ht-dur-standard) var(--ht-ease-poster)`,
          },
        }),
      e &&
        !p &&
        (0, c.jsx)(`img`, {
          src: e,
          alt: t,
          width: h,
          height: h,
          loading: `lazy`,
          decoding: `async`,
          onLoad: () => f(!0),
          onError: () => m(!0),
          className: `block w-full h-full object-cover`,
          style: { opacity: +!!d, transition: `opacity var(--ht-dur-hero) var(--ht-ease-poster)` },
        }),
    ],
  });
}
var s,
  c,
  l = t(() => {
    (s = e(n(), 1)), i(), (c = r());
  }),
  u,
  d,
  f,
  p,
  m,
  h,
  g = t(() => {
    (u = (e, t) =>
      `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 480'>
      <rect width='480' height='480' fill='${t}'/>
      <text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle'
            font-family='Georgia, serif' font-style='italic' font-size='56'
            fill='#0B0A07' letter-spacing='-2'>${e}</text>
    </svg>`)}`),
      (d = {
        id: `tr-1`,
        title: `Heaven or Las Vegas`,
        artistName: `Cocteau Twins`,
        albumName: `Heaven or Las Vegas`,
        durationSec: 298,
        coverUrl: u(`Heaven or Las Vegas`, `#E2A93B`),
        quality: `lossless`,
        bpm: 124,
        musicalKey: `F# minor`,
        year: 1990,
        replayGain: !0,
      }),
      (f = [
        d,
        {
          id: `tr-2`,
          title: `Cellophane`,
          artistName: `FKA Twigs`,
          albumName: `MAGDALENE`,
          durationSec: 215,
          coverUrl: u(`MAGDALENE`, `#3B0F4A`),
          quality: `hi-res`,
          bpm: 90,
          musicalKey: `B♭ minor`,
          year: 2019,
        },
        {
          id: `tr-3`,
          title: `Sunfish`,
          artistName: `Nala Sinephro`,
          albumName: `Endlessness`,
          durationSec: 372,
          coverUrl: u(`Endlessness`, `#1E3FFF`),
          quality: `lossless`,
          bpm: 72,
          musicalKey: `D minor`,
          year: 2024,
        },
        {
          id: `tr-4`,
          title: `Be the Cowboy`,
          artistName: `Mitski`,
          albumName: `Be the Cowboy`,
          durationSec: 142,
          coverUrl: u(`Be the Cowboy`, `#FF5B5B`),
          quality: `lossless`,
          bpm: 112,
          musicalKey: `E minor`,
          year: 2018,
        },
        {
          id: `tr-5`,
          title: `Apple`,
          artistName: `Charli XCX`,
          albumName: `brat`,
          durationSec: 159,
          coverUrl: u(`brat`, `#C8FF00`),
          quality: `lossless`,
          bpm: 128,
          musicalKey: `A minor`,
          year: 2024,
        },
        {
          id: `tr-6`,
          title: `Caprisongs`,
          artistName: `FKA Twigs`,
          albumName: `CAPRISONGS`,
          durationSec: 199,
          coverUrl: u(`CAPRISONGS`, `#7A2F8B`),
          quality: `lossy`,
          bpm: 96,
          musicalKey: `C# minor`,
          year: 2022,
        },
      ]),
      (p = {
        id: `al-1`,
        title: `Heaven or Las Vegas`,
        artistName: `Cocteau Twins`,
        year: 1990,
        trackCount: 10,
        coverUrl: u(`Heaven or Las Vegas`, `#E2A93B`),
      }),
      (m = {
        id: `ar-1`,
        name: `Nala Sinephro`,
        caption: `Composer · harpist`,
        imageUrl: u(`NS`, `#1E3FFF`),
      }),
      (h = {
        id: `pl-1`,
        name: `Today's Halftone`,
        caption: `12 tracks · 47m · DJ`,
        dj: !0,
        coverUrls: [u(`1`, `#E2A93B`), u(`2`, `#3B0F4A`), u(`3`, `#1E3FFF`), u(`4`, `#FF5B5B`)],
      });
  });
export { d as a, l as c, h as i, p as n, f as o, m as r, o as s, g as t };
