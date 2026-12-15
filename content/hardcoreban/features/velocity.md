---
title: Velocity
description: Keep hardcore-banned players off the hardcore servers of a Velocity network, or send them to a lobby.
order: 90
---

The Velocity plugin, `HardcoreBan-Velocity-<version>.jar`, stops banned players at the proxy,
before they reach a hardcore server. It only reads bans: the HardcoreBan plugin on the backend
servers issues and lifts them and writes them to a database that the backends and the proxy share.

:::note[It needs MySQL or MariaDB]
The proxy reads the same MySQL or MariaDB database as the backend servers. With SQLite on the
backend, each server enforces its own bans and the proxy plugin has nothing to read: leave its
`storage.type` at `none`. It then says at startup that it enforces nothing.
:::

Every backend server refuses banned players at login on its own, so bans work on a network
without the proxy plugin. The proxy plugin stops players before they leave the server they are on,
shows them a title with the time left, and can send them to a lobby instead.

## Set up step by step

1. **Database.** Create a MySQL or MariaDB database and a user that the backend servers and the
   proxy can reach.
2. **Backends.** On every hardcore backend server, set the storage in
   `plugins/HardcoreBan/config.yml`, all pointing at the same database and with the same
   `table-prefix`, then restart them:

   ```yaml title="plugins/HardcoreBan/config.yml"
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

   The backends create the tables. Until one has started, the proxy logs
   `The ban database is not ready: the database has no HardcoreBan tables with prefix '...'` and
   keeps retrying.
3. **Proxy.** Put `HardcoreBan-Velocity-<version>.jar` in the proxy's `plugins` folder and start
   the proxy once. It writes `plugins/hardcoreban-velocity/config.yml`.
4. **Proxy config.** Set `storage.type: mysql`, the same database and `table-prefix`, and the
   `hardcore-servers` by their names in `velocity.toml`:

   ```yaml title="plugins/hardcoreban-velocity/config.yml"
   hardcore-servers:
     - "hardcore"
   redirect-server: "lobby"   # optional
   storage:
     type: "mysql"
     table-prefix: "hardcoreban_"
     mysql:
       host: "db.internal"
       port: 3306
       database: "minecraft"
       username: "hardcoreban"
       password: "change-me"
       ssl: false
       ssl-verify: true       # with ssl: true, check the certificate
   ```

   For an encrypted connection, see [Encrypted connections](../storage.md#encrypted-connections).

5. **Restart the proxy** (the `storage` section needs a restart). The console shows
   `HardcoreBan <version> enabled: protecting hardcore using MySQL/MariaDB (...)`.
6. **Check** with `/vhcb status`: connected, ban list current, the number of active bans.
7. Give admins `hardcoreban.admin` on the proxy for `/vhardcoreban`.

## What players see

When a banned player tries to connect to a hardcore server:

- **With `redirect-server` set**, they are sent there instead, see the `title-banned` and
  `subtitle-banned` title, and get the `redirected` message with the time left and the server.
- **Without it**, the connection is refused: they stay on their current server and see the title
  and the `chat-banned` message. If it was their first connection to the network, they are
  disconnected with `chat-banned`.

Players serving a [spectator-mode](./spectator-mode.md) ban are let through, so they can
spectate.

## When the ban list is unknown

The proxy re-reads the ban list every `storage.refresh-interval-seconds`. If the database cannot
be read, or the last successful read is older than `stale-after`, the list counts as unknown:

- `fail-closed: true` (the default) refuses connections to the hardcore servers with the
  `unavailable` message (or sends players to `redirect-server` with it);
- `fail-closed: false` lets players through.

A new ban reaches the proxy within `refresh-interval-seconds`. During that gap the backend's own
login check still refuses the player.

## Configuration

`plugins/hardcoreban-velocity/config.yml`. `/vhcb reload` applies changes, except the `storage`
section, which needs a proxy restart. As on the backend, bad values are replaced by their
defaults and reported, and a file that is not valid YAML falls back to `config.last-good.yml`.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `config-version` | number | `3` | The layout of the file. Do not change it. A file at `2` gains `storage.mysql.ssl-verify` on start (2.1.2 or later; `false` when `ssl` is on, with a one-time warning), the old file saved as `config.v2-backup.yml`. |
| `hardcore-servers` | list of server names | `["hardcore"]` | Backend servers (names from `velocity.toml`, not case-sensitive) that banned players may not connect to. |
| `redirect-server` | text | `""` | A server (a lobby) to send refused players to instead of refusing the connection. Also used while the ban list is unknown. Empty refuses. Must not be one of the `hardcore-servers`. |
| `fail-closed` | yes/no | `true` | While the ban list is unknown: `true` refuses connections to the hardcore servers, `false` lets players through. |
| `stale-after` | duration | `"2m"` | How old the last successful read may be before the ban list counts as unknown. At least two refresh intervals. |
| `debug` | yes/no | `false` | Log extra detail about every decision. |
| `messages.title-banned` | MiniMessage | `"<red>Hardcore Mode Banned"` | Title shown to a refused or redirected player. |
| `messages.subtitle-banned` | MiniMessage | `"<yellow>Ban expires in <time>"` | Subtitle. `<time>`: time left. |
| `messages.chat-banned` | MiniMessage | `"<red>You cannot connect to the hardcore server for <time>."` | Chat message (or disconnect screen) for a refused player. |
| `messages.unavailable` | MiniMessage | `"<red>The hardcore ban list is unavailable right now. Please try again shortly."` | Shown while the ban list is unknown and `fail-closed` is on. |
| `messages.redirected` | MiniMessage | `"<red>You are banned from hardcore mode for <time>, so you were sent to <server>."` | Sent with `redirect-server`. `<time>`: time left, `<server>`: where the player was sent. |
| `storage.type` | text | `"none"` | `mysql` (or `mariadb`): the database the backends use. `none`: enforce nothing. `sqlite` is not shareable and is treated as `none`. |
| `storage.table-prefix` | text | `"hardcoreban_"` | Must match the backends' `table-prefix`. |
| `storage.refresh-interval-seconds` | whole number, 1 to 3600 | `10` | How often the ban list is re-read. |
| `storage.retry-interval-seconds` | whole number, 1 to 3600 | `10` | Pause between attempts while the database is unreachable. |
| `storage.mysql.host` | text | `"localhost"` | Database host. |
| `storage.mysql.port` | whole number | `3306` | Database port. |
| `storage.mysql.database` | text | `"minecraft"` | Database name. |
| `storage.mysql.username` | text | `"root"` | User name. |
| `storage.mysql.password` | text | `""` | Password. |
| `storage.mysql.ssl` | yes/no | `false` | Encrypt the connection to the database. |
| `storage.mysql.ssl-verify` | yes/no | `true` | With `ssl`: check the database server's certificate and that it was issued for `host`. Name your own authority with `serverSslCert: "/path/to/db-ca.pem"` under `properties` (the bundled MariaDB Connector/J). `false` encrypts without checking. 2.1.2 or later. See [Encrypted connections](../storage.md#encrypted-connections). |
| `storage.mysql.properties` | section | `{}` | Extra JDBC driver properties. With MySQL 8 or later and `ssl: false`, `allowPublicKeyRetrieval: "true"`; see [MySQL 8 and later](#mysql-8-and-later). |
| `storage.pool.maximum-size` | whole number, 1 to 16 | `2` | Connections kept open. |
| `storage.pool.connection-timeout-ms` | whole number, 250 to 60000 | `5000` | Milliseconds to wait for a connection. |

### The database driver

Velocity gives plugins no database driver, so the Velocity jar brings one: MariaDB Connector/J,
which talks to MySQL and MariaDB servers alike. There is nothing to install. It is an unmodified,
separate jar inside the plugin jar (LGPL-2.1; see `THIRD-PARTY-NOTICES.txt` in the jar), copied to
`plugins/hardcoreban-velocity/libraries/` and loaded on its own at start-up. The console names the
driver in use:

```text
JDBC driver: the bundled MariaDB Connector/J (...)
```

To use another driver, such as a newer MariaDB Connector/J or MySQL Connector/J, put its jar in
`plugins/hardcoreban-velocity/driver/` and restart the proxy. Up to 2.1.0 the Velocity jar carried
MySQL Connector/J; since 2.1.1 it carries MariaDB Connector/J.

### MySQL 8 and later

MySQL 8 and later, with users on the default `caching_sha2_password` and `ssl: false`, need
`allowPublicKeyRetrieval: "true"` under `storage.mysql.properties` in the proxy's `config.yml`, as
with any driver; or set `ssl: true`. MariaDB does not need it.

```yaml title="plugins/hardcoreban-velocity/config.yml"
storage:
  mysql:
    ssl: false
    properties:
      allowPublicKeyRetrieval: "true"
```

## Commands

`/vhardcoreban` (alias `/vhcb`), permission `hardcoreban.admin`: `check <player>`, `list [page]`,
`status` and `reload`. See [Commands](../commands.md#velocity-commands).

## Clocks

With MySQL, ban times are taken from the database server's clock, so the hosts of the backend
servers and the proxy do not need to agree on the time. `/vhcb status` and `/hcb info` show the
offset they measured.
