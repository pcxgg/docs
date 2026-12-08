---
title: Per-gamemode inventories
description: Keep a separate inventory for survival, creative, adventure and spectator inside one group, or one inventory for all of them.
order: 20
---

Inside one group, xInventories can keep a separate inventory for each gamemode. A player who
switches from survival to creative in the same world puts their survival items away and gets their
creative inventory; switching back returns the survival items. This stops items spawned in
creative from reaching survival.

## Turning it on and off

Two settings decide it:

| Setting | Where | Default | Effect |
|---------|-------|---------|--------|
| `features.separate-gamemode-inventories` | config.yml | `true` | Master switch. When false, a gamemode change never switches inventories, in any group. |
| `separate-gamemode-inventories` | a group's `settings` in groups.yml | `true` | Whether this group keeps one inventory per gamemode. |

With both on, the group keeps four inventories per player: survival, creative, adventure and
spectator. With the group setting off, the group keeps one inventory for every gamemode; that is
usual for a creative or minigame group where players never change gamemode.

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world", "world_nether", "world_the_end"]
    settings:
      separate-gamemode-inventories: true    # creative items never reach survival
  creative:
    worlds: ["creative"]
    settings:
      separate-gamemode-inventories: false   # one inventory, whatever the gamemode
```

:::caution
Changing `separate-gamemode-inventories` on a group that already has stored inventories changes
which record is read: per-gamemode records and the single shared record are stored apart. Players
find an empty inventory until they have saved under the new setting. Change it before players
have data, or move items first.
:::

## What happens on a gamemode change

1. The inventory of the gamemode being left is saved (with `features.save-on-gamemode-change`).
2. The stored inventory of the new gamemode is loaded and applied. If there is none, the player
   starts with an empty inventory in that gamemode.
3. [Shared slots](./templates-and-restrictions.md#shared-slots) are kept across the change.

If the new gamemode's record cannot be read, the player keeps what they have; nothing is saved over
the unreadable record. See [Safe switches](./safe-switches.md).

## Gamemode and group switches

- **`save-gamemode`** stores the gamemode a player had in a group and gives it back when they
  return. Off by default.
- **`enforce-gamemode`** sets a gamemode on everyone entering the group (on join too), and loads
  that gamemode's inventory. The inventory they leave with is saved first. Later gamemode changes
  inside the group are not blocked. Players with `xinventories.gamemode.bypass` keep their own
  gamemode. See [Saved player state](./player-state.md#enforced-gamemode).

```yaml title="groups.yml"
groups:
  creative:
    worlds: ["plots"]
    settings:
      separate-gamemode-inventories: false
      enforce-gamemode: CREATIVE
```
