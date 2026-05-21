import { t as b, n as y } from './AlbumCard-CMX-i9Wy.js';
import { t as S, n as x } from './ArtistCard-ChJuB4-p.js';
import { n as o, t as s } from './Button-C2dhS7Sh.js';
import { t as a, r as i } from './HalftoneMark-XgIuCzeJ.js';
import { t as d, n as u } from './Input-CL9mwEde.js';
import { n as C, t as w } from './MiniPlayer-B34OgIBg.js';
import { n as c, t as l } from './StaggerList-L5k-O_VY.js';
import { t as A, n as D, i as E, o as O, a as T, r as k } from './TopBar-CHUHvxAp.js';
import { n as _, t as v } from './TrackRow-ChYeGL5Z.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { a as f, t as g, r as h, o as m, n as p } from './sampleData-l041XLhr.js';
function j({ label: e, children: t }) {
  return (0, P.jsxs)(`section`, {
    style: { padding: `var(--ht-space-8) 0` },
    children: [
      (0, P.jsx)(`h2`, {
        style: {
          font: `500 11px/1.3 var(--ht-font-mono)`,
          letterSpacing: `0.1em`,
          textTransform: `uppercase`,
          color: `var(--ht-text-muted)`,
          margin: `0 0 16px`,
        },
        children: e,
      }),
      t,
    ],
  });
}
function M() {
  return (0, P.jsxs)(`svg`, {
    width: `20`,
    height: `20`,
    viewBox: `0 0 20 20`,
    'aria-hidden': !0,
    children: [
      (0, P.jsx)(`circle`, {
        cx: `8.5`,
        cy: `8.5`,
        r: `5`,
        stroke: `currentColor`,
        strokeWidth: `1.6`,
        fill: `none`,
      }),
      (0, P.jsx)(`path`, {
        d: `M12.5 12.5L17 17`,
        stroke: `currentColor`,
        strokeWidth: `1.6`,
        strokeLinecap: `square`,
      }),
    ],
  });
}
var N, P, F, I, L;
t(() => {
  (N = e(n(), 1)),
    u(),
    o(),
    c(),
    _(),
    y(),
    x(),
    E(),
    O(),
    D(),
    i(),
    C(),
    g(),
    (P = r()),
    (F = {
      title: `Anchor screens/Search`,
      parameters: { layout: `fullscreen` },
      decorators: [
        (e) =>
          (0, P.jsx)(`div`, { style: { padding: 0, margin: -24 }, children: (0, P.jsx)(e, {}) }),
      ],
    }),
    (I = {
      name: `Search — results`,
      render: () => {
        const [e, t] = (0, N.useState)(`cocteau twins`);
        return (0, P.jsx)(T, {
          topBar: (0, P.jsx)(A, { brand: (0, P.jsx)(a, { variant: `lockup`, size: 22 }) }),
          miniPlayer: (0, P.jsx)(w, { track: f, playing: !0, progress: 0.42 }),
          children: (0, P.jsxs)(k, {
            children: [
              (0, P.jsxs)(`section`, {
                style: { padding: `var(--ht-space-12) 0 var(--ht-space-8)` },
                children: [
                  (0, P.jsx)(d, {
                    size: `search`,
                    placeholder: `Search or ask.`,
                    value: e,
                    onChange: (e) => t(e.target.value),
                    leadingIcon: (0, P.jsx)(M, {}),
                    trailingIcon: (0, P.jsx)(`kbd`, {
                      style: {
                        font: `11px var(--ht-font-mono)`,
                        letterSpacing: `0.08em`,
                        padding: `2px 6px`,
                        border: `1px solid var(--ht-rule)`,
                        color: `var(--ht-text-muted)`,
                      },
                      children: `⌘K`,
                    }),
                  }),
                  (0, P.jsx)(`span`, {
                    style: {
                      display: `block`,
                      marginTop: 12,
                      font: `500 11px/1.3 var(--ht-font-mono)`,
                      letterSpacing: `0.1em`,
                      textTransform: `uppercase`,
                      color: `var(--ht-text-muted)`,
                    },
                    children: `Try: "ambient for rain" · "play me something like this but slower" · "producers like noah goldstein"`,
                  }),
                ],
              }),
              (0, P.jsx)(j, {
                label: `Tracks`,
                children: (0, P.jsx)(l, {
                  timing: `tight`,
                  as: `div`,
                  children: m
                    .slice(0, 4)
                    .map((e, t) =>
                      (0, P.jsx)(
                        v,
                        { track: e, index: t + 1, active: t === 0, playing: t === 0 },
                        e.id,
                      ),
                    ),
                }),
              }),
              (0, P.jsx)(j, {
                label: `Albums`,
                children: (0, P.jsxs)(`div`, {
                  style: { display: `flex`, gap: 24, flexWrap: `wrap` },
                  children: [
                    (0, P.jsx)(b, { album: p }),
                    (0, P.jsx)(b, { album: { ...p, id: `a2`, title: `Treasure`, year: 1984 } }),
                    (0, P.jsx)(b, {
                      album: { ...p, id: `a3`, title: `Blue Bell Knoll`, year: 1988 },
                    }),
                  ],
                }),
              }),
              (0, P.jsx)(j, {
                label: `Artists`,
                children: (0, P.jsxs)(`div`, {
                  style: { display: `flex`, gap: 24 },
                  children: [
                    (0, P.jsx)(S, { artist: h }),
                    (0, P.jsx)(S, {
                      artist: { id: `sim`, name: `Liz Fraser`, caption: `Vocals · Cocteau Twins` },
                    }),
                    (0, P.jsx)(S, {
                      artist: { id: `rg`, name: `Robin Guthrie`, caption: `Guitar · production` },
                    }),
                  ],
                }),
              }),
              (0, P.jsx)(j, {
                label: `Ask the DJ`,
                children: (0, P.jsxs)(`div`, {
                  style: {
                    border: `1px solid var(--ht-rule)`,
                    padding: 24,
                    maxWidth: 720,
                    background: `var(--ht-surface-lift)`,
                  },
                  children: [
                    (0, P.jsx)(`span`, {
                      style: {
                        font: `500 11px/1.3 var(--ht-font-mono)`,
                        letterSpacing: `0.1em`,
                        textTransform: `uppercase`,
                        color: `var(--ht-caption)`,
                      },
                      children: `AI`,
                    }),
                    (0, P.jsx)(`p`, {
                      style: {
                        font: `italic 400 24px/1.25 var(--ht-font-display)`,
                        margin: `8px 0 16px`,
                        color: `var(--ht-text)`,
                      },
                      children: `"Make me a forty-minute Cocteau Twins set that ends somewhere quiet."`,
                    }),
                    (0, P.jsx)(s, { variant: `machine`, children: `Run as DJ` }),
                  ],
                }),
              }),
            ],
          }),
        });
      },
    }),
    (I.parameters = {
      ...I.parameters,
      docs: {
        ...I.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Search — results',
  render: () => {
    const [q, setQ] = useState('cocteau twins');
    return <AppShell topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />} miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}>
        <Container>
          <section style={{
          padding: 'var(--ht-space-12) 0 var(--ht-space-8)'
        }}>
            <Input size="search" placeholder="Search or ask." value={q} onChange={e => setQ(e.target.value)} leadingIcon={<SearchIcon />} trailingIcon={<kbd style={{
            font: '11px var(--ht-font-mono)',
            letterSpacing: '0.08em',
            padding: '2px 6px',
            border: '1px solid var(--ht-rule)',
            color: 'var(--ht-text-muted)'
          }}>
                  ⌘K
                </kbd>} />
            <span style={{
            display: 'block',
            marginTop: 12,
            font: '500 11px/1.3 var(--ht-font-mono)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)'
          }}>
              Try: "ambient for rain" · "play me something like this but slower" · "producers like noah goldstein"
            </span>
          </section>

          <Group label="Tracks">
            <StaggerList timing="tight" as="div">
              {sampleTracks.slice(0, 4).map((t, i) => <TrackRow key={t.id} track={t} index={i + 1} active={i === 0} playing={i === 0} />)}
            </StaggerList>
          </Group>

          <Group label="Albums">
            <div style={{
            display: 'flex',
            gap: 24,
            flexWrap: 'wrap'
          }}>
              <AlbumCard album={sampleAlbum} />
              <AlbumCard album={{
              ...sampleAlbum,
              id: 'a2',
              title: 'Treasure',
              year: 1984
            }} />
              <AlbumCard album={{
              ...sampleAlbum,
              id: 'a3',
              title: 'Blue Bell Knoll',
              year: 1988
            }} />
            </div>
          </Group>

          <Group label="Artists">
            <div style={{
            display: 'flex',
            gap: 24
          }}>
              <ArtistCard artist={sampleArtist} />
              <ArtistCard artist={{
              id: 'sim',
              name: 'Liz Fraser',
              caption: 'Vocals · Cocteau Twins'
            }} />
              <ArtistCard artist={{
              id: 'rg',
              name: 'Robin Guthrie',
              caption: 'Guitar · production'
            }} />
            </div>
          </Group>

          <Group label="Ask the DJ">
            <div style={{
            border: '1px solid var(--ht-rule)',
            padding: 24,
            maxWidth: 720,
            background: 'var(--ht-surface-lift)'
          }}>
              <span style={{
              font: '500 11px/1.3 var(--ht-font-mono)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ht-caption)'
            }}>
                AI
              </span>
              <p style={{
              font: 'italic 400 24px/1.25 var(--ht-font-display)',
              margin: '8px 0 16px',
              color: 'var(--ht-text)'
            }}>
                "Make me a forty-minute Cocteau Twins set that ends somewhere quiet."
              </p>
              <Button variant="machine">
                Run as DJ
              </Button>
            </div>
          </Group>
        </Container>
      </AppShell>;
  }
}`,
          ...I.parameters?.docs?.source,
        },
      },
    }),
    (L = [`Default`]);
})();
export { I as Default, L as __namedExportsOrder, F as default };
