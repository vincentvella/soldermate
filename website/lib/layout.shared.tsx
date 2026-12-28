import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Part } from 'soldermate';

import { appName, repoUrl, storybookUrl } from './shared';

export const baseOptions = (): BaseLayoutProps => ({
  nav: { title: <><span aria-hidden className="inline-flex"><Part kind="led" color="red" scale={2.2} /></span>{appName}</> },
  links: [
    { text: 'Docs', url: '/docs', active: 'nested-url' },
    { text: 'Storybook', url: storybookUrl, external: true },
  ],
  githubUrl: repoUrl,
});
