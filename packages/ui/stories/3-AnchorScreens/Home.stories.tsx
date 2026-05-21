/**
 * Anchor screen — Editorial Home.
 *
 * Per VISION ethos & DESIGN_MANIFESTO §6 (idle mode C): "App open, nothing
 * playing — the editorial Home — a single curator-selected hero (album, mix,
 * article) takes 70% of the viewport, magazine-cover style. Below: 3
 * personal mixes, 1 friend's share, 1 editorial article. No infinite-scroll
 * algo feed. *No* 'made for you' wall of identical cards."
 *
 * The hero is "Today's Halftone." — one magazine cover, full bleed.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { HalftoneMark } from '../../src/brand/HalftoneMark.tsx';
import { AlbumCard } from '../../src/components/AlbumCard.tsx';
import { MiniPlayer } from '../../src/components/MiniPlayer.tsx';
import { PlaylistCard } from '../../src/components/PlaylistCard.tsx';
import { TopBar } from '../../src/components/TopBar.tsx';
import { AppShell } from '../../src/layout/AppShell.tsx';
import { Container } from '../../src/layout/Container.tsx';
import { Grid, GridItem } from '../../src/layout/Grid.tsx';
import { NavGroup, NavItem, SidebarLayout } from '../../src/layout/SidebarLayout.tsx';
import { Stack } from '../../src/layout/Stack.tsx';
import { Button } from '../../src/primitives/Button.tsx';
import { Input } from '../../src/primitives/Input.tsx';
import {
  sampleAlbum,
  samplePlaylist,
  sampleTrack,
  sampleTracks,
} from '../2-Components/sampleData.ts';

const meta: Meta = {
  title: 'Anchor screens/Home',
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

function Sidebar() {
  return (
    <SidebarLayout
      brand={<HalftoneMark variant="lockup" size={22} />}
      footer={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            aria-hidden
            style={{ width: 28, height: 28, background: 'var(--ht-bruise)', borderRadius: 4 }}
          />
          <span style={{ font: '500 14px var(--ht-font-body)' }}>Sasha</span>
        </div>
      }
    >
      <NavGroup label="Today">
        <NavItem active icon={<Sun />}>
          Home
        </NavItem>
        <NavItem icon={<Search />}>Search</NavItem>
        <NavItem
          icon={<DJ />}
          badge={
            <span
              style={{ width: 6, height: 6, background: 'var(--ht-acid-lime)', borderRadius: 99 }}
            />
          }
        >
          The DJ
        </NavItem>
      </NavGroup>
      <NavGroup label="Yours">
        <NavItem icon={<Lib />}>Library</NavItem>
        <NavItem icon={<List />}>Playlists</NavItem>
        <NavItem icon={<Heart />}>Saved</NavItem>
      </NavGroup>
      <NavGroup label="Explore">
        <NavItem icon={<Mic />}>Concerts</NavItem>
        <NavItem icon={<Compass />}>Adventures</NavItem>
        <NavItem icon={<Pen />}>Articles</NavItem>
      </NavGroup>
      <NavGroup label="System">
        <NavItem icon={<Gear />}>Settings</NavItem>
      </NavGroup>
    </SidebarLayout>
  );
}

export const Default: StoryObj = {
  name: 'Home — magazine cover',
  render: () => (
    <AppShell
      topBar={
        <TopBar
          center={<Input placeholder="Search or ask Halftone." leadingIcon={<Search />} />}
          end={
            <>
              <Button variant="ghost" size="sm">
                Cmd-K
              </Button>
              <div
                style={{ width: 32, height: 32, background: 'var(--ht-bruise)', borderRadius: 4 }}
              />
            </>
          }
        />
      }
      nav={<Sidebar />}
      miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}
    >
      <Container>
        {/* Hero: a magazine cover. */}
        <section style={{ padding: 'var(--ht-space-12) 0 var(--ht-space-16)' }}>
          <span
            style={{
              font: '500 11px/1.3 var(--ht-font-mono)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ht-caption)',
            }}
          >
            Today’s Halftone · No. 047 ·{' '}
            {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
          </span>
          <h1
            style={{
              font: '850 96px/0.96 var(--ht-font-machine)',
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              margin: '16px 0',
              color: 'var(--ht-text)',
            }}
          >
            Sunfish in the ditch.
          </h1>
          <p
            style={{
              font: 'italic 400 28px/1.25 var(--ht-font-display)',
              color: 'var(--ht-text-muted)',
              maxWidth: '52ch',
              marginBottom: 24,
            }}
          >
            An hour of harp, granular synth, and the long shadow of a Tuesday afternoon. Pulled from
            the way you've been listening this week.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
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
          <Grid cols={{ sm: 4, md: 8, lg: 12 }}>
            {[samplePlaylist, samplePlaylist, samplePlaylist].map((p, i) => (
              <GridItem key={i} span={{ sm: 4, md: 4, lg: 4 }}>
                <PlaylistCard
                  playlist={{
                    ...p,
                    id: `m-${i}`,
                    name: ['Sunfish & friends', 'Late Riser', 'Studio Floor'][i] ?? p.name,
                  }}
                  size={280}
                />
              </GridItem>
            ))}
          </Grid>
        </Section>

        {/* A friend's share */}
        <Section title="From a friend" caption="Eli shared an album.">
          <AlbumCard
            album={sampleAlbum}
            variant="feature"
            caption={
              <span
                style={{ font: '450 17px/1.5 var(--ht-font-body)', color: 'var(--ht-text-muted)' }}
              >
                "I think this is the one for your drive on Friday. — Eli"
              </span>
            }
          />
        </Section>

        {/* One editorial article */}
        <Section title="Reading" caption="from Halftone Daily">
          <article
            style={{
              border: '1px solid var(--ht-rule)',
              padding: 32,
              maxWidth: 880,
              background: 'var(--ht-surface-lift)',
            }}
          >
            <span
              style={{
                font: '500 11px/1.3 var(--ht-font-mono)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              Essay · 8 minute read
            </span>
            <h3
              style={{
                font: 'italic 400 56px/1 var(--ht-font-display)',
                margin: '12px 0',
                letterSpacing: '-0.02em',
              }}
            >
              The long arc of Cocteau Twins.
            </h3>
            <p
              style={{
                font: '450 18px/1.5 var(--ht-font-body)',
                color: 'var(--ht-text)',
                maxWidth: '60ch',
              }}
            >
              Thirty-three years on, Heaven or Las Vegas still reads as a kind of liturgy. We trace
              the production lineage of the album that turned the band's mid-period languor into a
              permanent vocabulary, and listen for what the next generation of dream-pop still
              hasn't quite been able to copy.
            </p>
            <Button variant="editorial" style={{ marginTop: 20 }}>
              Continue reading →
            </Button>
          </article>
        </Section>
      </Container>
    </AppShell>
  ),
};

function Section({
  title,
  caption,
  children,
}: { title: string; caption?: string; children: React.ReactNode }) {
  return (
    <section style={{ padding: 'var(--ht-space-12) 0' }}>
      <Stack direction="row" align="baseline" justify="between" style={{ marginBottom: 24 }}>
        <h2
          style={{ font: '600 24px/1.2 var(--ht-font-body)', margin: 0, color: 'var(--ht-text)' }}
        >
          {title}
        </h2>
        {caption && (
          <span
            style={{
              font: '500 11px/1.3 var(--ht-font-mono)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            {caption}
          </span>
        )}
      </Stack>
      {children}
    </section>
  );
}

const Search = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <circle cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.4" fill="none" />
    <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);
const DJ = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.4" fill="none" />
    <circle cx="8" cy="8" r="1.5" fill="currentColor" />
  </svg>
);
const Sun = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" fill="none" />
    <path
      d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
    />
  </svg>
);
const Lib = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <rect x="2" y="2" width="3" height="12" fill="currentColor" />
    <rect x="6.5" y="2" width="3" height="12" fill="currentColor" />
    <rect x="11" y="2" width="3" height="12" fill="currentColor" />
  </svg>
);
const List = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <path
      d="M2 4h12M2 8h12M2 12h8"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
    />
  </svg>
);
const Heart = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <path
      d="M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </svg>
);
const Mic = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <rect
      x="6"
      y="2"
      width="4"
      height="8"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.4"
      fill="none"
    />
    <path d="M3 8a5 5 0 0 0 10 0M8 13v2" stroke="currentColor" strokeWidth="1.4" fill="none" />
  </svg>
);
const Compass = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" fill="none" />
    <path d="M10 6l-2 4-2-4 2 1z" fill="currentColor" />
  </svg>
);
const Pen = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <path d="M2 14l3-1 9-9-2-2-9 9-1 3z" stroke="currentColor" strokeWidth="1.4" fill="none" />
  </svg>
);
const Gear = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.4" fill="none" />
    <path
      d="M8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
    />
  </svg>
);
const Play = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
    <path d="M3 2l9 5-9 5V2z" fill="currentColor" />
  </svg>
);
