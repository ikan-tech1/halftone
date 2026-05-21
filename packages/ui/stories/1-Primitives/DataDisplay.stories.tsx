import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../../src/primitives/Button.tsx';
import { Card } from '../../src/primitives/Card.tsx';
import { ContextMenu, CtxItem, CtxSeparator } from '../../src/primitives/ContextMenu.tsx';
import {
  DropdownMenu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
} from '../../src/primitives/DropdownMenu.tsx';
import { ScrollArea } from '../../src/primitives/ScrollArea.tsx';
import { Skeleton } from '../../src/primitives/Skeleton.tsx';
import { Spinner } from '../../src/primitives/Spinner.tsx';
import { Tab, TabList, TabPanel, Tabs } from '../../src/primitives/Tabs.tsx';

const meta: Meta = { title: 'Primitives/Data display' };
export default meta;

export const Cards: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      <Card variant="paper" padding={6}>
        <h4 style={{ font: 'italic 400 24px/1.15 var(--ht-font-display)', margin: 0 }}>Paper.</h4>
        <p
          style={{
            marginTop: 8,
            font: '450 14px/1.5 var(--ht-font-body)',
            color: 'var(--ht-text-muted)',
          }}
        >
          The default surface, hard edges.
        </p>
      </Card>
      <Card variant="sunk">Sunk surface — for sections inside a paper page.</Card>
      <Card variant="lifted">Lifted — flat 8px shadow, no glow.</Card>
      <Card variant="outline">Outline — hairline border, no fill.</Card>
    </div>
  ),
};

export const Skeletons: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      <Skeleton variant="cover" width={160} height={160} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Skeleton width={'80%'} height={24} />
        <Skeleton width={'45%'} height={16} />
        <Skeleton width={'60%'} height={16} />
      </div>
    </div>
  ),
};

export const Spinners: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center', color: 'var(--ht-text)' }}>
      <Spinner size={16} />
      <Spinner size={24} />
      <Spinner size={48} />
    </div>
  ),
};

export const TabsStory: StoryObj = {
  name: 'Tabs (underline / pill)',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <Tabs defaultValue="lyrics" variant="underline">
        <TabList>
          <Tab value="lyrics">Lyrics</Tab>
          <Tab value="queue">Queue</Tab>
          <Tab value="why">Why am I hearing this?</Tab>
        </TabList>
        <TabPanel value="lyrics" style={{ padding: 16 }}>
          Synced lyrics here.
        </TabPanel>
        <TabPanel value="queue" style={{ padding: 16 }}>
          Queue here.
        </TabPanel>
        <TabPanel value="why" style={{ padding: 16 }}>
          Causal chain here.
        </TabPanel>
      </Tabs>
      <Tabs defaultValue="hi-res" variant="pill">
        <TabList>
          <Tab value="hi-res">Hi-res</Tab>
          <Tab value="lossless">Lossless</Tab>
          <Tab value="lossy">Lossy</Tab>
        </TabList>
        <TabPanel value="hi-res" style={{ padding: 16 }}>
          24/96 where available.
        </TabPanel>
        <TabPanel value="lossless" style={{ padding: 16 }}>
          FLAC / ALAC always.
        </TabPanel>
        <TabPanel value="lossy" style={{ padding: 16 }}>
          320 kbps fallback.
        </TabPanel>
      </Tabs>
    </div>
  ),
};

export const ScrollAreaStory: StoryObj = {
  name: 'ScrollArea',
  render: () => (
    <ScrollArea
      style={{ height: 220, width: 320, border: '1px solid var(--ht-rule)', padding: 12 }}
    >
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        {Array.from({ length: 40 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: demo
          <li key={i} style={{ font: '450 15px var(--ht-font-body)', color: 'var(--ht-text)' }}>
            Track {i + 1}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
};

export const Menus: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24 }}>
      <DropdownMenu trigger={<Button variant="secondary">Track actions</Button>}>
        <MenuLabel>Cocteau Twins — Heaven or Las Vegas</MenuLabel>
        <MenuItem>Add to queue</MenuItem>
        <MenuItem>Add to playlist…</MenuItem>
        <MenuItem>Share</MenuItem>
        <MenuSeparator />
        <MenuItem>Remove from library</MenuItem>
      </DropdownMenu>

      <ContextMenu
        trigger={
          <Card padding={8} variant="lifted">
            <strong>Right-click me</strong>
            <p
              style={{
                marginTop: 4,
                font: '450 14px var(--ht-font-body)',
                color: 'var(--ht-text-muted)',
              }}
            >
              Brass-rubbing reveal: the menu emerges as if pencil-rubbed.
            </p>
          </Card>
        }
      >
        <CtxItem>Play next</CtxItem>
        <CtxItem>Add to playlist…</CtxItem>
        <CtxSeparator />
        <CtxItem>Hide from recommendations</CtxItem>
      </ContextMenu>
    </div>
  ),
};
