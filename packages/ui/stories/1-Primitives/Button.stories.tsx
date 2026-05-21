import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../../src/primitives/Button.tsx';

const meta: Meta<typeof Button> = {
  title: 'Primitives/Button',
  component: Button,
  args: { onClick: fn() },
};
export default meta;

type S = StoryObj<typeof Button>;

export const Primary: S = { args: { children: 'Play' } };
export const Secondary: S = { args: { variant: 'secondary', children: 'Add to queue' } };
export const Ghost: S = { args: { variant: 'ghost', children: 'Why am I hearing this?' } };
export const Editorial: S = { args: { variant: 'editorial', children: 'More like this.' } };
export const Machine: S = { args: { variant: 'machine', children: 'ASK THE DJ' } };
export const Destructive: S = { args: { variant: 'destructive', children: 'Remove account' } };
export const Loading: S = { args: { children: 'Loading…', loading: true } };
export const Sizes: S = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const Interaction: S = {
  args: { children: 'Click me' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = await canvas.findByRole('button', { name: /click me/i });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  },
};
