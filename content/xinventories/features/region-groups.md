---
title: Region groups
description: Give a WorldGuard region, such as a PvP arena, its own inventory, switched as players cross its border.
order: 40
---

With [WorldGuard](https://enginehub.org/worldguard) installed, a group can be bound to regions. A
player standing in one of them is in that group, before conditional and world groups are
considered. Use it for an arena, a shop floor or a parkour course inside a world that otherwise
uses another inventory.

WorldGuard is optional (a soft dependency). Without it, region groups never match.

## Setting one up

1. Create the region in WorldGuard, for example `/rg define pvp_arena` in the world `world`.
2. Add a group with `regions` to groups.yml. A region group normally lists no worlds:

   ```yaml title="groups.yml"
   groups:
     arena:
       regions:
         - "world:pvp_arena"     # or just "pvp_arena" for a region of that id in any world
       priority: 50
       settings:
         separate-gamemode-inventories: false
         save-experience: false
   ```

3. Run `/xinv reload`, walk into the region and run `/xinv whoami`: it says
   `In a region of region group 'arena'`.

Entries are a region id (matched in any world) or `world:region_id`. When several region groups
match where a player stands, the highest `priority` wins. A region group may also have
`conditions`; it then applies only to players who meet them, and the next region group (or the
usual order) is tried for the others.

## Crossing a border

Crossing a region border switches the inventory through the same guarded switch a world change
uses, so items cannot be moved while it runs. The group is checked once the player has stayed on
the new side for `group-checks.region-debounce-ticks` (default 10 ticks, half a second), so
stepping back and forth over a border switches nothing.

- Region switches do not teleport: the player stays where they are, and `restore-location` only
  applies to world changes.
- Movement in vehicles (boats, minecarts, horses) is not followed; the group is checked again on
  the next step on foot, teleport or world change.
- Region lookups use WorldGuard's region query on the player's own thread (their region on Folia).

## Settings

| Key | File | Default | What it does |
|-----|------|---------|--------------|
| `regions` | groups.yml, per group | `[]` | The regions the group is bound to. |
| `group-checks.regions` | config.yml | `true` | `false` turns region groups off. |
| `group-checks.region-debounce-ticks` | config.yml | `10` | Ticks on the new side of a border before the group is checked, 1 to 200. |

:::tip
Combine a region group with a [template](./templates-and-restrictions.md#templates) applied on
`JOIN` to hand every player the same kit as they walk into the arena, and with
[restrictions](./templates-and-restrictions.md#item-restrictions) to keep outside gear out.
:::
