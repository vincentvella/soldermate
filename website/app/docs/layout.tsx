import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';

import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';

export default ({ children }: { children: ReactNode }) => <DocsLayout tree={source.getPageTree()} {...baseOptions()}>{children}</DocsLayout>;
