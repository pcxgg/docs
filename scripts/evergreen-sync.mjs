#!/usr/bin/env node
// pnpm evergreen:sync: copies Evergreen into this repository at one Git ref, never from a working tree.
//
//   pnpm evergreen:sync                  sync at the ref in evergreen.ref
//   pnpm evergreen:sync --ref <ref>      re-pin to another ref (a tag, a branch, a commit), sync,
//                                        report what changed
//   pnpm evergreen:sync --check          fail if a synced file was edited, added or removed by hand,
//                                        or the lock does not match the pin (needs no Evergreen
//                                        checkout; `pnpm check` runs it)
//
// Modelled on Kovari's packages/ui/scripts/sync.mjs. What it copies, all from `git archive <commit>`
// of the Evergreen repository:
// - the registry items listed in evergreen.items.json, with every registryDependency resolved, into
//   src/evergreen/ (components/ui, components/evergreen, lib, hooks), with `@/...` imports rewritten
//   to relative paths, the way Evergreen's shadcn-style registry intends them to be copied;
// - @evergreen/tokens (css/, src/, README.md) into src/evergreen/tokens/;
// - @evergreen/validation (src/) into src/evergreen/validation/, only if a chosen item needs it;
// - Evergreen's LICENSE into src/evergreen/LICENSE.
// Every text file it writes starts with a "synced, do not edit" line, and its SHA-256 goes into
// evergreen.lock.json with the ref, the commit and the tag. The npm packages the synced files import
// are written into package.json at the versions Evergreen's docs app declares.
//
// The Evergreen repository is found at $EVERGREEN_REPO, or ../evergreen next to this repository.
// Evergreen is private: only people with access to it can sync. Everyone else builds from the
// copies, which are committed.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, relative, resolve } from 'node:path';

const REPO = resolve(import.meta.dirname, '..');
const REF_FILE = join(REPO, 'evergreen.ref');
const LOCK_FILE = join(REPO, 'evergreen.lock.json');
const ITEMS_FILE = join(REPO, 'evergreen.items.json');
const PKG_FILE = join(REPO, 'package.json');

/** Where each Evergreen path lands, repository-relative. Order matters: first match wins. */
const TARGETS = [
  ['apps/docs/src/', 'src/evergreen/'],
  ['packages/tokens/', 'src/evergreen/tokens/'],
  ['packages/validation/src/', 'src/evergreen/validation/'],
  ['LICENSE', 'src/evergreen/LICENSE'],
];
/** Whole packages vendored besides the registry items (paths in the Evergreen repository). */
const VENDOR = [
  { root: 'packages/tokens', keep: (p) => /^(css\/.+\.css|src\/.+\.(ts|css)|README\.md)$/.test(p) },
];
/** The synced directory `--check` scans for files nobody synced. */
const OWNED_DIRS = ['src/evergreen'];
/** @evergreen/* package exports, as files in the Evergreen repository. */
const PACKAGE_EXPORTS = {
  '@evergreen/tokens': (sub) => {
    if (!sub) return 'packages/tokens/src/index.ts';
    if (sub === 'source') return 'packages/tokens/src/source.ts';
    if (sub.startsWith('css/')) return `packages/tokens/${sub}`;
    if (sub.endsWith('.css')) return `packages/tokens/css/${sub}`;
    return null;
  },
  '@evergreen/validation': (sub) => (sub ? null : 'packages/validation/src/index.ts'),
};
/** Packages the app itself owns: never written by the sync. */
const APP_OWNED = new Set(['react', 'react-dom']);
const TEXT = /\.(tsx?|mjs|js|css)$/;

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const die = (message) => {
  console.error(`evergreen:sync: ${message}`);
  process.exit(1);
};

function parseArgs(argv) {
  const out = { ref: null, check: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') out.check = true;
    else if (a === '--ref') out.ref = argv[++i] ?? die('--ref needs a value');
    else if (a.startsWith('--ref=')) out.ref = a.slice(6);
    else die(`unknown option ${a}. Usage: evergreen:sync [--ref <ref>] [--check]`);
  }
  return out;
}

function evergreenRepo() {
  const dir = process.env.EVERGREEN_REPO ?? resolve(REPO, '../evergreen');
  if (!existsSync(join(dir, '.git'))) die(`no Evergreen repository at ${dir} (set EVERGREEN_REPO)`);
  return dir;
}

const git = (repo, args, opts = {}) =>
  execFileSync('git', ['-C', repo, ...args], { maxBuffer: 1 << 30, ...opts });

/** The header every synced text file starts with. */
function header(path, from) {
  // No ref in the line: the pin lives in evergreen.lock.json.
  const line = `Synced from Evergreen (${from}) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.`;
  if (path.endsWith('.css')) return `/* ${line} */\n`;
  return `// ${line}\n`;
}

/** Maps an Evergreen repository path to its place here, or null. */
function targetOf(evergreenPath) {
  for (const [from, to] of TARGETS) {
    if (evergreenPath === from || evergreenPath.startsWith(from)) {
      return to + evergreenPath.slice(from.length);
    }
  }
  return null;
}

/** Resolves an extensionless import to a file that exists in the archive. */
function resolveFile(archive, p) {
  for (const candidate of [p, `${p}.ts`, `${p}.tsx`, `${p}/index.ts`, `${p}/index.tsx`]) {
    const full = join(archive, candidate);
    if (existsSync(full) && statSync(full).isFile()) return candidate;
  }
  return null;
}

/** Rewrites `@/...` and `@evergreen/*` specifiers in one file's source to relative paths here. */
function rewrite(source, fromEvergreen, archive, problems, needs) {
  const targetDir = posix.dirname(targetOf(fromEvergreen));
  const replace = (spec) => {
    let evergreenFile = null;
    let keepExtensionless = false;
    if (spec.startsWith('@/')) {
      evergreenFile = resolveFile(archive, `apps/docs/src/${spec.slice(2)}`);
      keepExtensionless = !/\.(tsx?|css)$/.test(spec);
    } else {
      const m = /^(@evergreen\/[a-z-]+)(?:\/(.+))?$/.exec(spec);
      const map = m && PACKAGE_EXPORTS[m[1]];
      if (!map) return spec;
      evergreenFile = map(m[2] ?? '');
      if (evergreenFile && !existsSync(join(archive, evergreenFile))) evergreenFile = null;
      if (m[1] === '@evergreen/validation') {
        needs.add('validation');
        keepExtensionless = true;
      }
    }
    if (!evergreenFile) {
      problems.push(`${fromEvergreen}: cannot resolve ${spec}`);
      return spec;
    }
    const target = targetOf(evergreenFile);
    if (!target) {
      problems.push(`${fromEvergreen}: ${spec} lands outside the synced tree`);
      return spec;
    }
    let out = posix.relative(targetDir, target);
    if (!out.startsWith('.')) out = `./${out}`;
    if (keepExtensionless) out = out.replace(/\.(tsx?)$/, '').replace(/\/index$/, '');
    return out;
  };
  // import ... from 'x', export ... from 'x', import('x'), import 'x', @import 'x' (CSS)
  return source.replace(
    /((?:\bfrom|\bimport|@import)\s*\(?\s*)(['"])((?:@\/|@evergreen\/)[^'"]+)\2/g,
    (_all, lead, quote, spec) => `${lead}${quote}${replace(spec)}${quote}`,
  );
}

/** Bare npm package names a source imports. */
function npmImports(source) {
  const names = new Set();
  for (const m of source.matchAll(
    /(?:^\s*(?:import|export)\b[^;'"]*?\bfrom\s*|^\s*import\s*|\bimport\(\s*|^\s*@import\s+)['"]([^'"\s./@][^'"\s]*|@[^'"\s/]+\/[^'"\s]+)['"]/gm,
  )) {
    const spec = m[1];
    if (spec.startsWith('@/') || spec.startsWith('@evergreen/') || spec.startsWith('node:'))
      continue;
    if (spec === 'tailwindcss') continue;
    const parts = spec.split('/');
    names.add(spec.startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0]);
  }
  return names;
}

function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
}

/** Walks a directory (repository-relative) and lists its files. */
function walk(dir) {
  const abs = join(REPO, dir);
  if (!existsSync(abs)) return [];
  const out = [];
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    const p = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function walkAbs(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkAbs(p));
    else out.push(p);
  }
  return out;
}

function sortKeys(obj) {
  return Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
}

/* ---------- --check ---------- */

function check() {
  const lock = readJson(LOCK_FILE, null);
  if (!lock) die('no evergreen.lock.json: run evergreen:sync first');
  const problems = [];
  const pinned = readFileSync(REF_FILE, 'utf8').trim();
  if (lock.ref !== pinned)
    problems.push(`evergreen.ref is ${pinned} but the lock was synced at ${lock.ref}`);
  for (const [path, entry] of Object.entries(lock.files)) {
    const abs = join(REPO, path);
    if (!existsSync(abs)) problems.push(`missing: ${path}`);
    else if (sha256(readFileSync(abs)) !== entry.sha256) problems.push(`edited by hand: ${path}`);
  }
  const known = new Set(Object.keys(lock.files));
  for (const dir of OWNED_DIRS) {
    for (const path of walk(dir)) {
      if (!known.has(path)) problems.push(`not synced (added by hand?): ${path}`);
    }
  }
  const pkg = readJson(PKG_FILE, {});
  for (const [name, range] of Object.entries(lock.dependencies)) {
    const have = pkg.dependencies?.[name];
    if (have !== range)
      problems.push(`package.json: ${name} should be ${range}, is ${have ?? 'missing'}`);
  }
  if (problems.length) {
    console.error(`evergreen:sync --check: ${problems.length} problem(s)`);
    for (const p of problems) console.error(`  ${p}`);
    console.error(
      'Synced files are never edited here: change Evergreen, then run pnpm evergreen:sync.',
    );
    process.exit(1);
  }
  console.log(
    `evergreen:sync --check: ${Object.keys(lock.files).length} files match Evergreen ${lock.ref} (${lock.commit.slice(0, 7)})`,
  );
}

/* ---------- sync ---------- */

function sync(refArg) {
  const repo = evergreenRepo();
  const previous = readJson(LOCK_FILE, {
    ref: null,
    commit: null,
    items: [],
    files: {},
    dependencies: {},
  });
  const ref = refArg ?? readFileSync(REF_FILE, 'utf8').trim();
  let commit;
  try {
    commit = git(repo, ['rev-parse', '--verify', `${ref}^{commit}`], {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    die(`Evergreen has no ref ${ref}`);
  }
  const tags = git(repo, ['tag', '--points-at', commit]).toString().split('\n').filter(Boolean);
  const tag = tags.includes(ref) ? ref : (tags.find((t) => /^v\d/.test(t)) ?? null);

  const archive = mkdtempSync(join(tmpdir(), 'pcx-docs-evergreen-sync-'));
  try {
    const tar = git(repo, [
      'archive',
      '--format=tar',
      commit,
      'LICENSE',
      'apps/docs/registry/items',
      'apps/docs/src',
      'apps/docs/package.json',
      'packages/tokens',
      'packages/validation',
    ]);
    execFileSync('tar', ['-x', '-C', archive], { input: tar });
    syncFrom({ archive, ref, commit, tag, previous });
  } finally {
    rmSync(archive, { recursive: true, force: true });
  }
}

function syncFrom({ archive, ref, commit, tag, previous }) {
  const config = readJson(ITEMS_FILE, null) ?? die('no evergreen.items.json');
  const itemsDir = join(archive, 'apps/docs/registry/items');
  const all = new Map();
  for (const f of readdirSync(itemsDir)) {
    if (!f.endsWith('.json')) continue;
    const item = JSON.parse(readFileSync(join(itemsDir, f), 'utf8'));
    all.set(item.name, item);
  }

  // The chosen items and everything they depend on.
  const chosen = new Set();
  const missing = [];
  const visit = (name, via) => {
    if (chosen.has(name)) return;
    const item = all.get(name);
    if (!item) {
      missing.push(via ? `${name} (needed by ${via})` : name);
      return;
    }
    chosen.add(name);
    for (const dep of item.registryDependencies ?? []) {
      const depName = dep.replace(/^@evergreen\//, '');
      if (depName === dep) die(`${name} depends on ${dep}, which is not an Evergreen item`);
      visit(depName, name);
    }
  };
  for (const name of config.include) visit(name, null);
  if (missing.length) die(`items not in Evergreen ${ref}: ${missing.join(', ')}`);

  // Every file to write: Evergreen path -> repository path.
  const files = new Map([['LICENSE', targetOf('LICENSE')]]);
  const npm = new Set();
  for (const name of [...chosen].sort()) {
    const item = all.get(name);
    for (const d of item.dependencies ?? []) npm.add(d.replace(/(.)@[\d^~].*$/, '$1'));
    for (const f of item.files ?? []) {
      const p = posix.normalize(posix.join('apps/docs', f.path));
      const target = targetOf(p);
      if (!target) die(`${name}: ${f.path} has no place here`);
      files.set(p, target);
    }
  }
  for (const { root, keep } of VENDOR) {
    for (const abs of walkAbs(join(archive, root))) {
      const inPkg = relative(join(archive, root), abs).split('\\').join('/');
      if (!keep(inPkg)) continue;
      const p = `${root}/${inPkg}`;
      files.set(p, targetOf(p));
    }
  }

  // Write them. A first pass learns whether @evergreen/validation is needed.
  const problems = [];
  const needs = new Set();
  const outputs = new Map();
  const render = (from, to) => {
    const abs = join(archive, from);
    if (!existsSync(abs)) die(`${from} is listed by an item but is not in Evergreen ${ref}`);
    let data = readFileSync(abs);
    if (TEXT.test(from)) {
      const source = data.toString('utf8');
      for (const n of npmImports(source)) npm.add(n);
      data = Buffer.from(header(to, from) + rewrite(source, from, archive, problems, needs));
    }
    outputs.set(to, { from, data });
  };
  for (const [from, to] of files) render(from, to);
  if (needs.has('validation')) {
    for (const abs of walkAbs(join(archive, 'packages/validation/src'))) {
      const p = relative(archive, abs).split('\\').join('/');
      if (/\.test\.ts$/.test(p) || !TEXT.test(p)) continue;
      render(p, targetOf(p));
    }
  }
  if (problems.length) die(`import problems:\n  ${problems.join('\n  ')}`);

  const written = {};
  const restored = [];
  for (const [to, { from, data }] of [...outputs.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    const out = join(REPO, to);
    if (
      previous.files[to]?.sha256 === sha256(data) &&
      existsSync(out) &&
      !readFileSync(out).equals(data)
    ) {
      restored.push(to);
    }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, data);
    written[to] = { from, sha256: sha256(data) };
  }

  // Files the previous sync wrote that are gone now, and anything else left in the synced dirs.
  const removed = [];
  for (const path of new Set([...Object.keys(previous.files), ...OWNED_DIRS.flatMap(walk)])) {
    if (!written[path] && existsSync(join(REPO, path))) {
      rmSync(join(REPO, path));
      removed.push(path);
    }
  }

  // npm packages, at the versions Evergreen's docs app declares.
  const docsPkg = JSON.parse(readFileSync(join(archive, 'apps/docs/package.json'), 'utf8'));
  const versions = { ...docsPkg.devDependencies, ...docsPkg.dependencies };
  const dependencies = {};
  const unknown = [];
  for (const name of [...npm].sort()) {
    if (APP_OWNED.has(name)) continue;
    if (!versions[name]) unknown.push(name);
    else dependencies[name] = versions[name];
  }
  if (unknown.length)
    die(`npm packages Evergreen's docs app does not declare: ${unknown.join(', ')}`);
  const pkg = readJson(PKG_FILE, {});
  pkg.dependencies ??= {};
  for (const name of Object.keys(previous.dependencies)) {
    if (!(name in dependencies)) delete pkg.dependencies[name];
  }
  for (const [name, range] of Object.entries(dependencies)) pkg.dependencies[name] = range;
  pkg.dependencies = sortKeys(pkg.dependencies);
  writeFileSync(PKG_FILE, `${JSON.stringify(pkg, null, 2)}\n`);

  const lock = {
    $comment:
      'Written by pnpm evergreen:sync. Do not edit. evergreen:sync --check fails if a synced file differs.',
    ref,
    tag,
    commit,
    items: [...chosen].sort(),
    dependencies,
    files: sortKeys(written),
  };
  writeFileSync(LOCK_FILE, `${JSON.stringify(lock, null, 2)}\n`);
  writeFileSync(REF_FILE, `${ref}\n`);

  // What changed.
  const before = previous.files;
  const added = Object.keys(written).filter((p) => !before[p]);
  const changed = Object.keys(written).filter(
    (p) => before[p] && before[p].sha256 !== written[p].sha256,
  );
  console.log(
    `evergreen:sync: Evergreen ${ref}${tag && tag !== ref ? ` (tag ${tag})` : ''} at ${commit.slice(0, 7)}` +
      (previous.ref && previous.commit !== commit
        ? `, was ${previous.ref} at ${previous.commit.slice(0, 7)}`
        : ''),
  );
  console.log(`  ${lock.items.length} items, ${Object.keys(written).length} files`);
  const list = (label, xs) => {
    if (!xs.length) return;
    console.log(`  ${label} (${xs.length}):`);
    for (const x of xs.slice(0, 40)) console.log(`    ${x}`);
    if (xs.length > 40) console.log(`    ... and ${xs.length - 40} more`);
  };
  list('files added', added);
  list('files changed', changed);
  list('files removed', removed);
  list('files restored (they had been edited by hand)', restored);
  if (!added.length && !changed.length && !removed.length && !restored.length) {
    console.log('  no file changed');
  }
}

const args = parseArgs(process.argv.slice(2));
if (args.check) check();
else sync(args.ref);
