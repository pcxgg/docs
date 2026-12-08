# Contributing

Thanks for helping improve the PCX docs. Fixes to wrong or unclear pages are the most useful
contributions: use "Edit this page on GitHub" at the bottom of any page, or open an issue.

## How to write a page

The [README](README.md) explains where pages live, the frontmatter, the sidebar and every Markdown
feature. In short:

- Write for server owners. Say what the plugin does and how to use it, in plain words.
- Copy names exactly from the plugin: commands, permissions, config keys, placeholders and default
  values come from the plugin's code and its bundled config and message files, never from memory.
  Where the plugin's README disagrees with its code, the code is right.
- Describe the plugin as it is. No release-note wording ("new in", "since 1.x") and no "not yet
  tested" caveats.
- Use tables for commands, permissions and config keys, fenced YAML for config, and `:::caution` or
  `:::danger` for anything that loses data or needs a restart.
- Start the body at `##`; the title comes from the frontmatter.
- Link to other pages by site path (`/xhomes/commands`) or file (`./commands.md`).

## Before you open a pull request

```bash
pnpm install
pnpm check:content
pnpm build
pnpm check
```

`pnpm check` runs Biome, TypeScript, the frontmatter check, the Evergreen lock check and the link
check over the built site. All of them must pass.

## What not to change

- `src/evergreen/` is copied from Evergreen by `pnpm evergreen:sync` and must not be edited by hand
  (the check fails). If a component needs a change, describe it in an issue; it is made in
  Evergreen and synced.
- `evergreen.lock.json` is written by the sync.

## Licences of contributions

By contributing you agree that your documentation text is licensed under CC BY 4.0 and your code
(code samples and site code) under MIT, as described in [LICENSE.md](LICENSE.md). The files under
`src/evergreen/` are Evergreen's, proprietary, included with the owner's permission and covered by
neither licence.
