import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { siteUrl } from '@/lib/shared';
import './global.css';

const title = 'soldermate: electronic parts and build guides, drawn in React';
const description = 'React and React Native components that draw resistors, chips, boards and wiring to scale, and turn a circuit into a step-by-step build guide.';

export const metadata: Metadata = {
  title: { default: title, template: '%s | soldermate' },
  description,
  metadataBase: new URL(siteUrl),
  openGraph: { type: 'website', siteName: 'soldermate', title, description },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ options: { type: 'static', api: '/search.json' } }}>{children}</RootProvider>
      </body>
    </html>
  );
}
