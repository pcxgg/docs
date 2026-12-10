---
title: History and death recovery
description: Roll a player back to an earlier inventory, give back what they died with, and let players restore their own last death or look at their other inventories.
order: 60
---

xInventories keeps earlier versions of each player's inventory and a record of what they had when
they died, so staff can undo a mistake, a grief or a bug. Players can be allowed to get back what
they lost at their last death themselves.

## Inventory history

With `versioning.enabled` (on by default) a version of a player's inventory is stored:

| When | Setting | Notes |
|------|---------|-------|
| They switch group | `versioning.trigger-on.world-change` | At most once every `versioning.min-interval-seconds` (300) per player. |
| They leave the server | `versioning.trigger-on.disconnect` | Same interval. |
| Staff run `/xinv snapshot <player> [reason]` | `versioning.trigger-on.manual` | Always, whatever the interval. |

Each version records the group, the gamemode, the trigger and the time. A player keeps at most
`max-versions-per-player` (10) versions per group; older ones are deleted, as are versions older
than `retention-days` (7), checked once a day.

### Rolling a player back

1. List their versions, optionally for one group:

   ```text
   /xinv history Steve survival
   ```

   Each line shows a number, the version ID (first eight characters), the group, the trigger and
   how long ago it was taken.
2. Restore one onto the player, who must be online:

   ```text
   /xinv restore Steve 3f9a2c1d
   ```

   Their current inventory is first stored as a new version, so a restore can itself be undone.
   The player is told their inventory was restored.

The version browser (`/xinv gui versions <player> [group]`, permission `xinventories.admin.versions`)
shows the same versions with their items, and can restore and snapshot from the menu.

![The menu titled Versions: Alex with version #1 hovered; its tooltip reads Time: a date and time with the time zone, (2 hours ago), Trigger: Manual Snapshot, Group: survival, Gamemode: Survival, Contents: 11 items, 4 armor, Reason: Before the arena event, Left-click: Preview, Right-click: Restore, Shift-right: Delete.](/screenshots/xinventories/xinventories-version-browser.png "Each version shows its time, trigger, group and contents; preview, restore or delete it.")
![A preview of an older version of an inventory, titled Version: followed by its date and time, with items and armor, and red panes on the slots that differ.](/screenshots/xinventories/xinventories-version-preview.png "A version preview marks the slots that differ from the player's current inventory.")

## Death recovery

With `death-recovery.enabled` (on by default) xInventories records a player's inventory, armor,
off hand and experience each time they die, with the location (`store-location`), the cause
(`store-death-cause`) and the killer (`store-killer`). A player keeps the last
`max-deaths-per-player` (5) records, each for `retention-days` (3).

```text
/xinv deaths Steve                       # the last 10 deaths: location, cause, age
/xinv deaths Steve view 7b01e4aa         # one death: time, location, cause, items
/xinv deaths Steve restore 7b01e4aa      # give it back (the player must be online)
```

Restoring needs `xinventories.command.deaths.restore` as well as `xinventories.command.deaths`.
`/xinv gui deaths <player>` (permission `xinventories.admin.deaths`) shows the records in a menu.

![The menu titled Deaths: Alex with death #1 hovered; its tooltip reads Time: a date and time with the time zone, (2 hours ago), Cause: Lava, Location: world (300, -60, 300), Group: survival, Contents: 11 items, 4 armor, Left-click: Preview inventory, Right-click: Restore to player, Shift-right: Delete record.](/screenshots/xinventories/xinventories-death-recovery.png "Each death record shows the time, cause, location and contents, ready to preview or restore.")
![The menu titled Death: followed by the time of Alex's lava death, with the diamond tools, blocks, food and armor Alex carried.](/screenshots/xinventories/xinventories-death-preview.png "Everything Alex carried at that death, to check before giving it back.")

:::caution
A staff restore gives the player the whole inventory they died with. Items they dropped may still
be on the ground or in someone else's hands; check before restoring if duplication matters.
Players' own restores (below) take care of this.
:::

## Player self-service

Both parts are off by default and each also needs a permission (default false). Turn them on in
the `self-service` section of [config.yml](../configuration.md#self-service).

### Look at another group's inventory

`/xinv mine view <group>` (`self-service.view.enabled`, permission `xinventories.command.mine`)
opens a read-only copy of what the player has stored in another group, for their current
gamemode. Every click, drag, shift-click, number-key swap, drop, double-click and middle-click in it
is cancelled, and it is refused in creative mode, so nothing can be taken out or copied.
`/xinv mine` alone lists the player's other groups.

![A read-only menu titled Your creative inventory, with stacks of building blocks in the top rows and a barrier at the bottom.](/screenshots/xinventories/xinventories-self-view.png "Players can look at what they keep in another group, without taking anything out.")

### Restore your last death

`/xinv mine death` (`self-service.death-restore.enabled`, permissions `xinventories.command.mine`
and `xinventories.command.mine.death`) gives back what the player dropped at their last death and
nobody picked up: items that despawned, burned or fell out of the world.

At the death, each dropped stack is marked. A stack picked up by anyone (a player, a mob, a
hopper) is left out of the restore; a pickup that another plugin cancels does not count. Once a
death is restored, its marked stacks still on the ground vanish when something tries to pick them
up, so nothing is duplicated. The mark comes off as soon as a player, mob or hopper holds the stack.

The rules:

- only the player's last death since the server started, and only if they had
  `xinventories.command.mine.death` when they died;
- only within `max-age-seconds` (600) of the death;
- only in the group they died in;
- they need enough free slots for what comes back;
- `cooldown-seconds` (600) between two restores;
- an optional `cost` taken through Vault; refused when no economy plugin is installed.

Which deaths were restored is kept in `data/restored-deaths.txt` for 30 days, so their marked
stacks stay blocked across restarts. A marked stack lying in an unloaded chunk for longer than that
becomes an ordinary item again.

```yaml title="config.yml"
self-service:
  view:
    enabled: true
  death-restore:
    enabled: true
    cooldown-seconds: 600
    max-age-seconds: 600
    cost: 0.0
```

## Clear on death

`features.clear-on-death` in config.yml (every group) or `clear-on-death` in a group's settings
deletes the player's stored inventory for the group when they die in it. The death is still
recorded for death recovery.

## Backups

Versions and death records are per player. For the whole server, see
[backups](../storage-and-networks.md#backups).
