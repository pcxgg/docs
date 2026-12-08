---
title: xHomes
description: Named homes and a teleport back for Spigot, Paper and Folia, with a home limit per rank.
order: 0
sidebar_label: Overview
---

xHomes lets players save the places that matter to them as named homes and teleport back with one
command. It works on a single server as soon as the jar is in place, with no database to set up.

You decide how many homes each rank may have: a number for everyone, and higher numbers for the
ranks you name. Each rank is a permission, so any permissions plugin can hand it out.

## Who it is for

Server owners who want homes without a large all-in-one plugin: survival, SMP and community
servers where players set a base, a farm and a mine and want to get back to them. xHomes does one
job, keeps its data safe while the database is slow or down, and stays out of the way of other
plugins that use the same command names.

## Features

- **Named homes**: `/sethome base` where you stand, `/home base` to come back.
- **A default home**: `/sethome` and `/home` without a name, for players who want just one.
- **The commands players know**: `/home`, `/sethome`, `/delhome` and `/homes`, each one renamable
  or switched off when another plugin has the name. See [Short commands](/xhomes/features/short-commands).
- **A limit per rank**: a number of homes for everyone and a higher one for each rank you name.
  See [Homes and limits](/xhomes/features/homes-and-limits).
- **Nothing is taken away**: lowering a limit stops new homes and keeps the ones players have.
- **One jar for Spigot, Paper and Folia**, from 1.21.1 to 26.3.
- **No setup**: SQLite by default; MySQL or MariaDB if you prefer a database server.
- **Never waits for the database**: homes are kept in memory, and changes made while the database
  is unreachable are saved when it is back, even across a restart.
- **Integrations**: PlaceholderAPI placeholders, a Discord webhook message and events for other
  plugins.
- **Your words**: every message is in `messages.yml`, in MiniMessage format.
- **Safe reloads**: a broken `config.yml` never stops the plugin; the last working one is kept.
- **Kept up to date**: admins hear about a newer release, a Minecraft version that needs one and
  known problems, and can read the changelog, download a translation or send an error report from
  the game. Each part can be switched off. See [Updates and reports](/xhomes/features/updates-and-reports).

## Platforms

One jar runs on all three server types. It detects the server when it starts and uses that
server's scheduler and text layer.

| Platform | Versions |
|----------|----------|
| Paper | 1.21.1 to 26.3 |
| Folia | 1.21.x to 26.3 |
| Spigot | 1.21.1 to 26.3 |

Every release is tested by hand and by an automated end-to-end suite that boots real Paper, Folia
and Spigot servers and plays through them with bots. The
[release checklist](https://github.com/pcxgg/xhomes/blob/main/docs/RELEASE-CHECKLIST.md) lists what
is checked.

## Requirements

- Java 21 or newer. Minecraft 26.x servers need Java 25 themselves.
- Nothing else for a single server: SQLite and its driver come with every Spigot and Paper server,
  and the connection pool is inside the xHomes jar.
- A MySQL or MariaDB database only if you would rather use one than the built-in SQLite file. See
  [Storage and networks](/xhomes/storage).
- Optional: [PlaceholderAPI](/xhomes/integrations#placeholderapi).

## Where to go next

- [Getting started](/xhomes/getting-started): download, install and set your first home.
- [Commands](/xhomes/commands) and [Permissions](/xhomes/permissions): what players and staff can
  type, and who may type it.
- [Configuration](/xhomes/configuration): every setting in `config.yml`.
- [Troubleshooting and FAQ](/xhomes/troubleshooting): console messages and what to do about them.
