---
title: Getting started
description: Download xInventories, install it, set up your first world groups and upgrade from 1.2.
order: 10
---

## Download

xInventories is free. Get the latest release from <https://get.pcx.sh/xinventories> or from
[GitHub Releases](https://github.com/pcxgg/xinventories/releases), where every jar of every
release is attached.

| Jar | Goes on | Needed when |
|-----|---------|-------------|
| `xInventories-<version>.jar` | Spigot, Paper or Folia server, in `plugins/` | Always |
| `xInventories-Velocity-<version>.jar` | Velocity proxy, in `plugins/` | You run a network and want server switches handed off in order |

The SpigotMC page carries the server jar only; the Velocity jar is on GitHub Releases. Check the
[requirements](./index.md#requirements) first: Java 21 or newer (Java 25 for Minecraft 26.x).

## Install

1. Stop the server and put `xInventories-<version>.jar` in its `plugins/` folder.
2. Start the server. On first start xInventories downloads the libraries the server does not
   already provide from Maven Central into `plugins/xInventories/libraries/` and checks each one
   against its SHA-256 checksum, so the server needs internet access once.
3. xInventories writes its files to `plugins/xInventories/`:

   | File | What it holds |
   |------|---------------|
   | `config.yml` | Storage, cache, features, history, death recovery, sync and every other setting. See [config.yml](./configuration.md). |
   | `groups.yml` | Which worlds share an inventory and what each group saves. See [groups.yml](./groups-yml.md). |
   | `messages.yml` | Every player message, in English. See [Messages and languages](./messages.md). |
   | `messages_de.yml`, `messages_es.yml`, `messages_fr.yml` | German, Spanish and French translations. |
   | `data/` | Player inventories (YAML storage), history, death records, locks and audit log. |

:::caution[Vault economy]
With [Vault](https://www.spigotmc.org/resources/vault.34315/) installed, xInventories registers
itself as the server's Vault economy by default and keeps a separate balance per group, starting
at 0. If you want your economy plugin to keep one balance everywhere, set `economy.enabled: false`
(or `economy.separate-by-group: false`) in config.yml before players join. See
[Per-group economy](./integrations.md#per-group-economy-vault).
:::

## First setup

The bundled `groups.yml` has three groups. Worlds that are in none of them use the default group,
`survival`.

| Group | Worlds | Patterns | Priority |
|-------|--------|----------|----------|
| `survival` | `world`, `world_nether`, `world_the_end` | `^survival_.*`, `^smp_.*` | 10 |
| `creative` | `creative` | `^creative_.*`, `^build_.*` | 20 |
| `minigames` | `lobby` | `^minigame_.*`, `^game_.*`, `^arena_.*` | 30 |

1. **List your worlds and where they go.** Run `/xinv world list`. Each world is shown with its
   group and whether it got there by name, by pattern or as the default.
2. **Edit `groups.yml`** so each group lists the worlds that should share one inventory. A world
   named in `worlds` always wins over a pattern. For example, a survival server with a separate
   creative plot world:

   ```yaml title="groups.yml"
   groups:
     survival:
       worlds:
         - "world"
         - "world_nether"
         - "world_the_end"
       priority: 10
       settings:
         separate-gamemode-inventories: true
     creative:
       worlds:
         - "plots"
       priority: 20
       settings:
         save-health: false
         save-hunger: false
         save-experience: false
         separate-gamemode-inventories: false

   default-group: survival
   ```

3. **Run `/xinv reload`.** A file with a YAML error cancels the reload and keeps the settings in
   force; the command lists what could not be read.
4. **Check it.** Run `/xinv world list` again, then walk into each world and run `/xinv whoami`,
   which shows your group and why you are in it. Moving into another group shows
   `Inventory switched: survival → creative` and plays the switch sound.
5. **Coming from another inventory plugin?** Run `/xinv import detect` and follow
   [Importing from other plugins](./features/importing.md).

:::tip
You can also manage groups in game: `/xinv group create <name>`, `/xinv world assign <world>
<group>` and `/xinv pattern add <group> <regex>` write to groups.yml and keep the comments on the
keys that stay. See [Commands](./commands.md#groups-worlds-and-patterns).
:::

:::caution
Inventories are stored under the group's name. Renaming a group, or moving a world to another
group, does not move what players already have stored: they find the inventory of the group they
now land in. Use `/xinv merge` to move a player's items from one group to another (see
[Staff tools](./features/staff-tools.md#merging-two-groups)).
:::

## What to read next

- [Saved player state](./features/player-state.md): choose what each group keeps (health,
  experience, last location, respawn point and more).
- [History and death recovery](./features/history-and-deaths.md): on by default; know how to roll
  back and restore.
- [Storage and networks](./storage-and-networks.md): move from YAML to SQLite or a database, or
  share inventories across a network.

## Upgrading from 1.2

1. Make a backup of `plugins/xInventories/` (and of the database, if you use one).
2. Replace the jar and restart. Your config.yml, groups.yml and messages.yml are kept; settings
   they do not have use their defaults. SQL databases are upgraded at startup (the tables record
   their schema version in `<prefix>schema_version`).
3. Check these settings, which take effect as written once you run 1.3:
   - the `player:` section of config.yml: what every group saves unless groups.yml says otherwise;
   - `features.clear-on-death`: clears the stored inventory on death in every group when true;
   - `parent` in groups.yml: a child group inherits every setting it does not set itself;
   - groups with `conditions`: they are used when players join and change worlds.
4. Read the [changelog](https://github.com/pcxgg/xinventories/blob/main/CHANGELOG.md) for the
   full list of changes.
