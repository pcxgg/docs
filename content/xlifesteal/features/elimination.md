---
title: Elimination
description: What happens when a player loses their last heart, ban, spectator mode or nothing, permanent or timed, and how it reaches the proxy.
order: 30
---

A player whose hearts fall below `hearts.minimum` (1 by default, so at 0 hearts) is eliminated.
What that means is `elimination.mode`.

## The modes

| `elimination.mode` | What happens |
|--------------------|--------------|
| `ban` (default) | The player is kicked with `You lost your last heart and are eliminated.` and refused when they try to join, until they are revived or the time is up |
| `spectator` | The player stays on the server in spectator mode, until revived or the time is up |
| `minimum` | Nobody is eliminated. Losses stop at `hearts.minimum`, and a killer gains only what the victim could lose |

A banned player is refused before they join, with `You are eliminated.` and, for a timed
elimination, how long is left. A spectator who leaves and joins again is put back in spectator
mode. When a spectator is revived, they get `elimination.return-game-mode` back (`survival` by
default); only a spectator xLifesteal made is changed back, so staff in spectator mode are left
alone.

## How long

`elimination.duration` is `permanent` (the default: until someone revives the player) or a
duration such as `12h`, `3d` or `1w`. When a timed elimination is up, the player comes back with
`revive.hearts`, as if revived: a banned player can join again, a spectator gets their game mode
back. The `-timed` messages tell the player how long is left.

`%xlifesteal_time_left%` shows the time left in a scoreboard or tab list (see
[Integrations](../integrations.md)).

## What else happens

When a player is eliminated, once the database has the change:

- the Discord webhook posts `{player} was eliminated` (when webhooks are on);
- the `command-hooks.on-eliminated` commands run, once, on the server where it happened;
- the `PlayerEliminatedEvent` fires for other plugins.

A common use of the hooks is a rank for eliminated players:

```yaml title="config.yml"
command-hooks:
  on-eliminated:
    - "lp user {player} parent add eliminated"
  on-revived:
    - "lp user {player} parent remove eliminated"
```

## Staff

- `/ls eliminate <player>` takes every heart, which eliminates the player as a kill would.
  Refused in `minimum` mode.
- `/ls revive <player>` brings a player back. See [Revives](./revives.md).
- `/ls gui` lists the eliminated players. See [Staff tools](./staff-tools.md).

## On a network

Every server on one database knows who is eliminated, so a banned player is refused by each of
them. The Velocity or BungeeCord plugin also stops them at the proxy, before they reach a
lifesteal server, or sends them to a lobby. See [Velocity and BungeeCord](./proxy.md).

:::note
The proxy cannot read the servers' `config.yml`. Set `elimination.minimum-hearts` and
`elimination.duration` in the proxy's config to the servers' `hearts.minimum` and
`elimination.duration`.
:::
