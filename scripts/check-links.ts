/**
 * pnpm check:links: every internal link and anchor in the built site resolves.
 *
 * Reads the prerendered HTML in dist/client (run `pnpm build` first). For each <a href> that stays
 * on the site it checks that the page or file exists and, when the link has a #fragment, that the
 * target page has an element with that id.
 *
 * Images too: every <img src> on the site points at a file in the build, and every file under
 * public/screenshots/ is shown on at least one page (a screenshot nobody shows is left over).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const OUT = join(import.meta.dirname, '..', 'dist', 'client');
const SCREENSHOTS = join(import.meta.dirname, '..', 'public', 'screenshots');
if (!existsSync(OUT)) {
  console.error('check:links: no dist/client. Run pnpm build first.');
  process.exit(1);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");

/** The file a site path is served from, or null. */
function fileFor(path: string): string | null {
  const clean = decodeURIComponent(path.replace(/\/+$/, '')) || '/';
  const candidates =
    clean === '/'
      ? ['index.html']
      : [`${clean.slice(1)}.html`, `${clean.slice(1)}/index.html`, clean.slice(1)];
  for (const c of candidates) {
    const abs = join(OUT, c);
    if (existsSync(abs) && statSync(abs).isFile()) return abs;
  }
  return null;
}

const idCache = new Map<string, Set<string>>();
function idsOf(file: string): Set<string> {
  let ids = idCache.get(file);
  if (!ids) {
    const html = readFileSync(file, 'utf8');
    ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1] ?? '')));
    idCache.set(file, ids);
  }
  return ids;
}

const pages = walk(OUT).filter((f) => f.endsWith('.html'));
const problems: string[] = [];
let checked = 0;
let images = 0;
const shown = new Set<string>();
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const from = `/${relative(OUT, file)
    .replace(/\.html$/, '')
    .replace(/(^|\/)index$/, '')}`;
  for (const m of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    const href = decode(m[1] ?? '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) continue;
    checked++;
    const [pathPart = '', hash] = href.split('#', 2) as [string, string | undefined];
    const target = pathPart === '' ? file : fileFor(pathPart.split('?')[0] ?? '');
    if (!target) {
      problems.push(`${from}: links to ${href}, which does not exist`);
      continue;
    }
    if (hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(hash))) {
      problems.push(`${from}: links to ${href}, but that page has no #${hash}`);
    }
  }
  for (const m of html.matchAll(/<img\s[^>]*?src="([^"]*)"/g)) {
    const src = decode(m[1] ?? '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith('//')) continue;
    images++;
    const path = decodeURIComponent(src.split(/[?#]/)[0] ?? '');
    if (!path.startsWith('/') || !fileFor(path)) {
      problems.push(`${from}: shows ${src}, which does not exist`);
      continue;
    }
    shown.add(path);
  }
}

const screenshots = existsSync(SCREENSHOTS)
  ? walk(SCREENSHOTS).map((f) => `/screenshots/${relative(SCREENSHOTS, f).split('\\').join('/')}`)
  : [];
for (const file of screenshots) {
  if (!shown.has(file)) problems.push(`public${file} is not shown on any page`);
}

if (problems.length) {
  console.error(`check:links: ${problems.length} problem(s)`);
  for (const p of [...new Set(problems)]) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `check:links: ${checked} internal links and ${images} images in ${pages.length} pages resolve; ` +
    `all ${screenshots.length} screenshots are shown`,
);
