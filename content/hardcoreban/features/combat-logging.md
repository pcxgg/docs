---
title: Combat logging and death filters
description: Count leaving in combat as a death, protect new players with a grace period, and choose which kinds of death count.
order: 60
---

Three settings decide whether a death, or a quit, costs anything.

## Combat logging

With combat logging on, a player who is hurt in a hardcore world is "in combat" for a few seconds.
Leaving the server during that time counts as a death: it costs a life or bans, exactly like
dying.

```yaml title="config.yml"
combat-log:
  enabled: true
  tag-seconds: 15      # how long a hit keeps the player in combat
  include-mobs: false  # true: mob damage counts too, not only players
  warn: true           # tell the player when they enter combat
```

How it works:

- A hit from another player (directly or with a projectile) tags the victim for `tag-seconds`.
  With `include-mobs: true`, a hit from any mob does too. Every new hit starts the time again.
- Only players whose deaths would count are tagged: in a hardcore world, without
  `hardcoreban.bypass`, and not in their grace period.
- With `warn: true` the player gets `combat-tagged` when they enter combat (not on every hit).
- Leaving while tagged counts as a death with the cause "leaving in combat" (`cause-combat-log`).
  The ban's source is "combat log" (`source-combat-log`).
- **Never counted**: being kicked, the server shutting down, leaving after the tag ran out, and
  leaving while dead. Dying ends combat.
- With the boss bar on, a countdown shows the combat time left. See [Displays and effects](./displays.md).

The combat logger is not online when the ban is issued, so there is nothing to kick. With
[spectator mode](./spectator-mode.md) on, they become a spectator when they come back.

A combat log after a hit from a player counts as that player's kill for [killer rewards](./lives.md#killer-reward).

## Grace period

Deaths in a new player's first part of their time on the server do not count:

```yaml title="config.yml"
grace-period: "1h"   # 0 = off
```

- It is measured from the player's first join while HardcoreBan is installed, in real time, online
  or not.
- A death during the grace period costs nothing; the player gets `grace-death` with the grace time
  left.
- Players in their grace period are not tagged for combat.
- With the boss bar on, a countdown shows the grace time left.

:::note
Players who had joined before HardcoreBan was installed get a grace period from their first join
after it, as HardcoreBan has no earlier record of them.
:::

## Which deaths count

`death-causes` switches kinds of death on and off. A death that does not count costs nothing: no
life, no ban, nothing recorded.

```yaml title="config.yml"
death-causes:
  player: true        # killed by a player
  entity: true        # killed by a mob or another entity
  environment: true   # fall, fire, lava, drowning, suffocation and similar
  void: true          # falling into the void
  other: true         # everything else (no damage cause known)
```

How a death is sorted:

| Kind | When |
|------|------|
| `player` | A player killed them, also with a projectile they shot. |
| `entity` | The last damage came from a mob or another entity (a projectile counts as its shooter). |
| `void` | The last damage was the void. |
| `environment` | Any other damage cause: falling, fire, lava, drowning, suffocation and so on. |
| `other` | No damage cause is known. |

Switching every kind off is reported, since no death would then ever count.
