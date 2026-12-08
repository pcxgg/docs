import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { readPages } from './build/content.ts';
import { pcxContent } from './build/vite-plugin.ts';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  server: { port: 3410 },
  plugins: [
    pcxContent(),
    cloudflare({ viteEnvironment: { name: 'ssr' }, inspectorPort: false }),
    tailwindcss(),
    tanstackStart({
      // Every page is rendered to HTML at build time and served as a static asset. The crawl
      // starts at the home page and the plugin index pages and follows every internal link.
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoSubfolderIndex: false,
        failOnError: true,
      },
      // Every content page too, so a page no other page links to is still prerendered.
      pages: [{ path: '/404' }, ...readPages().map((p) => ({ path: p.meta.path }))],
      sitemap: { enabled: false },
    }),
    viteReact(),
  ],
});
