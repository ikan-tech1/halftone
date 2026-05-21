/**
 * Anchor screen — Library.
 *
 * Cover-wall: a grid of albums where the *first row* breaks the grid for a
 * single hero album (one expressive break per screen). Per ethos #2 the
 * hero motion is the cover-wall parallax — here represented as a slight
 * staggered fly-in to keep the story static.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HalftoneMark } from '../../src/brand/HalftoneMark.tsx';
import { AlbumCard } from '../../src/components/AlbumCard.tsx';
import { MiniPlayer } from '../../src/components/MiniPlayer.tsx';
import { TopBar } from '../../src/components/TopBar.tsx';
import { AppShell } from '../../src/layout/AppShell.tsx';
import { Container } from '../../src/layout/Container.tsx';
import { Grid, GridItem } from '../../src/layout/Grid.tsx';
import { Stack } from '../../src/layout/Stack.tsx';
import { Input } from '../../src/primitives/Input.tsx';
import { Tab, TabList, Tabs } from '../../src/primitives/Tabs.tsx';
import { Toggle } from '../../src/primitives/Toggle.tsx';
import { sampleAlbum, sampleTrack } from '../2-Components/sampleData.ts';

const meta: Meta = {
  title: 'Anchor screens/Library',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div style={{ padding: 0, margin: -24 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

const palette = [
  '#E2A93B',
  '#3B0F4A',
  '#1E3FFF',
  '#FF5B5B',
  '#C8FF00',
  '#0B0A07',
  '#7A2F8B',
  '#FF4D2E',
];

function makeAlbum(i: number) {
  const titles = [
    'Heaven or Las Vegas',
    'MAGDALENE',
    'Endlessness',
    'Be the Cowboy',
    'brat',
    'IGOR',
    'CAPRISONGS',
    'Cowboy Carter',
    'Treasure',
    'Black Star',
    'Doolittle',
    'Eusexua',
    'Pang',
    'A Black Mile',
    'Visions',
    'Process',
  ];
  const artists = [
    'Cocteau Twins',
    'FKA Twigs',
    'Nala Sinephro',
    'Mitski',
    'Charli XCX',
    'Tyler, the Creator',
    'FKA Twigs',
    'Beyoncé',
    'Cocteau Twins',
    'David Bowie',
    'Pixies',
    'FKA Twigs',
    'Caroline Polachek',
    'Manchester Orchestra',
    'Grimes',
    'Sampha',
  ];
  return {
    id: `lib-${i}`,
    title: titles[i % titles.length] ?? sampleAlbum.title,
    artistName: artists[i % artists.length] ?? sampleAlbum.artistName,
    year: 1984 + ((i * 3) % 40),
    coverUrl: makePlaceholder(
      titles[i % titles.length] ?? '',
      palette[i % palette.length] ?? '#000',
    ),
  };
}

function makePlaceholder(label: string, hex: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='${hex}'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' font-family='Georgia, serif' font-style='italic' font-size='42' fill='#0B0A07'>${label}</text></svg>`,
  )}`;
}

export const Default: StoryObj = {
  name: 'Library — cover wall with hero break',
  render: () => {
    const [tab, setTab] = useState('albums');
    return (
      <AppShell
        topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />}
        miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}
      >
        <Container>
          <Stack
            direction="row"
            align="baseline"
            justify="between"
            style={{ padding: 'var(--ht-space-12) 0 var(--ht-space-8)' }}
          >
            <h1
              style={{
                font: 'italic 400 96px/1 var(--ht-font-display)',
                letterSpacing: '-0.025em',
                margin: 0,
              }}
            >
              Your library.
            </h1>
            <Input placeholder="Filter library" leadingIcon={<SearchIcon />} />
          </Stack>

          <Stack direction="row" justify="between" align="center" style={{ marginBottom: 24 }}>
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
          <Grid cols={{ sm: 4, md: 8, lg: 12 }}>
            <GridItem span={{ sm: 4, md: 8, lg: 6 }}>
              <AlbumCard album={{ ...makeAlbum(0), id: 'hero', year: 1990 }} variant="hero" />
            </GridItem>
            <GridItem span={{ sm: 4, md: 4, lg: 6 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
                {[1, 2, 3, 4].map((i) => (
                  <AlbumCard key={i} album={makeAlbum(i)} size={220} />
                ))}
              </div>
            </GridItem>
          </Grid>

          {/* Standard grid below */}
          <Grid cols={{ sm: 4, md: 8, lg: 12 }} gapY={12} style={{ marginTop: 96 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <GridItem key={i + 5} span={{ sm: 2, md: 2, lg: 3 }}>
                <AlbumCard album={makeAlbum(i + 5)} size={200} />
              </GridItem>
            ))}
          </Grid>
        </Container>
      </AppShell>
    );
  },
};

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <circle cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}
