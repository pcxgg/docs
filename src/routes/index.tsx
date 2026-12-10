import { createFileRoute, Link } from '@tanstack/react-router';
import type { CSSProperties } from 'react';
import { SiteShell } from '~/components/site-shell';
import { Article, ArticleLede } from '~/evergreen/components/evergreen/layouts/reading';
import { Badge } from '~/evergreen/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '~/evergreen/components/ui/card';
import { bannerUrl, downloadUrl, PLUGINS, SITE } from '~/site/plugins';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: SITE.name },
      {
        name: 'description',
        content:
          'Guides and reference for xInventories, PackMerger, HardcoreBan, xHomes and xLifesteal.',
      },
    ],
    links: [{ rel: 'canonical', href: `${SITE.url}/` }],
  }),
  component: Home,
});

function Home() {
  return (
    <SiteShell>
      <Article>
        <h1>PCX plugin docs</h1>
        <ArticleLede>
          PCX makes Minecraft server plugins for Spigot, Paper and Folia. This is where each one is
          documented: installing it, its commands and permissions, every config option and how each
          feature works.
        </ArticleLede>
        <ul className="m-0! grid list-none! gap-4 p-0! sm:grid-cols-2">
          {PLUGINS.map((p) => (
            <li key={p.id} className="min-w-0">
              <Card
                className="h-full gap-0 p-0"
                style={{ '--pcx-section': p.accent } as CSSProperties}
              >
                <img
                  src={bannerUrl(p.id)}
                  alt=""
                  width={1200}
                  height={400}
                  loading="lazy"
                  className="block aspect-[3/1] h-auto w-full rounded-t-[calc(var(--eg-radius-panel)-1px)] border-b border-line-subtle object-cover"
                />
                <div className="flex flex-1 flex-col gap-3 px-[18px] pb-[18px]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <span className="section-marker" aria-hidden="true" />
                      {p.name}
                      {!p.released ? <Badge variant="info">Coming soon</Badge> : null}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid flex-1 content-start gap-2 text-base">
                    <p className="m-0 text-fg-secondary">{p.tagline}</p>
                    {p.platforms ? (
                      <p className="m-0 text-sm text-fg-muted">{p.platforms}</p>
                    ) : null}
                  </CardContent>
                  <CardFooter className="gap-x-4">
                    <Link
                      to="/$plugin"
                      params={{ plugin: p.id }}
                      className="font-medium text-action-text no-underline state-hover:underline"
                      aria-label={`Read the ${p.name} docs`}
                    >
                      {p.released ? 'Read the docs' : 'What it will be'}
                    </Link>
                    {p.released && !p.premium ? (
                      <a
                        href={downloadUrl(p)}
                        className="font-medium text-action-text no-underline state-hover:underline"
                        aria-label={`Download ${p.name}`}
                      >
                        Download
                      </a>
                    ) : null}
                  </CardFooter>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <h2>Elsewhere</h2>
        <ul>
          <li>
            <a href={SITE.status} className="text-action-text">
              Service status
            </a>
            : whether PCX services are up.
          </li>
          <li>
            <a href={SITE.github} className="text-action-text">
              PCX on GitHub
            </a>
            : source, releases and issue trackers.
          </li>
          <li>
            <a href={SITE.donate} className="text-action-text">
              Donate
            </a>{' '}
            to support the plugins.
          </li>
        </ul>
      </Article>
    </SiteShell>
  );
}
