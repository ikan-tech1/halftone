/**
 * Anchor screen — Settings.
 *
 * The form discipline screen. "This is where bold meets boring well."
 * Calm chrome, hairline rules, sectioned form, no flourish. The one
 * editorial moment is the section header (PP Editorial italic, 56pt).
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HalftoneMark } from '../../src/brand/HalftoneMark.tsx';
import { MiniPlayer } from '../../src/components/MiniPlayer.tsx';
import { TopBar } from '../../src/components/TopBar.tsx';
import { AppShell } from '../../src/layout/AppShell.tsx';
import { Container } from '../../src/layout/Container.tsx';
import { Stack } from '../../src/layout/Stack.tsx';
import { Button } from '../../src/primitives/Button.tsx';
import { Card } from '../../src/primitives/Card.tsx';
import { Input } from '../../src/primitives/Input.tsx';
import { RadioGroup, RadioItem } from '../../src/primitives/RadioGroup.tsx';
import { Select, SelectItem } from '../../src/primitives/Select.tsx';
import { Slider } from '../../src/primitives/Slider.tsx';
import { Switch } from '../../src/primitives/Switch.tsx';
import { sampleTrack } from '../2-Components/sampleData.ts';

const meta: Meta = {
  title: 'Anchor screens/Settings',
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
  name: 'Settings — playback',
  render: () => {
    const [vol, setVol] = useState([62]);
    return (
      <AppShell
        topBar={<TopBar brand={<HalftoneMark variant="lockup" size={22} />} />}
        miniPlayer={<MiniPlayer track={sampleTrack} playing progress={0.42} />}
      >
        <Container size="narrow">
          <header style={{ padding: 'var(--ht-space-12) 0 var(--ht-space-8)' }}>
            <span
              style={{
                font: '500 11px/1.3 var(--ht-font-mono)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              Settings
            </span>
            <h1
              style={{
                font: 'italic 400 56px/1 var(--ht-font-display)',
                letterSpacing: '-0.025em',
                margin: '12px 0 0',
                color: 'var(--ht-text)',
              }}
            >
              Make it yours.
            </h1>
          </header>

          <Section title="Playback" caption="Audio quality & ReplayGain">
            <Field
              label="Streaming quality"
              caption="Halftone HiFi includes 24-bit lossless on supported tracks."
            >
              <RadioGroup defaultValue="lossless">
                <RadioItem
                  value="hi-res"
                  description="24/96 where available. Wi-Fi only by default."
                >
                  Hi-res lossless
                </RadioItem>
                <RadioItem value="lossless" description="FLAC / ALAC where available.">
                  Lossless (recommended)
                </RadioItem>
                <RadioItem value="hifi" description="320kbps Opus / AAC. Saves data.">
                  High
                </RadioItem>
              </RadioGroup>
            </Field>
            <Field
              label="ReplayGain"
              caption="Levels match across albums and tracks so loud songs don't punch you."
            >
              <Switch defaultChecked aria-label="ReplayGain" />
            </Field>
            <Field label="Crossfade" caption="Seconds of overlap between tracks.">
              <Slider defaultValue={[4]} max={12} step={0.5} aria-label="Crossfade seconds" />
            </Field>
            <Field label="Output volume" caption="Software output gain.">
              <Slider value={vol} onValueChange={setVol} aria-label="Volume" />
            </Field>
          </Section>

          <Section title="The DJ" caption="Voice, persona, model">
            <Field label="DJ voice" caption="What the DJ sounds like between tracks.">
              <Select defaultValue="kaytranada" aria-label="DJ voice">
                <SelectItem value="kaytranada">Kaytranada cadence</SelectItem>
                <SelectItem value="worldwide">Worldwide-FM</SelectItem>
                <SelectItem value="shipping">BBC shipping-forecast</SelectItem>
              </Select>
            </Field>
            <Field label="Model" caption="Owl Alpha is free; Sonnet 4.6 is sharper but costs $.">
              <Select defaultValue="sonnet" aria-label="DJ model">
                <SelectItem value="owl">Owl Alpha (free)</SelectItem>
                <SelectItem value="haiku">Claude Haiku 4.5</SelectItem>
                <SelectItem value="sonnet">Claude Sonnet 4.6 (recommended)</SelectItem>
              </Select>
            </Field>
            <Field label="Talk frequency" caption="How often the DJ speaks between tracks.">
              <Slider defaultValue={[2]} max={5} step={1} aria-label="Talk frequency" />
            </Field>
          </Section>

          <Section title="Accessibility" caption="Reading, motion, contrast">
            <Field label="Body font" caption="Atkinson Hyperlegible is designed for dyslexia.">
              <RadioGroup defaultValue="default">
                <RadioItem value="default">Söhne (default)</RadioItem>
                <RadioItem value="hyperlegible">Atkinson Hyperlegible</RadioItem>
              </RadioGroup>
            </Field>
            <Field
              label="Reduced motion"
              caption="The signature poster peel becomes an opacity crossfade. The idle field slows by half."
            >
              <Switch aria-label="Reduced motion" />
            </Field>
            <Field label="High contrast" caption="Pushes role tokens to maximum AA.">
              <Switch aria-label="High contrast" />
            </Field>
          </Section>

          <Section title="Account" caption="You're signed in as sasha@halftone.fm">
            <Field label="Display name">
              <Input defaultValue="Sasha" />
            </Field>
            <Field
              label="Personal-data export"
              caption="Get every track, listen, prompt, and DJ session as a downloadable ZIP."
            >
              <Button variant="secondary">Request export</Button>
            </Field>
            <Field
              label="Delete account"
              caption="Removes everything. We will miss the music you played."
            >
              <Button variant="destructive">Delete account</Button>
            </Field>
          </Section>
        </Container>
      </AppShell>
    );
  },
};

function Section({
  title,
  caption,
  children,
}: { title: string; caption?: string; children: React.ReactNode }) {
  return (
    <section style={{ padding: 'var(--ht-space-12) 0', borderTop: '1px solid var(--ht-rule)' }}>
      <Stack direction="row" align="baseline" justify="between" style={{ marginBottom: 24 }}>
        <h2
          style={{ font: '600 20px/1.2 var(--ht-font-body)', margin: 0, color: 'var(--ht-text)' }}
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
      <Card variant="outline" padding={6}>
        <Stack gap={6}>{children}</Stack>
      </Card>
    </section>
  );
}

function Field({
  label,
  caption,
  children,
}: { label: string; caption?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gap: 24,
        alignItems: 'start',
      }}
    >
      <div>
        <div style={{ font: '500 17px/1.3 var(--ht-font-body)', color: 'var(--ht-text)' }}>
          {label}
        </div>
        {caption && (
          <div
            style={{
              marginTop: 4,
              font: '450 14px/1.45 var(--ht-font-body)',
              color: 'var(--ht-text-muted)',
              maxWidth: '52ch',
            }}
          >
            {caption}
          </div>
        )}
      </div>
      <div style={{ minWidth: 240 }}>{children}</div>
    </div>
  );
}
