import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton, ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getMDXComponents } from '@/components/mdx';
import { pageMarkdownUrl, sourceUrl } from '@/lib/shared';
import { source } from '@/lib/source';

type Props = { params: Promise<{ slug?: string[] }> };

async function find({ params }: Props) {
  return source.getPage((await params).slug) ?? notFound();
}

export default async function Page(props: Props) {
  const page = await find(props);
  const MDX = page.data.body;
  const markdownUrl = pageMarkdownUrl(page.slugs).url;
  return (
    <DocsPage toc={page.data.toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <div className="flex items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={sourceUrl(page.path)} />
      </div>
      <DocsBody><MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} /></DocsBody>
    </DocsPage>
  );
}

export const generateStaticParams = () => source.generateParams();

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description } = (await find(props)).data;
  return { title, description, openGraph: { title, description } };
}
