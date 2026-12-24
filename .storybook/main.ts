import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/react-vite';

export default {
  framework: '@storybook/react-vite',
  stories: ['../stories/*.stories.tsx'],
  storySorts: [{ order: ['Parts', 'Modules', 'Devices', 'Boards', 'Guides'] }],
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
  // package.json points #svg at dist; draw from the source instead, so nothing needs building first.
  viteFinal: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...config.resolve?.alias, '#svg': fileURLToPath(new URL('../src/svg.ts', import.meta.url)) } } }),
} satisfies StorybookConfig;
