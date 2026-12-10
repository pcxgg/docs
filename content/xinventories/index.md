---
title: xInventories
description: Separate inventories for every world, group of worlds or game mode, on Spigot, Paper and Folia.
order: 0
sidebar_label: Overview
---

xInventories keeps a separate inventory for each world, or each group of worlds, on your server.
Walk from survival into creative and your survival items are put away and waiting when you come
back: inventory, ender chest, experience, health, hunger and potion effects.

It is built for servers with more than one kind of world: survival next to creative, a minigame
lobby, a skyblock network. You decide which worlds share an inventory and which stand alone, and
xInventories handles every switch without losing or duplicating anything.

![The xInventories admin menu, titled xInventories Admin: a grid of buttons such as a chest, a grass block, a player head, a bookshelf, a compass, a gold ingot and a book, with a barrier at the bottom.](/screenshots/xinventories/xinventories-admin-menu.png "The admin menu (/xinv gui) opens every group, world, player and staff tool from one place.")

## Who it is for

- **Server owners** with several kinds of world who want each kind to keep its own items.
- **Networks** whose servers share one database and need a player's inventory to follow them
  safely from server to server.
- **Staff** who need to look at, edit, roll back or restore a player's inventory in any group.
- **Owners moving from another plugin**: Multiverse-Inventories, PerWorldInventory, MyWorlds,
  HuskSync or MySQLPlayerDataBridge.

## Features

- **World groups.** Group worlds by name or regular expression so they share an inventory;
  everything else stays separate. Groups can also follow permissions, schedules or placeholders.
  See [Groups and patterns](./features/groups.md).
- **Per-gamemode inventories.** Keep survival and creative apart inside the same group, if you
  want. See [Per-gamemode inventories](./features/gamemode-inventories.md).
- **Everything that belongs to the player.** Items, ender chest, experience, health and effects,
  and optionally last location, respawn point, statistics, advancements and more. See
  [Saved player state](./features/player-state.md).
- **Safe switches.** Players cannot drop or move items while a switch is in progress, and a record
  that cannot be read is set aside instead of being replaced with an empty inventory. See
  [Safe switches and anti-dupe](./features/safe-switches.md).
- **Region groups.** Give a WorldGuard region, such as an arena, its own inventory. See
  [Region groups](./features/region-groups.md).
- **History and death recovery.** Roll a player back to an earlier inventory or restore what they
  died with; players can be allowed to do the latter themselves. See
  [History and death recovery](./features/history-and-deaths.md).
- **Staff tools.** Menus to view and edit any player's inventory in any group, templates, item
  restrictions, locks, bulk operations and an audit log. See [Staff tools](./features/staff-tools.md)
  and [Templates, restrictions and shared slots](./features/templates-and-restrictions.md).
- **Storage that fits your server.** YAML, SQLite, MySQL, MariaDB or PostgreSQL, with one command
  to move between them. See [Storage and networks](./storage-and-networks.md).
- **Networks.** Carries inventories safely between servers that share a database, with an
  optional Velocity companion.
- **Importers.** Move over from Multiverse-Inventories, PerWorldInventory, MyWorlds, HuskSync or
  MySQLPlayerDataBridge. See [Importing from other plugins](./features/importing.md).
- **Integrations.** PlaceholderAPI, per-group Vault economy, LuckPerms contexts, Discord alerts.
  See [Integrations](./integrations.md).
- **Update notices and error reports.** Admins hear about new releases, announcements and known
  problems in the console and when they join, can list the changelog, download translations and
  send an error report they have read first. Every part can be switched off. See
  [Updates and reports](./features/updates-and-reports.md).
- **Languages and API.** Messages in each player's own language, and an API with events for other
  plugins. See [Messages and languages](./messages.md) and [For developers](./developers.md).

## Platforms and versions

| Platform | Versions |
|----------|----------|
| Paper | 1.20.5 to 26.3 |
| Folia | 1.20.5 to 26.3 |
| Spigot | 1.20.5 to 26.3 |
| Velocity (optional companion) | 3.4.0 and later |

One jar runs on Spigot, Paper and Folia. Every release is tested by hand and by an automated
end-to-end suite that boots real Paper, Folia and Spigot servers and plays through them with bots.

What differs by platform (the plugin also logs it at startup):

- **Spigot**: chat messages are plain coloured text, without click or hover actions. Importing
  MyWorlds player files and HuskSync data needs Paper, and Multiverse-Inventories items stored in
  Paper's byte format are skipped. The `paper-bytes` item format falls back to `bukkit`.
- **Folia**: everything that touches a player runs on the thread of the region they are in, and
  teleports are asynchronous. Folia does not fire a world change event, so xInventories checks each
  player's world once a tick on their own thread and switches when it changed; the switch starts at
  most one tick after the move.

Paper is recommended: Spigot has no click or hover actions in chat and lacks Paper's item format.

## Requirements

- **Java 21** or newer; **Java 25** for Minecraft 26.x servers. The Velocity companion needs Java
  17 or newer.
- No database on a single server: the default storage is YAML files in the plugin folder.
- Internet access on first start: xInventories downloads the libraries the server does not already
  provide from Maven Central and checks each against its SHA-256 checksum. The MariaDB and
  PostgreSQL drivers are downloaded the same way the first time they are needed.
- Optional plugins: [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/),
  [Vault](https://www.spigotmc.org/resources/vault.34315/) with an economy plugin,
  [LuckPerms](https://luckperms.net), [WorldGuard](https://enginehub.org/worldguard). A network
  that shares inventories between servers needs a MySQL, MariaDB or PostgreSQL database and Redis.

## Next steps

1. [Getting started](./getting-started.md): download, install and set up your first groups.
2. [Commands](./commands.md) and [Permissions](./permissions.md).
3. [config.yml](./configuration.md) and [groups.yml](./groups-yml.md), every key explained.

Found a bug or want a feature? [Open an issue](https://github.com/pcxgg/xinventories/issues).
xInventories is free and open source (MIT). If it is useful on your server, a
[donation](https://donate.pcx.sh) helps keep it
maintained.
