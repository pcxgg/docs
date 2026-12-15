---
title: Velocity and BungeeCord
description: The proxy plugin that keeps eliminated players off the lifesteal servers or sends them to a lobby, and looks up hearts from the proxy.
order: 80
---

The download has two proxy jars: `xLifesteal-Velocity-<version>.jar` for Velocity 3.4.0 and later,
and `xLifesteal-BungeeCord-<version>.jar` for BungeeCord 1.21 and later on Java 21. They do the
same thing with the same config and messages; a proxy takes one of them, never both.

## What it does

- **Keeps eliminated players out.** When an eliminated player tries to connect to one of the
  `lifesteal-servers`, the proxy refuses the connection (`You are eliminated and cannot join
  lifesteal until you are revived.`) or, with a `redirect-server`, sends them there instead. The
  rule is the servers' own: fewer hearts than `elimination.minimum-hearts`, and a timed
  elimination not yet over.
- **Looks up hearts.** `/vls hearts <player>` shows a player's hearts and the server they are on,
  or how long ago they were last seen.

It reads the database your servers write and never writes itself, so it needs the servers on
MySQL or MariaDB. With SQLite on the servers each server keeps its own data, and the proxy plugin
stays idle.

The proxy keeps the data in memory and re-reads all of it every `refresh-interval-seconds`. A
connection to a lifesteal server does not rely on that copy alone: when the proxy's answer for the
player is more than two seconds old, or would keep them out, the proxy reads that one player from
the database first (for at most three seconds; the proxy's own threads never wait for it), so a
player eliminated or revived a moment ago is treated as they are now. `/vls hearts` reads the
player from the database too.

The server a player connects to also checks for itself, reading the player from the database as
they log in. When it refuses an eliminated player who is connecting, the proxy recognises that
refusal and sends the player to the `redirect-server` with the server's message, instead of
dropping them from the network. Without a `redirect-server`, a player already on a server stays
there, and a player joining the network goes to the proxy's next server (BungeeCord's
`priorities`, Velocity's `try` list) that is not one of the `lifesteal-servers`. This also covers a lifesteal server you have not listed in
`lifesteal-servers`.

A player who loses their last heart while playing is kicked by the server they are on (with
`elimination.mode: ban`). The proxy recognises that kick too, on Velocity and BungeeCord alike,
and sends them to the `redirect-server`, or without one to the proxy's next server other than the
one that kicked them, where they read the server's message. That next server is never one of the
`lifesteal-servers`, which would only refuse them again. With no such server the proxy
disconnects them with the server's message.

## Setting it up

1. Put every lifesteal server on one MySQL or MariaDB database (see
   [Storage and networks](../storage.md)) and start them once, so the tables exist.
2. Put the proxy jar in the proxy's `plugins` folder and start the proxy once. Its config is
   `plugins/xlifesteal-velocity/config.yml` on Velocity and `plugins/xLifesteal/config.yml` on
   BungeeCord.
3. Edit the config:

   ```yaml title="config.yml (proxy)"
   # The lifesteal servers, by their names in velocity.toml or BungeeCord's config.yml.
   lifesteal-servers:
     - "lifesteal"

   # A lobby to send eliminated players to; empty refuses the connection instead.
   redirect-server: "lobby"

   # While the database cannot be read: true refuses connections to the lifesteal servers,
   # false lets players through (the server still refuses eliminated players itself).
   fail-closed: false

   # The servers' rule: their hearts.minimum and elimination.duration.
   elimination:
     minimum-hearts: 1
     duration: "permanent"

   storage:
     type: "mysql"
     table-prefix: "xlifesteal_"       # the same as on the servers
     mysql:
       host: "localhost"
       port: 3306
       database: "minecraft"
       username: "root"
       password: ""
       ssl: false
       # With ssl: true, check the server's certificate (see Storage).
       ssl-verify: true
       properties:
         # MySQL 8 and later with ssl: false; see below.
         allowPublicKeyRetrieval: "true"
   ```

4. Restart the proxy. `/vls info` shows `Storage: MySQL ... (connected), players: <n>`.

:::caution
The proxy cannot read the servers' `config.yml`. When you change `hearts.minimum` or
`elimination.duration` on the servers, change `elimination.minimum-hearts` and
`elimination.duration` on the proxy to match, then `/vls reload`.
:::

`redirect-server` must not be one of the `lifesteal-servers`. A player whose first server is a
lifesteal server and who is eliminated is refused at login, or sent to the `redirect-server`.

### The database driver

A proxy gives plugins no database driver, so the proxy jars bring one: MariaDB Connector/J, which
works with MySQL and MariaDB servers alike. At start the console names it:
`Database driver: MariaDB Connector/J 3.5.11 (bundled, LGPL-2.1; ...)`. It is a separate,
unmodified jar inside the plugin jar, under the LGPL 2.1; its source code is in the download zip,
as `mariadb-java-client-<version>-sources.jar`. To use another driver (a newer MariaDB
Connector/J, or MySQL Connector/J), put its jar in a `driver` folder next to the proxy's
`config.yml` (`plugins/xlifesteal-velocity/driver/` on Velocity, `plugins/xLifesteal/driver/` on
BungeeCord) and restart the proxy; the console then says `Database driver: <jar> from driver/`.
A `drivers` folder is read too, when `driver` has no jar. Up to 1.0.0 the proxy jars carried MySQL
Connector/J instead.

### MySQL 8 and later

With `ssl: false`, MySQL 8 and later need `allowPublicKeyRetrieval: "true"` under
`storage.mysql.properties` in the proxy's `config.yml`, as on the servers (see
[Storage](../storage.md)), or `ssl: true`. Without it the proxy's driver cannot log in:
`RSA public key is not available client side (option serverRsaPublicKeyFile not set)`. MariaDB
does not need it.

### Encrypted connections

The proxy reads `ssl` and `ssl-verify` as the servers do: with both on (the default for
`ssl-verify`, xLifesteal 1.0.2 or later) it checks the database's certificate. Its driver takes
your own certificate as `serverSslCert: "/path/to/ca.pem"` under `storage.mysql.properties`. See
[Encrypted connections](../storage.md#encrypted-connections).

## Commands and permission

`/vls` needs `xlifesteal.admin` on the proxy:

| Command | What it does |
|---------|--------------|
| `/vls hearts <player>` | Hearts, and where the player is or when they were last seen |
| `/vls info` | The database state and how many players are known |
| `/vls reload` | Reloads the proxy's `config.yml`; a `storage` change needs a proxy restart |

## Messages

The proxy's messages are in its `config.yml`, under `messages`, in MiniMessage format: the
refusal and redirect texts (`eliminated-refused`, `eliminated-redirected` and their `-timed` forms),
`unavailable` for `fail-closed`, and the `/vls` replies. See
[Messages and languages](../messages.md#proxy-messages).

## When the database is down

While the proxy cannot read the data (just after it starts, before the first read, or while the
database is failing), `fail-closed` decides:

- `false` (the default) lets everyone through to the lifesteal servers, which refuse eliminated
  players from their own data;
- `true` keeps everyone off the lifesteal servers with the `unavailable` message, or sends them to
  the `redirect-server` when one is set.
