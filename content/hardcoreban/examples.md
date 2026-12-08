---
title: Example setups
description: Complete, commented HardcoreBan configurations for common kinds of server.
order: 45
---

Each example shows only the sections it changes; everything else keeps its default (see
[Configuration](./configuration.md)). Paste the parts into `plugins/HardcoreBan/config.yml` and run
`/hcb reload`.

## Classic timed death ban

One survival world, a day out after every death. This is the default; the only thing most servers
change is the world name and the length.

```yaml title="config.yml"
ban-duration: "24h"
worlds:
  hardcore-worlds:
    - "survival"          # your world's folder name
  include-dimensions: true  # survival_nether and survival_the_end count too
death:
  set-spectator: true     # look around for a moment...
  kick-delay-ticks: 100   # ...for five seconds, then the kick
```

## Three lives, then escalating bans

Players have three lives. Losing the last one bans them, each ban longer than the one before, and
they get all three lives back with the ban. A week without a counted death lowers the ban level by
one.

```yaml title="config.yml"
lives:
  enabled: true
  starting: 3
  max: 3
  regeneration:
    every: "3d"           # one life back every three days, up to max
    amount: 1

escalation:
  mode: "ladder"
  ladder:
    - "1h"                # first ban
    - "6h"                # second
    - "1d"                # third
    - "7d"                # fourth and every one after
  decay-after: "7d"
  max-level: 0            # 0 = number of steps (4)

displays:
  action-bar:
    enabled: true         # "❤ 2/3 lives" above the hotbar

effects:
  lives-prefix:
    player-list: true     # "2❤ Steve" in the tab list
```

## Spectate until the time is up

Nobody is kicked for dying. A player who dies stays online as a spectator, sees a countdown, and is
put back where they died when it ends. Staff bans still keep people out.

```yaml title="config.yml"
ban-duration: "2h"
spectator-mode:
  enabled: true
  restore-at: "death"     # or spawn, bed, stay, location

displays:
  boss-bar:
    enabled: true
    spectator:
      enabled: true
      color: "WHITE"
      style: "SOLID"
```

## A friendly community server

Deaths in the first hour do not count, falling into the void does not count, and friends can bring
each other back with a craftable revive token.

```yaml title="config.yml"
ban-duration: "12h"
grace-period: "1h"

death-causes:
  player: true
  entity: true
  environment: true
  void: false             # the End's void is forgiven
  other: true

revive:
  item:
    enabled: true
    material: "TOTEM_OF_UNDYING"
    name: "<gold>Revive Token"
    xp-cost: 10           # plus ten experience levels
    recipe:
      enabled: true
      shape:
        - "GDG"
        - "DTD"
        - "GDG"
      ingredients:
        G: "GOLD_BLOCK"
        D: "DIAMOND"
        T: "TOTEM_OF_UNDYING"

displays:
  boss-bar:
    enabled: true         # shows the grace-period countdown
```

## PvP hardcore

Player kills only, combat logging counts as a death, and a kill earns a life back.

```yaml title="config.yml"
ban-duration: "6h"

lives:
  enabled: true
  starting: 2
  max: 5
  killer-reward:
    enabled: true
    amount: 1
    same-victim-cooldown: "1h"   # no farming the same player

death-causes:
  player: true
  entity: false
  environment: false
  void: false
  other: false

combat-log:
  enabled: true
  tag-seconds: 20
  include-mobs: false
  warn: true

displays:
  boss-bar:
    enabled: true
    combat:
      enabled: true
      color: "RED"
      style: "SEGMENTED_10"
```

## Ranks with their own rules

VIPs get shorter bans and more lives. Give the rank with your permission plugin:
`lp group vip permission set hardcoreban.rank.vip true`.

```yaml title="config.yml"
ban-duration: "24h"
lives:
  enabled: true
  starting: 3
  max: 3

ranks:
  vip:
    priority: 10
    ban-duration: "6h"    # constant mode
    lives: 5              # starting and maximum lives
  mvp:
    priority: 20          # wins over vip
    ban-duration: "2h"
    lives: 6
```

## Hand bans to another ban plugin

HardcoreBan counts deaths, lives, ban levels and statistics, but the ban itself is issued by
another plugin through a console command. HardcoreBan then neither kicks the player nor keeps
them out.

```yaml title="config.yml"
command-hooks:
  replace-ban:
    enabled: true
    commands:
      - "tempban {player} {duration_compact} Died in hardcore mode"
```

Check the other plugin's syntax; `{duration_compact}` is written like `1d2h`, or `permanent`.

## A network with a Velocity proxy

Every hardcore backend server shares one MySQL or MariaDB database, and the proxy reads it to
refuse banned players (or send them to a lobby). See [Velocity](./features/velocity.md) for the
step-by-step setup.

```yaml title="plugins/HardcoreBan/config.yml (each backend)"
storage:
  type: "mysql"
  table-prefix: "hardcoreban_"
  mysql:
    host: "db.internal"
    port: 3306
    database: "minecraft"
    username: "hardcoreban"
    password: "change-me"
webhooks:
  expire:
    enabled: false        # leave it on for one server only
```

```yaml title="plugins/hardcoreban-velocity/config.yml (proxy)"
hardcore-servers:
  - "hardcore"
redirect-server: "lobby"
storage:
  type: "mysql"
  table-prefix: "hardcoreban_"
  mysql:
    host: "db.internal"
    port: 3306
    database: "minecraft"
    username: "hardcoreban"
    password: "change-me"
```
