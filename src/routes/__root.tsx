import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { NotFound } from '~/components/not-found';
import { themeScript } from '~/evergreen/components/evergreen/mode-script';
import { SITE } from '~/site/plugins';
import appCss from '../styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: SITE.name },
      {
        name: 'description',
        content: 'Documentation for the PCX Minecraft server plugins.',
      },
      { name: 'theme-color', content: '#0f1115' },
      { property: 'og:site_name', content: SITE.name },
      { property: 'og:image', content: `${SITE.url}/pcx-icon.png` },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'alternate icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/pcx-icon.png', type: 'image/png', sizes: '512x512' },
      { rel: 'apple-touch-icon', href: '/pcx-icon.png' },
      { rel: 'sitemap', href: '/sitemap.xml', type: 'application/xml' },
      { rel: 'stylesheet', href: appCss },
    ],
    // The visitor's light or dark choice, applied before the first paint. Dark is the default.
    scripts: [{ children: themeScript({ productKey: null }) }],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-product="pcx" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
