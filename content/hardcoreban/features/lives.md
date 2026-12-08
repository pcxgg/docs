---
title: Lives
description: Several lives before a ban, lives back after a ban, regeneration over time and a life for a kill.
order: 20
---

With lives on, a counted death costs a life. Only the death that takes the last life bans; the
others cost a life and the player plays on.

```yaml title="config.yml"
lives:
  enabled: true
  starting: 3
  max: 3
```

## How a death is counted

1. A death that counts (see [Death bans and worlds](./death-bans.md#what-counts-as-a-hardcore-death))
   takes one life.
2. **Lives remain**: the player gets the `life-lost` message (`last-life` when one is left) and
   keeps playing. On a server with `hardcore=true` they are put back into `reset-gamemode` after
   the respawn.
3. **That was the last life**: the death bans, as described in
   [Death bans and worlds](./death-bans.md#what-happens-at-a-death-ban). The player gets their
   lives back with the ban.

A player who has never died has `lives.starting` lives (or their rank's lives).

## Lives after a ban

The ban that takes the last life gives the player lives for their next round:

- `lives.after-ban`, if you set it;
- otherwise `lives.starting`, or the rank's `lives`;
- never more than the player's maximum.

```yaml title="config.yml"
lives:
  enabled: true
  starting: 3
  max: 3
  after-ban: 1      # one life after a ban, not three
```

A revive does not change lives: the player keeps the lives they were given with the ban.

## Regeneration

Players can gain lives back over time, up to `lives.max`:

```yaml title="config.yml"
lives:
  regeneration:
    every: "1d"     # 0 = off
    amount: 1
```

Time is counted from the last change to the player's lives. Each full period adds `amount` lives.
At the maximum the clock stops, and starts again with the next lost life. Regeneration is worked
out when it is needed (a death, a join, a command, a display), so it also happens while the
player is offline.

## Killer reward

A player who kills another player in a hardcore world gains a life:

```yaml title="config.yml"
lives:
  killer-reward:
    enabled: true
    amount: 1
    same-victim-cooldown: "1h"   # 0 = no cooldown
```

- Only kills of players count, and only deaths that count for the victim.
- Killing the same victim again within `same-victim-cooldown` gives nothing.
- A killer already at their maximum gains nothing.
- The killer gets the `killer-reward` message.

## Maximum lives

`lives.max` is the ceiling for regeneration, killer rewards and `/hcb lives`. If you leave it out
it equals `lives.starting`; a value below `starting` is raised to it. A
[rank](./escalation-and-ranks.md#ranks) with `lives` sets both the starting and the maximum lives
of its players.

## Seeing and changing lives

- Players see their lives in `/hcb stats`, on the action bar (`displays.action-bar.enabled`), and
  in front of their name in the player list (`effects.lives-prefix.player-list`). See
  [Displays and effects](./displays.md).
- Staff use `/hcb lives <player>` to look, and `add`, `set` or `remove` to change them; the result
  stays between 0 and the maximum. See [Commands](../commands.md#lives).
- PlaceholderAPI: `%hardcoreban_lives%` and `%hardcoreban_max_lives%`. See
  [Integrations](../integrations.md#placeholderapi).

## Other plugins

`PlayerHardcoreLifeLostEvent` fires after every life lost, the last one too, and the
`on-life-lost` [command hooks](../integrations.md#command-hooks) run with `{lives}` and `{max}`.

:::note
While the ban database has not been read yet (for example a database that is down at startup),
HardcoreBan does not know how many lives a player has. A counted death then bans at the first ban
level, whatever lives the player had, rather than risk writing a wrong record.
:::
