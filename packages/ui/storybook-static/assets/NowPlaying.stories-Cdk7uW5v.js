import { t as d, n as u } from './BreathingPulse-DU9iUJAV.js';
import { n as c, t as l } from './Button-C2dhS7Sh.js';
import { n as o, r as s } from './HalftoneMark-XgIuCzeJ.js';
import { n as _, t as v } from './IconButton-teoWEoru.js';
import { t as b, n as y } from './Popover-D3gUn3VI.js';
import { a as f, t as g, r as h, n as m, i as p } from './Tabs-Cixvc94K.js';
import { a as C, r as D, o as E, s as O, n as T, t as k, i as w } from './Waveform-C8bREUg8.js';
import { t as a, n as i } from './cn-DJfF_MAJ.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as S, o as x } from './sampleData-l041XLhr.js';
function A(e) {
  if (typeof document > `u`) return;
  const t = document.documentElement;
  for (const n of Object.keys(P)) t.style.setProperty(P[n], e[n]);
  t.getAttribute(M) !== N && t.setAttribute(M, N);
}
function j(e) {
  if (typeof document > `u`) return;
  const t = document.documentElement;
  e === `newsprint` ? t.removeAttribute(`data-canvas`) : t.setAttribute(`data-canvas`, e);
}
var M,
  N,
  P,
  F = t(() => {
    (M = `data-palette`),
      (N = `adaptive`),
      (P = {
        surface: `--ht-vibrant-surface`,
        chrome: `--ht-vibrant-chrome`,
        accent: `--ht-vibrant-accent`,
        text: `--ht-vibrant-text`,
        textMuted: `--ht-vibrant-text-muted`,
      });
  });
function I({
  track: e,
  visualizer: t,
  transport: n,
  panel: r,
  playing: i,
  onClose: s,
  className: c,
}) {
  return (0, L.jsxs)(`section`, {
    className: a(`relative w-full overflow-hidden`, `min-h-screen`, `ht-grain`, c),
    style: { background: `var(--ht-surface)`, color: `var(--ht-text)` },
    'aria-label': `Now playing`,
    children: [
      t &&
        (0, L.jsx)(`div`, {
          'aria-hidden': !0,
          className: `absolute inset-0 pointer-events-none`,
          style: { opacity: 0.85 },
          children: t,
        }),
      (0, L.jsxs)(`div`, {
        className: `absolute top-6 left-6 right-6 flex items-center justify-between z-10`,
        children: [
          (0, L.jsxs)(`span`, {
            className: `font-mono text-micro uppercase tracking-loose text-text-muted`,
            children: [e.albumName ?? e.artistName, ` · `, e.year ?? ``],
          }),
          (0, L.jsxs)(`div`, {
            className: `flex items-center gap-3`,
            children: [
              (0, L.jsxs)(`span`, {
                className: `font-mono text-micro uppercase tracking-loose text-text-muted`,
                children: [e.musicalKey ?? ``, ` `, e.bpm ? `· ${Math.round(e.bpm)} BPM` : ``],
              }),
              e.quality && (0, L.jsx)(o, { quality: e.quality, size: 14 }),
              s &&
                (0, L.jsx)(`button`, {
                  type: `button`,
                  onClick: s,
                  'aria-label': `Close Now Playing`,
                  className: `text-text-muted hover:text-text`,
                  children: (0, L.jsx)(`svg`, {
                    width: `20`,
                    height: `20`,
                    viewBox: `0 0 20 20`,
                    'aria-hidden': !0,
                    children: (0, L.jsx)(`path`, {
                      d: `M5 12L10 7L15 12`,
                      stroke: `currentColor`,
                      strokeWidth: `1.6`,
                      fill: `none`,
                      strokeLinecap: `square`,
                    }),
                  }),
                }),
            ],
          }),
        ],
      }),
      (0, L.jsxs)(`div`, {
        className: `relative z-10 px-6 md:px-16 pt-32 pb-8`,
        style: { marginTop: `min(8vh, 80px)` },
        children: [
          (0, L.jsxs)(`span`, {
            className: `font-mono text-caption uppercase tracking-loose text-caption block mb-2`,
            children: [`Now playing — track `, e.id.slice(0, 2)],
          }),
          (0, L.jsx)(d, {
            bpm: i && e.bpm ? e.bpm : 0,
            shape: `tracking`,
            children: (0, L.jsx)(`h1`, {
              className: `font-display italic text-text leading-hero block`,
              style: {
                fontSize: `clamp(72px, 12vw, 180px)`,
                letterSpacing: `-0.025em`,
                marginLeft: `clamp(-32px, -3vw, -8px)`,
                maxWidth: `min(95vw, 1400px)`,
              },
              children: e.title,
            }),
          }),
          (0, L.jsx)(`span`, {
            className: `font-body text-body-lg text-text mt-2 block`,
            children: e.artistName,
          }),
        ],
      }),
      (0, L.jsxs)(`div`, {
        className: `relative z-10 px-6 md:px-16 pb-12 flex flex-col gap-8`,
        children: [n, r],
      }),
    ],
  });
}
var L,
  R = t(() => {
    s(), u(), i(), (L = r());
  });
function z() {
  return (0, H.jsx)(`div`, {
    'aria-hidden': !0,
    style: {
      position: `absolute`,
      inset: 0,
      backgroundImage: `
          radial-gradient(circle at 30% 25%, color-mix(in oklab, var(--ht-hot-coral) 70%, transparent) 0%, transparent 45%),
          radial-gradient(circle at 80% 65%, color-mix(in oklab, var(--ht-acid-lime) 50%, transparent) 0%, transparent 55%),
          radial-gradient(circle at 50% 80%, color-mix(in oklab, var(--ht-cobalt) 50%, transparent) 0%, transparent 50%)
        `,
      filter: `blur(2px)`,
    },
  });
}
function B(e) {
  return e == null
    ? `—:—`
    : `${Math.floor(e / 60)}:${Math.floor(e % 60)
        .toString()
        .padStart(2, `0`)}`;
}
var V, H, U, W, G, K, q, J, Y;
t(() => {
  (V = e(n(), 1)),
    F(),
    R(),
    D(),
    O(),
    C(),
    f(),
    c(),
    _(),
    y(),
    S(),
    (H = r()),
    (U = { title: `Anchor screens/Now Playing` }),
    (W = [
      { startSec: 0, text: `Heaven, or Las Vegas.` },
      { startSec: 4, text: `Heaven; or Las Vegas.` },
      { startSec: 8, text: `Light upon the floor.` },
      { startSec: 12, text: `Light beneath the door.` },
      { startSec: 16, text: `And I, in this body, am at rest.` },
    ]),
    (G = {
      name: `Now Playing (Bruise, late-night)`,
      decorators: [
        (e) => (
          typeof document < `u` &&
            (j(`bruise`),
            A({
              surface: `#3B0F4A`,
              chrome: `#7A2F8B`,
              accent: `#FF5B5B`,
              text: `#F4EFE6`,
              textMuted: `#C7A8D5`,
            })),
          (0, H.jsx)(e, {})
        ),
      ],
      render: () => {
        const [e, t] = (0, V.useState)(0.4),
          n = x[1],
          r = T(420, 22),
          i = (n.durationSec ?? 0) * e,
          a = (0, H.jsxs)(`div`, {
            style: { display: `flex`, alignItems: `center`, gap: 24 },
            children: [
              (0, H.jsx)(`span`, {
                style: {
                  fontFamily: `var(--ht-font-mono)`,
                  fontSize: 13,
                  color: `var(--ht-text-muted)`,
                  minWidth: 56,
                },
                children: B(i),
              }),
              (0, H.jsx)(`div`, {
                style: { flex: 1 },
                children: (0, H.jsx)(k, { peaks: r, progress: e, onSeek: t, height: 48 }),
              }),
              (0, H.jsx)(`span`, {
                style: {
                  fontFamily: `var(--ht-font-mono)`,
                  fontSize: 13,
                  color: `var(--ht-text-muted)`,
                  minWidth: 56,
                  textAlign: `right`,
                },
                children: B(n.durationSec),
              }),
              (0, H.jsxs)(`div`, {
                style: { display: `flex`, alignItems: `center`, gap: 8 },
                children: [
                  (0, H.jsx)(v, {
                    label: `Previous`,
                    variant: `ghost`,
                    children: (0, H.jsx)(K, {}),
                  }),
                  (0, H.jsx)(v, {
                    label: `Pause`,
                    variant: `accent`,
                    size: `lg`,
                    children: (0, H.jsx)(J, {}),
                  }),
                  (0, H.jsx)(v, { label: `Next`, variant: `ghost`, children: (0, H.jsx)(q, {}) }),
                ],
              }),
            ],
          }),
          o = (0, H.jsxs)(p, {
            defaultValue: `lyrics`,
            variant: `underline`,
            children: [
              (0, H.jsxs)(m, {
                children: [
                  (0, H.jsx)(g, { value: `lyrics`, children: `Lyrics` }),
                  (0, H.jsx)(g, { value: `queue`, children: `Up next` }),
                  (0, H.jsx)(g, { value: `why`, children: `Why am I hearing this?` }),
                ],
              }),
              (0, H.jsx)(h, {
                value: `lyrics`,
                style: { marginTop: 24, minHeight: 280 },
                children: (0, H.jsx)(E, {
                  lines: W,
                  currentTimeSec: i,
                  fontSize: 36,
                  maxChars: 28,
                }),
              }),
              (0, H.jsx)(h, {
                value: `queue`,
                style: { marginTop: 24, minHeight: 280 },
                children: (0, H.jsx)(w, { current: n, upcoming: x.slice(2, 5) }),
              }),
              (0, H.jsxs)(h, {
                value: `why`,
                style: { marginTop: 24, minHeight: 280, maxWidth: 640 },
                children: [
                  (0, H.jsx)(`h4`, {
                    style: { font: `italic 400 32px/1.15 var(--ht-font-display)`, margin: 0 },
                    children: `You played Nala Sinephro twice last week.`,
                  }),
                  (0, H.jsx)(`p`, {
                    style: {
                      marginTop: 12,
                      font: `450 17px/1.5 var(--ht-font-body)`,
                      color: `var(--ht-text-muted)`,
                      maxWidth: `52ch`,
                    },
                    children: `This sits next to her records on the same shelf — same MERT cluster (0.82 cosine), +18° on the chrome rotation. We boosted novelty by 0.2 so it isn't the obvious pick.`,
                  }),
                  (0, H.jsxs)(`div`, {
                    style: { marginTop: 16, display: `flex`, gap: 8 },
                    children: [
                      (0, H.jsx)(l, { variant: `secondary`, children: `More like this.` }),
                      (0, H.jsx)(l, { variant: `ghost`, children: `Less of this.` }),
                      (0, H.jsxs)(b, {
                        trigger: (0, H.jsx)(l, { variant: `ghost`, children: `Signal path` }),
                        children: [
                          (0, H.jsx)(`h4`, {
                            style: {
                              font: `italic 400 20px/1.2 var(--ht-font-display)`,
                              margin: 0,
                            },
                            children: `Roon-style signal path`,
                          }),
                          (0, H.jsx)(`p`, {
                            style: {
                              marginTop: 8,
                              font: `13px/1.4 var(--ht-font-mono)`,
                              color: `var(--ht-text-muted)`,
                            },
                            children: `src://archive.org/cellophane.flac → demux → FLAC 24-bit / 96kHz → CoreAudio → 32/96 out`,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          });
        return (0, H.jsx)(I, {
          track: n,
          visualizer: (0, H.jsx)(z, {}),
          transport: a,
          panel: o,
          playing: !0,
          onClose: () => {},
        });
      },
    }),
    (K = () =>
      (0, H.jsx)(`svg`, {
        width: `18`,
        height: `18`,
        viewBox: `0 0 18 18`,
        children: (0, H.jsx)(`path`, { d: `M4 2v14M15 2l-9 7 9 7V2Z`, fill: `currentColor` }),
      })),
    (q = () =>
      (0, H.jsx)(`svg`, {
        width: `18`,
        height: `18`,
        viewBox: `0 0 18 18`,
        children: (0, H.jsx)(`path`, { d: `M14 2v14M3 2l9 7-9 7V2Z`, fill: `currentColor` }),
      })),
    (J = () =>
      (0, H.jsxs)(`svg`, {
        width: `20`,
        height: `20`,
        viewBox: `0 0 20 20`,
        children: [
          (0, H.jsx)(`rect`, { x: `4`, y: `3`, width: `4`, height: `14`, fill: `currentColor` }),
          (0, H.jsx)(`rect`, { x: `12`, y: `3`, width: `4`, height: `14`, fill: `currentColor` }),
        ],
      })),
    (G.parameters = {
      ...G.parameters,
      docs: {
        ...G.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Now Playing (Bruise, late-night)',
  decorators: [Story => {
    // Apply bruise canvas + a Vibrant palette derived from the cover.
    if (typeof document !== 'undefined') {
      setCanvas('bruise');
      applyAdaptivePalette({
        surface: '#3B0F4A',
        chrome: '#7A2F8B',
        accent: '#FF5B5B',
        text: '#F4EFE6',
        textMuted: '#C7A8D5'
      });
    }
    return <Story />;
  }],
  render: () => {
    const [progress, setProgress] = useState(0.4);
    const track = sampleTracks[1]; // FKA Twigs - Cellophane
    const peaks = fakePeaks(420, 22);
    const currentTimeSec = (track.durationSec ?? 0) * progress;
    const transport = <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 24
    }}>
        <span style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 13,
        color: 'var(--ht-text-muted)',
        minWidth: 56
      }}>
          {fmt(currentTimeSec)}
        </span>
        <div style={{
        flex: 1
      }}>
          <Waveform peaks={peaks} progress={progress} onSeek={setProgress} height={48} />
        </div>
        <span style={{
        fontFamily: 'var(--ht-font-mono)',
        fontSize: 13,
        color: 'var(--ht-text-muted)',
        minWidth: 56,
        textAlign: 'right'
      }}>
          {fmt(track.durationSec)}
        </span>
        <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }}>
          <IconButton label="Previous" variant="ghost"><Prev /></IconButton>
          <IconButton label="Pause" variant="accent" size="lg"><Pause /></IconButton>
          <IconButton label="Next" variant="ghost"><Next /></IconButton>
        </div>
      </div>;
    const panel = <Tabs defaultValue="lyrics" variant="underline">
        <TabList>
          <Tab value="lyrics">Lyrics</Tab>
          <Tab value="queue">Up next</Tab>
          <Tab value="why">Why am I hearing this?</Tab>
        </TabList>
        <TabPanel value="lyrics" style={{
        marginTop: 24,
        minHeight: 280
      }}>
          <LyricsScroller lines={lyrics} currentTimeSec={currentTimeSec} fontSize={36} maxChars={28} />
        </TabPanel>
        <TabPanel value="queue" style={{
        marginTop: 24,
        minHeight: 280
      }}>
          <QueueList current={track} upcoming={sampleTracks.slice(2, 5)} />
        </TabPanel>
        <TabPanel value="why" style={{
        marginTop: 24,
        minHeight: 280,
        maxWidth: 640
      }}>
          <h4 style={{
          font: 'italic 400 32px/1.15 var(--ht-font-display)',
          margin: 0
        }}>
            You played Nala Sinephro twice last week.
          </h4>
          <p style={{
          marginTop: 12,
          font: '450 17px/1.5 var(--ht-font-body)',
          color: 'var(--ht-text-muted)',
          maxWidth: '52ch'
        }}>
            This sits next to her records on the same shelf — same MERT cluster (0.82 cosine), +18° on the chrome rotation. We boosted novelty by 0.2 so it isn't the obvious pick.
          </p>
          <div style={{
          marginTop: 16,
          display: 'flex',
          gap: 8
        }}>
            <Button variant="secondary">More like this.</Button>
            <Button variant="ghost">Less of this.</Button>
            <Popover trigger={<Button variant="ghost">Signal path</Button>}>
              <h4 style={{
              font: 'italic 400 20px/1.2 var(--ht-font-display)',
              margin: 0
            }}>Roon-style signal path</h4>
              <p style={{
              marginTop: 8,
              font: '13px/1.4 var(--ht-font-mono)',
              color: 'var(--ht-text-muted)'
            }}>
                src://archive.org/cellophane.flac → demux → FLAC 24-bit / 96kHz → CoreAudio → 32/96 out
              </p>
            </Popover>
          </div>
        </TabPanel>
      </Tabs>;
    return <NowPlayingShell track={track} visualizer={<VisualizerStub />} transport={transport} panel={panel} playing onClose={() => {}} />;
  }
}`,
          ...G.parameters?.docs?.source,
        },
      },
    }),
    (Y = [`Default`]);
})();
export { G as Default, Y as __namedExportsOrder, U as default };
