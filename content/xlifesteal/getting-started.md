---
title: Getting started
description: Download xLifesteal from SpigotMC, install it on your server, and see hearts move on a first kill.
order: 10
---

## Download

xLifesteal is sold on SpigotMC. The download is one zip, `xLifesteal-<version>.zip`, with these
files:

| File | Goes on | Needed when |
|------|---------|-------------|
| `xLifesteal-<version>.jar` | Spigot, Paper or Folia server | Always |
| `xLifesteal-Velocity-<version>.jar` | Velocity proxy | You run a Velocity network and want eliminated players kept off the lifesteal servers |
| `xLifesteal-BungeeCord-<version>.jar` | BungeeCord proxy | The same, on a BungeeCord network |
| `READ-ME.txt` | | Which jar goes where, in short |
| `LICENSE.txt` | | The licence: one purchase is a licence for one network |

A proxy takes one of the two proxy jars, never both. A single server needs only the first jar.

## Install on a server

1. Unzip the download.
2. Stop the server and put `xLifesteal-<version>.jar` in its `plugins` folder.
3. Start the server. The console shows a line such as
   `xLifesteal 1.0.0 enabled on Paper, storage: SQLite (data.db)`, followed by the licence line
   for your download.
4. `plugins/xLifesteal/` now holds `config.yml`, `messages.yml` and `data.db`, the SQLite
   database.

That is a working Lifesteal SMP: players start with 10 hearts, a kill moves one heart, the most
anyone can have is 20, and a player who loses their last heart is banned until revived.

## A first kill

1. Join with two accounts (or ask a friend). Run `/hearts` on each: `You have 10 ❤ (at most 20).`
2. Let one kill the other. The victim reads `<killer> took 1 ❤ from you. You have 9 ❤ left.` and
   respawns with nine hearts of health; the killer reads
   `You took 1 ❤ from <victim>. You have 11 ❤.` and now has eleven.
3. As an operator, run `/ls history <victim>`: the change is there, with the time, the killer and
   the world.

The same victim killed by the same killer again within 30 minutes moves no heart; both players are
told why. That is the anti-farm rule (see [Fair play](./features/fair-play.md)).

## Make it yours

Open `plugins/xLifesteal/config.yml`. Every setting is explained in the file itself, and on the
[Configuration](./configuration.md) page. The ones most servers look at first:

```yaml title="config.yml"
hearts:
  starting: 10
  minimum: 1
  maximum: 20

kills:
  hearts: 1

elimination:
  mode: "ban"             # ban, spectator or minimum
  duration: "permanent"   # or 12h, 3d, 1w...

revive:
  hearts: 3
```

Save the file and run `/ls reload`. A setting xLifesteal cannot use is replaced by its default and
named in the reply and in the console.

:::caution[Restart needed]
Everything except the `storage` section takes effect with `/ls reload`. A change to `storage`
needs a server restart.
:::

## On a network

A network of lifesteal servers shares one MySQL or MariaDB database, so a player's hearts follow
them from server to server, and a proxy plugin keeps eliminated players out at the proxy. The
steps are on [Storage and networks](./storage.md) and [Velocity and BungeeCord](./features/proxy.md).

## Next steps

- Give players the heart items and the revive item: [Heart items](./features/heart-items.md),
  [Revives](./features/revives.md).
- Decide what elimination means on your server: [Elimination](./features/elimination.md).
- Set up permissions for your staff: [Permissions](./permissions.md).
- Show hearts in a scoreboard or tab list: [Integrations](./integrations.md).
