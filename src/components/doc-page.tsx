/**
 * One documentation page: contents sidebar, breadcrumbs, title and lede, the body, "Edit this
 * page", the last-updated date, previous and next, and on-this-page from the page's headings.
 */
import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { OnThisPage } from '~/evergreen/components/evergreen/layouts/on-this-page';
import {
  Article,
  ArticleLede,
  ArticlePager,
} from '~/evergreen/components/evergreen/layouts/reading';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '~/evergreen/components/ui/breadcrumb';
import { manifest, neighbours } from '~/site/content';
import { bannerUrl, pluginById, SITE } from '~/site/plugins';
import type { Heading, PageBody, PageMeta } from '~/site/types';
import { DocBody } from './doc-body';
import { SiteShell } from './site-shell';

/** The heading nearest the top of the window, for on-this-page. */
function useCurrentHeading(headings: Heading[]): string | undefined {
  const [current, setCurrent] = useState<string | undefined>(headings[0]?.id);
  useEffect(() => {
    setCurrent(headings[0]?.id);
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const first = els.find((el) => visible.has(el.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: '-72px 0px -60% 0px' },
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);
  return current;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    // The commit's own calendar date, whatever the reader's or the build machine's time zone.
    new Date(`${iso.slice(0, 10)}T00:00:00Z`),
  );
}

export function DocPage({ page, body }: { page: PageMeta; body: PageBody }) {
  const plugin = pluginById(page.plugin);
  const nav = manifest.nav[page.plugin];
  const group = nav?.groups.find((g) => g.key === page.group);
  const isLanding = page.path === `/${page.plugin}`;
  const { previous, next } = neighbours(page);
  const current = useCurrentHeading(body.headings);
  const contents = nav?.groups.map((g) => ({
    title: g.title,
    items: g.pages.map((p) => ({ label: p.label, href: p.path, current: p.path === page.path })),
  }));
  const toc = body.headings.filter((h) => h.depth === 2);

  return (
    <SiteShell
      plugin={plugin}
      contents={contents}
      section={plugin ? `${plugin.name}: ${page.label}` : page.label}
      onThisPage={
        toc.length > 1 ? (
          <OnThisPage items={toc.map((h) => ({ id: h.id, title: h.title }))} current={current} />
        ) : undefined
      }
    >
      <Article>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" activeOptions={{ exact: true }}>
                  Docs
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {plugin && !isLanding ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      to="/$plugin"
                      params={{ plugin: plugin.id }}
                      activeOptions={{ exact: true }}
                    >
                      {plugin.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            ) : null}
            {group && group.key !== '' ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>{group.title}</BreadcrumbItem>
              </>
            ) : null}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{page.label}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {isLanding && plugin ? (
          <img
            src={bannerUrl(plugin.id)}
            alt={`${plugin.name} banner`}
            width={1200}
            height={400}
            className="h-auto w-full rounded-panel border border-line-subtle"
          />
        ) : null}
        <h1>{page.title}</h1>
        {page.description ? <ArticleLede>{page.description}</ArticleLede> : null}
        <div className="doc-body contents">
          <DocBody hast={body.hast} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-divider-subtle pt-4 text-sm text-fg-muted">
          <a
            href={`${SITE.docsRepo}/edit/main/content/${page.file}`}
            className="text-action-text no-underline state-hover:underline"
            rel="noopener noreferrer"
          >
            Edit this page on GitHub
          </a>
          {page.updated ? (
            <span>
              Last updated <time dateTime={page.updated}>{formatDate(page.updated)}</time>
            </span>
          ) : null}
        </div>
        <ArticlePager
          previous={previous ? { label: previous.label, href: previous.path } : undefined}
          next={next ? { label: next.label, href: next.path } : undefined}
        />
      </Article>
    </SiteShell>
  );
}
