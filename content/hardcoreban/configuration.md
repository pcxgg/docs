---
title: Configuration
description: Every option in HardcoreBan's config.yml, grouped as in the file, with type, default, allowed values and what it changes.
order: 40
---

`plugins/HardcoreBan/config.yml` is written on the first start, commented in full. This page lists
every key in the same order. The Velocity plugin has its own file, described in
[Velocity](./features/velocity.md#configuration).

## How the file is read

- **Reload**: `/hcb reload` applies every change except the `storage` section, which needs a
  server restart.
- **Bad values never stop the plugin.** A value HardcoreBan cannot use is replaced by its default
  and reported in the console (and by `/hcb reload`), for example
  `config.yml: combat-log.tag-seconds: 0 is outside 1..3600, using 15`.
- **Missing keys** use their defaults, so you can delete sections you never change.
- **Yes and no**: switches accept `true`/`false`, `yes`/`no` and `on`/`off`.
- **Lengths of time** are written like `30m`, `12h`, `7d`, `1d12h` or `2w` (units `s`, `m`, `h`,
  `d`, `w`), or `permanent`. Options that can be switched off also accept `0`, `off`, `none` or
  `false`.
- **A file that is not valid YAML** does not switch the plugin off. `/hcb reload` keeps the
  settings in force. At startup HardcoreBan uses `config.last-good.yml`, a copy of the last
  `config.yml` that loaded. See [Troubleshooting](./troubleshooting.md#the-config-file-cannot-be-used).

:::danger[No last-good copy: every login is refused]
If `config.yml` is broken at startup and there is no `config.last-good.yml` yet, HardcoreBan runs
on the defaults with `fail-closed` on and no database, so **every login is refused** until
`config.yml` is fixed and the server restarted.
:::

## General

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `config-version` | number | `4` | The layout of the file. Do not change it. A file at `2` is brought up to `3` on start by adding the `service` section (the old file saved as `config.v2-backup.yml`), and a file at `3` to `4` by adding `storage.mysql.ssl-verify` (2.1.2 or later; the old file saved as `config.v3-backup.yml`), everything else kept as it is. A file with `ssl` on gets `ssl-verify: false`, so it keeps connecting as before, and a one-time warning; see [Upgrading from 2.1.1 or older](./storage.md#upgrading-from-211-or-older). A higher number than the plugin knows is reported and unknown settings are ignored. |
| `language` | text | `"en"` | Language of the messages: `en`, `de`, `es`, `fr`, `it` or `pl`, or a language downloaded with [`/hcb language download`](./features/updates-and-reports.md#hcb-language-download). See [Messages and languages](./messages.md). A code with no bundled or downloaded file falls back to `en`, and is reported. |
| `ban-duration` | duration | `"24h"` | How long a death ban lasts. Used in `constant` escalation mode; `ladder` mode uses its steps instead. `permanent` bans for good. |
| `reset-gamemode` | text | `"SURVIVAL"` | Game mode a player gets back after their ban: `SURVIVAL`, `ADVENTURE` or `CREATIVE`. Only players HardcoreBan itself put into spectator are changed; staff in spectator are never touched. |
| `grace-period` | duration or off | `"0"` | Deaths in a player's first part of their time on the server do not count, measured from their first join while HardcoreBan is installed. `0` is off. See [Combat logging and death filters](./features/combat-logging.md#grace-period). |
| `fail-closed` | yes/no | `true` | While the ban list cannot be read (database down since startup): `true` refuses every login with the `database-unavailable` message, `false` lets everyone in. Bans already loaded are always enforced. |
| `debug` | yes/no | `false` | Log extra detail about every decision (why a death did or did not ban, commands run by hooks, and so on). |

## worlds

Which deaths are hardcore deaths. See [Death bans and worlds](./features/death-bans.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `worlds.hardcore-worlds` | list of world names | `["world"]` | Deaths in these worlds count. Names are not case-sensitive. A single name without a list works too. |
| `worlds.include-dimensions` | yes/no | `true` | A listed world also covers `<world>_nether` and `<world>_the_end`. |
| `worlds.affect-all-worlds` | yes/no | `false` | Deaths in every world count; `hardcore-worlds` is ignored. |

An empty `hardcore-worlds` with `affect-all-worlds: false` is reported, since no death would ever
ban.

## death

What happens between the death and the kick, when [spectator mode](#spectator-mode) is off.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `death.set-spectator` | yes/no | `true` | Put the player into spectator mode between death and kick, so they can look around. |
| `death.kick-delay-ticks` | whole number, 1 to 72000 | `60` | Ticks from death to kick (20 ticks are 1 second). Only used with `set-spectator: true`; without it the player is kicked on the next tick. |

## spectator-mode

Instead of being kicked and kept out, a player whose death bans stays online as a spectator until
the ban ends, also after a relog. See [Spectator mode](./features/spectator-mode.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `spectator-mode.enabled` | yes/no | `false` | Serve death bans online as a spectator. Bans made with `/hcb ban` still keep the player out. |
| `spectator-mode.restore-at` | text | `"death"` | Where the player is put back when the time is up: `death` (where they died), `spawn` (spawn of the first hardcore world), `bed` (their bed or respawn anchor), `stay` (wherever they flew to) or `location` (below). `death` and `bed` fall back to `spawn` when unknown. |
| `spectator-mode.location` | text | `"world 0 100 0"` | Used with `restore-at: location`: `"<world> <x> <y> <z>"` or `"<world> <x> <y> <z> <yaw> <pitch>"`. If it cannot be read, `spawn` is used. |

## revive

Reviving ends a ban early. Staff with `hardcoreban.revive` use `/hcb revive <player>` for free;
the revive item lets players do it. See [Revives](./features/revives.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `revive.item.enabled` | yes/no | `false` | Players with `hardcoreban.revive.item` (everyone by default) can revive by holding the item and running `/hcb revive <player>`. The item is used up. |
| `revive.item.material` | material name | `"NETHER_STAR"` | The item's material, for example `NETHER_STAR` or `TOTEM_OF_UNDYING`. A name that is not an item falls back to `NETHER_STAR`. |
| `revive.item.name` | MiniMessage text | `"<gold>Revive Token"` | Display name. The lore is the `revive-item-lore` message. |
| `revive.item.custom-model-data` | whole number, 0 or more | `0` | Custom model data for resource packs. `0` is none. |
| `revive.item.item-model` | text | `""` | Item model, for example `"minecraft:totem_of_undying"` (Minecraft 1.21.4 and later). Empty is none. |
| `revive.item.xp-cost` | whole number, 0 to 100000 | `0` | Experience levels a revive with the item costs. `0` is free. |
| `revive.item.recipe.enabled` | yes/no | `false` | Let players craft the revive item (needs `revive.item.enabled`). |
| `revive.item.recipe.shape` | list of 1 to 3 rows | `["GDG", "DTD", "GDG"]` | Rows of the crafting grid, 1 to 3 characters each and all the same length. Each character is an ingredient; a space is an empty slot. |
| `revive.item.recipe.ingredients` | section | `G: GOLD_BLOCK`, `D: DIAMOND`, `T: TOTEM_OF_UNDYING` | One material per character used in `shape`. |

A shape that does not work (a character without an ingredient, rows of different lengths) is
reported and the item cannot be crafted until it is fixed.

## escalation

Bans that grow longer with each death. See
[Escalation and ranks](./features/escalation-and-ranks.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `escalation.mode` | text | `"constant"` | `constant`: every ban lasts `ban-duration` (or the rank's). `ladder`: the first ban lasts the first step, the next one the second step, and so on. |
| `escalation.ladder` | list of durations | `["1h", "6h", "1d", "7d"]` | Ban lengths for ban level 1, 2, 3 and so on (`ladder` mode only). An entry that cannot be read is skipped. |
| `escalation.decay-after` | duration or off | `"7d"` | Each full period without a counted death lowers the ban level by one. `0` is never. |
| `escalation.max-level` | whole number, 0 to 1000 | `0` | Highest ban level. Levels past the last step repeat the last step. `0` means the number of steps. |

## lives

A counted death costs a life; only the death that takes the last life bans. See
[Lives](./features/lives.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `lives.enabled` | yes/no | `false` | Switch lives on. |
| `lives.starting` | whole number, 1 to 1000 | `3` | Lives of a player who has not died yet. |
| `lives.max` | whole number, 1 to 1000 | `3` | Upper limit for regeneration, killer rewards and `/hcb lives`. If left out, it equals `starting`; a value below `starting` is raised to it. |
| `lives.after-ban` | whole number, 1 to 1000 | not set | Lives a player gets back with the ban that took their last life. Not set means `starting` (or the rank's lives). Never more than the maximum. |
| `lives.regeneration.every` | duration or off | `"0"` | Gain lives over time, counted from the last change to the player's lives. `0` is off. Example: `1d`. |
| `lives.regeneration.amount` | whole number, 1 to 1000 | `1` | Lives gained per period. |
| `lives.killer-reward.enabled` | yes/no | `false` | A player who kills another player in a hardcore world gains a life (needs `lives.enabled`). |
| `lives.killer-reward.amount` | whole number, 1 to 1000 | `1` | Lives gained per kill, up to the killer's maximum. |
| `lives.killer-reward.same-victim-cooldown` | duration or off | `"1h"` | Killing the same victim again within this time gives nothing. `0` is no cooldown. |

## ranks

Per-rank ban lengths and lives. A player with `hardcoreban.rank.<name>` gets that rank; with
several, the highest `priority` wins. See
[Escalation and ranks](./features/escalation-and-ranks.md#ranks).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `ranks` | section | `{}` | One entry per rank. Names may use letters, digits, `-` and `_`. |
| `ranks.<name>.priority` | whole number | `0` | Higher wins when a player has several ranks. |
| `ranks.<name>.ban-duration` | duration | not set | Ban length for this rank in `constant` mode. |
| `ranks.<name>.ladder` | list of durations | not set | Ladder for this rank in `ladder` mode. |
| `ranks.<name>.lives` | whole number, 1 to 1000 | not set | Starting and maximum lives for this rank. |

A setting a rank leaves out comes from the main settings.

## death-causes

Which kinds of death count. A death that does not count costs nothing. See
[Combat logging and death filters](./features/combat-logging.md#which-deaths-count).

| Key | Type | Default | Counts deaths |
|-----|------|---------|---------------|
| `death-causes.player` | yes/no | `true` | Killed by a player (also with a projectile). |
| `death-causes.entity` | yes/no | `true` | Killed by a mob or another entity. |
| `death-causes.environment` | yes/no | `true` | Fall, fire, lava, drowning, suffocation and similar. |
| `death-causes.void` | yes/no | `true` | Falling into the void. |
| `death-causes.other` | yes/no | `true` | Everything else: deaths without a known damage cause. |

## combat-log

Leaving the server shortly after being hurt in a hardcore world counts as a death. Being kicked
and server shutdowns never count. See [Combat logging and death filters](./features/combat-logging.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `combat-log.enabled` | yes/no | `false` | Count a quit while in combat as a death. |
| `combat-log.tag-seconds` | whole number, 1 to 3600 | `15` | Seconds a hit keeps the player in combat. |
| `combat-log.include-mobs` | yes/no | `false` | Damage from mobs puts the player in combat as well, not only damage from players. |
| `combat-log.warn` | yes/no | `true` | Tell the player when they enter combat (the `combat-tagged` message). |

## displays

On-screen displays. Their texts are the `actionbar-*` and `bossbar-*` messages. Each player can
switch either off for themselves with `/hcb display`. See [Displays and effects](./features/displays.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `displays.update-ticks` | whole number, 5 to 1200 | `20` | Ticks between refreshes (20 ticks are 1 second). |
| `displays.action-bar.enabled` | yes/no | `false` | Lives counter above the hotbar while in a hardcore world (needs `lives.enabled`). |
| `displays.boss-bar.enabled` | yes/no | `false` | Boss bar counting down the time left as a spectator, in combat or in the grace period. |
| `displays.boss-bar.spectator.enabled` | yes/no | `true` | Show the spectator countdown. |
| `displays.boss-bar.spectator.color` | colour | `"WHITE"` | Bar colour. |
| `displays.boss-bar.spectator.style` | style | `"SOLID"` | Bar style. |
| `displays.boss-bar.combat.enabled` | yes/no | `true` | Show the combat countdown (needs `combat-log.enabled`). |
| `displays.boss-bar.combat.color` | colour | `"RED"` | Bar colour. |
| `displays.boss-bar.combat.style` | style | `"SEGMENTED_10"` | Bar style. |
| `displays.boss-bar.grace.enabled` | yes/no | `true` | Show the grace-period countdown (needs `grace-period`). |
| `displays.boss-bar.grace.color` | colour | `"GREEN"` | Bar colour. |
| `displays.boss-bar.grace.style` | style | `"SOLID"` | Bar style. |

Colours: `PINK`, `BLUE`, `RED`, `GREEN`, `YELLOW`, `PURPLE`, `WHITE`. Styles: `SOLID`,
`SEGMENTED_6`, `SEGMENTED_10`, `SEGMENTED_12`, `SEGMENTED_20` (Adventure's names `PROGRESS` and
`NOTCHED_6` and so on are accepted too).

## effects

Cosmetic extras. See [Displays and effects](./features/displays.md#effects).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `effects.lightning.on-ban` | yes/no | `false` | Lightning that does no damage and starts no fire where the player died, when the death bans. |
| `effects.lightning.on-life-lost` | yes/no | `false` | The same when a death costs a life but does not ban (`lives.enabled`). |
| `effects.lives-prefix.player-list` | yes/no | `false` | Put the `lives-prefix` message in front of each name in the player list (needs `lives.enabled`). |

## admin-gui

The ban menu, `/hcb gui`. See [Ban menu, history and statistics](./features/ban-menu.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `admin-gui.enabled` | yes/no | `true` | Switch the menu (and the command) on or off. |
| `admin-gui.steps` | list of durations | `["1h", "1d"]` | How much one click on an extend or shorten button changes a ban. Up to three steps; more are cut to the first three. |

## stats

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `stats.enabled` | yes/no | `true` | Switch `/hcb stats` and `/hcb top` on or off. Deaths and survival times are recorded either way. |

## webhooks

Discord messages for bans, sent in the background. See [Integrations](./integrations.md#discord-webhooks).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `webhooks.enabled` | yes/no | `false` | Send webhook messages. |
| `webhooks.url` | text | `""` | The webhook URL (Server settings, Integrations, Webhooks, Copy Webhook URL). Must be `http` or `https`; otherwise webhooks stay off. |
| `webhooks.username` | text | `"HardcoreBan"` | Name the messages are posted with. Empty uses the webhook's own. |
| `webhooks.avatar-url` | text | `""` | Avatar the messages are posted with. Empty uses the webhook's own. |
| `webhooks.<event>.enabled` | yes/no | `true` | Send this event. Events: `ban`, `unban`, `revive`, `expire`. |
| `webhooks.<event>.title` | text | see below | Embed title. |
| `webhooks.<event>.description` | text | see below | Embed text. `\n` starts a new line. |
| `webhooks.<event>.color` | colour | see below | Embed colour as `"#RRGGBB"`. |

| Event | Sent when | Title | Description | Colour |
|-------|-----------|-------|-------------|--------|
| `ban` | Any ban, by a death or `/hcb ban` | `{player} was banned` | `**{player}** is banned for {duration} ({source}).\nReason: {reason}` | `#E74C3C` |
| `unban` | `/hcb unban` | `{player} was pardoned` | `**{by}** lifted the ban of **{player}**.\nReason: {reason}` | `#2ECC71` |
| `revive` | A revive | `{player} was revived` | `**{by}** revived **{player}**.` | `#F1C40F` |
| `expire` | A ban ran out | `{player}'s ban has ended` | `The {duration} ban of **{player}** has ended.` | `#3498DB` |

Placeholders: `{player}`, `{uuid}`, `{duration}` (ban length), `{time}` (time left), `{reason}`,
`{by}`, `{source}` (death, admin and so on), `{level}` (ban level), and for death bans `{cause}`
and `{world}`.

## command-hooks

Console commands run on ban events. Each entry is one command, without a leading slash. See
[Integrations](./integrations.md#command-hooks) for the placeholders.

| Key | Type | Default | Runs |
|-----|------|---------|------|
| `command-hooks.on-ban` | list of commands | `[]` | After any ban (a death, or `/hcb ban`). |
| `command-hooks.on-return` | list of commands | `[]` | When a player is back in the game for the first time after a ban ended. |
| `command-hooks.on-revive` | list of commands | `[]` | After a player was revived. |
| `command-hooks.on-life-lost` | list of commands | `[]` | After a death cost a life (`lives.enabled`), the last one too. |
| `command-hooks.replace-ban.enabled` | yes/no | `false` | Run the commands below INSTEAD of a HardcoreBan ban when a death would ban. |
| `command-hooks.replace-ban.commands` | list of commands | `["tempban {player} {duration_compact} Died in hardcore mode"]` | The commands that replace the ban. With `enabled: true` and no commands, deaths ban as usual and the problem is reported. |

## service

The PCX service at `api.pcx.sh`: update notices, announcements and compatibility warnings for
admins, and the commands that use it. Needs HardcoreBan 2.1.0 or later. Nothing about the server
is sent, and an unreachable service changes nothing. `/hcb reload` applies these switches at once:
switching `updates`, `announcements` or `compatibility` on asks the service right away, and with
all three off the six-hourly check stops. See
[Updates and reports](./features/updates-and-reports.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `service.enabled` | yes/no | `true` | The main switch. Off: HardcoreBan never contacts the service, and every switch below counts as off. |
| `service.updates` | yes/no | `true` | Tell admins about a newer release, in the console and on join (`hardcoreban.notify`). |
| `service.announcements` | yes/no | `true` | Show the author's announcements; each one once, critical ones on every start. |
| `service.compatibility` | yes/no | `true` | Warn when this Minecraft version needs a newer HardcoreBan, or this version has a known problem. |
| `service.changelog` | yes/no | `true` | `/hcb changelog`: the recent releases. |
| `service.languages` | yes/no | `true` | `/hcb language download <code>`: get a translation of the messages. |
| `service.reports` | yes/no | `true` | `/hcb report [notes]`: an error report you see first and send with `/hcb report confirm`. |

## storage

Where bans and player data are kept. **Changes need a server restart.** See
[Storage and networks](./storage.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `storage.type` | text | `"sqlite"` | `sqlite`: a file in the plugin folder, nothing to set up. `mysql` (or `mariadb`): a MySQL or MariaDB server; needed to share bans between servers or with a Velocity proxy. |
| `storage.table-prefix` | text | `"hardcoreban_"` | Prefix of every table HardcoreBan creates. Letters, digits and underscores, at most 32. |
| `storage.refresh-interval-seconds` | whole number, 1 to 3600 | `30` | How often the ban list is re-read, to pick up bans made on other servers. |
| `storage.retry-interval-seconds` | whole number, 1 to 3600 | `10` | Pause between attempts while the database is unreachable. |
| `storage.sqlite.file` | text | `"bans.db"` | File name in the plugin folder, or an absolute path. |
| `storage.mysql.host` | text | `"localhost"` | Database host. |
| `storage.mysql.port` | whole number, 1 to 65535 | `3306` | Database port. |
| `storage.mysql.database` | text | `"minecraft"` | Database name. |
| `storage.mysql.username` | text | `"root"` | User name. |
| `storage.mysql.password` | text | `""` | Password. |
| `storage.mysql.ssl` | yes/no | `false` | Encrypt the connection to the database. |
| `storage.mysql.ssl-verify` | yes/no | `true` | With `ssl`: check the database server's certificate and that it was issued for `storage.mysql.host`. The certificate must come from an authority Java trusts, or name your own in `properties` (`trustCertificateKeyStoreUrl`, `trustCertificateKeyStoreType` and `trustCertificateKeyStorePassword`, for MySQL Connector/J). `false` encrypts without checking who answers. 2.1.2 or later. See [Encrypted connections](./storage.md#encrypted-connections). |
| `storage.mysql.properties` | section | `{}` | Extra JDBC driver properties, for example `serverTimezone: "UTC"`, or the trust store for `ssl-verify`. |
| `storage.pool.maximum-size` | whole number, 1 to 16 | `2` | Connections kept open to MySQL or MariaDB. |
| `storage.pool.connection-timeout-ms` | whole number, 250 to 60000 | `5000` | Milliseconds to wait for a connection before a query fails. |

## The complete default file

```yaml title="config.yml"
config-version: 4
language: "en"
ban-duration: "24h"

worlds:
  hardcore-worlds:
    - "world"
  include-dimensions: true
  affect-all-worlds: false

death:
  set-spectator: true
  kick-delay-ticks: 60

spectator-mode:
  enabled: false
  restore-at: "death"
  location: "world 0 100 0"

revive:
  item:
    enabled: false
    material: "NETHER_STAR"
    name: "<gold>Revive Token"
    custom-model-data: 0
    item-model: ""
    xp-cost: 0
    recipe:
      enabled: false
      shape:
        - "GDG"
        - "DTD"
        - "GDG"
      ingredients:
        G: "GOLD_BLOCK"
        D: "DIAMOND"
        T: "TOTEM_OF_UNDYING"

reset-gamemode: "SURVIVAL"

escalation:
  mode: "constant"
  ladder:
    - "1h"
    - "6h"
    - "1d"
    - "7d"
  decay-after: "7d"
  max-level: 0

lives:
  enabled: false
  starting: 3
  max: 3
  # after-ban: 3
  regeneration:
    every: "0"
    amount: 1
  killer-reward:
    enabled: false
    amount: 1
    same-victim-cooldown: "1h"

ranks: {}

grace-period: "0"

death-causes:
  player: true
  entity: true
  environment: true
  void: true
  other: true

combat-log:
  enabled: false
  tag-seconds: 15
  include-mobs: false
  warn: true

displays:
  update-ticks: 20
  action-bar:
    enabled: false
  boss-bar:
    enabled: false
    spectator:
      enabled: true
      color: "WHITE"
      style: "SOLID"
    combat:
      enabled: true
      color: "RED"
      style: "SEGMENTED_10"
    grace:
      enabled: true
      color: "GREEN"
      style: "SOLID"

effects:
  lightning:
    on-ban: false
    on-life-lost: false
  lives-prefix:
    player-list: false

admin-gui:
  enabled: true
  steps:
    - "1h"
    - "1d"

stats:
  enabled: true

webhooks:
  enabled: false
  url: ""
  username: "HardcoreBan"
  avatar-url: ""
  ban:
    enabled: true
    title: "{player} was banned"
    description: "**{player}** is banned for {duration} ({source}).\nReason: {reason}"
    color: "#E74C3C"
  unban:
    enabled: true
    title: "{player} was pardoned"
    description: "**{by}** lifted the ban of **{player}**.\nReason: {reason}"
    color: "#2ECC71"
  revive:
    enabled: true
    title: "{player} was revived"
    description: "**{by}** revived **{player}**."
    color: "#F1C40F"
  expire:
    enabled: true
    title: "{player}'s ban has ended"
    description: "The {duration} ban of **{player}** has ended."
    color: "#3498DB"

command-hooks:
  on-ban: []
  on-return: []
  on-revive: []
  on-life-lost: []
  replace-ban:
    enabled: false
    commands:
      - "tempban {player} {duration_compact} Died in hardcore mode"

fail-closed: true
debug: false

service:
  enabled: true
  updates: true
  announcements: true
  compatibility: true
  changelog: true
  languages: true
  reports: true

storage:
  type: "sqlite"
  table-prefix: "hardcoreban_"
  refresh-interval-seconds: 30
  retry-interval-seconds: 10
  sqlite:
    file: "bans.db"
  mysql:
    host: "localhost"
    port: 3306
    database: "minecraft"
    username: "root"
    password: ""
    ssl: false
    ssl-verify: true
    properties: {}
  pool:
    maximum-size: 2
    connection-timeout-ms: 5000
```

For whole configurations built for common kinds of server, see [Example setups](./examples.md).
