import { fileURLToPath } from 'node:url';

import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const config = {
  output: 'export', // plain files, with the Storybook beside them; vercel.json at the root serves both
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // The library is imported from ../dist, so the docs always draw with the code beside them.
  turbopack: { root: fileURLToPath(new URL('..', import.meta.url)) },
};

export default createMDX()(config);
