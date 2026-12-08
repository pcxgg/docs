---
title: Pack sources
description: The remote-packs and plugin-packs sections of config.yml, key by key.
order: 10
---

Besides the packs you put in `packs/`, PackMerger merges packs it downloads (`remote-packs`) and
packs other plugins generate (`plugin-packs`). Both are referenced in `priority` by alias. How they
behave is described in [Remote packs and profiles](/packmerger/features/remote-packs-and-profiles)
and [Plugin packs](/packmerger/features/plugin-packs); this page lists the keys.

## remote-packs

Each entry under `remote-packs` is one pack, keyed by its alias. It is downloaded into
`packs/.remote-cache/<alias>.zip` and put in `priority` by the alias, without `.zip`. The default
is no entries.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `remote-packs.<alias>.url` | text | none (required) | an `https://` URL, or `http://` with `allow-http` | Where the zip is downloaded from. `${NAME}` reads an environment variable. An entry without a URL is skipped with a warning. |
| `remote-packs.<alias>.refresh` | text | `"on-startup"` | `on-startup`, `on-reload`, `manual` | When it is downloaded again. `on-startup`: when the plugin starts and on `/pm reload`. `on-reload`: on `/pm reload` only. `manual`: only with `/pm fetch`. `/pm fetch` and `schedule` work whatever this says. |
| `remote-packs.<alias>.schedule` | text | none | `every <n>m`, `every <n>h`, `every <n>d`, or a five-field cron expression | Downloads it again on a timer, on top of `refresh`, and merges only when the zip's bytes changed. An invalid schedule is logged and ignored. |
| `remote-packs.<alias>.sha256` | text | none | 64 hex digits, optionally prefixed `sha256:` | Pins the pack to one exact zip. An invalid value skips the pack with a warning. |
| `remote-packs.<alias>.allow-http` | true/false | `false` | | Allows a plain `http://` URL. Leave off except for internal stores. |
| `remote-packs.<alias>.auth.type` | text | `"none"` | `none`, `bearer`, `basic` | How the download authenticates. An unknown type logs a warning and downloads without authentication. |
| `remote-packs.<alias>.auth.token` | text | none | | The bearer token, for `type: bearer`. `${NAME}` reads an environment variable. |
| `remote-packs.<alias>.auth.username` | text | none | | The user name, for `type: basic`. `${NAME}` works here too. |
| `remote-packs.<alias>.auth.password` | text | none | | The password, for `type: basic`. `${NAME}` works here too. |

The schedule takes an interval counted from the previous check (`every 30m`; units `m`, `h` and
`d`; at least one minute) or a cron expression in the server's time zone (`0 4 * * *`: minute,
hour, day of month, month, day of week). Cron fields take `*`, numbers, ranges (`1-5`), lists
(`1,15`) and steps (`*/15`); day of week is 0 to 7, where 0 and 7 are both Sunday. Names such as
`MON` or `JAN` are not supported. Scheduled checks run once a minute.

```yaml title="config.yml"
remote-packs:
  quality-armory:
    url: "https://github.com/user/repo/releases/latest/download/pack.zip"
    refresh: "on-startup"
    schedule: "every 6h"
    sha256: "<64 hex digits>"        # optional pin
    auth:
      type: "bearer"
      token: "${GITHUB_TOKEN}"
  internal-ui:
    url: "https://artifacts.internal.example.com/packs/ui-latest.zip"
    refresh: "on-reload"
    auth:
      type: "basic"
      username: "${ARTIFACT_USER}"
      password: "${ARTIFACT_PW}"
```

:::caution
PackMerger checks a remote pack only the way it checks every pack during a merge. You are trusting
whatever is at the URL. Point at a fixed release where you can, and set `sha256` to pin the exact
zip.
:::

Removing an alias from `remote-packs` deletes its cached copy on the next merge, so it stops being
merged. The download size is capped by [`merge.limits.max-remote-download-mb`](/packmerger/configuration/merge#size-limits).

## plugin-packs

Finds the packs other plugins generate and stages each one into `packs/.plugin-packs/<alias>.zip`
before every merge. The aliases of the built-in plugins are listed in
[Plugin packs](/packmerger/features/plugin-packs#built-in-plugins).

| Key | Type | Default | What it does |
|---|---|---|---|
| `plugin-packs.enabled` | true/false | `true` | Turns discovery of other plugins' packs on or off |
| `plugin-packs.merge-delay-seconds` | number | `10` | How long after startup the first merge waits, so other plugins have finished building their packs. The pack from before the restart is served meanwhile. `0` merges straight away. |
| `plugin-packs.watch.enabled` | true/false | `true` | Polls the plugins' pack files and merges when one changes, so `/oraxen reload`, `/iazip` and the like need no `/pm` command |
| `plugin-packs.watch.interval-seconds` | number | `5` | How often the files are polled (only sizes and timestamps are read). A change must hold for two polls before a merge starts. Minimum 1. |
| `plugin-packs.stability.polls` | number | `3` | Before a changed pack is copied, its size and modification time must stay the same for this many readings, so a pack still being written is never staged half-done. Minimum 1. |
| `plugin-packs.stability.interval-millis` | number | `1000` | Milliseconds between those readings |
| `plugin-packs.sources` | section | `{}` | Per-plugin overrides and your own sources (below) |

### plugin-packs.sources

Each key is an alias: a built-in one to change it, or a new one to add a plugin PackMerger does not
know.

| Key | Type | Default | What it does |
|---|---|---|---|
| `sources.<alias>.enabled` | true/false | `true` | `false` skips this plugin; its staged copy is deleted |
| `sources.<alias>.path` | text, or list of text | the built-in path | Where the pack is read from, relative to `plugins/` or absolute. With a list, the first path that exists is used. A path replaces a built-in download link. |
| `sources.<alias>.cluster` | true/false | the built-in's setting | The path is a folder holding several packs, which are combined into one. A folder that is not a pack itself but contains packs is treated as a cluster anyway. |
| `sources.<alias>.plugin` | text | the built-in plugin | The plugin that must be installed for this source to be used. A custom source without `plugin` is always used. |
| `sources.<alias>.url` | text | the built-in link | Replaces the download link of `mmoinventory` or `realisticsurvival` (or gives a custom source a download link) |

```yaml title="config.yml"
plugin-packs:
  enabled: true
  merge-delay-seconds: 10
  watch:
    enabled: true
    interval-seconds: 5
  stability:
    polls: 3
    interval-millis: 1000
  sources:
    oraxen:
      path: "Oraxen/pack/pack.zip"
    itemsadder:
      enabled: false
    my-plugin:                         # a plugin PackMerger does not know
      plugin: "MyPlugin"
      path: "MyPlugin/generated/resource_pack"
      cluster: true
```
