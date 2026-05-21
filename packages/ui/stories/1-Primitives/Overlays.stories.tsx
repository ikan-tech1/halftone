import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '../../src/primitives/Button.tsx';
import {
  CommandGroupHeader,
  CommandItem,
  CommandPalette,
} from '../../src/primitives/CommandPalette.tsx';
import { Modal } from '../../src/primitives/Modal.tsx';
import { Popover } from '../../src/primitives/Popover.tsx';
import { Sheet } from '../../src/primitives/Sheet.tsx';
import { Toast, ToastProvider, ToastViewport } from '../../src/primitives/Toast.tsx';
import { Tooltip } from '../../src/primitives/Tooltip.tsx';

const meta: Meta = { title: 'Primitives/Overlays' };
export default meta;

export const ModalStory: StoryObj = {
  name: 'Modal',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal
          open={open}
          onOpenChange={setOpen}
          title="Remove this playlist?"
          description="It will be gone for everyone you've shared it with."
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Keep it
              </Button>
              <Button variant="destructive" onClick={() => setOpen(false)}>
                Remove
              </Button>
            </>
          }
        >
          <p>This action can't be undone.</p>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement.ownerDocument.body);
    await userEvent.click(await c.findByRole('button', { name: /open modal/i }));
    await expect(await c.findByRole('dialog')).toBeInTheDocument();
  },
};

export const SheetStory: StoryObj = {
  name: 'Sheet',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open queue</Button>
        <Sheet open={open} onOpenChange={setOpen} title="Up next" side="right" size={420}>
          <ol
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: 0,
              listStyle: 'none',
            }}
          >
            <li>Heaven or Las Vegas — Cocteau Twins</li>
            <li>Crystalline — Björk</li>
            <li>Cellophane — FKA Twigs</li>
            <li>Sunfish — Nala Sinephro</li>
          </ol>
        </Sheet>
      </>
    );
  },
};

export const TooltipStory: StoryObj = {
  name: 'Tooltip',
  render: () => (
    <Tooltip content="124 BPM · F# minor · 1990">
      <Button variant="ghost">Hover me</Button>
    </Tooltip>
  ),
};

export const PopoverStory: StoryObj = {
  name: 'Popover',
  render: () => (
    <Popover trigger={<Button variant="ghost">Why am I hearing this?</Button>} width={360}>
      <h4 style={{ font: 'italic 400 24px/1.15 var(--ht-font-display)', margin: 0 }}>
        Because you've played Nala Sinephro twice this week.
      </h4>
      <p
        style={{
          marginTop: 12,
          font: '450 14px/1.5 var(--ht-font-body)',
          color: 'var(--ht-text-muted)',
        }}
      >
        This sits next to her records on the same shelf — same cluster, +18° on the chrome rotation.
      </p>
    </Popover>
  ),
};

export const ToastStory: StoryObj = {
  name: 'Toast',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <ToastProvider swipeDirection="right">
        <Button onClick={() => setOpen((o) => !o)}>Show toast</Button>
        <Toast
          open={open}
          onOpenChange={setOpen}
          title="Saved to your library."
          description="You can change this in Settings → Library."
          tone="success"
        />
        <ToastViewport />
      </ToastProvider>
    );
  },
};

export const CommandPaletteStory: StoryObj = {
  name: 'CommandPalette',
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Cmd-K</Button>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          placeholder="Search or ask."
          hint='TRY: "ambient for rain" · "play me something like this but faster"'
        >
          <CommandGroupHeader>Tracks</CommandGroupHeader>
          <CommandItem
            label="Heaven or Las Vegas"
            caption="Cocteau Twins · 4AD · 1990"
            shortcut="↵"
          />
          <CommandItem label="Cellophane" caption="FKA Twigs · YOUNG · 2019" />
          <CommandGroupHeader>Ask the DJ</CommandGroupHeader>
          <CommandItem
            label='"Play me something like this but slower"'
            caption="Streams from Sonnet 4.6 — sub-second"
          />
        </CommandPalette>
      </>
    );
  },
};
