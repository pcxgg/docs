import { createFileRoute } from '@tanstack/react-router';
import { SiteShell } from '~/components/site-shell';
import { Article, ArticleLede } from '~/evergreen/components/evergreen/layouts/reading';
import { SITE } from '~/site/plugins';

const KOVU = 'https://kovu.gg';

export const Route = createFileRoute('/more/kovu')({
  head: () => ({
    meta: [
      { title: `Kovu · ${SITE.name}` },
      {
        name: 'description',
        content: 'Kovu, a Discord bot and web dashboard for running communities.',
      },
    ],
    links: [{ rel: 'canonical', href: `${SITE.url}/more/kovu` }],
  }),
  component: Kovu,
});

function Kovu() {
  return (
    <SiteShell>
      <Article>
        <h1>Kovu</h1>
        <ArticleLede>Your server's calm, competent mod.</ArticleLede>
        <p>
          Kovu is a Discord bot and web dashboard for running communities, from the maker of the PCX
          plugins. It welcomes new members, catches spam, opens tickets when people need help and
          keeps a record of every action. You set it up from Discord or from the dashboard.
        </p>
        <p>
          Read more and add it to your Discord server at{' '}
          <a href={KOVU} className="text-action-text">
            kovu.gg
          </a>
          .
        </p>
      </Article>
    </SiteShell>
  );
}
