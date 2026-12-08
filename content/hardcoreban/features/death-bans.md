---
title: Death bans and worlds
description: What happens when a player dies in a hardcore world, which worlds count, and how bans are enforced and end.
order: 10
---

## What counts as a hardcore death

A death counts when all of these hold:

1. **The world is a hardcore world.** It is listed in `worlds.hardcore-worlds` (names are not
   case-sensitive), or it is the Nether or End of a listed world (`<world>_nether`,
   `<world>_the_end`) while `worlds.include-dimensions` is `true`, or
   `worlds.affect-all-worlds` is `true`.
2. **The player does not have `hardcoreban.bypass`.** Operators do not have it unless you grant
   it.
3. **The kind of death counts** in `death-causes`, and the player is not in their
   [grace period](./combat-logging.md#grace-period).
4. **No other plugin cancelled the death.** HardcoreBan acts on the final outcome of the death
   event.

With [lives](./lives.md) on, a counted death costs a life and only the last life bans. A
[combat log](./combat-logging.md) counts like a death.

```yaml title="config.yml"
worlds:
  hardcore-worlds:
    - "world"
    - "hardcore_season2"
  include-dimensions: true
  affect-all-worlds: false
```

## What happens at a death ban

With the default settings:

1. The ban is recorded at once, in memory and in the database. The database write happens in the
   background and is retried until it succeeds, so a database problem never loses a ban.
2. The player sees the `death-ban` message with the ban's length.
3. With `death.set-spectator: true` they are put into spectator mode so they can look around, and kicked
   `death.kick-delay-ticks` later (60 ticks, three seconds). With `set-spectator: false` they are
   kicked on the next tick.
4. The kick screen shows `kick-message` with the time left.

With [spectator mode](./spectator-mode.md) on instead, the player is not kicked: they stay online
as a spectator for the length of the ban.

Optional extras at the same moment: lightning where they died (`effects.lightning.on-ban`), a
Discord message ([webhooks](../integrations.md#discord-webhooks)), console commands
([command hooks](../integrations.md#command-hooks)) and the `PlayerHardcoreBanEvent` for other
plugins ([For developers](../developers.md)).

## How long a ban lasts

- In `constant` mode (the default) every death ban lasts `ban-duration`, or the player's
  rank's `ban-duration`.
- In `ladder` mode each ban lasts one step of `escalation.ladder` longer than the last. See
  [Escalation and ranks](./escalation-and-ranks.md).
- `permanent` bans for good: only a pardon or a revive ends it.

Ban times count real time, whether the player is online or not.

## Keeping banned players out

A banned player is refused at login, before they join, with the `join-banned` message and the
time left. The check only reads the ban list kept in memory, so logins never wait for the
database. If a ban appears while the player is online (for example one made on another server
sharing the database), they are kicked.

On a network, the [Velocity plugin](./velocity.md) can stop banned players at the proxy as well.

### When the ban list cannot be read

If the database was unreachable from the start, HardcoreBan does not know who is banned.
`fail-closed: true` (the default) then refuses every login with the `database-unavailable`
message until the list has been read; `fail-closed: false` lets everyone in meanwhile. Bans that
are already loaded are always enforced, whatever `fail-closed` says. See
[Storage and networks](../storage.md#when-the-database-is-down).

## When a ban ends

A ban ends when its time runs out, when staff lift it with `/hcb unban`, or when someone
[revives](./revives.md) the player.

- **Offline player**: they can join again. On joining they get `reset-gamemode` back
  (`SURVIVAL` by default) and the `gamemode-reset` message.
- **Online player** (in spectator mode): they are put back into the game at once.
- **Still on the death screen** (a server with `hardcore=true`): they are put back into the game
  right after they respawn.

Only players HardcoreBan itself put into spectator are switched back. Staff who are in spectator
mode for their own reasons are never touched.

The first time a player is back in the game after a ban, their new life starts (for
[statistics](./ban-menu.md#statistics-and-top-lists)) and the `on-return`
[command hooks](../integrations.md#command-hooks) run.

## Bans by staff

`/hcb ban <player> <duration> [reason]` bans anyone, online or offline, and kicks them if online.
A staff ban:

- always keeps the player out, also with spectator mode on;
- applies to players with `hardcoreban.bypass`;
- cannot be lifted with a revive item (staff can still revive with `hardcoreban.revive`).

## Vanilla hardcore mode

HardcoreBan does not change `server.properties`. With `hardcore=true` the server shows hardcore
hearts and its own death screen and turns dead players into spectators; HardcoreBan works with
that: a player who lost a life but not their last, or whose ban ended, is put back into
`reset-gamemode` after they respawn.
