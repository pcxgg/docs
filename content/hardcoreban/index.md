---
title: HardcoreBan
description: A death in a hardcore world bans the player for a while, then they come back. Lives, escalation, spectating, revives and a Velocity plugin are optional.
sidebar_label: Overview
---

HardcoreBan makes a death in a hardcore world cost something without ending the game for good. A
player who dies is put into spectator mode, kicked a moment later and kept out until their ban runs
out. When they come back they are in survival again and start a new life.

Out of the box that is all it does: a timed death ban on one server, with no database to set up.
From there you decide how harsh your server is: several lives before a ban, bans that grow with
every death, spectating instead of being kicked, revives, combat logging that counts as a death,
ranks with their own rules, statistics, Discord messages and a Velocity plugin for networks.

![The HardcoreBan ban menu, titled Hardcore bans (1/1), with banned players as heads. The tooltip of the player Jonas reads: Dynamic, time left 1d 23h 59m, source admin, banned by Alex, reason Griefing the spawn, click for actions.](/screenshots/hardcoreban/hardcoreban-ban-list-tooltip.png "The ban menu (/hcb gui) lists every banned player; hover a head for the time left, what started the ban, who issued it and the reason.")

## Who it is for

- **Hardcore and semi-hardcore survival servers** that want death to matter without wiping players
  for good.
- **Event and season servers** that want lives, revive tokens and leaderboards.
- **Networks** with a hardcore server behind a Velocity proxy, where banned players should be
  stopped (or sent to a lobby) before they reach it.

## Features

- **Timed death bans**: any length from minutes to permanent, in one or several hardcore worlds
  and their Nether and End. See [Death bans and worlds](./features/death-bans.md).
- **Lives**: several lives before a ban, lives back after a ban, regeneration over time and an
  optional life for a kill. See [Lives](./features/lives.md).
- **Escalating bans and ranks**: each ban longer than the last, levels that drop again after a
  quiet stretch, and per-rank lengths and lives. See [Escalation and ranks](./features/escalation-and-ranks.md).
- **Spectate instead of being kicked**: stay online as a spectator until the time is up. See
  [Spectator mode](./features/spectator-mode.md).
- **Revives**: a staff command and a craftable revive item players use on each other. See
  [Revives](./features/revives.md).
- **Which deaths count**: combat logging, a grace period for new players and filters by kind of
  death. See [Combat logging and death filters](./features/combat-logging.md).
- **Displays**: a lives counter on the action bar, countdown boss bars and lives in the player
  list. See [Displays and effects](./features/displays.md).
- **Staff tools**: a ban menu, ban history with cause and place, statistics and top lists. See
  [Ban menu, history and statistics](./features/ban-menu.md).
- **Integrations**: PlaceholderAPI, Discord webhooks, console command hooks and Floodgate names.
  See [Integrations](./integrations.md).
- **Networks**: a Velocity plugin that refuses banned players or sends them to a lobby. See
  [Velocity](./features/velocity.md).
- **Languages**: English, plus German, Spanish, French, Italian and Polish (machine
  translations), more with `/hcb language download`, every message editable. See
  [Messages and languages](./messages.md).
- **Update notices and error reports**: a notice in the console and on admin join when a newer
  release is out, the author's announcements, a warning when your Minecraft version needs a newer
  HardcoreBan or your version has a known problem, `/hcb changelog`, and an error report you see
  before you confirm it. Nothing about your server is sent, and every part can be switched off.
  Needs 2.1.0 or later. See [Updates and reports](./features/updates-and-reports.md).

Everything past the plain death ban is switched on in `config.yml`, one feature at a time.

## Platforms

| Platform | Versions |
|----------|----------|
| Paper | 1.21.1 to 26.3 |
| Folia | 1.21.x to 26.3 |
| Spigot | 1.21.1 to 26.3 |
| Velocity (optional proxy plugin) | 3.4.0 and later |

One server jar, `HardcoreBan-<version>.jar`, runs on Spigot, Paper and Folia; it picks the right
scheduler and text handling when it starts. The proxy plugin is a second jar,
`HardcoreBan-Velocity-<version>.jar`.

Every release is tested by hand and by an end-to-end suite that boots real Paper, Folia and Spigot
servers and plays through them with bots.

## Requirements

- Java 21 or newer. Minecraft 26.x servers need Java 25 themselves.
- Nothing else on a single server. SQLite and its driver come with every Spigot and Paper server,
  and the connection pool is inside the jar.
- A MySQL or MariaDB database only when several servers, or a Velocity proxy, must share the bans.
  See [Storage and networks](./storage.md).
- Optional: [PlaceholderAPI](./integrations.md#placeholderapi) and
  [Floodgate](./integrations.md#bedrock-players-floodgate).

## Where to go next

- [Getting started](./getting-started.md): download, install and a first death ban in a few
  minutes.
- [Configuration](./configuration.md): every option in `config.yml`.
- [Commands](./commands.md) and [Permissions](./permissions.md).
- [Troubleshooting and FAQ](./troubleshooting.md).

HardcoreBan is free and open source under the MIT licence:
[github.com/pcxgg/hardcoreban](https://github.com/pcxgg/hardcoreban).
