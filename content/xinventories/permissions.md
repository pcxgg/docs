---
title: Permissions
description: Every xInventories permission node, its default, what it grants, and suggested sets for players, staff and admins.
order: 30
---

Defaults: `true` is everyone, `op` is operators, `false` is nobody until you grant it. A node with
children grants them all.

## Bundles

| Permission | Default | Grants |
|------------|---------|--------|
| `xinventories.admin` | op | `xinventories.command`, `xinventories.command.*`, `xinventories.admin.*`, `xinventories.gui` and the four [updates and reports](#updates-and-reports) nodes. Players with it also receive admin notices (errors, warnings, anti-dupe and restriction alerts). Does not include the bypass nodes. |
| `xinventories.command.*` | op | Every `/xinv` command node in the next table, including `.mine` and `.mine.death`, but not `xinventories.reset`. |
| `xinventories.admin.*` | op | Every admin tool node: audit (and export), bulk, stats, import, export, merge, expiration, tempgroup and the menu sections. |

## Commands

| Permission | Default | Grants |
|------------|---------|--------|
| `xinventories.command` | true | `/xinv`, its help, and `/xinv whoami`. Every other subcommand also needs its own node. |
| `xinventories.command.reload` | op | `/xinv reload` |
| `xinventories.command.save` | op | `/xinv save` for yourself |
| `xinventories.command.save.others` | op | `/xinv save <player>` |
| `xinventories.command.load` | op | `/xinv load` |
| `xinventories.command.group` | op | `/xinv group` and `/xinv conditions` |
| `xinventories.command.world` | op | `/xinv world` |
| `xinventories.command.pattern` | op | `/xinv pattern` |
| `xinventories.command.cache` | op | `/xinv cache` |
| `xinventories.command.backup` | op | `/xinv backup` |
| `xinventories.command.convert` | op | `/xinv convert` |
| `xinventories.command.itemformat` | op | `/xinv itemformat` |
| `xinventories.command.debug` | op | `/xinv debug` |
| `xinventories.command.gui` | op | `/xinv gui`, the main admin menu and `/xinv gui lookup` |
| `xinventories.gui` | op | The old name of `xinventories.command.gui`; grants it. |
| `xinventories.command.history` | op | `/xinv history` |
| `xinventories.command.restore` | op | `/xinv restore` |
| `xinventories.command.snapshot` | op | `/xinv snapshot` |
| `xinventories.command.deaths` | op | `/xinv deaths` (list and view) |
| `xinventories.command.deaths.restore` | op | `/xinv deaths <player> restore` |
| `xinventories.command.template` | op | `/xinv template list` and `view` |
| `xinventories.command.template.create` | op | `/xinv template create` |
| `xinventories.command.template.apply` | op | `/xinv template apply` |
| `xinventories.command.template.delete` | op | `/xinv template delete` |
| `xinventories.command.template.edit` | op | `/xinv template edit` |
| `xinventories.command.template.reload` | op | `/xinv template reload` |
| `xinventories.command.restrict` | op | `/xinv restrict` |
| `xinventories.command.vault` | op | `/xinv vault`: open and claim your own confiscated items |
| `xinventories.command.vault.others` | op | Open, claim and count other players' vaults |
| `xinventories.command.balance` | op | `/xinv balance` |
| `xinventories.command.balance.set` | op | `/xinv balance set` |
| `xinventories.command.balance.transfer` | op | `/xinv balance transfer` |
| `xinventories.command.lock` | op | `/xinv lock` and `/xinv unlock` |
| `xinventories.command.import` | op | `/xinv import` |
| `xinventories.command.sync` | op | `/xinv sync` |
| `xinventories.command.sync.unlock` | op | `/xinv sync unlock`: release a network lock by force |
| `xinventories.command.return` | op | `/xinv return` |
| `xinventories.command.mine` | false | `/xinv mine`; with `self-service.view.enabled`, `/xinv mine view` |
| `xinventories.command.mine.death` | false | `/xinv mine death`, with `self-service.death-restore.enabled`. Only deaths while the player had this node count. Also needs `xinventories.command.mine`. |
| `xinventories.reset` | true | `/xinv reset`, in groups whose template allows it |

## Admin tools

| Permission | Default | Grants |
|------------|---------|--------|
| `xinventories.admin.audit` | op | `/xinv audit` |
| `xinventories.admin.audit.export` | op | `/xinv audit export` |
| `xinventories.admin.bulk` | op | `/xinv bulk` and `/xinv gui bulk` |
| `xinventories.admin.stats` | op | `/xinv stats` |
| `xinventories.admin.import` | op | `/xinv importjson` |
| `xinventories.admin.export` | op | `/xinv export` |
| `xinventories.admin.merge` | op | `/xinv merge` |
| `xinventories.admin.expiration` | op | `/xinv expiration` |
| `xinventories.admin.tempgroup` | op | `/xinv tempgroup` |
| `xinventories.admin.templates` | op | `/xinv gui templates` |
| `xinventories.admin.groups` | op | `/xinv gui groups` |
| `xinventories.admin.search` | op | `/xinv gui search` |
| `xinventories.admin.edit` | op | `/xinv gui editor` |
| `xinventories.admin.versions` | op | `/xinv gui versions` |
| `xinventories.admin.deaths` | op | `/xinv gui deaths` |
| `xinventories.admin.compare` | op | `/xinv gui compare` |
| `xinventories.expiration.exempt` | op | The player's stored data never expires (checked while they are online; see [Staff tools](./features/staff-tools.md#data-expiration)). |

## Updates and reports

These are for the PCX service. Each also needs its switch under `service:` in config.yml. See
[Updates and reports](./features/updates-and-reports.md).

| Permission | Default | Grants |
|------------|---------|--------|
| `xinventories.notify` | op | Told on join about a newer xInventories release, announcements and known problems |
| `xinventories.changelog` | op | `/xinv changelog` |
| `xinventories.language` | op | `/xinv language download` (writes a messages file) |
| `xinventories.report` | op | `/xinv report` (sends an error report after a confirm) |

## Bypass

| Permission | Default | Grants |
|------------|---------|--------|
| `xinventories.bypass` | false | The player keeps one inventory everywhere: no group switches. |
| `xinventories.bypass.<group>` | false | No switch into or out of that group, for example `xinventories.bypass.creative`. |
| `xinventories.bypass.*` | false | Declared so permission plugins list it. Whether it covers every `xinventories.bypass.<group>` depends on your permission plugin's wildcard support. |
| `xinventories.lock.bypass` | op | Ignores inventory locks, while `locking.allow-admin-bypass` is true. |
| `xinventories.gamemode.bypass` | false | Keeps your own gamemode when entering a group with `enforce-gamemode`. |

:::caution
Operators get `xinventories.lock.bypass` by default, so a lock has no effect on an op. Bypass
(`xinventories.bypass`) is never given to ops by default: an op who should not switch inventories
must be granted it explicitly.
:::

## Permissions you create

Conditional groups can require any permission you choose, such as `xinventories.group.vip` in the
bundled groups.yml examples. These are not declared by the plugin; grant them like any other node.
See [Groups and patterns](./features/groups.md#conditions).

## Suggested sets

**Players.** The defaults already give `xinventories.command` and `xinventories.reset`. Add what
you turn on for them:

```text
xinventories.command.return        # with save-location in the groups
xinventories.command.vault         # so players can claim confiscated items
xinventories.command.mine          # with self-service.view.enabled
xinventories.command.mine.death    # with self-service.death-restore.enabled
```

**Staff (moderators).** Look up and restore, without changing configuration:

```text
xinventories.command.gui
xinventories.admin.search
xinventories.admin.edit
xinventories.admin.versions
xinventories.admin.deaths
xinventories.admin.compare
xinventories.command.history
xinventories.command.restore
xinventories.command.snapshot
xinventories.command.deaths
xinventories.command.deaths.restore
xinventories.command.lock
xinventories.command.vault.others
xinventories.admin.audit
```

**Admins.** `xinventories.admin` gives every command and tool, and the update notices on join. Add `xinventories.lock.bypass` if
admins should ignore locks (ops have it already).

With LuckPerms, for example:

```bash
lp group default permission set xinventories.command.return true
lp group mod permission set xinventories.command.deaths.restore true
lp group admin permission set xinventories.admin true
```
