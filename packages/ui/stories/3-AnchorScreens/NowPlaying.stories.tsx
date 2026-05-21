/**
 * Anchor screen — Now Playing.
 *
 * Per VISION ethos #2: "Now Playing's hero is the visualizer." The
 * visualizer (Team 3) is the *one* hero motion on this screen.
 *
 * Demonstrates: cropped title (Editorial italic, ~140pt, bled off left),
 * mono caption row (key, BPM, lossless badge), waveform seek, tabs panel
 * with lyrics + queue + why-am-I-hearing-this. Bruise canvas because the
 * playing track is late-night.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { type LyricLine, LyricsScroller } from '../../src/components/LyricsScroller.tsx';
import { NowPlayingShell } from '../../src/components/NowPlayingShell.tsx';
import { QueueList } from '../../src/components/QueueList.tsx';
import { Waveform, fakePeaks } from '../../src/components/Waveform.tsx';
import { Button } from '../../src/primitives/Button.tsx';
import { IconButton } from '../../src/primitives/IconButton.tsx';
import { Popover } from '../../src/primitives/Popover.tsx';
import { Tab, TabList, TabPanel, Tabs } from '../../src/primitives/Tabs.tsx';
import { applyAdaptivePalette, setCanvas } from '../../src/utils/adaptivePalette.ts';
import { sampleTracks } from '../2-Components/sampleData.ts';

const meta: Meta = { title: 'Anchor screens/Now Playing' };
export default meta;

const lyrics: LyricLine[] = [
  { startSec: 0, text: 'Heaven, or Las Vegas.' },
  { startSec: 4, text: 'Heaven; or Las Vegas.' },
  { startSec: 8, text: 'Light upon the floor.' },
  { startSec: 12, text: 'Light beneath the door.' },
  { startSec: 16, text: 'And I, in this body, am at rest.' },
];

function VisualizerStub() {
  // A poster-quality static representation of what Team 3's renderer
  // produces — radial halftone, slow Perlin bloom. Pure CSS so stories are
  // deterministic & GPU-free.
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          radial-gradient(circle at 30% 25%, color-mix(in oklab, var(--ht-hot-coral) 70%, transparent) 0%, transparent 45%),
          radial-gradient(circle at 80% 65%, color-mix(in oklab, var(--ht-acid-lime) 50%, transparent) 0%, transparent 55%),
          radial-gradient(circle at 50% 80%, color-mix(in oklab, var(--ht-cobalt) 50%, transparent) 0%, transparent 50%)
        `,
        filter: 'blur(2px)',
      }}
    />
  );
}

export const Default: StoryObj = {
  name: 'Now Playing (Bruise, late-night)',
  decorators: [
    (Story) => {
      // Apply bruise canvas + a Vibrant palette derived from the cover.
      if (typeof document !== 'undefined') {
        setCanvas('bruise');
        applyAdaptivePalette({
          surface: '#3B0F4A',
          chrome: '#7A2F8B',
          accent: '#FF5B5B',
          text: '#F4EFE6',
          textMuted: '#C7A8D5',
        });
      }
      return <Story />;
    },
  ],
  render: () => {
    const [progress, setProgress] = useState(0.4);
    const track = sampleTracks[1]; // FKA Twigs - Cellophane
    const peaks = fakePeaks(420, 22);
    const currentTimeSec = (track.durationSec ?? 0) * progress;

    const transport = (
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 13,
            color: 'var(--ht-text-muted)',
            minWidth: 56,
          }}
        >
          {fmt(currentTimeSec)}
        </span>
        <div style={{ flex: 1 }}>
          <Waveform peaks={peaks} progress={progress} onSeek={setProgress} height={48} />
        </div>
        <span
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 13,
            color: 'var(--ht-text-muted)',
            minWidth: 56,
            textAlign: 'right',
          }}
        >
          {fmt(track.durationSec)}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconButton label="Previous" variant="ghost">
            <Prev />
          </IconButton>
          <IconButton label="Pause" variant="accent" size="lg">
            <Pause />
          </IconButton>
          <IconButton label="Next" variant="ghost">
            <Next />
          </IconButton>
        </div>
      </div>
    );

    const panel = (
      <Tabs defaultValue="lyrics" variant="underline">
        <TabList>
          <Tab value="lyrics">Lyrics</Tab>
          <Tab value="queue">Up next</Tab>
          <Tab value="why">Why am I hearing this?</Tab>
        </TabList>
        <TabPanel value="lyrics" style={{ marginTop: 24, minHeight: 280 }}>
          <LyricsScroller
            lines={lyrics}
            currentTimeSec={currentTimeSec}
            fontSize={36}
            maxChars={28}
          />
        </TabPanel>
        <TabPanel value="queue" style={{ marginTop: 24, minHeight: 280 }}>
          <QueueList current={track} upcoming={sampleTracks.slice(2, 5)} />
        </TabPanel>
        <TabPanel value="why" style={{ marginTop: 24, minHeight: 280, maxWidth: 640 }}>
          <h4 style={{ font: 'italic 400 32px/1.15 var(--ht-font-display)', margin: 0 }}>
            You played Nala Sinephro twice last week.
          </h4>
          <p
            style={{
              marginTop: 12,
              font: '450 17px/1.5 var(--ht-font-body)',
              color: 'var(--ht-text-muted)',
              maxWidth: '52ch',
            }}
          >
            This sits next to her records on the same shelf — same MERT cluster (0.82 cosine), +18°
            on the chrome rotation. We boosted novelty by 0.2 so it isn't the obvious pick.
          </p>
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <Button variant="secondary">More like this.</Button>
            <Button variant="ghost">Less of this.</Button>
            <Popover trigger={<Button variant="ghost">Signal path</Button>}>
              <h4 style={{ font: 'italic 400 20px/1.2 var(--ht-font-display)', margin: 0 }}>
                Roon-style signal path
              </h4>
              <p
                style={{
                  marginTop: 8,
                  font: '13px/1.4 var(--ht-font-mono)',
                  color: 'var(--ht-text-muted)',
                }}
              >
                src://archive.org/cellophane.flac → demux → FLAC 24-bit / 96kHz → CoreAudio → 32/96
                out
              </p>
            </Popover>
          </div>
        </TabPanel>
      </Tabs>
    );

    return (
      <NowPlayingShell
        track={track}
        visualizer={<VisualizerStub />}
        transport={transport}
        panel={panel}
        playing
        onClose={() => {}}
      />
    );
  },
};

function fmt(sec?: number) {
  if (sec == null) return '—:—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
const Prev = () => (
  <svg width="18" height="18" viewBox="0 0 18 18">
    <path d="M4 2v14M15 2l-9 7 9 7V2Z" fill="currentColor" />
  </svg>
);
const Next = () => (
  <svg width="18" height="18" viewBox="0 0 18 18">
    <path d="M14 2v14M3 2l9 7-9 7V2Z" fill="currentColor" />
  </svg>
);
const Pause = () => (
  <svg width="20" height="20" viewBox="0 0 20 20">
    <rect x="4" y="3" width="4" height="14" fill="currentColor" />
    <rect x="12" y="3" width="4" height="14" fill="currentColor" />
  </svg>
);
