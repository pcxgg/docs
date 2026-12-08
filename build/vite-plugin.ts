/**
 * The content pipeline as a Vite plugin:
 * - `virtual:pcx/manifest`: every page's frontmatter and the sidebar of each plugin (small, eager);
 * - `content/**\/*.md` imports: the page compiled to HAST at build time (one chunk per page);
 * - `/search-index.json` and `/sitemap.xml`: emitted into the client build, served in dev.
 */
import { relative } from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import { SITE } from '../src/site/plugins.ts';
import type { PageBody } from '../src/site/types.ts';
import { buildManifest, buildSearchIndex, CONTENT, readPages, sitePaths } from './content.ts';
import { compileMarkdown } from './markdown.ts';

const MANIFEST_ID = 'virtual:pcx/manifest';
const RESOLVED_MANIFEST_ID = `\0${MANIFEST_ID}`;

function manifestModule(): string {
  const pages = readPages();
  const manifest = buildManifest(pages.map((p) => p.meta));
  for (const page of pages) {
    for (const problem of page.problems) console.warn(`content/${page.meta.file}: ${problem}`);
  }
  for (const problem of manifest.problems) console.warn(`content/${problem}`);
  return `export default ${JSON.stringify({ pages: manifest.pages, nav: manifest.nav })};`;
}

function searchIndexJson(): string {
  return JSON.stringify(buildSearchIndex(readPages()));
}

function sitemapXml(): string {
  const pages = readPages().map((p) => p.meta);
  const urls = sitePaths(pages)
    .map((path) => {
      const page = pages.find((p) => p.path === path);
      const lastmod = page?.updated ? `<lastmod>${page.updated.slice(0, 10)}</lastmod>` : '';
      return `  <url><loc>${SITE.url}${path === '/' ? '/' : path}</loc>${lastmod}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function pcxContent(): Plugin {
  let server: ViteDevServer | undefined;
  return {
    name: 'pcx-content',
    enforce: 'pre',
    resolveId(id) {
      if (id === MANIFEST_ID) return RESOLVED_MANIFEST_ID;
      return undefined;
    },
    load(id) {
      if (id === RESOLVED_MANIFEST_ID) return manifestModule();
      const [path = ''] = id.split('?');
      if (path.endsWith('.md') && path.startsWith(CONTENT)) {
        this.addWatchFile(path);
        return undefined;
      }
      return undefined;
    },
    transform(code, id) {
      const [path = ''] = id.split('?');
      if (!path.endsWith('.md') || !path.startsWith(CONTENT) || id.includes('?raw'))
        return undefined;
      const file = relative(CONTENT, path).split('\\').join('/');
      const body = code.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
      const compiled = compileMarkdown(body, file);
      for (const problem of compiled.problems) console.warn(`content/${file}: ${problem}`);
      const out: PageBody = { hast: compiled.hast, headings: compiled.headings };
      return { code: `export default ${JSON.stringify(out)};`, map: null };
    },
    configureServer(dev) {
      server = dev;
      dev.watcher.add(CONTENT);
      const refresh = (file: string) => {
        if (!file.startsWith(CONTENT) || !server) return;
        for (const env of Object.values(server.environments)) {
          const mod = env.moduleGraph.getModuleById(RESOLVED_MANIFEST_ID);
          if (mod) env.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };
      dev.watcher.on('add', refresh);
      dev.watcher.on('unlink', refresh);
      dev.watcher.on('change', (file) => {
        if (file.endsWith('_meta.yml') || file.endsWith('.md')) refresh(file);
      });
      dev.middlewares.use((req, res, next) => {
        if (req.url === '/search-index.json') {
          res.setHeader('content-type', 'application/json');
          res.end(searchIndexJson());
          return;
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('content-type', 'application/xml');
          res.end(sitemapXml());
          return;
        }
        next();
      });
    },
    generateBundle() {
      if (this.environment.name !== 'client') return;
      this.emitFile({ type: 'asset', fileName: 'search-index.json', source: searchIndexJson() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() });
    },
  };
}
