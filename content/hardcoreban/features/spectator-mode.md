---
title: Spectator mode
description: Serve death bans online as a spectator instead of being kicked, and choose where players come back.
order: 40
---

With spectator mode on, a player whose death bans is not kicked. They stay online as a spectator
until the ban ends, also when they leave and join again, and are then put back into the game.

```yaml title="config.yml"
spectator-mode:
  enabled: true
  restore-at: "death"
  location: "world 0 100 0"
```

## What the player sees

1. At the death: the `spectator-death` message with the length, and spectator mode.
2. On every join while the time runs: spectator mode again and the `spectator-join` message with
   the time left.
3. With the boss bar on (`displays.boss-bar.enabled`), a countdown of the time left. See
   [Displays and effects](./displays.md).
4. When the time is up (or the ban is lifted or they are revived): they are moved to the restore
   location, switched to `reset-gamemode`, and get the `gamemode-reset` message.

Respawning does not end spectator time: a spectator who respawns stays a spectator.

## Where players come back

| `restore-at` | Where |
|--------------|-------|
| `death` | Where they last died. The spawn of the first hardcore world if that is unknown or below the world. |
| `spawn` | The spawn of the first loaded hardcore world (the server's main world if none is loaded). |
| `bed` | Their bed or respawn anchor; the hardcore spawn if they have none. |
| `stay` | Wherever they flew to as a spectator. |
| `location` | The place in `spectator-mode.location`. |

`location` is `"<world> <x> <y> <z>"` or `"<world> <x> <y> <z> <yaw> <pitch>"`. If it cannot be
read, `spawn` is used; if the world is not loaded, the spawn is used and a warning is logged.

Players are moved first and switched out of spectator once they are there, so nobody falls or
stands inside a block while the chunk loads.

## What still keeps players out

- **Staff bans.** `/hcb ban` always keeps the player out, with spectator mode on or off.
- **Bans from before.** A ban keeps the mode it was made with. Switching spectator mode on does
  not let players with existing kept-out bans join, and switching it off does not kick current
  spectators.

## Spectators on a network

The [Velocity plugin](./velocity.md) lets players serving a spectator-mode ban through to the
hardcore servers, so they can spectate there. `/vhcb check` shows them as "spectating (let
through)".

## Statistics and placeholders

A spectator's status is "spectator" in `/hcb stats` and in `%hardcoreban_status%`. With
`effects.lives-prefix.player-list` on, the player list shows the `lives-prefix-spectator` prefix
(`☠` by default) in front of their name.
