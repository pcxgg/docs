---
title: Groups and patterns
description: "How xInventories decides which group, and so which inventory, a player gets: worlds, patterns, priority, conditions, parents and temporary groups."
order: 10
---

A **group** is a set of worlds that share one inventory. Players moving between worlds of the
same group keep what they carry; moving into a world of another group puts their items away and
gives them that group's inventory. Every group is defined in [groups.yml](../groups-yml.md).

## How a player's group is chosen

Each time a player joins, changes world, crosses a region border or has their conditions
rechecked, xInventories works out their group in this order. The first step that finds a group
wins:

1. **Region groups.** Groups bound to a WorldGuard region the player stands in, whose conditions
   (if any) they meet. Highest `priority` first. See [Region groups](./region-groups.md).
2. **Conditional groups.** Groups with `conditions` that the player meets and that match the
   world: they name it in `worlds`, match it with a pattern, or name no worlds, patterns or
   regions at all (then they apply in every world). Highest `priority` first.
3. **World names.** Groups that list the world in `worlds`. Highest `priority` first.
4. **Patterns.** Groups with a pattern that matches the world's name. Highest `priority` first.
5. **The default group** (`default-group`).

A world named in `worlds` always wins over a pattern, whatever the priorities. `/xinv whoami`
shows a player which step put them in their group, and `/xinv world list` shows the group of
every loaded world.

## Worlds and patterns

`worlds` lists world names exactly. `patterns` are regular expressions matched against the whole
world name, so `skyblock_.*` matches `skyblock_1` and `skyblock_island_7` but not
`old_skyblock_1`. Some useful patterns:

| Pattern | Matches |
|---------|---------|
| `skyblock_.*` | Every world whose name starts with `skyblock_` |
| `.*_nether` | Every world whose name ends with `_nether` |
| `arena_[0-9]+` | `arena_1`, `arena_22`, not `arena_lobby` |
| `(hub\|lobby)` | `hub` and `lobby` |
| `.*` | Every world |

:::note
`"*"` in a `worlds` list is not a wildcard: it only matches a world literally named `*`. Use the
pattern `.*` instead, or give the group no worlds and only conditions.
:::

Add and remove patterns in game with `/xinv pattern add <group> <regex>` and
`/xinv pattern remove <group> <regex>`; an invalid expression is refused.

## The default group

Every world that no group names or matches belongs to `default-group` (`survival` in the bundled
file). If the default group does not exist, xInventories creates an empty group of that name. It
cannot be deleted with `/xinv group delete`.

## Parent groups

A group with a `parent` uses every setting it does not set itself from its parent, and the parent
from its own parent. Only `settings` are inherited; worlds, patterns, conditions, templates and
restrictions are not.

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world"]
    settings:
      save-location: true
      save-respawn-point: true
  resource:
    worlds: ["resource"]
    parent: survival
    settings:
      save-respawn-point: false   # everything else as in survival
```

A circular chain (`a` has parent `b`, `b` has parent `a`) is reported in the console and the
groups use their own settings.

## Conditions

A group with `conditions` only takes players who meet them: a permission, a time range, a cron
schedule, PlaceholderAPI values, or a mix. The keys are listed on
[groups.yml](../groups-yml.md#conditions).

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world"]
    priority: 20
  vip_survival:
    worlds: ["world"]
    priority: 10
    conditions:
      permission: "xinventories.group.vip"
  christmas:
    priority: 100          # no worlds: applies in every world while the schedule is active
    conditions:
      schedule:
        - start: "2026-12-24T00:00:00"
          end: "2026-12-26T23:59:59"
          timezone: "Europe/London"
```

Conditions are checked when a player joins and when they change world. A player whose conditions
change while they stay in one world (a permission granted, a schedule starting) moves on their
next world change or rejoin, or at once with `group-checks.condition-recheck-seconds` set in
config.yml, which rechecks every online player on a timer. A result is remembered for 30 seconds
per player and group.

:::caution[Conditional groups that list worlds]
A conditional group that lists a world is also an ordinary world group for that world. A player
who does not meet the conditions falls through to steps 3 and 4 above, which do not look at
conditions, so the conditional group catches them too if it has the highest priority among the
groups naming that world. Give the conditional group a **lower** priority than the plain group for
the same world, as `vip_survival` above: conditional groups are always tried first, so players who
meet the conditions still get it.
:::

`/xinv conditions <group>` shows a group's conditions, and `/xinv whoami` shows which of yours
pass and fail.

![The menu titled Conditions: winter_event with the schedule button hovered; its tooltip reads Schedule Conditions, Time ranges when this group is active, 2026-12-20 18:00:00 CET to 2027-01-06 23:59:00 CET, Left-click: Add schedule, Right-click: Clear all schedules.](/screenshots/xinventories/xinventories-group-conditions.png "A group's conditions menu, here with its schedule: every time range the group is active, to add to or clear.")

## Temporary groups

Staff can put an online player in a group for a time, for an event or a minigame:

```text
/xinv tempgroup assign Steve event 2h
/xinv tempgroup extend Steve 30m
/xinv tempgroup remove Steve
```

The player switches to the group at once and back to their own group when the time runs out or
the assignment is removed. Durations combine `w`, `d`, `h`, `m` and `s` (`1h30m`); a plain number
is seconds. Assignments are stored, so they survive a restart. See [Commands](../commands.md#staff-tools).

## Bypass

Players with `xinventories.bypass` never switch inventories: they keep one inventory everywhere.
`xinventories.bypass.<group>` does the same for one group. Neither is given to operators by
default.

## Changing groups on a live server

Stored inventories are filed under the group's name and the gamemode. When you:

- **add a world to a group**, players entering it get that group's inventory from then on; what
  they had while the world was in another group stays stored under that group;
- **rename or delete a group**, its stored inventories stay in storage under the old name and are
  no longer used. Move them with `/xinv merge <player> <old> <new>` before deleting, or use
  `/xinv bulk export` to keep a copy.

Group changes made by command or in the menus are written to groups.yml immediately.

![The Inventory Groups menu with three groups; the tooltip of survival reads Worlds: 3, Patterns: 2, Priority: 10, Default group, Click to edit this group.](/screenshots/xinventories/xinventories-group-list.png "Manage Groups shows each group with its worlds, patterns and priority; click one to edit it.")
![The menu titled Edit Group: survival, with buttons such as a grass block, a paper, a repeater, an anvil and a name tag, an arrow at the bottom left and a barrier at the bottom right.](/screenshots/xinventories/xinventories-group-editor.png "The group editor manages a group's worlds, patterns, settings, priority, conditions and restrictions.")
