import { createFileRoute } from '@tanstack/react-router';
import { DocPage } from '~/components/doc-page';
import { docHead, loadDocPage } from '~/site/doc-route';

/** Every page under a plugin: /<plugin>/<path> from content/<plugin>/<path>.md. */
export const Route = createFileRoute('/$plugin/$')({
  loader: ({ params }) => loadDocPage(params.plugin, params._splat ?? ''),
  head: ({ loaderData }) => docHead(loaderData),
  component: Page,
});

function Page() {
  const { page, body } = Route.useLoaderData();
  return <DocPage page={page} body={body} />;
}
