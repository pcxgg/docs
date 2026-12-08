---
title: Plugin packs
description: How PackMerger finds the packs other plugins generate, merges them, and stops those plugins from sending a second pack.
order: 20
---

Many plugins generate a resource pack of their own: item plugins, model plugins, HUD plugins.
PackMerger finds each one's current pack and copies it into `packs/.plugin-packs/<alias>.zip`
before every merge, so you never export and copy files by hand. Plugin packs go through the same
[format-aware merge](/packmerger/features/merging) as your own packs: two plugins that both add
CustomModelData entries to the same item are combined, and where two files cannot be combined the
higher-priority one wins and the clash is logged.

Put a plugin pack in the priority order by its alias:

```yaml title="config.yml"
priority:
  - "server-textures.zip"
  - "nexo"
  - "modelengine"
```

## Built-in plugins

Paths are relative to `plugins/`. A plugin's pack is only used while that plugin is installed.

| Alias | Plugin | Where the pack is read from |
|---|---|---|
| `oraxen` | Oraxen | `Oraxen/pack/pack.zip` |
| `nexo` | Nexo | `Nexo/pack/pack.zip` |
| `itemsadder` | ItemsAdder | `ItemsAdder/output/generated.zip` |
| `modelengine` | ModelEngine | `ModelEngine/resource pack.zip`, or the `ModelEngine/resource pack` folder |
| `elitemobs` | EliteMobs | `EliteMobs/resource_pack` (a cluster); older versions: `EliteMobs/resourcepack.zip` or `EliteMobs/resourcepackv2` |
| `freeminecraftmodels` | FreeMinecraftModels | `FreeMinecraftModels/output/FreeMinecraftModels.zip` (or `FreeMinecraftModels/resourcepack.zip`), plus `FreeMinecraftModels/resource_pack` (a cluster) |
| `nova` | Nova | `Nova/resource_pack/ResourcePack.zip` |
| `betterhud` | BetterHUD | `BetterHUD/build.zip` |
| `valhallammo` | ValhallaMMO | `ValhallaMMO/resourcepack` (a folder) |
| `vane` | vane-core | `vane-resource-pack.zip`, in `plugins/` or in the server folder |
| `backpackplus` | BackpackPlus | `BackpackPlus/pack/resourcepack.zip` |
| `betterstructures` | BetterStructures | `BetterStructures/resource_pack` (a cluster) |
| `cannonrtp` | CannonRTP | `CannonRTP/resource_pack` (a cluster) |
| `eternaltd` | EternalTD | `EternalTD/resource_pack` (a cluster) |
| `infinitevehicles` | InfiniteVehicles | `InfiniteVehicles/InfiniteModelPack.zip` |
| `megablocksurvivors` | MegaBlockSurvivors | `MegaBlockSurvivors/resourcepack` or `MegaBlockSurvivors/resource_pack` |
| `resurrectionchest` | ResurrectionChest | `ResurrectionChest/resource_pack` (a cluster) |
| `bettermodel` | BetterModel | `BetterModel/build.zip`, or the `BetterModel/build` folder |
| `mythiccrucible` | MythicCrucible | `MythicMobs/resource-pack.zip`, `MythicMobs/resourcepack.zip`, or the `MythicMobs/resourcepack` folder |
| `craftengine` | CraftEngine | `CraftEngine/generated/resource_pack.zip`, or the folder of the same name |
| `mmoinventory` | MMOInventory | Downloaded from the author's published link (see below) |
| `realisticsurvival` | RealisticSurvival | Downloaded from the author's published link (see below) |

Where a row lists several paths, the first one that exists is used. The BetterModel,
MythicCrucible and CraftEngine paths follow those plugins' documented default output (BetterModel
1.x, MythicCrucible 5.x, CraftEngine 0.0.x). If your version writes its pack somewhere else, set
`path` as shown in [Overrides and your own plugins](#overrides-and-your-own-plugins).

:::note[Downloads for MMOInventory and RealisticSurvival]
These two plugins only publish their pack as a download. When, and only when, one of them is
installed, PackMerger downloads its pack from the author's Dropbox link on startup and on
`/pm reload`, and caches it in `packs/.plugin-packs/`. Set `sources.<alias>.enabled: false` to
stop that, `sources.<alias>.path` to use a local copy, or `sources.<alias>.url` if the link moves.
:::

## How staging works

- **Clusters.** A cluster is a folder that holds several packs (folders or zips). They are combined
  into one staged pack: the alphabetically first pack wins plain-file clashes, and language, atlas,
  sounds and model JSON is merged. A folder that is not a pack itself but contains packs is treated
  as a cluster automatically.
- **Checks.** A staged source must have `pack.mcmeta` or `assets/` at its root; a zip wrapped in a
  single folder is unwrapped. Anything else, including a zip that cannot be read, is skipped with a
  console line and listed in the notice admins see on join.
- **No half-written packs.** A changed source is only copied once its size and modification time
  have stayed the same for `plugin-packs.stability.polls` readings (3, one second apart). A source
  that is still being written is tried again once it settles; the previous staged copy stays in use
  meanwhile. If a pack keeps changing, PackMerger gives up until the next `/pm merge` and says so.
- **Merging again on rebuild.** `plugin-packs.watch` (on, every 5 seconds) polls the source files
  and merges when a plugin rebuilds its pack, so `/oraxen reload`, `/iazip` and the like need no
  `/pm` command. `/pm merge` forces a merge at any time.
- **Startup delay.** Other plugins build their packs as they start, so the first merge waits
  `plugin-packs.merge-delay-seconds` (10). The pack from before the restart is offered meanwhile.
- **Cleanup.** When a plugin is removed, its source is disabled, or its pack disappears, the staged
  copy is deleted so it stops being merged.

`/pm status` lists the plugin packs that were merged and, for each detected plugin, its state:
`merged`, `waiting for its pack to finish writing`, `disabled in config`,
`installed, no generated pack found`, `not a resource pack` or `failed`.

## Overrides and your own plugins

Every alias can be changed under `plugin-packs.sources`, and any alias that is not built in becomes
a new source, so a plugin PackMerger does not know yet needs no update.

```yaml title="config.yml"
plugin-packs:
  sources:
    craftengine:
      path: "CraftEngine/output/resource_pack.zip"   # your version writes elsewhere
    elitemobs:
      enabled: false                                 # do not merge this one
    my-plugin:                                       # a plugin PackMerger does not know
      plugin: "MyPlugin"                             # only while MyPlugin is installed
      path:                                          # first one that exists
        - "MyPlugin/generated/pack.zip"
        - "MyPlugin/generated/resource_pack"
      cluster: false
```

A custom source with neither `path` nor `url` is ignored with a warning. Every key is listed in
[Pack sources](/packmerger/configuration/sources#plugin-packssources).

## Other plugins hosting their own pack

ItemsAdder, Oraxen, Nexo and CraftEngine can upload and send their own pack. Next to PackMerger
that means two packs per player, and theirs can replace the merged one. PackMerger reads their
config on startup, on `/pm reload` and before every merge, and reports what it finds in the
console, in `/pm status`, and to admins a few seconds after they join. Nothing is changed until you
run `/pm fixup`.

| Plugin | File | Reported when | `/pm fixup` sets |
|---|---|---|---|
| ItemsAdder | `config.yml` | `resource-pack.hosting.self-host`, `simple_self_host`, `external-host` or `lobfile` has `.enabled: true` | Those to `false`, and `resource-pack.hosting.no-host.enabled` to `true` |
| ItemsAdder | `config.yml` | `resource-pack.hosting.external-host.url` is set (not an `example.com` placeholder) | Clears it |
| ItemsAdder | `config.yml` | `resource-pack.zip.protect-file-from-unzip.protection_1`, `protection_2` or `protection_3` (older versions: `.enabled` or `.extreme`) is `true`: the zip cannot be read | `false` |
| ItemsAdder | `config.yml` | `resource-pack.zip.compress-json-files` is `true`: the JSON cannot be merged reliably | `false` |
| Oraxen | `settings.yml` | `Pack.upload.enabled`, `Pack.dispatch.send` or `Pack.dispatch.send_pack` is `true` | `false` |
| Oraxen | `settings.yml` | `Pack.generation.protection` is `true`: the zip cannot be read | `false` |
| Nexo | `settings.yml` | `Pack.server.type` is set and not `NONE` | `NONE` |
| CraftEngine | `config.yml` | `resource-pack.delivery.send-on-join`, `resource-pack.delivery.auto-upload` or `resource-pack.delivery.resend-on-upload` is `true` | `false` |

Only keys that are present are checked: a missing key never produces a warning. CraftEngine's
`upload` and `send_pack` steps in a `resource-pack.workflows` list are not checked.

`/pm fixup <plugin>`:

1. copies the plugin's file next to itself as a backup, named like
   `config.yml.packmerger-backup-20261207-142500` (date and time);
2. writes the new values, keeping the file's comments, through a temporary file, and refuses if the
   file changed while it worked;
3. tells you what to run so the plugin picks up the change:

| Plugin | Run afterwards |
|---|---|
| ItemsAdder | `/iareload`, then `/iazip` |
| Oraxen | `/oraxen reload all` (or restart the server) |
| Nexo | `/nexo reload all` (or restart the server) |
| CraftEngine | `/ce reload` (or restart the server) |

PackMerger's watcher then merges the plugin's regenerated pack.

`/pm fixup dismiss` hides the current warnings. They are stored in
`plugins/PackMerger/dismissed-warnings.yml` by plugin, key and value, so a different setting shows
up again.
