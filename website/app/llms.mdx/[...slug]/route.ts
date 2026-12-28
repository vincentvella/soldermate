import { notFound } from 'next/navigation';

import { pageMarkdownUrl } from '@/lib/shared';
import { docsLlms, source } from '@/lib/source';

export const dynamic = 'force-static';

const pages = () => source.getPages().map((page) => ({ page, slug: pageMarkdownUrl(page.slugs).segments }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const path = (await params).slug.join('/');
  const found = pages().find(({ slug }) => slug.join('/') === path);
  if (!found) notFound();
  return new Response(await docsLlms.page(found.page), { headers: { 'Content-Type': 'text/markdown' } });
}

export const generateStaticParams = () => pages().map(({ slug }) => ({ slug }));
