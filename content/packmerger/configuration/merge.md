---
title: Merge settings
description: The merge section of config.yml - startup merge, model policy, output optimisation, size limits, hot reload and output copies.
order: 20
---

The `merge` section controls when PackMerger merges and what the merged zip looks like. How the
merge itself decides between packs is described in
[How merging works](/packmerger/features/merging).

## General

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `merge.auto-merge-on-startup` | true/false | `true` | | Merges when the plugin starts (after `plugin-packs.merge-delay-seconds`). With `false`, the first merge happens on `/pm reload` or `/pm merge`; the pack from the last run is still offered meanwhile. |
| `merge.model-policy` | text | `"whole-file"` | `whole-file`, `deep` | How a model (`assets/<ns>/models/**`) or blockstate (`assets/<ns>/blockstates/**`) is combined when two packs ship the same file. Also applies inside overlay folders. An unknown value logs a warning and uses `whole-file`. |

With **`whole-file`**, the higher-priority pack's file wins whole. Only the list-shaped parts are
combined: a model's `overrides` (CustomModelData entries, deduplicated by predicate and sorted by
`custom_model_data`), and a blockstate's `multipart` when both files use `multipart`. This never
builds a hybrid, such as an `item/generated` model that inherits another pack's 3D `elements`.

With **`deep`**, the two files are merged key by key (the higher priority wins each key), plus the
same `overrides` and `multipart` concatenation. Use it only if you relied on two packs filling in
different keys of the same model.

Item definitions (`assets/<ns>/items/*.json`) are not affected by this setting; see
[Item definitions](/packmerger/features/merging#item-definitions).

## Optimization

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `merge.optimization.strip-junk-files` | true/false | `true` | | Leaves operating-system and tool files out of the merged pack: `.DS_Store`, `Thumbs.db`, `desktop.ini`, `.gitignore`, and anything inside `__MACOSX` or `.git` folders |
| `merge.optimization.compression-level` | number | `6` | `0` to `9` | Zip compression. `0` stores files uncompressed (fastest merge, largest file); `9` is the smallest file and the slowest merge. |
| `merge.optimization.size-warning-mb` | number | `100` | `0` or more | Logs a warning when the merged pack is larger than this many megabytes. `0` turns the warning off. |
| `merge.optimization.minify-json` | true/false | `false` | | Rewrites every `.json` and `.mcmeta` file without whitespace. The content is unchanged; a file that is not strict JSON is left exactly as it was. |
| `merge.optimization.prune-orphans` | true/false | `false` | | Removes textures and sounds that nothing in the merged pack refers to (the same scan as `validation.detect-orphans`). See the caution below. |
| `merge.optimization.store-precompressed` | true/false | `false` | | Stores PNG and OGG files without compressing them again. They are compressed already, so this saves merge time; the zip may come out slightly larger or smaller. Applies to [per-client-version](/packmerger/features/client-versions) zips too. |

The zip is written deterministically (sorted entries, fixed timestamps), with or without these
options: the same input always gives the same SHA-1. Each merge logs what the optimisation saved,
and `/pm merge` and `/pm reload` tell the sender.

:::caution[prune-orphans]
Only files reached through a pack reference are removed, and never anything in the `minecraft`
namespace, inside overlay folders, or in texture folders the game or a plugin addresses by path:
`entity`, `gui`, `painting`, `particle`, `mob_effect`, `trims`, `colormap`, `misc`,
`environment`, `map`, `effect` and `models`. A plugin that shows a texture of its own namespace
that no model, font or atlas points at would still lose it. Run `/pm diff` after turning this on to
see what was removed.
:::

## Size limits

A merge holds every file of every pack in memory until the zip is written, so an oversized or
hostile pack (a "zip bomb") could exhaust the server's memory. These caps bound it. A pack that
breaks a cap is left out of the merge whole, never half-applied: the console names the pack, the
cap and the file, `/pm merge` tells the sender, and the other packs are still merged. Sizes are
uncompressed sizes. `0` turns a cap off.

| Key | Type | Default | What it limits |
|---|---|---|---|
| `merge.limits.max-entry-size-mb` | number | `128` | The largest single file inside a pack, in megabytes |
| `merge.limits.max-total-size-mb` | number | `1024` | The total one merge may hold, in megabytes: the files already merged plus the pack being added. Raise it together with the server's heap (`-Xmx`) for very large pack sets. |
| `merge.limits.max-entries` | number | `200000` | The most files one merge may hold, which is also the most entries one pack may have |
| `merge.limits.max-remote-download-mb` | number | `512` | The largest download of one remote pack, plugin pack published by URL, or API pack registered by URL, in megabytes. Downloads go to disk and stop once they pass this size; the cached copy, if any, keeps being used. |

## Hot reload

| Key | Type | Default | What it does |
|---|---|---|---|
| `merge.hot-reload.enabled` | true/false | `true` | Watches `packs/` and the folders inside it, and merges after a pack is added, changed or removed. Dot-folders (`.remote-cache`, `.plugin-packs`, `.api-packs`) are ignored; `plugin-packs.watch` covers plugin packs. |
| `merge.hot-reload.debounce-seconds` | number | `5` | How long to wait after the last change before merging. Each new change restarts the wait, so copying many files at once causes one merge. 3 to 10 works well. |

:::note
On Linux, each watched folder uses an inotify watch. If the system limit is too low, PackMerger
logs that hot reload is off or misses some folders and names the `sysctl` settings to raise
(`fs.inotify.max_user_instances`, `fs.inotify.max_user_watches`). Use `/pm merge` meanwhile.
:::

## Output copies

| Key | Type | Default | What it does |
|---|---|---|---|
| `merge.output-copy-to` | list of text, or text | `[]` | Folders that get a copy of every merged zip (`merged-pack.zip`, or `<server-name>-merged-pack.zip` with per-server packs). Relative to `plugins/` unless absolute; created when missing. |

Use it to serve the pack with something else, such as a web server's document root. Each copy is
written to a temporary file and moved into place, so a reader never sees a half-written zip. A
folder inside PackMerger's `packs/` is refused, because the copy would be merged again. Hosting and
sending are unchanged.

```yaml title="config.yml"
merge:
  auto-merge-on-startup: true
  model-policy: whole-file
  optimization:
    strip-junk-files: true
    compression-level: 6
    size-warning-mb: 100
    minify-json: false
    prune-orphans: false
    store-precompressed: false
  limits:
    max-entry-size-mb: 128
    max-total-size-mb: 1024
    max-entries: 200000
    max-remote-download-mb: 512
  hot-reload:
    enabled: true
    debounce-seconds: 5
  output-copy-to:
    - "/var/www/packs"
```
