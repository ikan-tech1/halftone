import type { Meta, StoryObj } from '@storybook/react';
import { HalftoneMark, LosslessBadge } from '../../src/brand/HalftoneMark.tsx';

const meta: Meta = { title: 'Foundations/Brand' };
export default meta;

export const Wordmark: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <HalftoneMark variant="wordmark" size={32} />
      <HalftoneMark variant="wordmark" size={64} />
      <HalftoneMark variant="wordmark" size={120} />
    </div>
  ),
};

export const Glyph: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <HalftoneMark variant="glyph" size={48} />
      <HalftoneMark variant="glyph" size={96} />
      <HalftoneMark variant="glyph" size={160} />
    </div>
  ),
};

export const Lockup: StoryObj = {
  render: () => (
    <HalftoneMark variant="lockup" size={48} />
  ),
};

export const AppIcon: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <HalftoneMark variant="app-icon" size={64} />
      <HalftoneMark variant="app-icon" size={128} accent="var(--ht-bruise)" />
      <HalftoneMark variant="app-icon" size={192} accent="var(--ht-acid-lime)" />
    </div>
  ),
};

export const LosslessBadges: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <LosslessBadge quality="hi-res" />
        <span style={{ font: '450 17px var(--ht-font-body)' }}>Hi-res lossless</span>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <LosslessBadge quality="lossless" />
        <span style={{ font: '450 17px var(--ht-font-body)' }}>Lossless (FLAC / ALAC)</span>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <LosslessBadge quality="lossy" />
        <span style={{ font: '450 17px var(--ht-font-body)' }}>Lossy</span>
      </div>
    </div>
  ),
};
