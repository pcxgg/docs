---
title: Example setups
description: Commented xLifesteal settings for common kinds of server, to copy into config.yml.
order: 45
---

Each example shows only the sections it changes; everything else keeps its default. Copy the
sections into `plugins/xLifesteal/config.yml` and run `/ls reload` (restart for `storage`).

## Classic Lifesteal SMP

The defaults: 10 hearts to start, 20 at most, a kill moves one heart, and the last heart lost is a
permanent ban until someone revives the player. Nothing to change. A common addition is a
recipe for each item, so revives are earned in the game rather than given by staff:

```yaml title="config.yml"
heart-item:
  recipe:
    enabled: true          # DGD / GNG / DGD: diamond blocks, gold blocks, a nether star

revive:
  hearts: 3
  item:
    recipe:
      enabled: true        # DTD / TBT / DTD: diamond blocks, totems, a beacon
```

## Softer: timed eliminations and protected newcomers

For a server where losing everything should hurt for a day, not forever, and where new players
get a moment to settle in:

```yaml title="config.yml"
elimination:
  mode: "ban"
  duration: "1d"           # back after a day, with revive.hearts

revive:
  hearts: 5

grace-period:
  enabled: true
  duration: "1h"           # an hour after the first join without losing or taking hearts

anti-farm:
  enabled: true
  cooldown: "1h"
  minimum-playtime: "30m"  # brand-new accounts are worth nothing to a killer
```

## Spectators instead of bans

Eliminated players stay on the server and watch, which keeps them in the community until someone
revives them:

```yaml title="config.yml"
elimination:
  mode: "spectator"
  duration: "permanent"
  return-game-mode: "survival"
```

## No elimination at all

Hearts still move, but nobody is ever knocked out: losses stop at `hearts.minimum`, and a killer
only gains what the victim could lose.

```yaml title="config.yml"
hearts:
  minimum: 3               # nobody drops below three hearts
elimination:
  mode: "minimum"
```

`/ls eliminate` is refused in this mode.

## Hardcore lifesteal

Every death counts, with fewer hearts to lose:

```yaml title="config.yml"
hearts:
  starting: 5
  minimum: 1
  maximum: 10

kills:
  hearts: 1
  at-maximum: "nothing"    # no heart items for players already at ten

other-deaths:
  enabled: true            # falls, mobs and lava cost a heart too
  hearts: 1

heart-item:
  enabled: false           # no withdrawing or trading hearts

combat-tag:
  enabled: true
  duration: "30s"
  combat-log: true
  include-mobs: true       # fleeing a mob by logging out counts as a death too
```

## An arena where nothing is lost

A world for fights that should not cost hearts, next to a normal survival world:

```yaml title="config.yml"
world-rules:
  worlds: []                       # hearts move everywhere...
  no-transfer-worlds: ["arena"]    # ...except in the arena
  keep-inventory: false
```

To use hearts only in some worlds instead, list them in `worlds` (the combat tag then applies
only there too).

## A network of lifesteal servers

On every lifesteal server, the same database and prefix:

```yaml title="config.yml (each server)"
storage:
  type: "mysql"
  table-prefix: "xlifesteal_"
  mysql:
    host: "db.internal"
    port: 3306
    database: "lifesteal"
    username: "lifesteal"
    password: "change-me"
```

On the proxy, the same database, the server names from the proxy's config, and the servers'
elimination rule:

```yaml title="config.yml (proxy)"
lifesteal-servers:
  - "lifesteal-1"
  - "lifesteal-2"
redirect-server: "lobby"
fail-closed: false
elimination:
  minimum-hearts: 1        # = hearts.minimum on the servers
  duration: "permanent"    # = elimination.duration on the servers
storage:
  type: "mysql"
  table-prefix: "xlifesteal_"
  mysql:
    host: "db.internal"
    port: 3306
    database: "lifesteal"
    username: "lifesteal"
    password: "change-me"
```

See [Storage and networks](./storage.md) for the steps.
