import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { BreathingPulse } from '../../src/motion/BreathingPulse.tsx';
import { HeroMorph } from '../../src/motion/HeroMorph.tsx';
import { PosterPeel } from '../../src/motion/PosterPeel.tsx';
import { StaggerList } from '../../src/motion/StaggerList.tsx';
import { Button } from '../../src/primitives/Button.tsx';

const meta: Meta = { title: 'Foundations/Motion' };
export default meta;

export const PosterPeelDemo: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
        <Button onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Peel open'}</Button>
        <PosterPeel
          open={open}
          style={{
            width: 480,
            padding: 32,
            background: 'var(--ht-bruise)',
            color: 'var(--ht-paper)',
            border: '1px solid var(--ht-bruise)',
          }}
        >
          <h3
            style={{
              font: 'italic 400 56px/0.95 var(--ht-font-display)',
              letterSpacing: '-0.025em',
              margin: 0,
            }}
          >
            Heaven or
            <br />
            Las Vegas.
          </h3>
          <p style={{ marginTop: 12, font: '450 17px/1.5 var(--ht-font-body)' }}>
            Cocteau Twins · 1990. The poster peels with the signature easing.
          </p>
        </PosterPeel>
      </div>
    );
  },
};

export const Stagger: StoryObj = {
  render: () => (
    <StaggerList timing="standard">
      {Array.from({ length: 6 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: demo
        <div
          key={i}
          style={{
            padding: 16,
            background: 'var(--ht-surface-lift)',
            border: '1px solid var(--ht-rule)',
            fontFamily: 'var(--ht-font-body)',
            color: 'var(--ht-text)',
          }}
        >
          Item {i + 1}
        </div>
      ))}
    </StaggerList>
  ),
};

export const Breathing: StoryObj = {
  render: () => (
    <BreathingPulse bpm={124} shape="tracking">
      <span style={{ font: 'italic 400 96px/1 var(--ht-font-display)', color: 'var(--ht-text)' }}>
        Be the Cowboy
      </span>
    </BreathingPulse>
  ),
};

export const HeroMorphDemo: StoryObj = {
  render: () => {
    const [big, setBig] = useState(false);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Button onClick={() => setBig((b) => !b)}>{big ? 'Shrink' : 'Morph'}</Button>
        <HeroMorph
          morphId="hero-demo"
          style={{
            width: big ? 480 : 160,
            height: big ? 480 : 160,
            background: 'var(--ht-acid-lime)',
          }}
        />
      </div>
    );
  },
};
