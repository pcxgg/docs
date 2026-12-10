/**
 * Markdown to HAST, at build time only (no parser ships to the browser).
 *
 * remark-parse + remark-gfm (tables, task lists, strikethrough, autolinks) + remark-directive
 * (admonitions), then remark-rehype, rehype-slug (heading ids) and the PCX steps below:
 * - `:::note`, `:::tip`, `:::caution`, `:::danger` become a `pcx-callout` element, rendered with
 *   Evergreen's Callout (note and tip as info, caution and danger as warning);
 * - fenced code becomes a `pcx-code` element with the code highlighted here by refractor and
 *   colored with Evergreen's --eg-code-* classes, rendered inside Evergreen's CodeBlockFrame;
 * - h2 to h4 get an anchor link;
 * - links to other Markdown files (`./commands.md`, `../features/groups.md#tags`) become site paths;
 * - images get their width and height from the PNG in public/ (so the page does not jump), lazy
 *   loading, and a paragraph holding only images becomes figures with the title as the caption
 *   (two or more side by side, see `figures`).
 *
 * What this adds to Evergreen (to offer back): admonition syntax, build-time highlighting with the
 * same token classes as CodeBlock, the languages properties, toml, diff and ini, heading anchors,
 * task-list styling and GFM tables through Evergreen's Table.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import type { Element, ElementContent, Root as HastRoot, Properties, Text } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Root as MdastRoot, Paragraph, PhrasingContent } from 'mdast';
import type { ContainerDirective, LeafDirective, TextDirective } from 'mdast-util-directive';
import { toString as mdastToString } from 'mdast-util-to-string';
import { refractor } from 'refractor/all';
import rehypeSlug from 'rehype-slug';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';

export const ADMONITIONS = {
  note: { variant: 'info', title: 'Note' },
  tip: { variant: 'info', title: 'Tip' },
  caution: { variant: 'warning', title: 'Caution' },
  danger: { variant: 'warning', title: 'Danger' },
} as const;
export type AdmonitionKind = keyof typeof ADMONITIONS;

/** Fence names writers may use, and the grammar each maps to (null: plain text). */
export const LANGUAGES: Record<string, { grammar: string | null; label: string }> = {
  yaml: { grammar: 'yaml', label: 'YAML' },
  yml: { grammar: 'yaml', label: 'YAML' },
  java: { grammar: 'java', label: 'Java' },
  kotlin: { grammar: 'kotlin', label: 'Kotlin' },
  kt: { grammar: 'kotlin', label: 'Kotlin' },
  kts: { grammar: 'kotlin', label: 'Kotlin' },
  groovy: { grammar: 'groovy', label: 'Groovy' },
  json: { grammar: 'json', label: 'JSON' },
  bash: { grammar: 'bash', label: 'Shell' },
  sh: { grammar: 'bash', label: 'Shell' },
  shell: { grammar: 'bash', label: 'Shell' },
  properties: { grammar: 'properties', label: 'Properties' },
  toml: { grammar: 'toml', label: 'TOML' },
  ini: { grammar: 'ini', label: 'INI' },
  diff: { grammar: 'diff', label: 'Diff' },
  xml: { grammar: 'markup', label: 'XML' },
  sql: { grammar: 'sql', label: 'SQL' },
  text: { grammar: null, label: 'Text' },
  txt: { grammar: null, label: 'Text' },
  log: { grammar: null, label: 'Log' },
};

export interface Heading {
  id: string;
  title: string;
  depth: number;
}

export interface CompiledPage {
  hast: HastRoot;
  headings: Heading[];
  /** Plain text of the body, for search. */
  text: string;
  /** Problems a writer must fix (unknown fence language, an h1 in the body ...). */
  problems: string[];
}

/** Evergreen's CodeBlock token colors (code-block.tsx tokenClass), applied at build time. */
function tokenClass(classes: string[]): string | undefined {
  const c = new Set(classes);
  if (c.has('comment') || c.has('prolog') || c.has('doctype')) return 'text-code-comment italic';
  if (c.has('keyword') || c.has('atrule') || c.has('important') || c.has('selector'))
    return 'text-code-keyword';
  if (c.has('string') || c.has('attr-value') || c.has('char') || c.has('url'))
    return 'text-code-string';
  if (c.has('number') || c.has('boolean') || c.has('constant')) return 'text-code-number';
  if (c.has('function') || c.has('tag') || c.has('macro')) return 'text-code-function';
  if (
    c.has('property') ||
    c.has('attr-name') ||
    c.has('variable') ||
    c.has('parameter') ||
    c.has('key') ||
    c.has('lifetime-annotation')
  )
    return 'text-code-property';
  if (c.has('class-name') || c.has('builtin') || c.has('namespace')) return 'text-code-type';
  if (c.has('punctuation') || c.has('operator')) return 'text-code-punct';
  // diff
  if (c.has('inserted')) return 'text-code-string';
  if (c.has('deleted')) return 'text-status-danger';
  return undefined;
}

/** Refractor's tree with Prism classes swapped for Evergreen's token classes. */
function recolor(nodes: ElementContent[]): ElementContent[] {
  return nodes.map((node) => {
    if (node.type !== 'element') return node;
    const raw = node.properties.className;
    const classes = Array.isArray(raw) ? raw.map(String) : [];
    const cls = tokenClass(classes);
    return {
      type: 'element',
      tagName: 'span',
      properties: cls ? { className: cls.split(' ') } : {},
      children: recolor(node.children),
    };
  });
}

function highlight(code: string, grammar: string | null): ElementContent[] {
  if (!grammar) return [{ type: 'text', value: code }];
  return recolor(refractor.highlight(code, grammar).children as ElementContent[]);
}

/** `title="config.yml"` from a fence's meta string. */
function metaTitle(meta: string | undefined): string | undefined {
  if (!meta) return undefined;
  return /(?:title|file|filename)="([^"]+)"/.exec(meta)?.[1];
}

function remarkAdmonitions(problems: string[]) {
  return (tree: MdastRoot) => {
    visit(tree, (node, index, parent) => {
      if (node.type === 'containerDirective') {
        const d = node as ContainerDirective;
        const kind = d.name as AdmonitionKind;
        if (!(kind in ADMONITIONS)) {
          problems.push(
            `unknown block :::${d.name} (use :::note, :::tip, :::caution or :::danger)`,
          );
          return;
        }
        let title: string = ADMONITIONS[kind].title;
        const first = d.children[0];
        if (
          first?.type === 'paragraph' &&
          (first.data as { directiveLabel?: boolean })?.directiveLabel
        ) {
          title = mdastToString(first);
          d.children.shift();
        }
        d.data = {
          hName: 'pcx-callout',
          hProperties: { dataKind: kind, dataTitle: title },
        };
        return;
      }
      // `:word` in running text ("12:30", "minecraft:stone") is not a directive here: put it back.
      if (
        (node.type === 'textDirective' || node.type === 'leafDirective') &&
        parent &&
        index !== undefined
      ) {
        const d = node as TextDirective | LeafDirective;
        const label = d.children.length ? `[${mdastToString(d)}]` : '';
        const text = `${d.type === 'leafDirective' ? '::' : ':'}${d.name}${label}`;
        const replacement: PhrasingContent = { type: 'text', value: text };
        if (d.type === 'leafDirective') {
          const p: Paragraph = { type: 'paragraph', children: [replacement] };
          parent.children.splice(index, 1, p as never);
        } else {
          parent.children.splice(index, 1, replacement as never);
        }
        return [SKIP, index];
      }
      return undefined;
    });
  };
}

/** Turns a link to another Markdown file into a site path. */
export function resolveMarkdownLink(href: string, fromFile: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('#')) return href;
  const [pathPart = '', hash] = href.split('#', 2) as [string, string | undefined];
  if (!pathPart.endsWith('.md')) return href;
  const abs = pathPart.startsWith('/')
    ? pathPart.slice(1)
    : posix.normalize(posix.join(posix.dirname(fromFile), pathPart));
  return `${fileToPath(abs)}${hash ? `#${hash}` : ''}`;
}

/** `xinventories/features/index.md` to `/xinventories/features`. */
export function fileToPath(file: string): string {
  const noExt = file.replace(/\.md$/, '');
  const trimmed = noExt.replace(/(^|\/)index$/, '');
  return `/${trimmed}`;
}

/** Static files, served from the site root. */
export const PUBLIC = resolve(import.meta.dirname, '..', 'public');

/**
 * Screenshots are taken in the Minecraft client at GUI scale 3 and shown at two thirds of their
 * size: GUI scale 2, every GUI pixel two screen pixels, small enough for two side by side.
 */
export const SCREENSHOTS = '/screenshots/';
const SCREENSHOT_SCALE = 2 / 3;

const sizeCache = new Map<string, { width: number; height: number } | null>();
/** A PNG's size from its header, or null when the file is missing or not a PNG. */
function pngSize(file: string): { width: number; height: number } | null {
  if (sizeCache.has(file)) return sizeCache.get(file) ?? null;
  let size: { width: number; height: number } | null = null;
  if (existsSync(file) && statSync(file).isFile()) {
    const head = readFileSync(file).subarray(0, 24);
    if (head.length === 24 && head.toString('latin1', 12, 16) === 'IHDR')
      size = { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  }
  sizeCache.set(file, size);
  return size;
}

/** Fills in an image's size and loading, and checks it. Returns the caption (its title). */
function prepareImage(img: Element, problems: string[]): string | undefined {
  const src = String(img.properties.src ?? '');
  const alt = String(img.properties.alt ?? '').trim();
  if (!alt) problems.push(`image ${src} has no alt text (![what it shows](${src}))`);
  if (!src.startsWith('/') || src.startsWith('//')) {
    problems.push(`image ${src}: put images in public/ and link them from the root (/name.png)`);
    return undefined;
  }
  const size = pngSize(join(PUBLIC, decodeURIComponent(src.split(/[?#]/)[0] ?? '')));
  if (!size) {
    problems.push(`image ${src} is not a PNG in public/`);
  } else {
    const scale = src.startsWith(SCREENSHOTS) ? SCREENSHOT_SCALE : 1;
    img.properties.width = Math.round(size.width * scale);
    img.properties.height = Math.round(size.height * scale);
  }
  img.properties.loading = 'lazy';
  img.properties.decoding = 'async';
  const caption = typeof img.properties.title === 'string' ? img.properties.title : undefined;
  delete img.properties.title;
  return caption;
}

/** `<figure>` with the image and, when there is one, its caption. */
function figure(img: Element, caption: string | undefined): Element {
  const children: ElementContent[] = [img];
  if (caption)
    children.push({
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: [{ type: 'text', value: caption }],
    });
  return { type: 'element', tagName: 'figure', properties: { className: ['figure'] }, children };
}

const isBlank = (n: ElementContent) =>
  (n.type === 'text' && !n.value.trim()) || (n.type === 'element' && n.tagName === 'br');

function rehypePcx(fromFile: string, problems: string[], headings: Heading[]) {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      // A paragraph of images only: figures with captions, side by side when there are several.
      if (node.tagName === 'p' && parent && index !== undefined) {
        const content = node.children.filter((c) => !isBlank(c));
        const imgs = content.filter(
          (c): c is Element => c.type === 'element' && c.tagName === 'img',
        );
        if (imgs.length && imgs.length === content.length) {
          const figures = imgs.map((img) => figure(img, prepareImage(img, problems)));
          for (const f of figures) {
            if (f.children.length < 2)
              problems.push(
                `image ${String((f.children[0] as Element).properties.src)} has no caption (![alt](/file.png "Caption"))`,
              );
          }
          parent.children.splice(
            index,
            1,
            figures.length === 1
              ? (figures[0] as Element)
              : {
                  type: 'element',
                  tagName: 'div',
                  properties: { className: ['figures'] },
                  children: figures,
                },
          );
          return SKIP;
        }
      }
      if (node.tagName === 'img') {
        const caption = prepareImage(node, problems);
        if (caption) node.properties.title = caption;
        return undefined;
      }
      // Fenced code.
      if (node.tagName === 'pre' && parent && index !== undefined) {
        const code = node.children.find(
          (c): c is Element => c.type === 'element' && c.tagName === 'code',
        );
        if (!code) return;
        const classes = Array.isArray(code.properties.className)
          ? code.properties.className.map(String)
          : [];
        const fence = classes.find((c) => c.startsWith('language-'))?.slice(9);
        const text = hastToString(code).replace(/\n$/, '');
        let lang = LANGUAGES[fence ?? 'text'];
        if (!lang) {
          problems.push(
            `unknown code language "${fence}" (known: ${Object.keys(LANGUAGES).join(', ')})`,
          );
          lang = { grammar: null, label: fence ?? 'Text' };
        }
        const title = metaTitle((code.data as { meta?: string } | undefined)?.meta);
        const properties: Properties = {
          dataLang: fence ?? 'text',
          dataTitle: title ?? lang.label,
          dataCode: text,
        };
        parent.children.splice(index, 1, {
          type: 'element',
          tagName: 'pcx-code',
          properties,
          children: highlight(text, lang.grammar),
        });
        return SKIP;
      }
      // Headings: collect for "On this page", add an anchor.
      const depth = /^h([1-6])$/.exec(node.tagName)?.[1];
      if (depth) {
        const n = Number(depth);
        const id = String(node.properties.id ?? '');
        const title = hastToString(node);
        if (n === 1)
          problems.push(`"# ${title}": the page title comes from frontmatter; start at ##`);
        if (n >= 2 && n <= 3) headings.push({ id, title, depth: n });
        if (n >= 2 && n <= 4 && id) {
          node.children.push({
            type: 'element',
            tagName: 'a',
            properties: {
              href: `#${id}`,
              className: ['heading-anchor'],
              ariaLabel: `Link to ${title}`,
            },
            children: [{ type: 'text', value: '#' } satisfies Text],
          });
        }
        return SKIP;
      }
      if (node.tagName === 'a' && typeof node.properties.href === 'string') {
        node.properties.href = resolveMarkdownLink(node.properties.href, fromFile);
        if (/^https?:\/\//.test(node.properties.href)) {
          node.properties.rel = ['noopener', 'noreferrer'];
        }
      }
      return undefined;
    });
  };
}

/** Compiles one page's Markdown body (no frontmatter). `file` is content-relative. */
export function compileMarkdown(body: string, file: string): CompiledPage {
  const problems: string[] = [];
  const headings: Heading[] = [];
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(() => remarkAdmonitions(problems))
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(() => rehypePcx(file, problems, headings));
  const mdast = processor.parse(body);
  const hast = processor.runSync(mdast) as HastRoot;
  stripPositions(hast);
  const text = hastToString(hast).replace(/\s+/g, ' ').trim();
  return { hast, headings, text, problems };
}

/** Positions make the JSON twice as large and nothing reads them. */
function stripPositions(node: { position?: unknown; children?: unknown[] }) {
  delete node.position;
  for (const c of (node.children ?? []) as Array<{ position?: unknown; children?: unknown[] }>)
    stripPositions(c);
}
