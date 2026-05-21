import { t as h, n as m } from './AlbumCard-CMX-i9Wy.js';
import { n as o, t as s } from './Button-C2dhS7Sh.js';
import { t as A, n as O, r as k } from './Grid-D9ON35GI.js';
import { t as a, r as i } from './HalftoneMark-XgIuCzeJ.js';
import { n as c, t as l } from './Input-CL9mwEde.js';
import { n as v, t as y } from './MiniPlayer-B34OgIBg.js';
import { t as _, n as g } from './PlaylistCard-DzyjKFif.js';
import { t as D, n as E } from './Stack-Czwbmr8s.js';
import { o as C, n as S, t as T, a as b, r as w, i as x } from './TopBar-CHUHvxAp.js';
import { n, t as r } from './cn-DJfF_MAJ.js';
import { t } from './iframe-WhH3z_XW.js';
import { i as e } from './preload-helper-DbRxMUml.js';
import { i as d, n as f, t as p, a as u } from './sampleData-l041XLhr.js';
function j({ brand: e, children: t, footer: n, className: i }) {
  return (0, P.jsxs)(`nav`, {
    className: r(`flex flex-col h-full`, i),
    style: { padding: `var(--ht-space-6) var(--ht-space-4)` },
    'aria-label': `Primary`,
    children: [
      e && (0, P.jsx)(`div`, { className: `mb-8`, children: e }),
      (0, P.jsx)(`div`, { className: `flex-1 flex flex-col gap-6`, children: t }),
      n &&
        (0, P.jsx)(`div`, {
          className: `mt-6 pt-4`,
          style: { borderTop: `1px solid var(--ht-rule)` },
          children: n,
        }),
    ],
  });
}
function M({ label: e, children: t }) {
  return (0, P.jsxs)(`div`, {
    children: [
      (0, P.jsx)(`div`, {
        style: {
          font: `var(--ht-size-micro)/1.35 var(--ht-font-mono)`,
          letterSpacing: `0.08em`,
          textTransform: `uppercase`,
          color: `var(--ht-text-muted)`,
          marginBottom: `var(--ht-space-2)`,
          paddingLeft: `var(--ht-space-3)`,
        },
        children: e,
      }),
      (0, P.jsx)(`ul`, {
        style: { display: `flex`, flexDirection: `column`, gap: `var(--ht-space-1)` },
        children: t,
      }),
    ],
  });
}
function N({ children: e, active: t, icon: n, badge: r, href: i, onClick: a }) {
  const o = (0, P.jsxs)(P.Fragment, {
      children: [
        n &&
          (0, P.jsx)(`span`, {
            style: {
              display: `inline-flex`,
              width: 18,
              height: 18,
              alignItems: `center`,
              justifyContent: `center`,
            },
            children: n,
          }),
        (0, P.jsx)(`span`, { style: { flex: 1, textAlign: `left` }, children: e }),
        r,
      ],
    }),
    s = {
      display: `flex`,
      alignItems: `center`,
      gap: `var(--ht-space-3)`,
      padding: `var(--ht-space-2) var(--ht-space-3)`,
      borderRadius: `var(--ht-radius-small)`,
      fontFamily: `var(--ht-font-body)`,
      fontSize: `var(--ht-size-body)`,
      color: t ? `var(--ht-text)` : `var(--ht-text-muted)`,
      background: t ? `var(--ht-surface-lift)` : `transparent`,
      fontWeight: t ? 600 : 450,
      width: `100%`,
      border: `none`,
      cursor: `pointer`,
      transition: `background var(--ht-dur-micro) var(--ht-ease-confident), color var(--ht-dur-micro) var(--ht-ease-confident)`,
    };
  return (0, P.jsx)(`li`, {
    children: i
      ? (0, P.jsx)(`a`, { href: i, style: s, 'aria-current': t ? `page` : void 0, children: o })
      : (0, P.jsx)(`button`, {
          type: `button`,
          onClick: a,
          style: s,
          'aria-current': t ? `page` : void 0,
          children: o,
        }),
  });
}
var P,
  F = e(() => {
    n(), (P = t());
  });
function I() {
  return (0, R.jsxs)(j, {
    brand: (0, R.jsx)(a, { variant: `lockup`, size: 22 }),
    footer: (0, R.jsxs)(`div`, {
      style: { display: `flex`, alignItems: `center`, gap: 8 },
      children: [
        (0, R.jsx)(`div`, {
          'aria-hidden': !0,
          style: { width: 28, height: 28, background: `var(--ht-bruise)`, borderRadius: 4 },
        }),
        (0, R.jsx)(`span`, { style: { font: `500 14px var(--ht-font-body)` }, children: `Sasha` }),
      ],
    }),
    children: [
      (0, R.jsxs)(M, {
        label: `Today`,
        children: [
          (0, R.jsx)(N, { active: !0, icon: (0, R.jsx)(U, {}), children: `Home` }),
          (0, R.jsx)(N, { icon: (0, R.jsx)(V, {}), children: `Search` }),
          (0, R.jsx)(N, {
            icon: (0, R.jsx)(H, {}),
            badge: (0, R.jsx)(`span`, {
              style: { width: 6, height: 6, background: `var(--ht-acid-lime)`, borderRadius: 99 },
            }),
            children: `The DJ`,
          }),
        ],
      }),
      (0, R.jsxs)(M, {
        label: `Yours`,
        children: [
          (0, R.jsx)(N, { icon: (0, R.jsx)(W, {}), children: `Library` }),
          (0, R.jsx)(N, { icon: (0, R.jsx)(G, {}), children: `Playlists` }),
          (0, R.jsx)(N, { icon: (0, R.jsx)(K, {}), children: `Saved` }),
        ],
      }),
      (0, R.jsxs)(M, {
        label: `Explore`,
        children: [
          (0, R.jsx)(N, { icon: (0, R.jsx)(q, {}), children: `Concerts` }),
          (0, R.jsx)(N, { icon: (0, R.jsx)(J, {}), children: `Adventures` }),
          (0, R.jsx)(N, { icon: (0, R.jsx)(Y, {}), children: `Articles` }),
        ],
      }),
      (0, R.jsx)(M, {
        label: `System`,
        children: (0, R.jsx)(N, { icon: (0, R.jsx)(X, {}), children: `Settings` }),
      }),
    ],
  });
}
function L({ title: e, caption: t, children: n }) {
  return (0, R.jsxs)(`section`, {
    style: { padding: `var(--ht-space-12) 0` },
    children: [
      (0, R.jsxs)(D, {
        direction: `row`,
        align: `baseline`,
        justify: `between`,
        style: { marginBottom: 24 },
        children: [
          (0, R.jsx)(`h2`, {
            style: { font: `600 24px/1.2 var(--ht-font-body)`, margin: 0, color: `var(--ht-text)` },
            children: e,
          }),
          t &&
            (0, R.jsx)(`span`, {
              style: {
                font: `500 11px/1.3 var(--ht-font-mono)`,
                letterSpacing: `0.1em`,
                textTransform: `uppercase`,
                color: `var(--ht-text-muted)`,
              },
              children: t,
            }),
        ],
      }),
      n,
    ],
  });
}
var R, z, B, V, H, U, W, G, K, q, J, Y, X, Z, Q;
e(() => {
  C(),
    F(),
    x(),
    E(),
    k(),
    i(),
    S(),
    v(),
    m(),
    g(),
    o(),
    c(),
    p(),
    (R = t()),
    (z = {
      title: `Anchor screens/Home`,
      parameters: { layout: `fullscreen` },
      decorators: [
        (e) =>
          (0, R.jsx)(`div`, { style: { padding: 0, margin: -24 }, children: (0, R.jsx)(e, {}) }),
      ],
    }),
    (B = {
      name: `Home — magazine cover`,
      render: () =>
        (0, R.jsx)(b, {
          topBar: (0, R.jsx)(T, {
            center: (0, R.jsx)(l, {
              placeholder: `Search or ask Halftone.`,
              leadingIcon: (0, R.jsx)(V, {}),
            }),
            end: (0, R.jsxs)(R.Fragment, {
              children: [
                (0, R.jsx)(s, { variant: `ghost`, size: `sm`, children: `Cmd-K` }),
                (0, R.jsx)(`div`, {
                  style: { width: 32, height: 32, background: `var(--ht-bruise)`, borderRadius: 4 },
                }),
              ],
            }),
          }),
          nav: (0, R.jsx)(I, {}),
          miniPlayer: (0, R.jsx)(y, { track: u, playing: !0, progress: 0.42 }),
          children: (0, R.jsxs)(w, {
            children: [
              (0, R.jsxs)(`section`, {
                style: { padding: `var(--ht-space-12) 0 var(--ht-space-16)` },
                children: [
                  (0, R.jsxs)(`span`, {
                    style: {
                      font: `500 11px/1.3 var(--ht-font-mono)`,
                      letterSpacing: `0.1em`,
                      textTransform: `uppercase`,
                      color: `var(--ht-caption)`,
                    },
                    children: [
                      `Today’s Halftone · No. 047 · `,
                      new Date().toLocaleDateString(`en-US`, { weekday: `long` }),
                    ],
                  }),
                  (0, R.jsx)(`h1`, {
                    style: {
                      font: `850 96px/0.96 var(--ht-font-machine)`,
                      letterSpacing: `-0.02em`,
                      textTransform: `uppercase`,
                      margin: `16px 0`,
                      color: `var(--ht-text)`,
                    },
                    children: `Sunfish in the ditch.`,
                  }),
                  (0, R.jsx)(`p`, {
                    style: {
                      font: `italic 400 28px/1.25 var(--ht-font-display)`,
                      color: `var(--ht-text-muted)`,
                      maxWidth: `52ch`,
                      marginBottom: 24,
                    },
                    children: `An hour of harp, granular synth, and the long shadow of a Tuesday afternoon. Pulled from the way you've been listening this week.`,
                  }),
                  (0, R.jsxs)(`div`, {
                    style: { display: `flex`, gap: 12 },
                    children: [
                      (0, R.jsx)(s, {
                        variant: `primary`,
                        size: `lg`,
                        leadingIcon: (0, R.jsx)(Z, {}),
                        children: `Play the mix`,
                      }),
                      (0, R.jsx)(s, {
                        variant: `editorial`,
                        size: `lg`,
                        children: `About this week.`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, R.jsx)(L, {
                title: `Three mixes for you`,
                caption: `generated tonight`,
                children: (0, R.jsx)(A, {
                  cols: { sm: 4, md: 8, lg: 12 },
                  children: [d, d, d].map((e, t) =>
                    (0, R.jsx)(
                      O,
                      {
                        span: { sm: 4, md: 4, lg: 4 },
                        children: (0, R.jsx)(_, {
                          playlist: {
                            ...e,
                            id: `m-${t}`,
                            name: [`Sunfish & friends`, `Late Riser`, `Studio Floor`][t] ?? e.name,
                          },
                          size: 280,
                        }),
                      },
                      t,
                    ),
                  ),
                }),
              }),
              (0, R.jsx)(L, {
                title: `From a friend`,
                caption: `Eli shared an album.`,
                children: (0, R.jsx)(h, {
                  album: f,
                  variant: `feature`,
                  caption: (0, R.jsx)(`span`, {
                    style: {
                      font: `450 17px/1.5 var(--ht-font-body)`,
                      color: `var(--ht-text-muted)`,
                    },
                    children: `"I think this is the one for your drive on Friday. — Eli"`,
                  }),
                }),
              }),
              (0, R.jsx)(L, {
                title: `Reading`,
                caption: `from Halftone Daily`,
                children: (0, R.jsxs)(`article`, {
                  style: {
                    border: `1px solid var(--ht-rule)`,
                    padding: 32,
                    maxWidth: 880,
                    background: `var(--ht-surface-lift)`,
                  },
                  children: [
                    (0, R.jsx)(`span`, {
                      style: {
                        font: `500 11px/1.3 var(--ht-font-mono)`,
                        letterSpacing: `0.1em`,
                        textTransform: `uppercase`,
                        color: `var(--ht-text-muted)`,
                      },
                      children: `Essay · 8 minute read`,
                    }),
                    (0, R.jsx)(`h3`, {
                      style: {
                        font: `italic 400 56px/1 var(--ht-font-display)`,
                        margin: `12px 0`,
                        letterSpacing: `-0.02em`,
                      },
                      children: `The long arc of Cocteau Twins.`,
                    }),
                    (0, R.jsx)(`p`, {
                      style: {
                        font: `450 18px/1.5 var(--ht-font-body)`,
                        color: `var(--ht-text)`,
                        maxWidth: `60ch`,
                      },
                      children: `Thirty-three years on, Heaven or Las Vegas still reads as a kind of liturgy. We trace the production lineage of the album that turned the band's mid-period languor into a permanent vocabulary, and listen for what the next generation of dream-pop still hasn't quite been able to copy.`,
                    }),
                    (0, R.jsx)(s, {
                      variant: `editorial`,
                      style: { marginTop: 20 },
                      children: `Continue reading →`,
                    }),
                  ],
                }),
              }),
            ],
          }),
        }),
    }),
    (V = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`circle`, {
            cx: `7`,
            cy: `7`,
            r: `4`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`path`, {
            d: `M10 10l4 4`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            strokeLinecap: `square`,
          }),
        ],
      })),
    (H = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`circle`, {
            cx: `8`,
            cy: `8`,
            r: `5`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`circle`, { cx: `8`, cy: `8`, r: `1.5`, fill: `currentColor` }),
        ],
      })),
    (U = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`circle`, {
            cx: `8`,
            cy: `8`,
            r: `3`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`path`, {
            d: `M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            strokeLinecap: `square`,
          }),
        ],
      })),
    (W = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`rect`, { x: `2`, y: `2`, width: `3`, height: `12`, fill: `currentColor` }),
          (0, R.jsx)(`rect`, { x: `6.5`, y: `2`, width: `3`, height: `12`, fill: `currentColor` }),
          (0, R.jsx)(`rect`, { x: `11`, y: `2`, width: `3`, height: `12`, fill: `currentColor` }),
        ],
      })),
    (G = () =>
      (0, R.jsx)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: (0, R.jsx)(`path`, {
          d: `M2 4h12M2 8h12M2 12h8`,
          stroke: `currentColor`,
          strokeWidth: `1.4`,
          strokeLinecap: `square`,
        }),
      })),
    (K = () =>
      (0, R.jsx)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: (0, R.jsx)(`path`, {
          d: `M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z`,
          fill: `none`,
          stroke: `currentColor`,
          strokeWidth: `1.4`,
        }),
      })),
    (q = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`rect`, {
            x: `6`,
            y: `2`,
            width: `4`,
            height: `8`,
            rx: `2`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`path`, {
            d: `M3 8a5 5 0 0 0 10 0M8 13v2`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
        ],
      })),
    (J = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`circle`, {
            cx: `8`,
            cy: `8`,
            r: `6`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`path`, { d: `M10 6l-2 4-2-4 2 1z`, fill: `currentColor` }),
        ],
      })),
    (Y = () =>
      (0, R.jsx)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: (0, R.jsx)(`path`, {
          d: `M2 14l3-1 9-9-2-2-9 9-1 3z`,
          stroke: `currentColor`,
          strokeWidth: `1.4`,
          fill: `none`,
        }),
      })),
    (X = () =>
      (0, R.jsxs)(`svg`, {
        width: `16`,
        height: `16`,
        viewBox: `0 0 16 16`,
        'aria-hidden': !0,
        children: [
          (0, R.jsx)(`circle`, {
            cx: `8`,
            cy: `8`,
            r: `2.5`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            fill: `none`,
          }),
          (0, R.jsx)(`path`, {
            d: `M8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15`,
            stroke: `currentColor`,
            strokeWidth: `1.4`,
            strokeLinecap: `square`,
          }),
        ],
      })),
    (Z = () =>
      (0, R.jsx)(`svg`, {
        width: `14`,
        height: `14`,
        viewBox: `0 0 14 14`,
        'aria-hidden': !0,
        children: (0, R.jsx)(`path`, { d: `M3 2l9 5-9 5V2z`, fill: `currentColor` }),
      })),
    (B.parameters = {
      ...B.parameters,
      docs: {
        ...B.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Home — magazine cover',
  render: () => <AppShell topBar={<TopBar center={<Input placeholder="Search or ask Halftone." leadingIcon={<Search />} />} end={<>
              <Button variant="ghost" size="sm">Cmd-K</Button>
              <div style={{
      width: 32,
      height: 32,
      background: 'var(--ht-bruise)',
      borderRadius: 4
    }} />
            </>} />} nav={<Sidebar />} miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}>
      <Container>
        {/* Hero: a magazine cover. */}
        <section style={{
        padding: 'var(--ht-space-12) 0 var(--ht-space-16)'
      }}>
          <span style={{
          font: '500 11px/1.3 var(--ht-font-mono)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--ht-caption)'
        }}>
            Today’s Halftone · No. 047 · {new Date().toLocaleDateString('en-US', {
            weekday: 'long'
          })}
          </span>
          <h1 style={{
          font: '850 96px/0.96 var(--ht-font-machine)',
          letterSpacing: '-0.02em',
          textTransform: 'uppercase',
          margin: '16px 0',
          color: 'var(--ht-text)'
        }}>
            Sunfish in the ditch.
          </h1>
          <p style={{
          font: 'italic 400 28px/1.25 var(--ht-font-display)',
          color: 'var(--ht-text-muted)',
          maxWidth: '52ch',
          marginBottom: 24
        }}>
            An hour of harp, granular synth, and the long shadow of a Tuesday afternoon. Pulled from the way you've been listening this week.
          </p>
          <div style={{
          display: 'flex',
          gap: 12
        }}>
            <Button variant="primary" size="lg" leadingIcon={<Play />}>
              Play the mix
            </Button>
            <Button variant="editorial" size="lg">
              About this week.
            </Button>
          </div>
        </section>

        {/* Three personal mixes shelf — NOT a wall. Three. */}
        <Section title="Three mixes for you" caption="generated tonight">
          <Grid cols={{
          sm: 4,
          md: 8,
          lg: 12
        }}>
            {[samplePlaylist, samplePlaylist, samplePlaylist].map((p, i) => <GridItem key={i} span={{
            sm: 4,
            md: 4,
            lg: 4
          }}>
                <PlaylistCard playlist={{
              ...p,
              id: \`m-\${i}\`,
              name: ['Sunfish & friends', 'Late Riser', 'Studio Floor'][i] ?? p.name
            }} size={280} />
              </GridItem>)}
          </Grid>
        </Section>

        {/* A friend's share */}
        <Section title="From a friend" caption="Eli shared an album.">
          <AlbumCard album={sampleAlbum} variant="feature" caption={<span style={{
          font: '450 17px/1.5 var(--ht-font-body)',
          color: 'var(--ht-text-muted)'
        }}>
                "I think this is the one for your drive on Friday. — Eli"
              </span>} />
        </Section>

        {/* One editorial article */}
        <Section title="Reading" caption="from Halftone Daily">
          <article style={{
          border: '1px solid var(--ht-rule)',
          padding: 32,
          maxWidth: 880,
          background: 'var(--ht-surface-lift)'
        }}>
            <span style={{
            font: '500 11px/1.3 var(--ht-font-mono)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)'
          }}>
              Essay · 8 minute read
            </span>
            <h3 style={{
            font: 'italic 400 56px/1 var(--ht-font-display)',
            margin: '12px 0',
            letterSpacing: '-0.02em'
          }}>
              The long arc of Cocteau Twins.
            </h3>
            <p style={{
            font: '450 18px/1.5 var(--ht-font-body)',
            color: 'var(--ht-text)',
            maxWidth: '60ch'
          }}>
              Thirty-three years on, Heaven or Las Vegas still reads as a kind of liturgy. We trace the production lineage of the album that turned the band's mid-period languor into a permanent vocabulary, and listen for what the next generation of dream-pop still hasn't quite been able to copy.
            </p>
            <Button variant="editorial" style={{
            marginTop: 20
          }}>Continue reading →</Button>
          </article>
        </Section>
      </Container>
    </AppShell>
}`,
          ...B.parameters?.docs?.source,
        },
      },
    }),
    (Q = [`Default`]);
})();
export { B as Default, Q as __namedExportsOrder, z as default };
