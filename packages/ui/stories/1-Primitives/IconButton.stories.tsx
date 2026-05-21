import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { IconButton } from '../../src/primitives/IconButton.tsx';

const Heart = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
    <path
      d="M8 14s-5-3.2-5-7a3 3 0 0 1 5-2.3A3 3 0 0 1 13 7c0 3.8-5 7-5 7Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </svg>
);

const meta: Meta<typeof IconButton> = {
  title: 'Primitives/IconButton',
  component: IconButton,
  args: { onClick: fn() },
};
export default meta;

type S = StoryObj<typeof IconButton>;

export const Ghost: S = { args: { label: 'Like', children: <Heart /> } };
export const Solid: S = { args: { label: 'Like', variant: 'solid', children: <Heart /> } };
export const Accent: S = { args: { label: 'Play', variant: 'accent', children: <Heart /> } };

export const Interaction: S = {
  args: { label: 'Like', children: <Heart /> },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const btn = await c.findByRole('button', { name: /like/i });
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalled();
  },
};
