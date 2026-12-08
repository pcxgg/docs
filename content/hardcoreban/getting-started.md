---
title: Getting started
description: Download HardcoreBan, install it, set up your hardcore world and see a first death ban. Also how to move from 1.1.x.
order: 10
---

## Download

HardcoreBan is free. Get it from <https://get.pcx.gg/hardcoreban> or from
[GitHub Releases](https://github.com/pcxgg/hardcoreban/releases), where every release carries both
jars.

| Jar | Goes on | Needed when |
|-----|---------|-------------|
| `HardcoreBan-<version>.jar` | Spigot, Paper or Folia server | Always |
| `HardcoreBan-Velocity-<version>.jar` | Velocity proxy | You run a network and want banned players stopped at the proxy |

The SpigotMC page carries the server jar only; the Velocity jar is on GitHub Releases.

## Install

1. Stop the server.
2. Put `HardcoreBan-<version>.jar` in the server's `plugins` folder.
3. Start the server. HardcoreBan creates `plugins/HardcoreBan/` with `config.yml`, `messages.yml`
   and the SQLite database `bans.db`.
4. Open `plugins/HardcoreBan/config.yml` and set at least the hardcore worlds and the ban length
   (next section).
5. Run `/hardcoreban reload` (or `/hcb reload`). Everything but the `storage` section applies at
   once; a change to `storage` needs a restart.

The console line `HardcoreBan <version> enabled on Paper, storage: SQLite (bans.db)` (with your
platform) confirms the plugin is running.

## First setup

The two settings every server needs:

```yaml title="plugins/HardcoreBan/config.yml"
# How long a death in a hardcore world bans the player.
ban-duration: "24h"        # 30m, 12h, 7d, 1d12h, 2w or permanent

worlds:
  # Deaths in these worlds are banned (not case-sensitive).
  hardcore-worlds:
    - "world"
  # Also <world>_nether and <world>_the_end.
  include-dimensions: true
  # Ban deaths in every world instead.
  affect-all-worlds: false
```

With the defaults, a player who dies in `world`, `world_nether` or `world_the_end`:

1. sees `You died in hardcore mode! You are banned for 1d.`;
2. is put into spectator mode, so they can look around;
3. is kicked three seconds later (`death.kick-delay-ticks: 60`);
4. is refused at login with the time left until the ban ends;
5. joins in survival again once it has ended (`reset-gamemode: "SURVIVAL"`).

:::tip[Vanilla hardcore hearts]
HardcoreBan does not switch the server to hardcore mode. If you want the hardcore hearts and the
vanilla hardcore death screen as well, set `hardcore=true` in `server.properties`. HardcoreBan
puts players who come back after a ban into survival either way.
:::

## Try it

1. Join with a test account that is **not** given `hardcoreban.bypass`. Operators are not exempt:
   operators are banned like everyone else unless you grant the bypass to them explicitly.
2. Set a short ban for the test: `ban-duration: "1m"`, then `/hcb reload`.
3. Die in the hardcore world (for example `/kill`).
4. From the console, `hcb check <name>` shows the ban and `hcb list` lists it.
5. Lift it early with `hcb unban <name>`, or wait a minute, then join again.

Set `ban-duration` back to the length you want afterwards.

## Next steps

- Choose how harsh your server is: [Lives](./features/lives.md),
  [Escalation and ranks](./features/escalation-and-ranks.md),
  [Spectator mode](./features/spectator-mode.md) and [Revives](./features/revives.md).
- Hand out permissions: [Permissions](./permissions.md) has suggested sets.
- Running a network? [Velocity](./features/velocity.md) and [Storage and networks](./storage.md).
- See [Example setups](./examples.md) for complete configurations.

## Upgrading from 1.1.x

HardcoreBan 1.1.x was called `HardcoreBan-Paper` and only used MySQL. Your config and bans are
carried over on the first start; these are the steps and what changes.

1. Stop the server. Remove the old `HardcoreBan-Paper` jar from `plugins`.
2. Put `HardcoreBan-<version>.jar` in `plugins` and start the server.
3. HardcoreBan copies `plugins/HardcoreBan-Paper/config.yml` into the new folder
   `plugins/HardcoreBan`. The old folder is left as it was; delete it once you are happy.
4. The config is rewritten in the current layout. The original is kept as
   `config.1.1.x-backup.yml`, and the console lists every value that was moved. Your old
   `messages:` section is moved into `messages.yml`.
5. `storage.type` is set to `mysql` with your old database settings, so the plugin keeps using the
   same database. On first connect the 1.1.x table `hardcoreban_bans` is imported (active bans stay
   active, every row goes into the history) and renamed to `hardcoreban_bans_v1_backup`.
6. Read the console, check `config.yml`, then `/hcb reload` if you changed anything.

Things that behave differently afterwards:

- **Nether and End count.** `worlds.include-dimensions` is `true`, so deaths in
  `<world>_nether` and `<world>_the_end` ban too. Set it to `false` for the old behaviour.
- **Operators are not exempt.** `hardcoreban.bypass` is no longer given to operators; grant it
  explicitly to anyone who should never be banned.
- **Commands.** `clearall`, `debug`, `sql` and `directban` are gone, as are the permissions
  `hardcoreban.sql`, `hardcoreban.clearall`, `hardcoreban.debug` and `hardcoreban.reset`. `reset`
  still works as another name for `unban`. Each command has its own permission now; see
  [Permissions](./permissions.md).
- **Placeholders in messages.** The old `{time}` style still works; the current form is `<time>`.
- **Velocity.** The proxy plugin keeps its folder `plugins/hardcoreban-velocity` and upgrades its
  config the same way (with a `config.1.1.x-backup.yml`). `hardcore-server` becomes the list
  `hardcore-servers`, `check-interval` becomes `storage.refresh-interval-seconds`, and
  `/vhardcoreban refresh` is now `/vhardcoreban reload`. Backend and proxy no longer talk over a
  plugin-messaging channel: both read the shared MySQL or MariaDB database. See
  [Velocity](./features/velocity.md).

:::caution[Keep the backups until you have checked]
The upgrade keeps `config.1.1.x-backup.yml` and the `hardcoreban_bans_v1_backup` table. Do not
start a 1.1.x jar against the same database again after upgrading.
:::

The full list of changes is in the
[changelog](https://github.com/pcxgg/hardcoreban/blob/main/CHANGELOG.md).
