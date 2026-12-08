import { Link } from '@tanstack/react-router';
import { Article, ArticleLede } from '~/evergreen/components/evergreen/layouts/reading';
import { PLUGINS } from '~/site/plugins';
import { SiteShell } from './site-shell';

export function NotFound() {
  return (
    <SiteShell>
      <Article>
        <h1>Page not found</h1>
        <ArticleLede>
          This page does not exist or has moved. Search the docs with the box above, or start from a
          plugin:
        </ArticleLede>
        <ul>
          {PLUGINS.map((p) => (
            <li key={p.id}>
              <Link to="/$plugin" params={{ plugin: p.id }} className="text-action-text">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </Article>
    </SiteShell>
  );
}
