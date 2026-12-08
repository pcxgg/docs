---
title: Saved player state
description: What each group keeps for a player besides items (health, experience, effects, location, respawn point, gamemode, attributes, persistent data) and how each is restored.
order: 30
---

Each group keeps more than items. Which parts a group keeps is set in its `settings` in
[groups.yml](../groups-yml.md#settings); a part the group does not set comes from its parent group,
then from the `player:` section of [config.yml](../configuration.md#player). A part a group does
not keep is left as it is on the player when they switch: if creative does not keep health, a
player walks into creative with the health they had in survival.

## Core state

| Setting | Default | Kept per group |
|---------|---------|----------------|
| `save-inventory` | on | Inventory, armor and off hand |
| `save-ender-chest` | on | Ender chest |
| `save-health` | on | Health and maximum health |
| `save-hunger` | on | Food level |
| `save-saturation` | on | Saturation |
| `save-exhaustion` | on | Exhaustion |
| `save-experience` | on | Level and experience |
| `save-potion-effects` | on | Active potion effects |
| `save-gamemode` | off | The gamemode the player had in the group |
| `save-flying` | on | Whether the player is flying |
| `save-allow-flight` | on | Whether the player may fly |
| `save-fall-distance` | on | Fall distance |
| `save-fire-ticks` | on | Remaining burn time |
| `save-maximum-air` | on | Maximum air |
| `save-remaining-air` | on | Remaining air |
| `save-display-name` | off | Display name (off so it does not fight chat or nickname plugins) |
| `save-statistics` | off | Statistics |
| `save-advancements` | off | Advancement progress |
| `save-recipes` | off | Unlocked recipes |

Statistics, advancements and recipes are large and change what players see in their menus, so
they are off unless you want each group to keep its own.

## Extra state

These are off by default and stored with the group's inventory record, so in a group with
per-gamemode inventories each gamemode keeps its own copy.

| Setting | Kept per group |
|---------|----------------|
| `save-absorption` | Absorption hearts |
| `save-held-slot` | The selected hotbar slot |
| `save-freeze-ticks` | Freezing from powder snow |
| `save-attributes` | Attribute base values and plugin-added modifiers |
| `save-persistent-data` | The persistent data container, filtered by `persistent-data-namespaces` |
| `save-respawn-point` | A respawn point (bed, anchor, `/spawnpoint`) |
| `save-location` | The player's last location in the group |
| `restore-location` | Whether that location is restored on entry: `never`, `at-spawn` or `always` |
| `enforce-gamemode` | A gamemode set on entry |

A save keeps what the player cannot supply at that moment (a location in a world they have left)
and state written by newer versions of the plugin, so nothing is lost by saving.

## Last location and /xinv return

With `save-location: true` a group remembers where each player was:

- on saves and when they quit, where they stand, when that is in the group;
- when they leave the group, where they were just before the teleport or portal that took them
  out. A respawn into another group's world does not change it.

`restore-location` puts them back there when they change world into the group:

| Value | Restores the location |
|-------|-----------------------|
| `never` | Never. The player stays where the teleport put them. |
| `at-spawn` | Only when the teleport put them at the destination world's spawn point (within 3 blocks): a plain "go to that world" such as a world-spawn teleport. A teleport to coordinates, a portal or a teleport to a player is left alone. |
| `always` | On every world change into the group. |

A restore never happens on join, a gamemode change or a respawn. A location whose world is not
loaded or no longer in the group is ignored, and an unsafe one (no solid ground, or a block or lava
where the player would stand) is not used: the player is told and stays where they arrived.

`/xinv return [group]` teleports a player to their last location in a group, after the same safety
check; without a group, to the group they were in before the current one. It needs
`xinventories.command.return` and `save-location` in that group.

```yaml title="groups.yml"
groups:
  survival:
    worlds: ["world", "world_nether", "world_the_end"]
    settings:
      save-location: true
      restore-location: at-spawn   # /spawn-style teleports into survival return players to where they were
```

## Respawn point

With `save-respawn-point: true` a respawn point that lies in the group is stored and given back on
entering the group as a forced point, so it holds even if the bed or anchor is gone. Entering a
group with no stored point clears a point from another group. When the player would respawn
outside the group (no point in it), they respawn at the spawn of the world they died in, or of the
group's first loaded world. A plugin listening at `HIGHEST` priority on the respawn event still
has the last word.

## Enforced gamemode

`enforce-gamemode: CREATIVE` (or `SURVIVAL`, `ADVENTURE`, `SPECTATOR`) puts players in that
gamemode on join and on a switch into the group. The inventory they leave with is saved (and, with
versioning on, versioned) first, then the inventory of the enforced gamemode is loaded as it is
applied. Later gamemode changes inside the group are not blocked. Players with
`xinventories.gamemode.bypass` keep their own gamemode. `none` enforces nothing, and in a child
group overrides a parent that enforces one.

## Attributes

`save-attributes` keeps the base value of every attribute, and the modifiers whose key is outside
Minecraft's own namespace and that do not come from a worn or held item: those added by plugins
or commands. Modifiers have keys only from Minecraft 1.21, so on 1.20.5 and 1.20.6 only base values
are kept. A group entered for the first time keeps the current base values and drops the plugin
modifiers.

## Persistent data

`save-persistent-data` keeps the player's persistent data container per group: byte, short, int,
long, float, double, string, byte/int/long array and nested container values; list and
container-array values stay on the player. Choose which plugins' data is kept per group by
namespace (usually the plugin's name in lower case):

```yaml title="groups.yml"
settings:
  save-persistent-data: true
  persistent-data-namespaces:
    allow: []            # empty: every namespace not denied
    deny: ["myplugin"]   # never kept per group, left alone on the player
```

Keys outside the allowed namespaces are never touched. A group entered for the first time starts
without the kept keys.

## Folia

On Folia no teleport event fires for a vanilla `/tp` into another dimension, so the last location
left behind is the one seen on the tick before the world change.
