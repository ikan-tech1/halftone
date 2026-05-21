import { n as _, t as v } from './AlbumCard-CMX-i9Wy.js';
import { r as A, t as j, n as k } from './Grid-D9ON35GI.js';
import { t as a, r as i } from './HalftoneMark-XgIuCzeJ.js';
import { t as d, n as u } from './Input-CL9mwEde.js';
import { t as b, n as y } from './MiniPlayer-B34OgIBg.js';
import { n as D, t as O } from './Stack-Czwbmr8s.js';
import { n as c, t as l, a as o, i as s } from './Tabs-Cixvc94K.js';
import { n as f, t as p } from './Toggle-DOTK5gqd.js';
import { n as C, t as E, i as S, r as T, o as w, a as x } from './TopBar-CHUHvxAp.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { t as g, n as h, a as m } from './sampleData-l041XLhr.js';
function M(e) {
  const t = [
      `Heaven or Las Vegas`,
      `MAGDALENE`,
      `Endlessness`,
      `Be the Cowboy`,
      `brat`,
      `IGOR`,
      `CAPRISONGS`,
      `Cowboy Carter`,
      `Treasure`,
      `Black Star`,
      `Doolittle`,
      `Eusexua`,
      `Pang`,
      `A Black Mile`,
      `Visions`,
      `Process`,
    ],
    n = [
      `Cocteau Twins`,
      `FKA Twigs`,
      `Nala Sinephro`,
      `Mitski`,
      `Charli XCX`,
      `Tyler, the Creator`,
      `FKA Twigs`,
      `Beyoncé`,
      `Cocteau Twins`,
      `David Bowie`,
      `Pixies`,
      `FKA Twigs`,
      `Caroline Polachek`,
      `Manchester Orchestra`,
      `Grimes`,
      `Sampha`,
    ];
  return {
    id: `lib-${e}`,
    title: t[e % t.length] ?? h.title,
    artistName: n[e % n.length] ?? h.artistName,
    year: 1984 + ((e * 3) % 40),
    coverUrl: N(t[e % t.length] ?? ``, R[e % R.length] ?? `#000`),
  };
}
function N(e, t) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='${t}'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' font-family='Georgia, serif' font-style='italic' font-size='42' fill='#0B0A07'>${e}</text></svg>`)}`;
}
function P() {
  return (0, I.jsxs)(`svg`, {
    width: `16`,
    height: `16`,
    viewBox: `0 0 16 16`,
    'aria-hidden': !0,
    children: [
      (0, I.jsx)(`circle`, {
        cx: `7`,
        cy: `7`,
        r: `4`,
        stroke: `currentColor`,
        strokeWidth: `1.4`,
        fill: `none`,
      }),
      (0, I.jsx)(`path`, {
        d: `M10 10l4 4`,
        stroke: `currentColor`,
        strokeWidth: `1.4`,
        strokeLinecap: `square`,
      }),
    ],
  });
}
var F, I, L, R, z, B;
t(() => {
  (F = e(n(), 1)),
    w(),
    S(),
    A(),
    D(),
    o(),
    f(),
    u(),
    C(),
    _(),
    y(),
    i(),
    g(),
    (I = r()),
    (L = {
      title: `Anchor screens/Library`,
      parameters: { layout: `fullscreen` },
      decorators: [
        (e) =>
          (0, I.jsx)(`div`, { style: { padding: 0, margin: -24 }, children: (0, I.jsx)(e, {}) }),
      ],
    }),
    (R = [`#E2A93B`, `#3B0F4A`, `#1E3FFF`, `#FF5B5B`, `#C8FF00`, `#0B0A07`, `#7A2F8B`, `#FF4D2E`]),
    (z = {
      name: `Library — cover wall with hero break`,
      render: () => {
        const [e, t] = (0, F.useState)(`albums`);
        return (0, I.jsx)(x, {
          topBar: (0, I.jsx)(E, { brand: (0, I.jsx)(a, { variant: `lockup`, size: 22 }) }),
          miniPlayer: (0, I.jsx)(b, { track: m, playing: !0, progress: 0.42 }),
          children: (0, I.jsxs)(T, {
            children: [
              (0, I.jsxs)(O, {
                direction: `row`,
                align: `baseline`,
                justify: `between`,
                style: { padding: `var(--ht-space-12) 0 var(--ht-space-8)` },
                children: [
                  (0, I.jsx)(`h1`, {
                    style: {
                      font: `italic 400 96px/1 var(--ht-font-display)`,
                      letterSpacing: `-0.025em`,
                      margin: 0,
                    },
                    children: `Your library.`,
                  }),
                  (0, I.jsx)(d, { placeholder: `Filter library`, leadingIcon: (0, I.jsx)(P, {}) }),
                ],
              }),
              (0, I.jsxs)(O, {
                direction: `row`,
                justify: `between`,
                align: `center`,
                style: { marginBottom: 24 },
                children: [
                  (0, I.jsx)(s, {
                    value: e,
                    onValueChange: t,
                    variant: `pill`,
                    children: (0, I.jsxs)(c, {
                      children: [
                        (0, I.jsx)(l, { value: `albums`, children: `Albums` }),
                        (0, I.jsx)(l, { value: `artists`, children: `Artists` }),
                        (0, I.jsx)(l, { value: `playlists`, children: `Playlists` }),
                        (0, I.jsx)(l, { value: `songs`, children: `Songs` }),
                        (0, I.jsx)(l, { value: `dj-history`, children: `DJ history` }),
                      ],
                    }),
                  }),
                  (0, I.jsxs)(O, {
                    direction: `row`,
                    gap: 2,
                    children: [
                      (0, I.jsx)(p, { label: `Owned only`, children: `Owned` }),
                      (0, I.jsx)(p, { label: `Lossless only`, children: `Lossless` }),
                      (0, I.jsx)(p, { label: `Sort by date`, children: `Recent` }),
                    ],
                  }),
                ],
              }),
              (0, I.jsxs)(j, {
                cols: { sm: 4, md: 8, lg: 12 },
                children: [
                  (0, I.jsx)(k, {
                    span: { sm: 4, md: 8, lg: 6 },
                    children: (0, I.jsx)(v, {
                      album: { ...M(0), id: `hero`, year: 1990 },
                      variant: `hero`,
                    }),
                  }),
                  (0, I.jsx)(k, {
                    span: { sm: 4, md: 4, lg: 6 },
                    children: (0, I.jsx)(`div`, {
                      style: { display: `grid`, gridTemplateColumns: `repeat(2, 1fr)`, gap: 24 },
                      children: [1, 2, 3, 4].map((e) =>
                        (0, I.jsx)(v, { album: M(e), size: 220 }, e),
                      ),
                    }),
                  }),
                ],
              }),
              (0, I.jsx)(j, {
                cols: { sm: 4, md: 8, lg: 12 },
                gapY: 12,
                style: { marginTop: 96 },
                children: Array.from({ length: 12 }).map((e, t) =>
                  (0, I.jsx)(
                    k,
                    {
                      span: { sm: 2, md: 2, lg: 3 },
                      children: (0, I.jsx)(v, { album: M(t + 5), size: 200 }),
                    },
                    t + 5,
                  ),
                ),
              }),
            ],
          }),
        });
      },
    }),
    (z.parameters = {
      ...z.parameters,
      docs: {
        ...z.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Library — cover wall with hero break',
  render: () => {
    const [tab, setTab] = useState('albums');
    return <AppShell topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />} miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}>
        <Container>
          <Stack direction="row" align="baseline" justify="between" style={{
          padding: 'var(--ht-space-12) 0 var(--ht-space-8)'
        }}>
            <h1 style={{
            font: 'italic 400 96px/1 var(--ht-font-display)',
            letterSpacing: '-0.025em',
            margin: 0
          }}>
              Your library.
            </h1>
            <Input placeholder="Filter library" leadingIcon={<SearchIcon />} />
          </Stack>

          <Stack direction="row" justify="between" align="center" style={{
          marginBottom: 24
        }}>
            <Tabs value={tab} onValueChange={setTab} variant="pill">
              <TabList>
                <Tab value="albums">Albums</Tab>
                <Tab value="artists">Artists</Tab>
                <Tab value="playlists">Playlists</Tab>
                <Tab value="songs">Songs</Tab>
                <Tab value="dj-history">DJ history</Tab>
              </TabList>
            </Tabs>
            <Stack direction="row" gap={2}>
              <Toggle label="Owned only">Owned</Toggle>
              <Toggle label="Lossless only">Lossless</Toggle>
              <Toggle label="Sort by date">Recent</Toggle>
            </Stack>
          </Stack>

          {/* Hero row — first album breaks the grid */}
          <Grid cols={{
          sm: 4,
          md: 8,
          lg: 12
        }}>
            <GridItem span={{
            sm: 4,
            md: 8,
            lg: 6
          }}>
              <AlbumCard album={{
              ...makeAlbum(0),
              id: 'hero',
              year: 1990
            }} variant="hero" />
            </GridItem>
            <GridItem span={{
            sm: 4,
            md: 4,
            lg: 6
          }}>
              <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 24
            }}>
                {[1, 2, 3, 4].map(i => <AlbumCard key={i} album={makeAlbum(i)} size={220} />)}
              </div>
            </GridItem>
          </Grid>

          {/* Standard grid below */}
          <Grid cols={{
          sm: 4,
          md: 8,
          lg: 12
        }} gapY={12} style={{
          marginTop: 96
        }}>
            {Array.from({
            length: 12
          }).map((_, i) => <GridItem key={i + 5} span={{
            sm: 2,
            md: 2,
            lg: 3
          }}>
                <AlbumCard album={makeAlbum(i + 5)} size={200} />
              </GridItem>)}
          </Grid>
        </Container>
      </AppShell>;
  }
}`,
          ...z.parameters?.docs?.source,
        },
      },
    }),
    (B = [`Default`]);
})();
export { z as Default, B as __namedExportsOrder, L as default };
