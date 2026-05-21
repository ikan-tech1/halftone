import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: { name: '@storybook/react-vite', options: {} },
  stories: ['../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  typescript: {
    reactDocgen: false,
  },
  // Serve brand font OTFs from `/fonts/` so the `url()` declarations in
  // `src/styles/fonts.css` resolve identically here and in apps/web.
  // Mounted at /fonts so the @font-face url() paths (/fonts/...) work in
  // both Storybook (`/`) and apps/web (`/`) without env-specific paths.
  staticDirs: [{ from: '../src/styles/fonts', to: '/fonts' }],
  viteFinal: async (cfg) => {
    const { default: tailwindcss } = await import('@tailwindcss/vite');
    cfg.plugins = cfg.plugins ?? [];
    cfg.plugins.push(tailwindcss());
    // Same React-dedup fix as apps/web — prevents the hook-resolution crash
    // when consuming components that depend on zustand or other shared deps.
    cfg.resolve = cfg.resolve ?? {};
    cfg.resolve.dedupe = Array.from(
      new Set([
        ...(cfg.resolve.dedupe ?? []),
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
      ]),
    );
    return cfg;
  },
};

export default config;
