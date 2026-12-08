/**
 * Reads content/ at build time: frontmatter, sidebar structure, last-updated dates and the search
 * index. Used by the Vite plugin (build/vite-plugin.ts) and by scripts/check-content.ts.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { PLUGINS } from '../src/site/plugins.ts';
import type {
  Manifest,
  PageMeta,
  PluginNav,
  SearchEntry,
  SidebarGroup,
} from '../src/site/types.ts';
import { compileMarkdown, fileToPath } from './markdown.ts';

export const ROOT = resolve(import.meta.dirname, '..');
export const CONTENT = join(ROOT, 'content');

/** Frontmatter fields a page may set. */
export const FRONTMATTER_FIELDS = ['title', 'description', 'order', 'sidebar_label'] as const;
/** Fields a folder's _meta.yml may set. */
export const META_FIELDS = ['title', 'order'] as const;

export interface SourcePage {
  meta: PageMeta;
  body: string;
  problems: string[];
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

/** Splits `---\nyaml\n---\nbody`. */
export function splitFrontmatter(source: string): { data: unknown; body: string } | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!m) return null;
  return { data: parseYaml(m[1] ?? ''), body: m[2] ?? '' };
}

/** Last commit date per content file, from one `git log` (none outside git or in a shallow copy). */
function gitDates(): Map<string, string> {
  const dates = new Map<string, string>();
  try {
    const out = execFileSync('git', ['log', '--format=@%cI', '--name-only', '--', 'content'], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 1 << 28,
    }).toString();
    let current = '';
    for (const line of out.split('\n')) {
      if (line.startsWith('@')) current = line.slice(1);
      else if (line.trim() && !dates.has(line.trim())) dates.set(line.trim(), current);
    }
  } catch {
    // Not a git checkout: pages show no date.
  }
  return dates;
}

function titleCase(folder: string): string {
  const words = folder.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Every Markdown page under content/, with its problems (frontmatter, Markdown). */
export function readPages(): SourcePage[] {
  const dates = gitDates();
  const pages: SourcePage[] = [];
  for (const abs of walk(CONTENT).sort()) {
    if (!abs.endsWith('.md')) continue;
    const file = relative(CONTENT, abs).split('\\').join('/');
    const problems: string[] = [];
    const [plugin = '', ...rest] = file.split('/');
    if (!PLUGINS.some((p) => p.id === plugin)) problems.push(`"${plugin}" is not a plugin folder`);
    if (rest.length === 0) problems.push('pages live inside a plugin folder');
    const source = readFileSync(abs, 'utf8');
    const split = splitFrontmatter(source);
    const data = (split?.data ?? {}) as Record<string, unknown>;
    if (!split) problems.push('no frontmatter (start the file with --- and a title)');
    else if (typeof split.data !== 'object' || split.data === null)
      problems.push('frontmatter is not a YAML map');
    for (const key of Object.keys(data)) {
      if (!(FRONTMATTER_FIELDS as readonly string[]).includes(key))
        problems.push(
          `unknown frontmatter field "${key}" (allowed: ${FRONTMATTER_FIELDS.join(', ')})`,
        );
    }
    if (typeof data.title !== 'string' || !data.title.trim()) problems.push('title is missing');
    if (typeof data.description !== 'string' || !data.description.trim())
      problems.push('description is missing');
    if (
      data.order !== undefined &&
      (typeof data.order !== 'number' || !Number.isFinite(data.order))
    )
      problems.push('order must be a number');
    if (data.sidebar_label !== undefined && typeof data.sidebar_label !== 'string')
      problems.push('sidebar_label must be text');
    const title = typeof data.title === 'string' ? data.title.trim() : file;
    const dir = posix.dirname(rest.join('/'));
    const isIndex = /(^|\/)index\.md$/.test(file);
    // An index.md belongs to the group of the folder that holds it; the plugin's own index.md
    // is the overview, first in the root group.
    const group = dir === '.' ? '' : dir;
    pages.push({
      meta: {
        plugin,
        path: fileToPath(file),
        file,
        title,
        description: typeof data.description === 'string' ? data.description.trim() : '',
        order: typeof data.order === 'number' ? data.order : isIndex ? 0 : 100,
        label: typeof data.sidebar_label === 'string' ? data.sidebar_label.trim() : title,
        group,
        updated: dates.get(`content/${file}`) ?? null,
      },
      body: split?.body ?? source,
      problems,
    });
  }
  return pages;
}

interface FolderMeta {
  title?: string;
  order?: number;
  problems: string[];
}

function readFolderMeta(plugin: string, group: string): FolderMeta {
  const path = join(CONTENT, plugin, group, '_meta.yml');
  if (!existsSync(path)) return { problems: [] };
  const problems: string[] = [];
  const data = (parseYaml(readFileSync(path, 'utf8')) ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(data)) {
    if (!(META_FIELDS as readonly string[]).includes(key))
      problems.push(`${plugin}/${group ? `${group}/` : ''}_meta.yml: unknown field "${key}"`);
  }
  return {
    title: typeof data.title === 'string' ? data.title : undefined,
    order: typeof data.order === 'number' ? data.order : undefined,
    problems,
  };
}

export function buildManifest(pages: PageMeta[]): Manifest & { problems: string[] } {
  const problems: string[] = [];
  const nav: Record<string, PluginNav> = {};
  for (const plugin of PLUGINS) {
    const own = pages.filter((p) => p.plugin === plugin.id);
    const keys = [...new Set(own.map((p) => p.group))];
    const groups: SidebarGroup[] = keys.map((key) => {
      const meta = readFolderMeta(plugin.id, key);
      problems.push(...meta.problems);
      return {
        key,
        title: meta.title ?? (key === '' ? 'Guide' : titleCase(posix.basename(key))),
        order: meta.order ?? (key === '' ? 0 : 100),
        pages: own
          .filter((p) => p.group === key)
          .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
      };
    });
    groups.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    nav[plugin.id] = { plugin: plugin.id, groups, flat: groups.flatMap((g) => g.pages) };
  }
  return { pages, nav, problems };
}

/** The search index: one entry per page and one per h2 or h3. */
export function buildSearchIndex(pages: SourcePage[]): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const page of pages) {
    const compiled = compileMarkdown(page.body, page.meta.file);
    out.push({
      href: page.meta.path,
      title: page.meta.title,
      plugin: page.meta.plugin,
      text: `${page.meta.description} ${compiled.text}`.slice(0, 600),
    });
    for (const h of compiled.headings) {
      out.push({
        href: `${page.meta.path}#${h.id}`,
        title: h.title,
        page: page.meta.title,
        plugin: page.meta.plugin,
        text: '',
      });
    }
  }
  return out;
}

/** Pages that are routes of their own (src/routes), not Markdown under content/. */
export const ROUTE_PAGES = ['/more/kovu'] as const;

/** Every site path, for the sitemap. */
export function sitePaths(pages: PageMeta[]): string[] {
  return ['/', ...ROUTE_PAGES, ...pages.map((p) => p.path)];
}
