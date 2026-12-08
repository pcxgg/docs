/**
 * Content at run time: the manifest (frontmatter and sidebars, in every page's bundle) and each
 * page's compiled body (its own chunk, loaded when the page is).
 */
import manifest from 'virtual:pcx/manifest';
import type { PageBody, PageMeta } from './types';

const bodies = import.meta.glob<PageBody>('/content/**/*.md', { import: 'default' });

export { manifest };

export function findPage(path: string): PageMeta | undefined {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return manifest.pages.find((p) => p.path === clean);
}

export async function loadBody(page: PageMeta): Promise<PageBody> {
  const load = bodies[`/content/${page.file}`];
  if (!load) throw new Error(`No compiled body for content/${page.file}`);
  return load();
}

/** Previous and next in the plugin's reading order. */
export function neighbours(page: PageMeta): { previous?: PageMeta; next?: PageMeta } {
  const flat = manifest.nav[page.plugin]?.flat ?? [];
  const i = flat.findIndex((p) => p.path === page.path);
  return { previous: i > 0 ? flat[i - 1] : undefined, next: i >= 0 ? flat[i + 1] : undefined };
}
