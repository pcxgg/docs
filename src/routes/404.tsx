import { createFileRoute } from '@tanstack/react-router';
import { NotFound } from '~/components/not-found';

/** Prerendered as 404.html, so the static assets have a not-found page of their own. */
export const Route = createFileRoute('/404')({
  head: () => ({
    meta: [{ title: 'Page not found · PCX Docs' }, { name: 'robots', content: 'noindex' }],
  }),
  component: NotFound,
});
