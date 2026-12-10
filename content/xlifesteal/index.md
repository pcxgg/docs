---
title: xLifesteal
description: A Lifesteal SMP plugin. Hearts are health, a kill takes a heart, and losing the last one eliminates the player until someone brings them back.
sidebar_label: Overview
---

xLifesteal turns a survival server into a Lifesteal SMP. Every player has a number of hearts, and
their hearts are their maximum health: kill another player and you take a heart from them, lose
your last heart and you are eliminated until someone brings you back.

It works on a single server out of the box, with no database to set up. Every number is yours to
set, and on a network one shared database and a proxy plugin carry hearts and eliminations across
every server.

![The xLifesteal revive menu, titled Revive a player (1/1), with six eliminated players as heads. The tooltip of Alex reads: Eliminated 2h 1m 42s ago, Click to revive.](/screenshots/xlifesteal/xlifesteal-revive-menu-entry.png "Right-click a revive item to open the menu of eliminated players, and click one to bring them back.")

## Who it is for

- **Lifesteal SMP servers** that want the classic rules working on the first start, and every
  rule adjustable later.
- **Seasonal and event servers** that want timed eliminations, revive items, a top list and
  Discord messages when someone is out.
- **Networks** with several lifesteal servers behind a Velocity or BungeeCord proxy, where hearts
  should follow the player and eliminated players should be kept out (or sent to a lobby) at the
  proxy.

## Features

- **Steal hearts**: a kill takes hearts from the victim and gives them to the killer, as maximum
  health. See [Hearts and kills](./features/hearts-and-kills.md).
- **Heart items**: `/withdraw` turns hearts into items to trade or keep, a right-click turns one
  back into a heart, and a recipe can craft them. See [Heart items](./features/heart-items.md).
- **Elimination**: losing the last heart means a ban, spectator mode or nothing at all, permanent
  or timed. See [Elimination](./features/elimination.md).
- **Revives**: a revive item opens a menu of eliminated players; staff can revive with a command.
  See [Revives](./features/revives.md).
- **Fair play**: an anti-farm cooldown, optional same-IP and playtime checks, a grace period for
  new players, a combat tag and world rules. See [Fair play](./features/fair-play.md).
- **Displays**: a hearts counter on the action bar and boss bars for fights and protection. See
  [Displays](./features/displays.md).
- **Staff tools**: change hearts, eliminate, give items, the top list, each player's heart history
  and a menu of eliminated players. See [Staff tools](./features/staff-tools.md).
- **Networks**: one MySQL or MariaDB database for every server, and a Velocity or BungeeCord
  plugin that keeps eliminated players out. See [Velocity and BungeeCord](./features/proxy.md).
- **Integrations**: PlaceholderAPI, Discord webhooks, console command hooks and events for other
  plugins. See [Integrations](./integrations.md).
- **Your words**: every message is in `messages.yml`, in MiniMessage format. See
  [Messages and languages](./messages.md).

## Platforms

One server jar runs on Spigot, Paper and Folia, and picks its scheduler and text layer at
start-up. The proxy jars are for Velocity and BungeeCord.

| Platform | Versions |
|----------|----------|
| Paper | 1.21.1 to 26.3 |
| Folia | 1.21.x to 26.3 |
| Spigot | 1.21.1 to 26.3 |
| Velocity | 3.4.0 and later |
| BungeeCord | 1.21 and later, on Java 21 |

Every release is tested by hand and by an automated end-to-end suite that boots real Paper, Folia
and Spigot servers and plays through them with bots.

## Requirements

- Java 21 or newer (Minecraft 26.x servers need Java 25 themselves).
- Nothing else for a single server: SQLite and its driver are part of every Spigot and Paper
  server, and the connection pool is inside the jar.
- For a network: a MySQL or MariaDB database that every server and the proxy can reach.
- Optional: PlaceholderAPI.

## Where to go next

- [Getting started](./getting-started.md): install it and play a first kill.
- [Configuration](./configuration.md): every setting, and [Example setups](./examples.md) for
  common kinds of server.
- [Troubleshooting and FAQ](./troubleshooting.md) when something does not behave as expected.

Questions and bug reports go to the discussion tab of the xLifesteal page on SpigotMC.
