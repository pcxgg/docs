/**
 * pnpm check:content: every file under content/ has valid frontmatter and compiles cleanly.
 *
 * - frontmatter: title and description (text), order (a number) and sidebar_label (text) only;
 * - every plugin folder has an index.md (its landing page), and no two files claim one path;
 * - the body: no h1 (the title comes from frontmatter), known code-fence languages, only
 *   :::note, :::tip, :::caution and :::danger blocks;
 * - folders' _meta.yml files set only title and order.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildManifest, CONTENT, readPages } from '../build/content.ts';
import { compileMarkdown } from '../build/markdown.ts';
import { PLUGINS } from '../src/site/plugins.ts';

const problems: string[] = [];
const pages = readPages();
const seen = new Map<string, string>();
for (const page of pages) {
  const where = `content/${page.meta.file}`;
  for (const p of page.problems) problems.push(`${where}: ${p}`);
  for (const p of compileMarkdown(page.body, page.meta.file).problems)
    problems.push(`${where}: ${p}`);
  const other = seen.get(page.meta.path);
  if (other) problems.push(`${where}: same path as content/${other} (${page.meta.path})`);
  seen.set(page.meta.path, page.meta.file);
}
for (const plugin of PLUGINS) {
  if (!existsSync(join(CONTENT, plugin.id, 'index.md')))
    problems.push(`content/${plugin.id}/index.md is missing (every plugin needs a landing page)`);
}
problems.push(...buildManifest(pages.map((p) => p.meta)).problems.map((p) => `content/${p}`));

if (problems.length) {
  console.error(`check:content: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`check:content: ${pages.length} pages, frontmatter and Markdown valid`);
