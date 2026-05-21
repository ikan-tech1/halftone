import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AlbumCard } from '../../src/components/AlbumCard.tsx';
import { ArtistCard } from '../../src/components/ArtistCard.tsx';
import { type LyricLine, LyricsScroller } from '../../src/components/LyricsScroller.tsx';
import { MiniPlayer } from '../../src/components/MiniPlayer.tsx';
import { PlaylistCard } from '../../src/components/PlaylistCard.tsx';
import { QueueList } from '../../src/components/QueueList.tsx';
import { TrackRow } from '../../src/components/TrackRow.tsx';
import { Waveform, fakePeaks } from '../../src/components/Waveform.tsx';
import {
  sampleAlbum,
  sampleArtist,
  samplePlaylist,
  sampleTrack,
  sampleTracks,
} from './sampleData.ts';

const meta: Meta = { title: 'Components/Components' };
export default meta;

export const TrackRowDefault: StoryObj = {
  name: 'TrackRow',
  render: () => (
    <div style={{ maxWidth: 920 }}>
      <TrackRow track={sampleTrack} index={1} />
      <TrackRow track={sampleTracks[1]} index={2} active playing />
      <TrackRow track={sampleTracks[2]} index={3} liked />
      <TrackRow track={sampleTracks[3]} index={4} showTechnical />
    </div>
  ),
};

export const AlbumCards: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      <AlbumCard album={sampleAlbum} />
      <AlbumCard
        album={{ ...sampleAlbum, id: 'a2', title: 'Be the Cowboy', artistName: 'Mitski' }}
      />
      <AlbumCard album={{ ...sampleAlbum, id: 'a3', title: 'brat', artistName: 'Charli XCX' }} />
    </div>
  ),
};

export const ArtistCards: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24 }}>
      <ArtistCard artist={sampleArtist} />
      <ArtistCard
        artist={{ id: 'a2', name: 'FKA Twigs', caption: 'Producer · vocalist' }}
        shape="square"
      />
    </div>
  ),
};

export const PlaylistCards: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24 }}>
      <PlaylistCard playlist={samplePlaylist} />
      <PlaylistCard
        playlist={{
          id: 'p2',
          name: 'Late-night Americana',
          caption: '24 tracks · 1h 42m',
          dj: true,
        }}
      />
    </div>
  ),
};

export const MiniPlayerStory: StoryObj = {
  name: 'MiniPlayer',
  render: () => {
    const [progress, setProgress] = useState(0.32);
    const [playing, setPlaying] = useState(true);
    return (
      <div style={{ width: '100%', border: '1px solid var(--ht-rule)' }}>
        <MiniPlayer
          track={sampleTrack}
          playing={playing}
          progress={progress}
          onPlayPause={() => setPlaying((p) => !p)}
          onSeek={setProgress}
        />
      </div>
    );
  },
};

const LYRICS: LyricLine[] = [
  { startSec: 0, text: 'Heaven, or Las Vegas.' },
  { startSec: 5, text: 'Heaven; or Las Vegas.' },
  { startSec: 10, text: 'Light upon the floor.' },
  { startSec: 14, text: 'Light beneath the door.' },
  { startSec: 18, text: 'Heaven, or Las Vegas.' },
];

export const LyricsScrollerStory: StoryObj = {
  name: 'LyricsScroller',
  render: () => {
    const [t, setT] = useState(0);
    return (
      <div
        style={{
          height: 480,
          width: 600,
          background: 'var(--ht-bruise)',
          color: 'var(--ht-paper)',
        }}
        data-canvas="bruise"
      >
        <input
          type="range"
          min={0}
          max={22}
          step={0.1}
          value={t}
          onChange={(e) => setT(+e.target.value)}
          style={{ width: '100%' }}
        />
        <LyricsScroller lines={LYRICS} currentTimeSec={t} />
      </div>
    );
  },
};

export const QueueListStory: StoryObj = {
  name: 'QueueList',
  render: () => (
    <div style={{ width: 480 }}>
      <QueueList
        current={sampleTracks[1]}
        upcoming={sampleTracks.slice(2)}
        history={[sampleTracks[0]]}
      />
    </div>
  ),
};

export const WaveformStory: StoryObj = {
  name: 'Waveform',
  render: () => {
    const [p, setP] = useState(0.35);
    const peaks = fakePeaks(320, 12);
    return (
      <div style={{ width: 720 }}>
        <Waveform peaks={peaks} progress={p} onSeek={setP} height={64} />
      </div>
    );
  },
};
