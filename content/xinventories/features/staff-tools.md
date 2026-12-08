---
title: Staff tools
description: The admin menu, the inventory editor, locks, merges, bulk operations, JSON export and import, the audit log, statistics and data expiration.
order: 80
---

## The admin menu

`/xinv gui` (permission `xinventories.command.gui`) opens the admin menu:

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

Each menu also has a direct command, such as `/xinv gui editor <player> [group]`; they are listed
on [Commands](../commands.md#admin-menu). Menu titles and item names are in English in every
language.

### Editing a stored inventory

`/xinv gui editor <player> [group]` (permission `xinventories.admin.edit`) shows a player's stored
inventory in a group. The main inventory slots hold the stored items themselves, so you move them
as in a chest: pick up, place, split, shift-click into your own inventory, drag in from your own
inventory. Armor and off hand are shown read-only.

Because items really leave the editor when taken out, closing the editor always saves, and if the
player is online in that group the saved inventory is applied to them immediately. Taking an item
out never duplicates it.

### Comparing two players

`/xinv gui compare <player1> <player2>` (permission `xinventories.admin.compare`) shows two players'
inventories side by side.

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

## Audit log

With `audit.enabled` (on by default) xInventories logs inventory changes to
`plugins/xInventories/data/audit.db` for `audit.retention-days` (30): saves (`audit.log-saves`),
loads, clears, staff edits, restores, template applications, bulk operations, locks and group
changes; staff views too with `audit.log-views`.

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

## Statistics

`/xinv stats` (permission `xinventories.admin.stats`) shows the cache, storage and performance
figures; `/xinv stats cache`, `storage` or `performance` shows one part. `/xinv debug` shows the
version, storage health and cache state, and `/xinv debug player <name>` a player's group, bypass
and loaded snapshot.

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

:::note
The bundled messages.yml has no entries for `/xinv expiration` and `/xinv tempgroup`, so their
replies show `Missing message: <key>`. The commands work; add the keys to messages.yml to give them
text. See [Messages and languages](../messages.md#messages-not-in-the-bundled-file).
:::

## Temporary groups

`/xinv tempgroup` puts a player in a group for a while. See
[Groups and patterns](./groups.md#temporary-groups).
