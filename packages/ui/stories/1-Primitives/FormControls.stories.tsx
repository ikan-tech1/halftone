import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Checkbox } from '../../src/primitives/Checkbox.tsx';
import { Input } from '../../src/primitives/Input.tsx';
import { RadioGroup, RadioItem } from '../../src/primitives/RadioGroup.tsx';
import { Select, SelectItem } from '../../src/primitives/Select.tsx';
import { Slider } from '../../src/primitives/Slider.tsx';
import { Switch } from '../../src/primitives/Switch.tsx';
import { Textarea } from '../../src/primitives/Textarea.tsx';
import { Toggle } from '../../src/primitives/Toggle.tsx';

const meta: Meta = { title: 'Primitives/Form controls' };
export default meta;

export const TextInputs: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>
      <Input placeholder="Search or ask." />
      <Input placeholder="Disabled" disabled />
      <Input placeholder="Invalid" invalid />
      <Textarea placeholder="Tell us a record you've worn out. We'll start there." rows={4} />
    </div>
  ),
};

export const SwitchAndToggle: StoryObj = {
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Switch checked={on} onCheckedChange={setOn} aria-label="ReplayGain" />
          <label style={{ fontFamily: 'var(--ht-font-body)' }}>ReplayGain on</label>
        </div>
        <Toggle label="Vocal kill">Vocal kill</Toggle>
      </div>
    );
  },
};

export const Radios: StoryObj = {
  render: () => (
    <RadioGroup defaultValue="lossless">
      <RadioItem value="hi-res" description="FLAC / ALAC, 24-bit / 96kHz where available.">
        Hi-res lossless
      </RadioItem>
      <RadioItem value="lossless" description="Always FLAC / ALAC where available.">
        Lossless
      </RadioItem>
      <RadioItem value="hifi" description="320 kbps Opus or AAC.">
        High quality (Wi-Fi only)
      </RadioItem>
    </RadioGroup>
  ),
};

export const Checkboxes: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Checkbox defaultChecked description="Show me concerts near my home location.">
        Concerts near you
      </Checkbox>
      <Checkbox description="Pre-show: setlist + warm-up. Post-show: recap.">
        Pre/post-show playlists
      </Checkbox>
    </div>
  ),
};

export const Selects: StoryObj = {
  render: () => (
    <Select defaultValue="kaytranada" aria-label="DJ voice">
      <SelectItem value="kaytranada">Kaytranada cadence</SelectItem>
      <SelectItem value="worldwide">Worldwide-FM</SelectItem>
      <SelectItem value="shipping">BBC shipping-forecast</SelectItem>
    </Select>
  ),
};

export const Sliders: StoryObj = {
  render: () => {
    const [val, setVal] = useState([42]);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 480 }}>
        <Slider value={val} onValueChange={setVal} aria-label="Volume" />
        <Slider defaultValue={[20]} useAccent size="seek" aria-label="Seek" />
      </div>
    );
  },
};

export const InputInteraction: StoryObj = {
  render: () => <Input placeholder="Type here" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = await c.findByPlaceholderText('Type here');
    await userEvent.type(input, 'cocteau twins');
    await expect(input).toHaveValue('cocteau twins');
  },
};
