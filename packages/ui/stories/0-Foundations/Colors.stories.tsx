/**
 * Color foundations — the eight named house colors, the three canvases,
 * and the role-token contract.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { bruiseRoles, darkRoles, houseColors, roles } from '../../src/tokens/color.ts';

const meta: Meta = {
  title: 'Foundations/Colors',
};
export default meta;

function Swatch({ name, value, hex }: { name: string; value: string; hex?: string }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <span
        style={{
          display: 'inline-block',
          width: 56,
          height: 56,
          background: value,
          border: '1px solid var(--ht-rule)',
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ font: '500 16px/1.3 var(--ht-font-body)', color: 'var(--ht-text)' }}>
          {name}
        </span>
        <span
          style={{
            font: '400 11px/1.3 var(--ht-font-mono)',
            letterSpacing: '0.06em',
            color: 'var(--ht-text-muted)',
            textTransform: 'uppercase',
          }}
        >
          {hex ?? value}
        </span>
      </div>
    </div>
  );
}

export const HouseColors: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <h2 style={{ font: 'italic 400 48px/1.05 var(--ht-font-display)', letterSpacing: '-0.02em' }}>
        The eight house colors.
      </h2>
      <p
        style={{
          font: '450 17px/1.5 var(--ht-font-body)',
          color: 'var(--ht-text-muted)',
          maxWidth: '60ch',
        }}
      >
        Pure white and pure black are reserved for photographic content. The UI never uses them.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 20,
        }}
      >
        {Object.entries(houseColors).map(([name, hex]) => (
          <Swatch key={name} name={name} value={hex} />
        ))}
      </div>
    </div>
  ),
};

export const RoleTokens: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <h2 style={{ font: 'italic 400 48px/1.05 var(--ht-font-display)' }}>Role tokens.</h2>
      <p style={{ font: '450 17px/1.5 var(--ht-font-body)', color: 'var(--ht-text-muted)' }}>
        The Tailwind plugin rebinds these from the Vibrant palette when a track plays. Defaults here
        are the Newsprint canvas.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 20,
        }}
      >
        {Object.entries(roles).map(([name, hex]) => (
          <Swatch key={name} name={`--ht-${kebab(name)}`} value={hex} hex={hex as string} />
        ))}
      </div>
    </div>
  ),
};

export const PressBlackRoles: StoryObj = {
  render: () => (
    <div
      data-canvas="press-black"
      style={{ background: 'var(--ht-surface)', color: 'var(--ht-text)', padding: 32 }}
    >
      <h2 style={{ font: 'italic 400 48px/1.05 var(--ht-font-display)' }}>Press Black canvas.</h2>
      <p style={{ font: '450 17px/1.5 var(--ht-font-body)', color: 'var(--ht-text-muted)' }}>
        Nighttime / cinematic / visualizer.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 20,
          marginTop: 16,
        }}
      >
        {Object.entries(darkRoles).map(([name, hex]) => (
          <Swatch key={name} name={`--ht-${kebab(name)}`} value={hex} hex={hex} />
        ))}
      </div>
    </div>
  ),
};

export const BruiseRoles: StoryObj = {
  render: () => (
    <div
      data-canvas="bruise"
      style={{ background: 'var(--ht-surface)', color: 'var(--ht-text)', padding: 32 }}
    >
      <h2 style={{ font: 'italic 400 48px/1.05 var(--ht-font-display)' }}>Bruise canvas.</h2>
      <p style={{ font: '450 17px/1.5 var(--ht-font-body)', color: 'var(--ht-text-muted)' }}>
        Late-night listening. Set by time-of-day awareness.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 20,
          marginTop: 16,
        }}
      >
        {Object.entries(bruiseRoles).map(([name, hex]) => (
          <Swatch key={name} name={`--ht-${kebab(name)}`} value={hex} hex={hex} />
        ))}
      </div>
    </div>
  ),
};

function kebab(s: string): string {
  return s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}
