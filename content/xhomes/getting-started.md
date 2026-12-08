---
title: Getting started
description: Download xHomes, install it, set your first home and keep it up to date.
order: 10
---

## Download

xHomes is free. Download it from either place:

- <https://get.pcx.sh/xhomes>
- [GitHub Releases](https://github.com/pcxgg/xhomes/releases), where every jar of every release is
  attached.

| Jar | Goes on | Needed when |
|-----|---------|-------------|
| `xHomes-<version>.jar` | Spigot, Paper or Folia server | Always |

xHomes is one jar. There is no proxy jar: on a network, each server that should have homes runs
its own copy (see [Storage and networks](/xhomes/storage)). The SpigotMC page carries the same
server jar.

## Install

1. Check that the server runs Java 21 or newer (Minecraft 26.x servers need Java 25).
2. Put `xHomes-<version>.jar` in the server's `plugins` folder.
3. Start the server once. xHomes creates `plugins/xHomes/` with:
   - `config.yml`, the settings ([Configuration](/xhomes/configuration));
   - `messages.yml`, every message players see ([Messages and languages](/xhomes/messages));
   - `config.last-good.yml`, a copy of the last `config.yml` that loaded, used if `config.yml` is
     ever broken;
   - `data.db`, the SQLite database with the homes.
4. The defaults work as they are. If you change `config.yml`, run `/xh reload` to apply it.

The console shows one line when xHomes is ready:

```text
[xHomes] xHomes 1.0.0 enabled on Paper, storage: SQLite (data.db)
```

## First home, step by step

With the defaults every player may have 3 homes and may use the home commands; nothing needs to be
granted.

1. Join the server and stand where you want a home.
2. Type `/sethome base`. You see `Home base set. (1/3)`: the home's name, how many homes you have
   and how many you may have.
3. Walk away, then type `/home base`. You are teleported back and see `Welcome to base.`
4. Type `/homes` to see every home you have: `Your homes (1/3): base`.
5. Type `/sethome` with no name. That sets the default home, called `home`; `/home` with no name
   takes you there.
6. Type `/delhome base` to delete a home.

If `/home` or `/sethome` does something else on your server, another plugin had the name first.
xHomes leaves it to that plugin and says so in the console. Use `/xh home` and `/xh set`, or give
xHomes's short command another name: see [Short commands](/xhomes/features/short-commands).

## Give ranks more homes

Name your ranks under `homes.limits` in `config.yml`:

```yaml title="config.yml"
homes:
  default-limit: 3
  limits:
    vip: 5
    mvp: 10
```

Run `/xh reload`, then give the permission `xhomes.limit.vip` to your VIP group and
`xhomes.limit.mvp` to your MVP group in your permissions plugin. With LuckPerms, for example:

```bash
/lp group vip permission set xhomes.limit.vip true
/lp group mvp permission set xhomes.limit.mvp true
```

[Homes and limits](/xhomes/features/homes-and-limits) explains how the numbers combine.

## Check that it works

Run `/xh info` as an operator:

```text
xHomes v1.0.0 on Paper
Storage: SQLite (data.db) (connected)
Homes: 1, unsaved changes: 0
PCX service: on, metrics: on, webhooks: off
```

`connected` and `unsaved changes: 0` mean the database is reached and has every home. Anything else
is explained in [Troubleshooting](/xhomes/troubleshooting#homes-are-not-available-right-now).

## Updating xHomes

1. Download the new jar and replace the old one in `plugins`.
2. Restart the server. A reload plugin or `/reload` is not enough: replace the jar and restart.

When a new version moves or renames settings, xHomes updates `config.yml` by itself on start. It
keeps the old file as `config.v<N>-backup.yml` and logs each step, including any old setting it
dropped. The database tables are updated on start in the same way. The
[changelog](https://github.com/pcxgg/xhomes/blob/main/CHANGELOG.md) lists what each release changes.

:::caution[Going back to an older version]
A database that a newer xHomes has updated cannot be used by an older one: the older one stops
with `The database schema version ... is newer than this version of the plugin understands`. Keep
a copy of `data.db` (or a dump of the MySQL tables) before updating if you may want to go back.
:::

xHomes tells you when a newer release is out: in the console, and on join to players with
`xhomes.notify`. `/xh changelog` lists what the recent releases changed. See
[Updates and reports](/xhomes/features/updates-and-reports).
