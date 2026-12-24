import type { Preview } from '@storybook/react-vite';
import { useEffect } from 'react';

import './preview.css';

export default {
  tags: ['autodocs'],
  argTypes: { theme: { table: { disable: true } } }, // the toolbar sets it
  parameters: { layout: 'centered' },
  globalTypes: {
    scheme: {
      description: 'Color scheme',
      toolbar: { title: 'Theme', icon: 'contrast', dynamicTitle: true, items: [{ value: 'light dark', title: 'System' }, { value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }] },
    },
  },
  initialGlobals: { scheme: 'light dark' },
  decorators: [
    (Story, { globals }) => {
      useEffect(() => void (document.documentElement.style.colorScheme = globals.scheme), [globals.scheme]);
      return <Story />;
    },
  ],
} satisfies Preview;
