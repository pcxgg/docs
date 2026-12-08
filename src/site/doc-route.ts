import { notFound } from '@tanstack/react-router';
import { findPage, loadBody } from './content';
import { pluginById, SITE } from './plugins';
import type { PageMeta } from './types';

/** Loads the page at /<plugin>/<rest> from content/<plugin>/<rest>.md (or <rest>/index.md). */
export async function loadDocPage(plugin: string, rest: string) {
  const page = findPage(`/${plugin}${rest ? `/${rest}` : ''}`);
  if (!page) throw notFound();
  return { page, body: await loadBody(page) };
}

export function docHead(data: { page: PageMeta } | undefined) {
  if (!data) return {};
  const plugin = pluginById(data.page.plugin);
  const title =
    plugin && data.page.path !== `/${plugin.id}`
      ? `${data.page.title} · ${plugin.name}`
      : data.page.title;
  return {
    meta: [
      { title: `${title} · ${SITE.name}` },
      { name: 'description', content: data.page.description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: data.page.description },
    ],
    links: [{ rel: 'canonical', href: `${SITE.url}${data.page.path}` }],
  };
}
