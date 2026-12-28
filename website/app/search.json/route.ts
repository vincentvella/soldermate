import { createFromSource } from 'fumadocs-core/search/server';

import { source } from '@/lib/source';

export const dynamic = 'force-static';
/** The whole search index as one file: the site has no server to ask. */
export const { staticGET: GET } = createFromSource(source);
