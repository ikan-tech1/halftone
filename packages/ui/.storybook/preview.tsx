import type { Decorator, Preview } from '@storybook/react';
import './tailwind.css';

const canvasGlobalType = {
  description: 'Halftone canvas mode',
  defaultValue: 'newsprint',
  toolbar: {
    title: 'Canvas',
    icon: 'paintbrush',
    items: [
      { value: 'newsprint', title: 'Newsprint (paper)' },
      { value: 'press-black', title: 'Press Black (night)' },
      { value: 'bruise', title: 'Bruise (late-night)' },
    ],
    dynamicTitle: true,
  },
};

const motionGlobalType = {
  description: 'Motion preference',
  defaultValue: 'auto',
  toolbar: {
    title: 'Motion',
    icon: 'play',
    items: [
      { value: 'auto', title: 'Auto (follow OS)' },
      { value: 'full', title: 'Full motion' },
      { value: 'reduced', title: 'Reduced motion' },
    ],
  },
};

const fontGlobalType = {
  description: 'Body font',
  defaultValue: 'default',
  toolbar: {
    title: 'Font',
    icon: 'type',
    items: [
      { value: 'default', title: 'Söhne (default)' },
      { value: 'hyperlegible', title: 'Atkinson Hyperlegible (dyslexia)' },
    ],
  },
};

const decorator: Decorator = (Story, ctx) => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const canvas = ctx.globals.canvas ?? 'newsprint';
    if (canvas === 'newsprint') root.removeAttribute('data-canvas');
    else root.setAttribute('data-canvas', canvas);

    const motion = ctx.globals.motion ?? 'auto';
    if (motion === 'auto') root.removeAttribute('data-motion');
    else root.setAttribute('data-motion', motion);

    const font = ctx.globals.font ?? 'default';
    if (font === 'default') root.removeAttribute('data-font');
    else root.setAttribute('data-font', font);
  }
  return (
    <div
      className="ht-grain"
      style={{
        minHeight: '100vh',
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        fontFamily: 'var(--ht-font-body)',
        padding: 'var(--ht-space-6)',
      }}
    >
      <Story />
    </div>
  );
};

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    a11y: {
      element: '#storybook-root',
      manual: false,
    },
    docs: { toc: true },
  },
  globalTypes: {
    canvas: canvasGlobalType,
    motion: motionGlobalType,
    font: fontGlobalType,
  },
  decorators: [decorator],
};

export default preview;
