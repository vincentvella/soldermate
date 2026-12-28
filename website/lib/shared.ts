export const appName = 'soldermate';
export const siteUrl = 'https://soldermate.vercel.app';
export const repoUrl = 'https://github.com/vincentvella/soldermate';
export const storybookUrl = '/storybook/';

export const sourceUrl = (path: string) => `${repoUrl}/blob/main/website/content/docs/${path}`;

/** Where a page is served as markdown, and the segments its route is built from. */
export function pageMarkdownUrl(slugs: string[]) {
  const segments = [...(slugs.length ? slugs : ['index']).slice(0, -1), `${slugs.at(-1) ?? 'index'}.md`];
  return { segments, url: `/llms.mdx/${segments.join('/')}` };
}
