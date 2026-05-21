/**
 * Anchor screen — Search.
 *
 * Per ethos #3: AI is a verb, not a tab. The search bar accepts both literal
 * queries ("nala sinephro") and prompts ("more like this but slower"). The
 * hero motion is the staggered fly-in of results.
 *
 * Layout: editorial-large search input → mono caption hint → result groups
 * (Tracks · Albums · Artists · Playlists · Ask the DJ).
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HalftoneMark } from '../../src/brand/HalftoneMark.tsx';
import { AlbumCard } from '../../src/components/AlbumCard.tsx';
import { ArtistCard } from '../../src/components/ArtistCard.tsx';
import { MiniPlayer } from '../../src/components/MiniPlayer.tsx';
import { TopBar } from '../../src/components/TopBar.tsx';
import { TrackRow } from '../../src/components/TrackRow.tsx';
import { AppShell } from '../../src/layout/AppShell.tsx';
import { Container } from '../../src/layout/Container.tsx';
import { StaggerList } from '../../src/motion/StaggerList.tsx';
import { Button } from '../../src/primitives/Button.tsx';
import { Input } from '../../src/primitives/Input.tsx';
import {
  sampleAlbum,
  sampleArtist,
  sampleTrack,
  sampleTracks,
} from '../2-Components/sampleData.ts';

const meta: Meta = {
  title: 'Anchor screens/Search',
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

export const Default: StoryObj = {
  name: 'Search — results',
  render: () => {
    const [q, setQ] = useState('cocteau twins');
    return (
      <AppShell
        topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />}
        miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}
      >
        <Container>
          <section style={{ padding: 'var(--ht-space-12) 0 var(--ht-space-8)' }}>
            <Input
              size="search"
              placeholder="Search or ask."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              leadingIcon={<SearchIcon />}
              trailingIcon={
                <kbd
                  style={{
                    font: '11px var(--ht-font-mono)',
                    letterSpacing: '0.08em',
                    padding: '2px 6px',
                    border: '1px solid var(--ht-rule)',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  ⌘K
                </kbd>
              }
            />
            <span
              style={{
                display: 'block',
                marginTop: 12,
                font: '500 11px/1.3 var(--ht-font-mono)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              Try: "ambient for rain" · "play me something like this but slower" · "producers like
              noah goldstein"
            </span>
          </section>

          <Group label="Tracks">
            <StaggerList timing="tight" as="div">
              {sampleTracks.slice(0, 4).map((t, i) => (
                <TrackRow key={t.id} track={t} index={i + 1} active={i === 0} playing={i === 0} />
              ))}
            </StaggerList>
          </Group>

          <Group label="Albums">
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <AlbumCard album={sampleAlbum} />
              <AlbumCard album={{ ...sampleAlbum, id: 'a2', title: 'Treasure', year: 1984 }} />
              <AlbumCard
                album={{ ...sampleAlbum, id: 'a3', title: 'Blue Bell Knoll', year: 1988 }}
              />
            </div>
          </Group>

          <Group label="Artists">
            <div style={{ display: 'flex', gap: 24 }}>
              <ArtistCard artist={sampleArtist} />
              <ArtistCard
                artist={{ id: 'sim', name: 'Liz Fraser', caption: 'Vocals · Cocteau Twins' }}
              />
              <ArtistCard
                artist={{ id: 'rg', name: 'Robin Guthrie', caption: 'Guitar · production' }}
              />
            </div>
          </Group>

          <Group label="Ask the DJ">
            <div
              style={{
                border: '1px solid var(--ht-rule)',
                padding: 24,
                maxWidth: 720,
                background: 'var(--ht-surface-lift)',
              }}
            >
              <span
                style={{
                  font: '500 11px/1.3 var(--ht-font-mono)',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-caption)',
                }}
              >
                AI
              </span>
              <p
                style={{
                  font: 'italic 400 24px/1.25 var(--ht-font-display)',
                  margin: '8px 0 16px',
                  color: 'var(--ht-text)',
                }}
              >
                "Make me a forty-minute Cocteau Twins set that ends somewhere quiet."
              </p>
              <Button variant="machine">Run as DJ</Button>
            </div>
          </Group>
        </Container>
      </AppShell>
    );
  },
};

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section style={{ padding: 'var(--ht-space-8) 0' }}>
      <h2
        style={{
          font: '500 11px/1.3 var(--ht-font-mono)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
          margin: '0 0 16px',
        }}
      >
        {label}
      </h2>
      {children}
    </section>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
      <circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="1.6" fill="none" />
      <path d="M12.5 12.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}
