---
title: Configuration
description: Every setting in xHomes's config.yml, with its type, default, allowed values and effect, plus complete examples.
order: 40
---

xHomes has one settings file, `plugins/xHomes/config.yml`, written on first start with every
setting and a comment for each. Messages are in a separate file: see
[Messages and languages](/xhomes/messages).

Changes take effect with `/xh reload`, except the `storage` section, which needs a server restart.

## How bad values are handled

xHomes never refuses to start over a setting. A value it cannot use (a word where a number
belongs, a number out of range, an unknown option) is replaced by its default, and the problem is
logged in the console and shown to whoever ran `/xh reload`:

```text
[xHomes] config.yml: homes.default-limit: 'three' is not a whole number, using 3
```

A `config.yml` that is not valid YAML at all is handled differently, because quietly using the
defaults could point xHomes at another database:

- On `/xh reload`, the reload fails and the previous settings stay active.
- On startup, xHomes uses `config.last-good.yml`, the copy of the last `config.yml` that loaded,
  and logs a boxed warning. Fix `config.yml`, then run `/xh reload`.
- If there is no `config.last-good.yml` either, xHomes runs on the defaults without a database:
  nothing is saved until `config.yml` is fixed and the server restarted.

Switches (`true`/`false`) also accept `yes`, `no`, `on` and `off`.

## config-version

| Key | Type | Default |
|-----|------|---------|
| `config-version` | number | `3` |

The layout of the file. Do not change it: xHomes updates the file itself when a new version moves
settings, and keeps the old file as `config.v<N>-backup.yml`. A `config-version` higher than this
xHomes knows (from a newer version) is reported, and settings it does not know are ignored.

xHomes 1.0.1 writes version 3: it adds `storage.mysql.ssl-verify`, set to `false` when `ssl` was on
so the connection keeps working as before. See
[Upgrading from 1.0.0](/xhomes/storage#upgrading-from-100).

A `config.yml` with the old `update-checker` section is converted on start:
`update-checker.enabled: false` becomes `service.enabled: false`, so a server that contacted
nothing still contacts nothing.

## language

| Key | Type | Default | Allowed |
|-----|------|---------|---------|
| `language` | text | `"en"` | `en`, or a code whose messages file is in the plugin folder |

The language of the messages. English uses `messages.yml`; another language uses
`messages_<code>.yml`, which `/xh language download <code>` saves. A code with no messages file is
reported and replaced by `en`. See [Messages and languages](/xhomes/messages).

## short-commands

The player commands `/home`, `/sethome`, `/delhome` and `/homes`. Each entry is keyed by the
subcommand it runs and has the same three settings.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `short-commands.home.enabled` | switch | `true` | Register the short command for `/xh home` |
| `short-commands.home.name` | text | `"home"` | Its name, without the slash |
| `short-commands.home.aliases` | list | `[]` | More names for it |
| `short-commands.set.enabled` | switch | `true` | Register the short command for `/xh set` |
| `short-commands.set.name` | text | `"sethome"` | Its name |
| `short-commands.set.aliases` | list | `[]` | More names for it |
| `short-commands.delete.enabled` | switch | `true` | Register the short command for `/xh delete` |
| `short-commands.delete.name` | text | `"delhome"` | Its name |
| `short-commands.delete.aliases` | list | `[]` | More names for it |
| `short-commands.list.enabled` | switch | `true` | Register the short command for `/xh list` |
| `short-commands.list.name` | text | `"homes"` | Its name |
| `short-commands.list.aliases` | list | `[]` | More names for it |

Rules for names and aliases:

- 1 to 32 characters: letters, digits, `-` and `_`. They are stored in lower case, and a leading
  `/` is removed. An invalid name falls back to the default name; an invalid alias is ignored.
- A name may be used once across all four entries. A second use switches that entry off (for a
  name) or drops it (for an alias), and the problem is reported.
- A name that already belongs to another plugin, the server or xHomes's own `/xhomes` is not
  taken; it is skipped and reported in the console. See
  [Short commands](/xhomes/features/short-commands).
- Keys other than `home`, `set`, `delete` and `list` are reported and ignored.

Short commands are registered one tick after the server has started, so the check sees every other
plugin's commands. A reload applies changes at once and sends players the new command list.

## homes

| Key | Type | Default | Allowed |
|-----|------|---------|---------|
| `homes.default-name` | text | `"home"` | A home name: 1 to 32 letters, digits, `-` or `_` |
| `homes.default-limit` | number | `3` | 0 to 1000 |
| `homes.limits` | section of rank: number | `{}` | Rank names of letters, digits, `-` and `_`; numbers 0 to 1000 |

- **`default-name`** is the home that `/xh set` and `/xh home` mean when the player gives no name.
  It is stored in lower case. An invalid name is reported and `home` is used.
- **`default-limit`** is how many homes a player may have when none of the ranks applies. `0`
  means none: players cannot set homes unless a rank gives them some.
- **`limits`** gives ranks more homes. A player with the permission `xhomes.limit.<rank>` may have
  that many; with several ranks the highest number counts, and a rank never lowers the default. A
  rank with an invalid name or number is reported and ignored.

Players with `xhomes.bypass` have no limit at all. A lowered limit never removes homes: players
keep the ones they have and cannot add more. More in
[Homes and limits](/xhomes/features/homes-and-limits).

## debug

| Key | Type | Default |
|-----|------|---------|
| `debug` | switch | `false` |

Logs extra detail about what xHomes does: each change the database saves, refreshes, update
service checks, webhooks sent. Useful when reporting a problem; leave it off otherwise.

## service

The PCX service (`api.pcx.sh`), which tells xHomes about new releases and known problems. At
start-up and every six hours xHomes asks it what is new for xHomes. Nothing about the server is
sent, nothing is downloaded or installed on its own, and when the service cannot be reached nothing
changes. What it says is logged in the console, and players with `xhomes.notify` are told when they
join.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `service.enabled` | switch | `true` | Off: xHomes never contacts the service, whatever the switches below say |
| `service.updates` | switch | `true` | Tell admins about a newer release |
| `service.announcements` | switch | `true` | Show the author's announcements (each one once; critical ones on every start) |
| `service.compatibility` | switch | `true` | Warn when this Minecraft version needs a newer xHomes, or this xHomes version has a known problem |
| `service.changelog` | switch | `true` | `/xh changelog`: the recent releases |
| `service.languages` | switch | `true` | `/xh language download <code>`: get a translation of the messages |
| `service.reports` | switch | `true` | `/xh report [notes]`: send the last error after you have seen it and confirmed |

A part works only when `service.enabled` and its own switch are both on. A command switched off is
left out of `/xh help` and tab completion, and answers
`This needs the PCX service, which is switched off in config.yml (service.<switch>).`
(`service.enabled` when that is the one off). `/xh reload` applies these switches at once:
switching `updates`, `announcements` or `compatibility` on asks the service right away, and with
all three off the six-hourly check stops. Everything is explained in
[Updates and reports](/xhomes/features/updates-and-reports).

## metrics

| Key | Type | Default |
|-----|------|---------|
| `metrics.enabled` | switch | `true` |

Anonymous usage statistics on [bStats](https://bstats.org/plugin/bukkit/xHomes/35962): how many
servers run xHomes, on which versions. Switch it off here, or for every plugin at once in
`plugins/bStats/config.yml`. Read when the server starts.

## webhooks

A Discord message when a player sets a new home. Off by default. Sending happens in the
background: a slow or failing Discord never affects the game.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `webhooks.enabled` | switch | `false` | Send webhook messages at all |
| `webhooks.url` | text | `""` | The Discord webhook URL; must be `http` or `https` |
| `webhooks.username` | text | `"xHomes"` | Name the messages are posted with; empty uses the webhook's own |
| `webhooks.avatar-url` | text | `""` | Avatar the messages are posted with; empty uses the webhook's own |
| `webhooks.home-set.enabled` | switch | `true` | Send a message when a player sets a new home |
| `webhooks.home-set.title` | text | `"{player} set a home"` | The embed's title |
| `webhooks.home-set.description` | text | `"**{player}** set the home **{home}** in {world}."` | The embed's text |
| `webhooks.home-set.color` | colour | `"#3498DB"` | The embed's colour |

- `enabled: true` with an empty `url` is reported, and nothing is sent. A `url` that is not an
  `http` or `https` address is reported and treated as empty.
- Colours are written `"#RRGGBB"`. Six hex digits without `#`, or a decimal number as Discord
  writes colours, also work. Anything else is reported and the default is used.
- Placeholders: `{player}`, `{uuid}`, `{home}`, `{world}`. Details in
  [Discord webhook](/xhomes/integrations#discord-webhook).

## storage

:::caution[Restart needed]
Changes to the `storage` section take effect after a server restart, not on `/xh reload`.
:::

| Key | Type | Default | Allowed |
|-----|------|---------|---------|
| `storage.type` | text | `"sqlite"` | `sqlite`, `mysql` (`mariadb` is the same as `mysql`) |
| `storage.table-prefix` | text | `"xhomes_"` | Letters, digits and `_`, up to 32 |
| `storage.refresh-interval-seconds` | number | `30` | 1 to 3600 |
| `storage.retry-interval-seconds` | number | `10` | 1 to 3600 |
| `storage.sqlite.file` | text | `"data.db"` | A file name in the plugin folder, or an absolute path |
| `storage.mysql.host` | text | `"localhost"` | |
| `storage.mysql.port` | number | `3306` | 1 to 65535 |
| `storage.mysql.database` | text | `"minecraft"` | |
| `storage.mysql.username` | text | `"root"` | |
| `storage.mysql.password` | text | `""` | |
| `storage.mysql.ssl` | switch | `false` | Encrypt the connection |
| `storage.mysql.ssl-verify` | switch | `true` | With `ssl`, check the database server's certificate and that it is for `host`. `false` encrypts without checking. 1.0.1 or later |
| `storage.mysql.properties` | section | `{}` | Extra JDBC driver properties |
| `storage.pool.maximum-size` | number | `2` | 1 to 16 |
| `storage.pool.connection-timeout-ms` | number | `5000` | 250 to 60000 |

- **`type`**: `sqlite` is a file in the plugin folder with nothing to set up. `mysql` is a MySQL or
  MariaDB server.
- **`table-prefix`**: the start of every table name xHomes creates. Give each server its own
  prefix (or database) unless the servers share their worlds.
- **`refresh-interval-seconds`**: how often the homes are read again from the database, to pick
  up changes another server made on the same tables.
- **`retry-interval-seconds`**: the pause between attempts while the database is unreachable.
- **`sqlite.file`**: relative names are inside `plugins/xHomes/`.
- **`mysql.ssl-verify`**: on by default. A certificate from a public authority works as it is; for
  a self-signed one or your own authority, give the driver a trust store under `mysql.properties`.
  A config from before 1.0.1 that had `ssl: true` is given `false`, so it keeps connecting. See
  [Encrypted connections](/xhomes/storage#encrypted-connections).
- **`mysql.properties`**: passed to the MySQL driver as they are, and they win over xHomes's own
  defaults. For example `serverTimezone: "UTC"`, or the trust store for `ssl-verify`.
- **`pool.maximum-size`**: connections kept open to MySQL or MariaDB. SQLite always uses one.
- **`pool.connection-timeout-ms`**: how long a query waits for a connection before it fails.

The whole section, and how to share a database between servers, is explained in
[Storage and networks](/xhomes/storage).

## Complete examples

### A single server

The defaults, with a VIP and an MVP rank:

```yaml title="config.yml"
config-version: 3
language: "en"

short-commands:
  home:
    enabled: true
    name: "home"
    aliases: []
  set:
    enabled: true
    name: "sethome"
    aliases: []
  delete:
    enabled: true
    name: "delhome"
    aliases: []
  list:
    enabled: true
    name: "homes"
    aliases: []

homes:
  default-name: "home"
  default-limit: 3
  limits:
    vip: 5      # players with xhomes.limit.vip
    mvp: 10     # players with xhomes.limit.mvp

debug: false

service:
  enabled: true
  updates: true
  announcements: true
  compatibility: true
  changelog: true
  languages: true
  reports: true

metrics:
  enabled: true

webhooks:
  enabled: false
  url: ""
  username: "xHomes"
  avatar-url: ""
  home-set:
    enabled: true
    title: "{player} set a home"
    description: "**{player}** set the home **{home}** in {world}."
    color: "#3498DB"

storage:
  type: "sqlite"
  table-prefix: "xhomes_"
  refresh-interval-seconds: 30
  retry-interval-seconds: 10
  sqlite:
    file: "data.db"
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

### Next to Essentials or another homes plugin

Keep the other plugin's `/home` and give xHomes's short commands names of their own. Only the
changed sections are shown:

```yaml title="config.yml"
short-commands:
  home:
    enabled: true
    name: "h"              # /h base
    aliases: ["gohome"]    # /gohome base
  set:
    enabled: true
    name: "seth"
    aliases: []
  delete:
    enabled: true
    name: "delh"
    aliases: []
  list:
    enabled: false         # /xh list still works
    name: "homes"
    aliases: []
```

### One home per player

One home each, set and used without a name (`/sethome`, `/home`). Grant `xhomes.bypass` to staff
who should have more:

```yaml title="config.yml"
homes:
  default-name: "home"
  default-limit: 1
  limits: {}
```

### MySQL with a Discord channel

```yaml title="config.yml"
webhooks:
  enabled: true
  url: "https://discord.com/api/webhooks/123456789012345678/abcdef"
  username: "Homes"
  avatar-url: ""
  home-set:
    enabled: true
    title: "New home"
    description: "**{player}** set **{home}** in {world}."
    color: "#2ECC71"

storage:
  type: "mysql"
  table-prefix: "survival_homes_"
  refresh-interval-seconds: 30
  retry-interval-seconds: 10
  mysql:
    host: "db.example.net"
    port: 3306
    database: "minecraft"
    username: "xhomes"
    password: "change-me"
    ssl: true
    ssl-verify: true
    properties:
      serverTimezone: "UTC"
  pool:
    maximum-size: 2
    connection-timeout-ms: 5000
```
