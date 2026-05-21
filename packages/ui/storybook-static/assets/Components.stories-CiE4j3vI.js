import { n as f, t as p } from './AlbumCard-CMX-i9Wy.js';
import { t as h, n as m } from './ArtistCard-ChJuB4-p.js';
import { n as v, t as y } from './MiniPlayer-B34OgIBg.js';
import { t as _, n as g } from './PlaylistCard-DzyjKFif.js';
import { t as d, n as u } from './TrackRow-ChYeGL5Z.js';
import { o as C, t as E, n as S, s as T, a as b, r as w, i as x } from './Waveform-C8bREUg8.js';
import { C as n, t as r } from './iframe-WhH3z_XW.js';
import { c as e, i as t } from './preload-helper-DbRxMUml.js';
import { i as a, r as c, a as i, t as l, n as o, o as s } from './sampleData-l041XLhr.js';
var D, O, k, A, j, M, N, P, F, I, L, R, z;
t(() => {
  (D = e(n(), 1)),
    u(),
    f(),
    m(),
    g(),
    v(),
    T(),
    b(),
    w(),
    l(),
    (O = r()),
    (k = { title: `Components/Components` }),
    (A = {
      name: `TrackRow`,
      render: () =>
        (0, O.jsxs)(`div`, {
          style: { maxWidth: 920 },
          children: [
            (0, O.jsx)(d, { track: i, index: 1 }),
            (0, O.jsx)(d, { track: s[1], index: 2, active: !0, playing: !0 }),
            (0, O.jsx)(d, { track: s[2], index: 3, liked: !0 }),
            (0, O.jsx)(d, { track: s[3], index: 4, showTechnical: !0 }),
          ],
        }),
    }),
    (j = {
      render: () =>
        (0, O.jsxs)(`div`, {
          style: { display: `flex`, gap: 24, flexWrap: `wrap` },
          children: [
            (0, O.jsx)(p, { album: o }),
            (0, O.jsx)(p, {
              album: { ...o, id: `a2`, title: `Be the Cowboy`, artistName: `Mitski` },
            }),
            (0, O.jsx)(p, { album: { ...o, id: `a3`, title: `brat`, artistName: `Charli XCX` } }),
          ],
        }),
    }),
    (M = {
      render: () =>
        (0, O.jsxs)(`div`, {
          style: { display: `flex`, gap: 24 },
          children: [
            (0, O.jsx)(h, { artist: c }),
            (0, O.jsx)(h, {
              artist: { id: `a2`, name: `FKA Twigs`, caption: `Producer · vocalist` },
              shape: `square`,
            }),
          ],
        }),
    }),
    (N = {
      render: () =>
        (0, O.jsxs)(`div`, {
          style: { display: `flex`, gap: 24 },
          children: [
            (0, O.jsx)(_, { playlist: a }),
            (0, O.jsx)(_, {
              playlist: {
                id: `p2`,
                name: `Late-night Americana`,
                caption: `24 tracks · 1h 42m`,
                dj: !0,
              },
            }),
          ],
        }),
    }),
    (P = {
      name: `MiniPlayer`,
      render: () => {
        const [e, t] = (0, D.useState)(0.32),
          [n, r] = (0, D.useState)(!0);
        return (0, O.jsx)(`div`, {
          style: { width: `100%`, border: `1px solid var(--ht-rule)` },
          children: (0, O.jsx)(y, {
            track: i,
            playing: n,
            progress: e,
            onPlayPause: () => r((e) => !e),
            onSeek: t,
          }),
        });
      },
    }),
    (F = [
      { startSec: 0, text: `Heaven, or Las Vegas.` },
      { startSec: 5, text: `Heaven; or Las Vegas.` },
      { startSec: 10, text: `Light upon the floor.` },
      { startSec: 14, text: `Light beneath the door.` },
      { startSec: 18, text: `Heaven, or Las Vegas.` },
    ]),
    (I = {
      name: `LyricsScroller`,
      render: () => {
        const [e, t] = (0, D.useState)(0);
        return (0, O.jsxs)(`div`, {
          style: {
            height: 480,
            width: 600,
            background: `var(--ht-bruise)`,
            color: `var(--ht-paper)`,
          },
          'data-canvas': `bruise`,
          children: [
            (0, O.jsx)(`input`, {
              type: `range`,
              min: 0,
              max: 22,
              step: 0.1,
              value: e,
              onChange: (e) => t(+e.target.value),
              style: { width: `100%` },
            }),
            (0, O.jsx)(C, { lines: F, currentTimeSec: e }),
          ],
        });
      },
    }),
    (L = {
      name: `QueueList`,
      render: () =>
        (0, O.jsx)(`div`, {
          style: { width: 480 },
          children: (0, O.jsx)(x, { current: s[1], upcoming: s.slice(2), history: [s[0]] }),
        }),
    }),
    (R = {
      name: `Waveform`,
      render: () => {
        const [e, t] = (0, D.useState)(0.35);
        return (0, O.jsx)(`div`, {
          style: { width: 720 },
          children: (0, O.jsx)(E, { peaks: S(320, 12), progress: e, onSeek: t, height: 64 }),
        });
      },
    }),
    (A.parameters = {
      ...A.parameters,
      docs: {
        ...A.parameters?.docs,
        source: {
          originalSource: `{
  name: 'TrackRow',
  render: () => <div style={{
    maxWidth: 920
  }}>
      <TrackRow track={sampleTrack} index={1} />
      <TrackRow track={sampleTracks[1]} index={2} active playing />
      <TrackRow track={sampleTracks[2]} index={3} liked />
      <TrackRow track={sampleTracks[3]} index={4} showTechnical />
    </div>
}`,
          ...A.parameters?.docs?.source,
        },
      },
    }),
    (j.parameters = {
      ...j.parameters,
      docs: {
        ...j.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24,
    flexWrap: 'wrap'
  }}>
      <AlbumCard album={sampleAlbum} />
      <AlbumCard album={{
      ...sampleAlbum,
      id: 'a2',
      title: 'Be the Cowboy',
      artistName: 'Mitski'
    }} />
      <AlbumCard album={{
      ...sampleAlbum,
      id: 'a3',
      title: 'brat',
      artistName: 'Charli XCX'
    }} />
    </div>
}`,
          ...j.parameters?.docs?.source,
        },
      },
    }),
    (M.parameters = {
      ...M.parameters,
      docs: {
        ...M.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24
  }}>
      <ArtistCard artist={sampleArtist} />
      <ArtistCard artist={{
      id: 'a2',
      name: 'FKA Twigs',
      caption: 'Producer · vocalist'
    }} shape="square" />
    </div>
}`,
          ...M.parameters?.docs?.source,
        },
      },
    }),
    (N.parameters = {
      ...N.parameters,
      docs: {
        ...N.parameters?.docs,
        source: {
          originalSource: `{
  render: () => <div style={{
    display: 'flex',
    gap: 24
  }}>
      <PlaylistCard playlist={samplePlaylist} />
      <PlaylistCard playlist={{
      id: 'p2',
      name: 'Late-night Americana',
      caption: '24 tracks · 1h 42m',
      dj: true
    }} />
    </div>
}`,
          ...N.parameters?.docs?.source,
        },
      },
    }),
    (P.parameters = {
      ...P.parameters,
      docs: {
        ...P.parameters?.docs,
        source: {
          originalSource: `{
  name: 'MiniPlayer',
  render: () => {
    const [progress, setProgress] = useState(0.32);
    const [playing, setPlaying] = useState(true);
    return <div style={{
      width: '100%',
      border: '1px solid var(--ht-rule)'
    }}>
        <MiniPlayer track={sampleTrack} playing={playing} progress={progress} onPlayPause={() => setPlaying(p => !p)} onSeek={setProgress} />
      </div>;
  }
}`,
          ...P.parameters?.docs?.source,
        },
      },
    }),
    (I.parameters = {
      ...I.parameters,
      docs: {
        ...I.parameters?.docs,
        source: {
          originalSource: `{
  name: 'LyricsScroller',
  render: () => {
    const [t, setT] = useState(0);
    return <div style={{
      height: 480,
      width: 600,
      background: 'var(--ht-bruise)',
      color: 'var(--ht-paper)'
    }} data-canvas="bruise">
        <input type="range" min={0} max={22} step={0.1} value={t} onChange={e => setT(+e.target.value)} style={{
        width: '100%'
      }} />
        <LyricsScroller lines={LYRICS} currentTimeSec={t} />
      </div>;
  }
}`,
          ...I.parameters?.docs?.source,
        },
      },
    }),
    (L.parameters = {
      ...L.parameters,
      docs: {
        ...L.parameters?.docs,
        source: {
          originalSource: `{
  name: 'QueueList',
  render: () => <div style={{
    width: 480
  }}>
      <QueueList current={sampleTracks[1]} upcoming={sampleTracks.slice(2)} history={[sampleTracks[0]]} />
    </div>
}`,
          ...L.parameters?.docs?.source,
        },
      },
    }),
    (R.parameters = {
      ...R.parameters,
      docs: {
        ...R.parameters?.docs,
        source: {
          originalSource: `{
  name: 'Waveform',
  render: () => {
    const [p, setP] = useState(0.35);
    const peaks = fakePeaks(320, 12);
    return <div style={{
      width: 720
    }}>
        <Waveform peaks={peaks} progress={p} onSeek={setP} height={64} />
      </div>;
  }
}`,
          ...R.parameters?.docs?.source,
        },
      },
    }),
    (z = [
      `TrackRowDefault`,
      `AlbumCards`,
      `ArtistCards`,
      `PlaylistCards`,
      `MiniPlayerStory`,
      `LyricsScrollerStory`,
      `QueueListStory`,
      `WaveformStory`,
    ]);
})();
export {
  j as AlbumCards,
  M as ArtistCards,
  I as LyricsScrollerStory,
  P as MiniPlayerStory,
  N as PlaylistCards,
  L as QueueListStory,
  A as TrackRowDefault,
  R as WaveformStory,
  z as __namedExportsOrder,
  k as default,
};
