---
title: groups.yml
description: Every key in xInventories' groups.yml (worlds, patterns, priority, parent, regions, settings, conditions, templates and restrictions) and import-mapping.yml.
order: 45
sidebar_label: groups.yml
---

`plugins/xInventories/groups.yml` says which worlds share an inventory and what each group saves.
Apply changes with `/xinv reload`. How groups are chosen is explained on
[Groups and patterns](./features/groups.md); this page lists every key.

Commands and menus that change groups (`/xinv group`, `/xinv world`, `/xinv pattern`,
`/xinv restrict`, the group menus) write to this file at once. They update it key by key, so the
comments on the keys that stay are kept, and a group's settings are written only where the group
sets them itself.

## Layout

```yaml title="groups.yml"
groups:
  <group name>:
    worlds: []
    patterns: []
    regions: []
    priority: 0
    parent: null
    settings: {}
    conditions: {}
    template: {}
    restrictions: {}

default-group: survival

global-settings:
  notify-on-switch: true
  switch-sound: "ENTITY_ENDERMAN_TELEPORT"
  switch-sound-volume: 0.5
  switch-sound-pitch: 1.2
```

A groups.yml with no groups at all runs with one group, `survival`, holding `world`,
`world_nether` and `world_the_end`.

## Group keys

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `worlds` | list of names | `[]` | Worlds in this group, by exact name. A world named here always wins over a pattern. |
| `patterns` | list of regular expressions | `[]` | Worlds whose whole name matches one of these join the group, for example `skyblock_.*` or `^arena_[0-9]+$`. An invalid expression is ignored. |
| `regions` | list | `[]` | WorldGuard regions: `region_id` (in any world) or `world:region_id`. A player standing in one is in this group. See [Region groups](./features/region-groups.md). |
| `priority` | number | `0` | Decides between groups that match the same world, pattern, region or condition: the highest wins. |
| `parent` | group name or `null` | `null` | Inherit every setting this group does not set itself from that group (and its parent, and so on). Worlds, patterns and the other sections are not inherited. A circular chain is reported and the group uses its own settings. |
| `settings` | section | see below | What the group saves and how it behaves. |
| `conditions` | section | none | Only players who meet these are put in the group. See [Conditions](#conditions). |
| `template` | section | none | A starting inventory for the group. See [Template](#template). |
| `restrictions` | section | none | Items not allowed in the group. See [Restrictions](#restrictions). |

## settings

A setting the group does not set comes from its parent group, if it has one; otherwise from the
`player:` section of config.yml for the keys listed there, and otherwise from the default below.
What each one saves is explained on [Saved player state](./features/player-state.md).

| Key | Default | What it does |
|-----|---------|--------------|
| `save-inventory` | `true` (`player:`) | Inventory, armor and off hand. |
| `save-ender-chest` | `true` (`player:`) | Ender chest. |
| `save-health` | `true` (`player:`) | Health and maximum health. |
| `save-hunger` | `true` (`player:`) | Food level. |
| `save-saturation` | `true` (`player:`) | Saturation. |
| `save-exhaustion` | `true` (`player:`) | Exhaustion. |
| `save-experience` | `true` (`player:`) | Level and experience. |
| `save-potion-effects` | `true` (`player:`) | Active potion effects. |
| `save-gamemode` | `false` (`player:`) | The gamemode the player had in the group. |
| `save-flying` | `true` (`player:`) | Whether the player is flying. |
| `save-allow-flight` | `true` (`player:`) | Whether the player may fly. |
| `save-fall-distance` | `true` (`player:`) | Fall distance. |
| `save-fire-ticks` | `true` (`player:`) | Remaining burn time. |
| `save-maximum-air` | `true` (`player:`) | Maximum air. |
| `save-remaining-air` | `true` (`player:`) | Remaining air. |
| `save-display-name` | `false` (`player:`) | Display name. Off by default so it does not fight chat or nickname plugins. |
| `save-statistics` | `false` (`player:`) | Statistics. |
| `save-advancements` | `false` (`player:`) | Advancement progress. |
| `save-recipes` | `false` (`player:`) | Unlocked recipes. |
| `separate-gamemode-inventories` | `true` | Keep a separate inventory per gamemode in this group. See [Per-gamemode inventories](./features/gamemode-inventories.md). |
| `clear-on-join` | `false` | When a player enters the group (on join or a switch) with nothing stored for it, clear their inventory. |
| `clear-on-death` | `false` | Delete the player's stored inventory for this group when they die in it. |
| `separate-economy` | `true` | Reported to other plugins through the API (`hasGroupEconomy`). Balances are kept per group for every group while `economy.separate-by-group` is on. |
| `save-absorption` | `false` | Absorption hearts. |
| `save-held-slot` | `false` | The selected hotbar slot. |
| `save-freeze-ticks` | `false` | Freezing from powder snow. |
| `save-attributes` | `false` | Attribute base values and the attribute modifiers plugins or commands added. |
| `save-persistent-data` | `false` | The player's persistent data container, filtered by namespace. |
| `persistent-data-namespaces.allow` | `[]` | Namespaces kept per group; empty: every namespace not denied. |
| `persistent-data-namespaces.deny` | `[]` | Namespaces never kept per group (left alone on the player). |
| `save-respawn-point` | `false` | A respawn point per group, and respawns inside the group. |
| `save-location` | `false` | Remember the player's last location in the group (for `restore-location` and `/xinv return`). |
| `restore-location` | `never` | `never`, `at-spawn` or `always`: put the player back at their last location on a world change into the group. An unknown value is reported and read as `never`. |
| `enforce-gamemode` | `none` | `SURVIVAL`, `CREATIVE`, `ADVENTURE` or `SPECTATOR`: the gamemode set on entering the group. `none` sets nothing (and overrides a parent that enforces one). |

## conditions

A group with conditions only takes players who meet them. With `require-all: true` every condition
listed must pass; with `false`, one is enough. See
[Groups and patterns](./features/groups.md#conditions) for how conditional groups are chosen.

| Key | Type | What it does |
|-----|------|--------------|
| `permission` | text | The player has this permission. |
| `schedule` | list | Any of these time ranges is active. Each has `start` and `end` (`2026-12-24T18:00:00`, or with an offset `2026-12-24T18:00:00+01:00`) and an optional `timezone` (`Europe/Berlin`; default: the server's). |
| `cron` | text | The current minute matches a cron expression: `minute hour day-of-month month day-of-week`, with `*`, numbers, ranges `a-b`, lists `a,b`, steps `*/n`, month names `JAN`-`DEC` and day names `SUN`-`SAT` (0 is Sunday). Server time. |
| `placeholder` | section | One PlaceholderAPI check: `placeholder` (such as `%player_level%`), `operator` and `value`. |
| `placeholders` | list | Several checks of the same shape. |
| `require-all` | true/false | Default `true`. |

Operators: `=` or `==` (`EQUALS`), `!=` or `<>` (`NOT_EQUALS`), `>` (`GREATER_THAN`), `<`
(`LESS_THAN`), `>=` (`GREATER_OR_EQUAL`), `<=` (`LESS_OR_EQUAL`) and `CONTAINS`. Numbers are
compared as numbers, anything else as text, ignoring case. Without PlaceholderAPI, placeholder
conditions fail.

## template

A template is a saved inventory, made with `/xinv template create`. See
[Templates, restrictions and shared slots](./features/templates-and-restrictions.md#templates).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `enabled` | true/false | `false` | Use a template in this group. |
| `template-name` | text | the group's name | Which template. |
| `apply-on` | text | `NONE` | `JOIN`: every time a player enters the group. `FIRST_JOIN`: the first time each player enters it. `MANUAL` or `NONE`: never by itself (staff commands and `/xinv reset` only). |
| `allow-reset` | true/false | `false` | Players may reset their inventory to the template with `/xinv reset`. |
| `clear-inventory-first` | true/false | `true` | Clear the inventory before the template is applied. |

## restrictions

Items that may not be brought into the group. See
[Templates, restrictions and shared slots](./features/templates-and-restrictions.md#item-restrictions).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `mode` | text | `NONE` | `BLACKLIST`: the patterns in `blacklist` are not allowed. `WHITELIST`: only the patterns in `whitelist` are allowed. `NONE`: off. |
| `on-violation` | text | `REMOVE` | `REMOVE`: take the items away. `DROP`: drop them at the player's feet. `MOVE_TO_VAULT`: put them in the player's confiscation vault (`/xinv vault`). `PREVENT`: cancel the inventory switch. |
| `notify-player` | true/false | `true` | Tell the player which items were removed. |
| `notify-admins` | true/false | `true` | Tell online admins. |
| `blacklist` | list | `[]` | Item patterns for `BLACKLIST`. |
| `whitelist` | list | `[]` | Item patterns for `WHITELIST`. |
| `strip-on-exit` | list | `[]` | Item patterns taken from players when they leave the group (with `on-violation`), whatever the mode. |

## default-group and global-settings

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `default-group` | group name | `survival` | The group of every world no group names or matches. If it does not exist, an empty group of that name is created. It cannot be deleted by command. |
| `global-settings.notify-on-switch` | true/false | `true` | Tell players when their inventory switches (`inventory-switched` message). |
| `global-settings.switch-sound` | sound name or `null` | `ENTITY_ENDERMAN_TELEPORT` | Sound played on a switch. `null` for none. An unknown sound plays nothing. |
| `global-settings.switch-sound-volume` | decimal | `0.5` | Sound volume. |
| `global-settings.switch-sound-pitch` | decimal | `1.2` | Sound pitch. |

## Examples

### Survival, creative and minigames

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world", "world_nether", "world_the_end"]
    patterns: ["^smp_.*"]
    priority: 10
    settings:
      separate-gamemode-inventories: true

  creative:
    worlds: ["creative"]
    patterns: ["^build_.*"]
    priority: 20
    settings:
      save-health: false
      save-hunger: false
      save-experience: false
      save-potion-effects: false
      separate-gamemode-inventories: false
      enforce-gamemode: CREATIVE          # xinventories.gamemode.bypass keeps your own

  minigames:
    worlds: ["lobby"]
    patterns: ["^arena_.*"]
    priority: 30
    settings:
      save-health: false
      save-experience: false
      save-ender-chest: false
      separate-gamemode-inventories: false
    template:                             # a fresh kit every time players come in
      enabled: true
      template-name: arena_kit
      apply-on: JOIN
      clear-inventory-first: true

default-group: survival
```

### A child group that inherits

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world", "world_nether", "world_the_end"]
    priority: 10
    settings:
      save-location: true
      restore-location: at-spawn

  resource:
    worlds: ["resource", "resource_nether"]
    priority: 10
    parent: survival      # everything survival sets ...
    settings:
      save-ender-chest: false   # ... except this
```

### A VIP inventory and a weekend event

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world"]
    priority: 20

  vip_survival:
    worlds: ["world"]
    priority: 10            # lower than survival: see the caution on conditional groups
    conditions:
      permission: "xinventories.group.vip"

  weekend_event:            # no worlds or patterns: applies in every world
    priority: 100
    conditions:
      cron: "* 18-22 * * FRI,SAT"   # Friday and Saturday, 18:00-22:59
```

## import-mapping.yml

`plugins/xInventories/import-mapping.yml` says which of your groups each group of another plugin
goes into during an import. It is written by `/xinv import mapping <source>` and used only when
its `source` is the source being imported; otherwise every source group goes into the group of
the same name. See [Importing from other plugins](./features/importing.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `source` | text | `""` | The source this mapping is for: `pwi`, `mvi`, `myworlds`, `husksync` or `mpdb`. |
| `mappings.<source group>` | group name | | The xInventories group the source group goes into. |
| `options.overwriteExisting` | true/false | `false` | Replace data a player already has in the target group. When false, those players are skipped. |
| `options.importBalances` | true/false | `true` | Import economy balances where the source has them. |
| `options.createMissingGroups` | true/false | `true` | Create target groups that do not exist. |
| `options.batchSize` | number | `100` | Players processed per batch. |
| `options.dryRun` | true/false | `false` | Go through the import without writing anything. |
| `options.useApiWhenAvailable` | true/false | `true` | Read through the source plugin when it is loaded. |
| `options.deleteSourceAfter` | true/false | `false` | Not used: the source data is never deleted. |
| `options.importOfflinePlayers` | true/false | `true` | Not used: every player found is imported. |

```yaml title="import-mapping.yml"
source: pwi
mappings:
  default: survival
  survival_worlds: survival
  creative_worlds: creative
options:
  overwriteExisting: false
  importBalances: true
  createMissingGroups: true
  batchSize: 100
  dryRun: false
```
