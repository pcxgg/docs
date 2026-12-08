---
title: Validation settings
description: The validation section of config.yml - pack format checks, rollback, orphan detection, the vanilla asset index and lint limits.
order: 50
---

Every merge is validated before it is published. The `validation` section decides what counts as a
problem and what happens then. What each check looks at is described in
[Validation and inspection](/packmerger/features/validation-and-inspection).

## Checks and rollback

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `validation.pack-format-check` | text | `"warn"` | `warn`, `error`, `off` | Compares the merged `pack.mcmeta`'s format with the running Minecraft version. `warn` logs a warning, whatever the size of the mismatch. `error` counts it as a validation error, so with `rollback-on-errors` the pack is not shipped. `off` skips the check. |
| `validation.rollback-on-errors` | true/false | `true` | | When a merge has validation errors, keeps the previous merged pack live and throws the new one away. Only works once a previous pack exists; the very first merge ships even when broken, with an error in the console. |
| `validation.fail-on-warnings` | true/false | `false` | | Treats warnings (missing textures or models, invalid JSON in a non-critical file, orphans) as errors for rollback |
| `validation.detect-orphans` | true/false | `true` | | Looks for textures and sounds that no JSON file in the merged pack refers to, after every merge. Reported as warnings, never errors. |
| `validation.orphan-report-limit` | number | `20` | `1` or more | How many of the largest orphan files are listed in the validation result `/pm validate` shows (the console shows only their count) |

:::caution[fail-on-warnings and orphans]
Orphan files are warnings. With `fail-on-warnings: true`, a single unused texture blocks a merge.
Turn `detect-orphans` off when you turn `fail-on-warnings` on, unless that is what you want.
:::

The format check needs PackMerger to know the running Minecraft version's pack format. On a
Minecraft release newer than PackMerger knows, it says so once on startup and in the console, and
the check is skipped.

Missing-texture and missing-model warnings cover references into your own namespaces. A
`minecraft:` reference the merged pack does not ship is assumed to be a vanilla file and is not
reported, unless the vanilla asset index below is on and built.

## vanilla-assets

An index of the vanilla client's files for the running Minecraft version, so `minecraft:`
references can be checked against what the client really has (by validation and by `/pm lint`)
instead of being assumed to exist.

| Key | Type | Default | What it does |
|---|---|---|---|
| `validation.vanilla-assets.enabled` | true/false | `false` | Builds and uses the index |
| `validation.vanilla-assets.manifest-url` | text | `"https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"` | Where Mojang's version manifest is read from. A mirror in the same format works. Empty uses the default. |

The first time it is used for a Minecraft version, PackMerger reads Mojang's version manifest,
streams that version's client jar from Mojang (about 30 MB, SHA-1 checked; only the file names and
the atlas definitions are read, nothing is unpacked), adds the sound file names from the version's
asset index (about 0.6 MB; sounds are not in the jar), and caches the result in
`plugins/PackMerger/cache/vanilla-assets/<version>.idx.gz`. This runs in the background. Until it
is ready, or if the download fails (no outbound internet), the checks behave as with the index off
and the console says why. `/pm lint` and `/pm reload` try again.

## lint

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `validation.lint.max-texture-size` | number | `1024` | `0` or more | The largest texture width or height, in pixels, before `/pm lint` reports it. An animated texture's height (its strip of frames) is not checked. `0` turns the check off. |

## The whole section

```yaml title="config.yml"
validation:
  pack-format-check: "warn"
  rollback-on-errors: true
  fail-on-warnings: false
  detect-orphans: true
  orphan-report-limit: 20
  vanilla-assets:
    enabled: false
    manifest-url: "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"
  lint:
    max-texture-size: 1024
```
