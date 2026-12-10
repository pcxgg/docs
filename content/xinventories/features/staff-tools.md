---
title: Staff tools
description: The admin menu, the inventory editor, locks, merges, bulk operations, JSON export and import, the audit log, statistics and data expiration.
order: 80
---

## The admin menu

`/xinv gui` (permission `xinventories.command.gui`) opens the admin menu. The menus on this page
are shown as in xInventories 1.3.1 or later, which shows dates with the time zone and plain names
(Staff edit, Every group, Stone Bricks) where 1.3.0 shows internal ones (ADMIN_EDIT, ALL,
STONE_BRICKS).

| Button | Opens |
|--------|-------|
| Manage Groups | The groups: each group's worlds, patterns, settings and priority, and deleting it. |
| Manage Worlds | Every world and its group. |
| Player Management | Players; per player their stored inventory and ender chest in each group, Force Save and Force Load. |
| Storage Info | Storage type, cache and entry counts, in chat. |
| Template Manager | Templates: preview, edit, delete. Needs `xinventories.admin.templates`. |
| Group Browser | Groups with player counts and quick actions such as clear or apply a template. Needs `xinventories.admin.groups`. |
| Bulk Operations | Clear, apply a template, reset stats or export a whole group. Needs `xinventories.admin.bulk`. |
| Inventory Search | Find items by material, name or enchantment across every stored inventory. Needs `xinventories.admin.search`. |

![The admin menu, titled xInventories Admin, with its buttons in four rows and a barrier at the bottom.](/screenshots/xinventories/xinventories-admin-menu.png "The admin menu opens every group, world, player and staff tool from one place.")
![The admin menu with the player head hovered; its tooltip reads Player Management, View and manage player inventories, Click to browse players.](/screenshots/xinventories/xinventories-admin-menu-player-management.png "Player Management lists players and their stored inventories in every group.")

Each menu also has a direct command, such as `/xinv gui editor <player> [group]`; they are listed
on [Commands](../commands.md#admin-menu). Menu titles and item names are in English in every
language.

![The All Players menu with four player heads in the top row, and an arrow, a filter button, a paper and a barrier in the bottom row.](/screenshots/xinventories/xinventories-player-list.png "Player Management lists every player with stored data, online players first.")
![The menu titled Player: Alex, with a chest hovered; its tooltip reads survival, Has inventory data, Click to view inventory.](/screenshots/xinventories/xinventories-player-detail.png "A player's page shows which groups hold data for them; click one to open that inventory.")

![The menu titled Alex - survival: Alex's stored items at the top, the armor and a shield in a row below, then a row with an experience bottle, a golden apple, a sword, an arrow and an ender chest.](/screenshots/xinventories/xinventories-player-inventory.png "Alex's stored survival inventory with armor, off hand and a link to the ender chest.")
![The World Management menu with three grass-like world icons; the hovered one reads world_creative_plots, Group: creative, Explicitly assigned, Left-click: Cycle to next group, Right-click: Remove assignment.](/screenshots/xinventories/xinventories-world-manager.png "Manage Worlds shows every loaded world with its group; click a world to move it to another group.")

![The Group Browser menu with three groups; the tooltip of survival lists 4 players (1 online), 3 worlds, 2 patterns, priority 10, the worlds world, world_nether and world_the_end, and Left-click: View details, Right-click: Quick actions.](/screenshots/xinventories/xinventories-group-browser.png "The group browser shows each group's players and worlds; right-click for quick actions.")
![The Player Lookup menu with a name tag, a clock and two player heads, and an arrow, a book and a barrier in the bottom row.](/screenshots/xinventories/xinventories-player-lookup.png "Player lookup finds a player by name and opens their stored data.")

![The Inventory Search menu with three buttons: a diamond, an enchanted book and a name tag, for searching by material, enchantment or name.](/screenshots/xinventories/xinventories-inventory-search.png "Search every stored inventory by material, enchantment or item name.")
![The Search Results menu with the first torch result hovered; its tooltip reads Torch, Search Result, Player: Steve, Group: survival, Location: Inventory slot 6, Quantity: 32, Click to view player inventory.](/screenshots/xinventories/xinventories-search-results.png "Each result shows the player, group, slot and amount; click to open that inventory.")

### Editing a stored inventory

`/xinv gui editor <player> [group]` (permission `xinventories.admin.edit`) shows a player's stored
inventory in a group. The main inventory slots hold the stored items themselves, so you move them
as in a chest: pick up, place, split, shift-click into your own inventory, drag in from your own
inventory. Armor and off hand are shown read-only.

Because items really leave the editor when taken out, closing the editor always saves, and if the
player is online in that group the saved inventory is applied to them immediately. Taking an item
out never duplicates it.

![The menu titled Editing: Steve, with Steve's stored items at the top and his armor below; the iron chestplate is hovered and its tooltip says View only.](/screenshots/xinventories/xinventories-inventory-editor.png "Move stored items as in a chest; armor and off hand are view only.")

### Comparing two players

`/xinv gui compare <player1> <player2>` (permission `xinventories.admin.compare`) shows two players'
inventories side by side.

![The menu titled Compare: Alex vs Steve, with Alex's items on the left, Steve's on the right, a column of glass panes between them and red panes on the slots that differ.](/screenshots/xinventories/xinventories-compare.png "Two players' inventories side by side, with differences marked.")

## Inventory locks

A lock freezes a player's inventory while you look into something: they cannot click, drag, drop,
pick up or swap items. Locks are kept in `data/locks.yml` and survive restarts.

```text
/xinv lock Steve 30m checking a dupe report   # or: /xinv lock Steve checking a dupe report 30m
/xinv lock list
/xinv lock status Steve
/xinv unlock Steve
```

Durations end in `s`, `m`, `h`, `d` or `w`; without one the lock lasts until `/xinv unlock`. The
player sees `locking.default-message` on their action bar with the reason and remaining time.
Players with `xinventories.lock.bypass` (ops by default) ignore locks while
`locking.allow-admin-bypass` is true. Other plugins can lock through the API and listen for
`InventoryLockEvent` and `InventoryUnlockEvent`.

![The Lock Manager menu with Steve's lock hovered; its tooltip reads Locked by: Console or a plugin, Locked at: a date and time with the time zone, Expires: 21h 35m, Reason: checking a dupe report, Scope: Every group, Left-click: Unlock player, Right-click: View player inventory.](/screenshots/xinventories/xinventories-lock-manager.png "The lock manager, in the admin menu, lists locked players with the reason, who locked them and when the lock ends.")

## Merging two groups

`/xinv merge` moves a player's stored inventory from one group into another, for example after
joining two groups into one.

```text
/xinv merge Steve creative survival --preview
/xinv merge confirm
```

| Strategy | Effect |
|----------|--------|
| `combine` (default) | Adds the source items to the target, stacking where possible. |
| `replace` | Replaces the target with the source. |
| `keep_higher` | Keeps the stack with the higher count in each slot. |
| `manual` | Shows the conflicts in a menu (`/xinv merge gui`) to resolve one by one. |

Without `--preview` (and without conflicts to resolve by hand) the merge runs at once. With
`--preview` it waits for `/xinv merge confirm` or `/xinv merge cancel`. Items that do not fit are
reported. A record that cannot be read is never merged over.

![The menu titled Merge: creative -> survival with the source and target items in rows; a hovered conflict reads Slot 1: Unresolved, Source: Stone Bricks x64, Target: Diamond Sword x1, Click to cycle resolution.](/screenshots/xinventories/xinventories-merge.png "With the manual strategy, resolve each conflicting slot of a merge one by one.")

## Bulk operations

`/xinv bulk` (permission `xinventories.admin.bulk`) works on every player's stored inventory in one
group. The destructive ones only warn until you repeat them with `--confirm`.

```text
/xinv bulk clear minigames --confirm
/xinv bulk apply-template arena arena_kit --confirm
/xinv bulk reset-stats event --confirm
/xinv bulk export survival survival-2026-12
/xinv bulk status
```

![The Bulk Operations menu with four buttons: TNT, a chest, an experience bottle and a book and quill, with an arrow and a barrier in the bottom row.](/screenshots/xinventories/xinventories-bulk-operations.png "Bulk operations clear, apply a template, reset stats or export a whole group.")

:::danger
`/xinv bulk clear <group> --confirm` deletes every player's stored inventory in that group and
cannot be undone. Make a backup first (`/xinv backup create`).
:::

## Export and import as JSON

Exports are written to `plugins/xInventories/exports/`. Use them to move a player between servers
that do not share storage, to keep a copy, or to hand an inventory to another tool.

```text
/xinv export Steve survival                 # one player in one group
/xinv export all survival                   # everyone in a group
/xinv export list
/xinv importjson validate steve_survival.json
/xinv importjson Steve steve_survival.json creative --overwrite
/xinv importjson bulk survival-2026-12.json
```

A file name is looked for as given, then in `exports/`, then with `.json` added. Without
`--overwrite`, a player who already has data in the target group is skipped. Without a group, the
group recorded in the file is used.

![The Export Tool menu with a paper at the top and three buttons below it: a player head, a chest and an ender chest.](/screenshots/xinventories/xinventories-export-tool.png "The export tool, in the admin menu, exports one player, a whole group or everything to JSON.")

## Audit log

With `audit.enabled` (on by default) xInventories logs to `plugins/xInventories/data/audit.db`
for `audit.retention-days` (30): staff edits, version and death restores, template applications,
bulk operations, clears (clear-on-death, data expiration, the API), locks and unlocks (also a lock
that ran out) and group changes. Inventory saves and loads (`audit.log-saves`) and staff views
(`audit.log-views`) are off by default. From 1.3.1; 1.3.0 logged only staff edits, menu restores
and bulk operations.

```text
/xinv audit Steve --limit 20
/xinv audit search INVENTORY_CLEAR --from 2026-11-01 --to 2026-11-30
/xinv audit export november --from 2026-11-01 --to 2026-11-30
/xinv audit stats
```

Exports are CSV files in `exports/` and need `xinventories.admin.audit.export`. Actions:
`INVENTORY_SAVE`, `INVENTORY_LOAD`, `INVENTORY_CLEAR`, `ITEM_ADD`, `ITEM_REMOVE`, `ITEM_MODIFY`,
`VERSION_RESTORE`, `DEATH_RESTORE`, `TEMPLATE_APPLY`, `BULK_OPERATION`, `BULK_CLEAR`,
`BULK_EXPORT`, `BULK_RESET_STATS`, `LOCK_APPLY`, `LOCK_REMOVE`, `ADMIN_EDIT`, `ADMIN_VIEW`,
`GROUP_CHANGE`. Destructive entries can also be posted to Discord; see
[Integrations](../integrations.md#discord-webhooks).

![The Audit Log menu with entries as items; the hovered one reads Staff edit, a date and time with the time zone, Actor: Mira, Target: Alex, Click for details.](/screenshots/xinventories/xinventories-audit-log.png "The audit log, opened from the statistics dashboard, lists entries with the action, time, actor and target.")

## Statistics

`/xinv stats` (permission `xinventories.admin.stats`) shows the cache, storage and performance
figures; `/xinv stats cache`, `storage` or `performance` shows one part. `/xinv debug` shows the
version, storage health and cache state, and `/xinv debug player <name>` a player's group, bypass
and loaded snapshot.

![The Statistics Dashboard menu with a grid of items standing for its figures, among them a chest, an ender eye, a redstone dust, a target block, a clock and a hopper.](/screenshots/xinventories/xinventories-statistics.png "The statistics dashboard, in the admin menu, shows the cache, storage and performance figures.")

## Data expiration

Expiration deletes the stored data of players who have not played for a long time. It is off
unless you add an `expiration` section to config.yml (see
[config.yml](../configuration.md#expiration)); the commands work either way.

```text
/xinv expiration status
/xinv expiration preview 180        # who has been away 180 days or more
/xinv expiration exclude Steve      # never expire Steve
/xinv expiration run --dry-run      # count without deleting
/xinv expiration run --confirm
```

Online players with `xinventories.expiration.exempt` (or the permission set in
`expiration.exclude-permission`) and players added with `exclude` are never expired. With
`backup-before-delete` a backup is made before anything is deleted.

## Temporary groups

`/xinv tempgroup` puts a player in a group for a while. See
[Groups and patterns](./groups.md#temporary-groups).
