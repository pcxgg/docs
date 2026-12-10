# PCX Docs

The documentation site for the PCX Minecraft plugins, served at <https://docs.pcx.sh>: xInventories,
PackMerger, HardcoreBan, xHomes and xLifesteal.

Every page is Markdown under `content/`. The site is TanStack Start (React 19, Vite, Tailwind 4) on
Cloudflare Workers, styled with Evergreen and its PCX theme. Every page is rendered to HTML at build
time and served as a static asset.

## Run it

Node 22 or later and pnpm 11.

```bash
pnpm install
pnpm dev        # http://localhost:3410, reloads when content changes
pnpm build      # prerenders every page into dist/client
pnpm check      # Biome, TypeScript, frontmatter, the Evergreen lock, then links and images (needs a build)
```

## Add or edit a page

1. Find the plugin's folder: `content/xinventories`, `content/packmerger`, `content/hardcoreban`,
   `content/xhomes` or `content/xlifesteal`.
2. Create or edit a `.md` file. Its path is its address: `content/xhomes/commands.md` is
   `/xhomes/commands`, `content/xinventories/features/groups.md` is `/xinventories/features/groups`,
   and an `index.md` is its folder's address (`content/xhomes/index.md` is `/xhomes`).
3. Start the file with frontmatter:

   ```yaml
   ---
   title: Commands                 # required: the page title (h1) and the browser tab
   description: Every xHomes command, with its permission and an example.   # required
   order: 30                       # optional: position in the sidebar group, lowest first
   sidebar_label: Commands         # optional: a shorter name for the sidebar
   ---
   ```

   No other fields are allowed. Without `order`, an `index.md` comes first (0) and other pages
   come after (100), by title.
4. Write the body starting at `##`. The title comes from the frontmatter, so the body never has a
   `#` heading.
5. Run `pnpm check:content`, then `pnpm build && pnpm check:links`.

### The sidebar

Each plugin has its own sidebar. Pages at the plugin's root form the first group, called "Guide".
Each subfolder is another group, named after the folder ("features" becomes "Features"). To name a
group or move it, add `_meta.yml` to its folder:

```yaml
title: Features and systems
order: 20 # groups sort by order (the root group is 0, others default to 100), then by title
```

The plugin root's own `_meta.yml` renames the first group. Previous and next follow the sidebar.

## Markdown features

Standard Markdown plus GitHub's extensions:

- **Tables** (GitHub syntax), drawn with Evergreen's table. Keep inline code in cells short; cells
  wrap, code does not.
- **Task lists**: `- [x] done`, `- [ ] to do`.
- **Strikethrough** `~~old~~` and bare URLs that become links.
- **Heading anchors**: every `##`, `###` and `####` gets an id from its text (`## Storage backends`
  is `#storage-backends`) and a `#` link on hover. `##` headings fill "On this page".
- **Links** to other pages: use the site path (`/xhomes/commands`, `/xhomes/commands#sethome`) or
  the Markdown file (`./commands.md`, `../features/groups.md#tags`); both become site paths.
  `pnpm check:links` fails on a page or anchor that does not exist.
- **Code** in fenced blocks with a language, highlighted at build time, with a Copy button. Name
  the file with `title`:

  ````markdown
  ```yaml title="config.yml"
  storage:
    type: sqlite
  ```
  ````

  Languages: `yaml` (`yml`), `java`, `kotlin` (`kt`, `kts`), `groovy`, `json`, `bash` (`sh`,
  `shell`), `properties`, `toml`, `ini`, `diff`, `xml`, `sql`, and `text` (`txt`, `log`) for no
  highlighting. A block with no language is plain text. An unknown language fails the check.
- **Admonitions**, drawn with Evergreen's callout:

  ```markdown
  :::note
  Something worth knowing.
  :::

  :::tip
  A shortcut or a good default.
  :::

  :::caution[Restart needed]
  Something that can go wrong: a restart, a step that is easy to miss.
  :::

  :::danger
  Something that loses data or cannot be undone.
  :::
  ```

  The text in square brackets replaces the default title (Note, Tip, Caution, Danger). Note and tip
  are drawn as information, caution and danger as warnings. No other `:::` names exist.

Raw HTML is not rendered. Images go in `public/` and are linked as `/name.png`.

### Screenshots and figures

Screenshots of plugin menus live in `public/screenshots/<plugin>/`, named `<plugin>-<what>.png`.
They are real screenshots from the Minecraft client at GUI scale 3, only cropped; never draw or
edit one. Optimise a new one losslessly (`oxipng -o max -Z --strip safe file.png`), never with a
lossy tool.

An image alone in its paragraph becomes a figure; its title is the caption:

```markdown
![The ban menu, titled Hardcore bans (1/1), with four heads and a barrier.](/screenshots/hardcoreban/hardcoreban-ban-list.png "The ban menu lists every banned player as a head.")
```

Several images in one paragraph (one per line, no blank line between them) sit side by side while
they fit. The alt text says what the menu is and what it shows, for screen readers; the caption
says what the reader should take from it. At build time each image gets its width and height from
the PNG (screenshots are shown at two thirds of their size, GUI scale 2, so every GUI pixel is two
screen pixels), lazy loading, and pixelated scaling so the pixel art stays sharp.
`pnpm check:content` fails on an image that is missing, is not a PNG, or has no alt text, and on a
figure with no caption; `pnpm check:links` fails when a page shows a file that is not in the build
or a file in `public/screenshots/` is shown on no page. Put secondary screenshots on the feature
pages, next to the text about that menu, and at most one overview image on a plugin's landing page.

## How it works

- `build/markdown.ts` turns Markdown into HTML syntax trees at build time (unified: remark-parse,
  remark-gfm, remark-directive, remark-rehype, rehype-slug, refractor for highlighting), so no
  Markdown parser or highlighter is sent to the browser. `build/content.ts` reads frontmatter,
  builds the sidebars, the search index and last-updated dates (from `git log`; the build needs
  the repository's history for them, otherwise pages show no date).
- `build/vite-plugin.ts` makes that available to the app: `virtual:pcx/manifest` (every page's
  frontmatter and the sidebars), each page's compiled body as its own chunk, and
  `/search-index.json` and `/sitemap.xml`.
- `src/routes/$plugin/$.tsx` (with `$plugin/index.tsx` for the landing page) renders a page inside
  Evergreen's reading layout: contents sidebar (a drawer on phones), breadcrumbs, on-this-page,
  previous and next, "Edit this page", the last-updated date and the plugin's issue tracker in the
  footer. `src/components/doc-body.tsx` maps the tree onto Evergreen's Callout, code block frame
  and table. Images and figures are plain `<figure>` elements styled in `src/styles.css`.
- Search is the JSON index and a small matcher in the browser, in Evergreen's command palette.
  Open it with the search box, `/`, or Ctrl+K (⌘K).
- Plugins (names, one-line descriptions, platforms, accent colors, repositories) are listed in
  `src/site/plugins.ts`. A plugin's accent color is only a small marker beside its name.

What the pipeline adds that Evergreen does not have yet, to offer back to Evergreen: admonition
syntax over Callout (and a danger flavour, which Callout does not have), build-time highlighting
with CodeBlock's token colors, the properties, toml, ini, diff, groovy and xml languages, heading
anchors, task-list and ordered-list styles, `h4`, blockquote and rule styles in the reading column,
table cells that wrap, and a build-time Markdown renderer that does not need the Lexical editor
that Evergreen's Prose ships with.

## Evergreen

Evergreen is the owner's private design system: tokens and a shadcn-style component registry. This
repository does not depend on it as a package; `pnpm evergreen:sync` copies what the site uses into
`src/evergreen/`, so the repository builds on its own.

- `evergreen.ref`: the Evergreen ref to copy (currently the `pcx-theme` branch, which adds the PCX
  theme).
- `evergreen.items.json`: the registry items to copy; their dependencies come along.
- `evergreen.lock.json`: the commit, the items, every file's SHA-256 and the npm packages the copies
  need (written into `package.json` at the versions Evergreen uses).

```bash
EVERGREEN_REPO=/path/to/evergreen pnpm evergreen:sync            # copy at the pinned ref
EVERGREEN_REPO=/path/to/evergreen pnpm evergreen:sync --ref v0.4.0   # re-pin, copy, show what changed
pnpm evergreen:check                                              # fail if a copy was edited
```

The sync reads Evergreen with `git archive` at the ref, never a working tree. `EVERGREEN_REPO`
defaults to `../evergreen`. Without access to Evergreen you can still build: the copies are
committed. Never edit a file under `src/evergreen/`; `pnpm check` fails if one differs from the
lock. A change belongs in Evergreen, then a re-sync.

The site sets `data-product="pcx"` and `data-theme="dark"` on `<html>`; the mode switch in the
header changes `data-theme` and remembers it.

## Deployment

`wrangler.jsonc` deploys to Cloudflare Workers on the custom domain `docs.pcx.sh` (no
`workers.dev` address, no preview URLs, observability on). `pnpm build` prerenders every page (the
home page, every plugin's pages, found by crawling links and from the content list, and `404`) to
HTML in `dist/client`, beside the search index and the sitemap, and writes the Worker to
`dist/server`. Cloudflare serves the HTML as static assets; the Worker script only answers requests
no asset matches (with the not-found page).

```bash
pnpm build
pnpm exec wrangler deploy
```

With Workers Builds, set the build command to `pnpm build` and the deploy command to
`pnpm exec wrangler deploy`, and fetch the full git history so pages show their last-updated date.

## Licences

Documentation text is CC BY 4.0, code samples and the site's own code are MIT, and `src/evergreen/`
is Evergreen's, proprietary and not covered by either. See [LICENSE.md](LICENSE.md) and
[CONTRIBUTING.md](CONTRIBUTING.md).
