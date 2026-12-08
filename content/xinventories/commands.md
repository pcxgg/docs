---
title: Commands
description: Every xInventories command and subcommand, with its syntax, permission and an example.
order: 20
---

Every command is a subcommand of `/xinventories`, which has the aliases `/xinv` and `/xi`. Running
`/xinv` alone, or `/xinv help [page]`, lists the commands you have permission for, eight to a page;
on Paper, clicking one puts it in your chat box.

`<angle brackets>` are required, `[square brackets]` are optional, and `a|b` means one of them. A
player name can be anyone who has played on the server unless the table says the player must be
online. Permissions are explained on the [Permissions](./permissions.md) page.

To use a subcommand you need its permission in the tables below. Some subcommands check a second
permission for part of what they do; the tables name it.

## Everyday

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv whoami` (`who`, `me`) | Shows your world, group, gamemode, why you are in that group, the conditions you meet and fail, other groups that would match, and any lock on your inventory. Players only. | `xinventories.command` |
| `/xinv return [group]` (`back`) | Teleports you to your last location in a group, after a safety check. Without a group: the group you were in before this one. Needs `save-location` in that group. Players only. | `xinventories.command.return` |
| `/xinv mine view <group>` (`my`) | Opens a read-only copy of what you have stored in another group, for your current gamemode. Not in creative mode. Needs `self-service.view.enabled`. Players only. | `xinventories.command.mine` |
| `/xinv mine death` | Gives back what you dropped at your last death and nobody picked up. Needs `self-service.death-restore.enabled`. Players only. | `xinventories.command.mine` and `xinventories.command.mine.death` |
| `/xinv reset [group]` (`resetinv`, `resetinventory`) | Resets your inventory to the template of the group you are in, when the group allows it (`allow-reset`). Only the group you are in. Players only. | `xinventories.reset` |
| `/xinv vault` (`confiscated`, `confiscation`) | Opens your confiscation vault: items a restriction took from you. Players only. | `xinventories.command.vault` |
| `/xinv vault claim` | Gives you back every item in your vault. | `xinventories.command.vault` |
| `/xinv vault count [player]` | Shows how many confiscated items you, or another player, have. | `xinventories.command.vault` (others: `.vault.others`) |

```text
/xinv whoami
/xinv return survival
/xinv mine view creative
```

## Admin menu

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv gui` (`menu`, `admin`) | Opens the admin menu: groups, worlds, players, storage, templates, group browser, bulk operations and search. Players only. | `xinventories.command.gui` |
| `/xinv gui templates` | Template manager. | also `xinventories.admin.templates` |
| `/xinv gui groups` | Group browser with player counts and quick actions. | also `xinventories.admin.groups` |
| `/xinv gui bulk` | Bulk operations menu. | also `xinventories.admin.bulk` |
| `/xinv gui search [name <text>\|material <material>\|enchantment <enchantment>]` | Searches every stored inventory for an item. | also `xinventories.admin.search` |
| `/xinv gui lookup [text]` | Player lookup by name. | `xinventories.command.gui` |
| `/xinv gui editor <player> [group]` | Edits a player's stored inventory in a group (default: the group you are in). | also `xinventories.admin.edit` |
| `/xinv gui versions <player> [group]` | Browses a player's inventory history. | also `xinventories.admin.versions` |
| `/xinv gui deaths <player>` | Browses a player's death records. | also `xinventories.admin.deaths` |
| `/xinv gui compare <player1> <player2>` | Shows two players' inventories side by side. | also `xinventories.admin.compare` |

```text
/xinv gui editor Steve creative
/xinv gui search material ELYTRA
```

## Groups, worlds and patterns

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv group list` (`groups`, `g`) | Lists the groups and how many worlds each names. | `xinventories.command.group` |
| `/xinv group info <name>` | Shows a group's worlds, patterns, priority and parent. | `xinventories.command.group` |
| `/xinv group create <name>` | Creates an empty group and writes it to groups.yml. | `xinventories.command.group` |
| `/xinv group delete <name>` (`remove`) | Deletes a group. The default group cannot be deleted. | `xinventories.command.group` |
| `/xinv conditions <group>` (`cond`) | Shows a group's conditions: AND or OR, permission, schedule (marked when active), cron and placeholders. | `xinventories.command.group` |
| `/xinv world list` (`worlds`, `w`) | Lists every loaded world with its group, and whether it got there by name, pattern or as the default. | `xinventories.command.world` |
| `/xinv world assign <world> <group>` (`set`) | Adds a loaded world to a group's `worlds`. | `xinventories.command.world` |
| `/xinv world unassign <world>` (`remove`) | Removes a world from the group that names it. | `xinventories.command.world` |
| `/xinv pattern list <group>` (`patterns`, `p`) | Lists a group's patterns. | `xinventories.command.pattern` |
| `/xinv pattern add <group> <regex>` | Adds a regular expression to a group's patterns. An invalid one is refused. | `xinventories.command.pattern` |
| `/xinv pattern remove <group> <regex>` (`delete`) | Removes a pattern. | `xinventories.command.pattern` |

```text
/xinv group create skyblock
/xinv pattern add skyblock skyblock_.*
/xinv world assign skyblock_lobby skyblock
```

Changes made by command are written to groups.yml at once. See
[Groups and patterns](./features/groups.md).

## Saving and loading

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv save [player]` | Saves your inventory, or an online player's, to the group they are in. | `xinventories.command.save` (others: `.save.others`) |
| `/xinv load <player> [group]` | Loads an online player's stored inventory for a group (default: their world's group) onto them. | `xinventories.command.load` |
| `/xinv reload` | Reloads config.yml, groups.yml and the message files. A changed `storage.type` (or its connection settings) switches the storage backend. A file that cannot be read cancels the reload and is listed. | `xinventories.command.reload` |

## History, deaths and snapshots

These need `versioning.enabled` or `death-recovery.enabled` in config.yml. IDs can be shortened to
their first eight characters, as the lists show them.

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv history <player> [group]` (`hist`, `versions`) | Lists a player's last 10 inventory versions, newest first, with their trigger and age. | `xinventories.command.history` |
| `/xinv restore <player> <version-id>` (`rollback`) | Restores a version onto an online player. Their current inventory is kept as a new version first. | `xinventories.command.restore` |
| `/xinv snapshot <player> [reason]` (`snap`) | Stores a version of an online player's inventory now. Needs `versioning.trigger-on.manual`. | `xinventories.command.snapshot` |
| `/xinv deaths <player>` (`death`) | Lists a player's last 10 deaths: location, cause, age. | `xinventories.command.deaths` |
| `/xinv deaths <player> view <death-id>` | Shows one death in detail: time, location, cause, items. | `xinventories.command.deaths` |
| `/xinv deaths <player> restore <death-id>` | Gives an online player the inventory they had when they died. | `xinventories.command.deaths` and `.deaths.restore` |

```text
/xinv history Steve survival
/xinv restore Steve 3f9a2c1d
/xinv deaths Steve restore 7b01e4aa
```

See [History and death recovery](./features/history-and-deaths.md).

## Templates, restrictions and locks

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv template list` (`templates`, `tmpl`) | Lists the templates. | `xinventories.command.template` |
| `/xinv template view <name>` | Shows a template's name, description, creator, item count, level and effects. | `xinventories.command.template` |
| `/xinv template create <name> [player]` | Creates a template from your inventory, or an online player's. | also `.template.create` |
| `/xinv template apply <name> <player>` | Clears an online player's inventory and applies a template. | also `.template.apply` |
| `/xinv template edit <name>` | Opens the template editor menu. Players only. | also `.template.edit` |
| `/xinv template delete <name>` | Deletes a template. | also `.template.delete` |
| `/xinv template reload` | Reloads the templates from `plugins/xInventories/templates/`. | also `.template.reload` |
| `/xinv restrict <group> list` (`restriction`, `restrictions`) | Shows a group's restriction mode, action, patterns and strip-on-exit patterns. | `xinventories.command.restrict` |
| `/xinv restrict <group> mode <blacklist\|whitelist\|none>` | Sets the restriction mode (`black`, `white`, `off` and `disable` also work). | `xinventories.command.restrict` |
| `/xinv restrict <group> add <pattern>` | Adds an item pattern to the list of the current mode. | `xinventories.command.restrict` |
| `/xinv restrict <group> remove <pattern>` | Removes an item pattern. | `xinventories.command.restrict` |
| `/xinv restrict <group> strip add\|remove <pattern>` | Adds or removes a pattern taken from players when they leave the group. | `xinventories.command.restrict` |
| `/xinv restrict <group> test` | Tests the item in your main hand against the group's restrictions. Players only. | `xinventories.command.restrict` |
| `/xinv lock <player> [duration] [reason]` (`freeze`) | Locks a player's inventory: no clicks, drags, drops, pickups or hand swaps. The duration (`30s`, `10m`, `2h`, `1d`, `1w`) may come first or last; without one the lock lasts until removed. | `xinventories.command.lock` |
| `/xinv lock list` | Lists the locked players. | `xinventories.command.lock` |
| `/xinv lock status <player>` | Shows one player's lock. | `xinventories.command.lock` |
| `/xinv unlock <player>` (`unfreeze`) | Removes a lock. | `xinventories.command.lock` |

```text
/xinv template create pvp_kit
/xinv restrict arena mode blacklist
/xinv restrict arena add *:SHARPNESS:5+
/xinv lock Steve 30m checking a dupe report
```

See [Templates, restrictions and shared slots](./features/templates-and-restrictions.md) and
[Staff tools](./features/staff-tools.md#inventory-locks).

## Staff tools

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv merge <player> <source> <target> [combine\|replace\|keep_higher\|manual] [--preview]` (`combine`) | Merges a player's inventory from one group into another (default strategy `combine`). Runs at once unless `--preview` is given or `manual` finds conflicts. | `xinventories.admin.merge` |
| `/xinv merge confirm` / `cancel` / `gui` | Confirms, cancels or opens the menu of your pending merge. Players only. | `xinventories.admin.merge` |
| `/xinv bulk clear <group> [--confirm]` | Deletes every player's stored inventory in a group. Without `--confirm` it only warns. | `xinventories.admin.bulk` |
| `/xinv bulk apply-template <group> <template> [--confirm]` | Applies a template to every player's stored inventory in a group. | `xinventories.admin.bulk` |
| `/xinv bulk reset-stats <group> [--confirm]` | Resets the stored player state of everyone in a group (health, hunger, experience, effects, statistics, flight and more); items are kept. | `xinventories.admin.bulk` |
| `/xinv bulk export <group> <file>` | Exports a group to `exports/<file>.json`. | `xinventories.admin.bulk` |
| `/xinv bulk status` / `cancel <operation-id>` | Lists running bulk operations, or cancels one. | `xinventories.admin.bulk` |
| `/xinv export <player> [group] [file]` (`exp`) | Exports one player's inventory in a group to JSON in `exports/`. Without a group, an online player's current group. | `xinventories.admin.export` |
| `/xinv export all <group> [file]` | Exports every player in a group. | `xinventories.admin.export` |
| `/xinv export list` | Lists the files in `exports/`. | `xinventories.admin.export` |
| `/xinv importjson <player> <file> [group] [--overwrite]` (`impjson`, `jsonimport`) | Imports one player from a JSON file. Existing data is skipped unless `--overwrite` (`-o`). | `xinventories.admin.import` |
| `/xinv importjson bulk <file> [group] [--overwrite]` | Imports every player in a bulk export. | `xinventories.admin.import` |
| `/xinv importjson validate <file>` | Checks a file without importing. | `xinventories.admin.import` |
| `/xinv audit <player> [--limit n]` | Shows a player's audit entries (default 50). | `xinventories.admin.audit` |
| `/xinv audit search <action> [--from yyyy-MM-dd] [--to yyyy-MM-dd] [--limit n]` | Finds entries by action. | `xinventories.admin.audit` |
| `/xinv audit export <file> [--from yyyy-MM-dd] [--to yyyy-MM-dd]` | Writes entries (default: the last 30 days) to `exports/<file>.csv`. | also `.audit.export` |
| `/xinv audit stats` | Shows the entry count, size and retention. | `xinventories.admin.audit` |
| `/xinv stats [cache\|storage\|performance]` (`metrics`, `statistics`) | Shows plugin statistics. | `xinventories.admin.stats` |
| `/xinv tempgroup assign <player> <group> <duration>` (`tg`, `tempg`) | Puts an online player in a group for a time (`1h30m`, `2d`, `45s`), then returns them. | `xinventories.admin.tempgroup` |
| `/xinv tempgroup remove <player>` | Ends a temporary group now. | `xinventories.admin.tempgroup` |
| `/xinv tempgroup extend <player> <duration>` | Adds time to a temporary group. | `xinventories.admin.tempgroup` |
| `/xinv tempgroup list [player]` / `info <player>` | Lists temporary groups, or shows one. | `xinventories.admin.tempgroup` |
| `/xinv expiration status` (`expire`, `cleanup`) | Shows the data expiration settings and the next scheduled run. | `xinventories.admin.expiration` |
| `/xinv expiration preview [days]` | Lists players inactive for that many days (default: `expiration.inactivity-days`). | `xinventories.admin.expiration` |
| `/xinv expiration run [--confirm\|--dry-run]` | Deletes the stored data of inactive players. Without a flag it only asks for confirmation. | `xinventories.admin.expiration` |
| `/xinv expiration exclude\|unexclude <player>` / `list` | Keeps a player's data from expiring, undoes that, or lists them. | `xinventories.admin.expiration` |

```text
/xinv merge Steve creative survival --preview
/xinv bulk clear minigames --confirm
/xinv audit search INVENTORY_CLEAR --from 2026-11-01
/xinv tempgroup assign Steve event 2h
```

See [Staff tools](./features/staff-tools.md).

## Storage and maintenance

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv backup create [name]` (`backups`) | Writes a backup of every stored inventory to the `backup.directory` folder. | `xinventories.command.backup` |
| `/xinv backup list` | Lists the backups with their ID, time and size. | `xinventories.command.backup` |
| `/xinv backup restore <id> [confirm]` | Restores a backup over the current data. Without `confirm` it only warns. | `xinventories.command.backup` |
| `/xinv backup delete <id>` | Deletes a backup. | `xinventories.command.backup` |
| `/xinv convert <from> <to>` (`migrate`) | Copies every stored inventory from one storage type to another: `yaml`, `sqlite`, `mysql`, `mariadb`, `postgresql`. | `xinventories.command.convert` |
| `/xinv itemformat [status]` | Shows the item format in config and the one new saves use, and the last conversion. | `xinventories.command.itemformat` |
| `/xinv itemformat verify` | Reads every stored record and counts them by item format. | `xinventories.command.itemformat` |
| `/xinv itemformat migrate [bukkit\|paper-bytes]` | Backs up and converts every stored record to an item format (default: the configured one). | `xinventories.command.itemformat` |
| `/xinv cache stats` | Shows the cache size, hits, misses and evictions. | `xinventories.command.cache` |
| `/xinv cache clear [player]` | Empties the cache, or one player's entries. | `xinventories.command.cache` |
| `/xinv debug [info\|player [player]\|storage]` | Shows version, storage and cache state, or a player's group, bypass and snapshot. | `xinventories.command.debug` |
| `/xinv import detect` | Lists the plugins xInventories can import from that have data. | `xinventories.command.import` |
| `/xinv import preview <source>` | Shows what an import would do. | `xinventories.command.import` |
| `/xinv import <source> [--confirm]` | Imports. Without `--confirm` (`-c`) it shows the preview. Sources: `pwi`, `mvi`, `myworlds`, `husksync`, `mpdb`. | `xinventories.command.import` |
| `/xinv import mapping <source>` | Shows how the source's groups map to yours, and writes `import-mapping.yml` if there is none for it. | `xinventories.command.import` |
| `/xinv import report` | Shows the full report of the last import. | `xinventories.command.import` |
| `/xinv balance [player] [group]` (`bal`, `money`) | Shows your balances, or a player's, per group (with a total). | `xinventories.command.balance` |
| `/xinv balance set <player> <group> <amount>` | Sets a player's balance in a group. | also `.balance.set` |
| `/xinv balance transfer <player> <from> <to> <amount>` | Moves money between a player's groups. | also `.balance.transfer` |
| `/xinv sync [status]` (`network`) | Shows network sync status and settings. | `xinventories.command.sync` |
| `/xinv sync servers` / `locks` / `stats` | Lists the servers with their health, the online players' network locks, or sync statistics. | `xinventories.command.sync` |
| `/xinv sync lock <player>` | Shows which server holds a player's network lock. | `xinventories.command.sync` |
| `/xinv sync unlock <player>` | Releases a player's network lock by force. | also `.sync.unlock` |
| `/xinv sync invalidate <player>` | Drops a player's cached data here and on every other server. | `xinventories.command.sync` |

```text
/xinv backup create before-reset
/xinv convert yaml sqlite
/xinv itemformat migrate bukkit
/xinv import mvi --confirm
```

See [Storage and networks](./storage-and-networks.md) and
[Importing from other plugins](./features/importing.md).

## Updates and reports

These use the PCX service (`api.pcx.sh`). Each also needs its switch under `service:` in
config.yml; with the switch off the subcommand is left out of the help and tab completion, and
typing it names the switch to turn on.

| Command | What it does | Permission |
|---------|--------------|------------|
| `/xinv changelog` | Lists the five most recent xInventories releases with their notes. Needs `service.changelog`. | `xinventories.changelog` |
| `/xinv language download <code>` | Downloads a translation of the messages, checks its checksum and saves it as `messages_<code>.yml`, the code in lower case with an underscore (`pt-BR` gives `messages_pt_br.yml`). An edited copy is backed up first. Needs `service.languages`. | `xinventories.language` |
| `/xinv report [notes]` | Prepares an error report (the last error, config.yml with secrets stripped, your notes), shows what it holds and writes it to `report-preview.txt`. Sends nothing. Needs `service.reports`. | `xinventories.report` |
| `/xinv report confirm` | Sends the report you prepared, within five minutes, and answers with its `paste.pcx.sh` link. | `xinventories.report` |

```text
/xinv changelog
/xinv language download nl
/xinv report Happens after /xinv reload
/xinv report confirm
```

See [Updates and reports](./features/updates-and-reports.md).
