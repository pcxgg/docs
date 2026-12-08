---
title: Storage and networks
description: SQLite and MySQL or MariaDB storage, sharing bans between servers, what happens when the database is down, and the tables HardcoreBan creates.
order: 70
---

## Choosing a storage

| `storage.type` | Use it when | Setup |
|----------------|-------------|-------|
| `sqlite` (default) | One server | Nothing: a file, `plugins/HardcoreBan/bans.db` |
| `mysql` (or `mariadb`) | Several servers share bans, or a Velocity proxy enforces them | A MySQL or MariaDB database |

The SQLite and MySQL drivers come with every Spigot and Paper server, and the connection pool is
inside the jar, so nothing has to be downloaded. **A change to `storage` needs a server
restart**; `/hcb reload` tells you so.

```yaml title="config.yml"
storage:
  type: "mysql"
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
    properties:
      serverTimezone: "UTC"
  pool:
    maximum-size: 2
    connection-timeout-ms: 5000
```

Every key is described in [Configuration](./configuration.md#storage).

:::caution[Switching storage does not copy data]
HardcoreBan does not move bans between SQLite and MySQL. Switching `storage.type` starts with
the bans and player data of the new database.
:::

## How bans are kept

- **In memory first.** Active bans and player data are kept in memory. Logins, commands, tab
  completion and placeholders only read that copy, so nothing on the server ever waits for the
  database.
- **One database thread.** All reads and writes happen on one background thread.
- **Never lost.** A ban or change that cannot be written yet is kept in memory and in
  `plugins/HardcoreBan/pending-writes.bin`, and retried until it is saved, also after a restart.
  `/hcb info` shows the number of unsaved changes.
- **Picked up from other servers.** The ban list is read again every
  `storage.refresh-interval-seconds`, so bans made or lifted on another server sharing the
  database apply here within that time. A player banned elsewhere who is online here is kicked.

## Sharing bans between servers

Point every server's `storage` at the same MySQL or MariaDB database with the same
`table-prefix`. Bans, lives, ban levels and statistics are then shared: a player banned on one
server is refused on the others.

To keep separate bans for separate games on one database, give each game its own `table-prefix`
(for example `season1_` and `season2_`).

:::tip[Webhooks on several servers]
Every server with webhooks on posts its own events. Switch `webhooks.expire.enabled` off on all
but one server so an expiry is posted once.
:::

For a Velocity proxy that stops banned players before they reach the hardcore servers, see
[Velocity](./features/velocity.md).

### Clocks

With MySQL or MariaDB, ban times are taken from the database server's clock, so the hosts of
different servers and the proxy need not agree on the time. `/hcb info` shows the difference it
measured (`Database clock offset`). With SQLite the server's own clock is used.

## When the database is down

- **Bans already loaded** are always enforced.
- **New bans and changes** are kept in memory and on disk, and written once the database is back.
  The console says `The ban database is reachable again.`
- **If the ban list was never read** (the database was down since startup), HardcoreBan does not
  know who is banned. `fail-closed: true` refuses every login with the `database-unavailable`
  message; `fail-closed: false` lets everyone in. The console says which applies:
  `The ban list is unknown, so access is DENIED until this is fixed (fail-closed: true).`
- HardcoreBan retries every `storage.retry-interval-seconds` and logs each distinct error once.

`/hcb info` shows the state (not connected, ban list not loaded yet, connected, last operation
failed) and the last error.

## Tables

With the default prefix `hardcoreban_`:

| Table | Holds |
|-------|-------|
| `hardcoreban_schema_version` | The schema version |
| `hardcoreban_active_bans` | Bans in force |
| `hardcoreban_ban_history` | Every ban: cause, world, coordinates, length, who lifted it and why |
| `hardcoreban_players` | Lives, ban levels, statistics and display choices per player |
| `hardcoreban_deaths` | Every counted death |

The tables are created on the first start and upgraded automatically when a later version needs
it. A database written by a newer HardcoreBan than the one installed is refused with
`Database schema version ... is newer than this version of HardcoreBan understands`; update the
plugin.

A 1.1.x table `hardcoreban_bans` is imported on the first start and kept as
`hardcoreban_bans_v1_backup`. See [Getting started](./getting-started.md#upgrading-from-11x).

:::danger
Do not delete or edit the tables while servers are running. To clear a single ban, use
`/hcb unban`.
:::
