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
inside the jar, so nothing has to be downloaded. For a database on another machine, encrypt the
connection: see [Encrypted connections](#encrypted-connections). **A change to `storage` needs a server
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
    ssl-verify: true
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

## Encrypted connections

For a database on another machine, encrypt the connection. Two settings under `storage.mysql`, on
the servers and on the Velocity proxy, decide how:

| Setting | What it does |
|---------|--------------|
| `ssl` | `true` encrypts the connection to the database. Default `false`. |
| `ssl-verify` | With `ssl` on, also checks the database server's certificate: that it comes from an authority Java trusts (or one you give it) and that it was issued for the name in `host`. Default `true`. |

Without the check the connection is still encrypted, but a machine between the server and the
database could pose as the database: read the password, and hand out or lift bans. So keep
`ssl-verify: true`, and set `host` to the name in the certificate (`db.example.net`): a
certificate for `db.example.net` is refused when `host` is its IP address.

`ssl-verify` is in HardcoreBan 2.1.2 or later. Up to 2.1.1, `ssl: true` encrypted without checking
the certificate.

### Your own certificate

A certificate from a public authority (a hosted database's usually is) works as it is. A
self-signed certificate, or one from your own authority, has to be given to the database driver
under `storage.mysql.properties`, with an absolute path. Each driver takes its own keys, and
ignores the other's:

| Where | Driver | Properties |
|-------|--------|------------|
| Spigot, Paper and Folia | MySQL Connector/J, which the server ships | `trustCertificateKeyStoreUrl`, `trustCertificateKeyStoreType` and `trustCertificateKeyStorePassword`: a trust store holding the certificate |
| Velocity | MariaDB Connector/J, in the plugin jar | `serverSslCert`: the certificate's PEM file |

A MySQL Connector/J jar put in the proxy's `driver/` folder (see
[Velocity](./features/velocity.md#the-database-driver)) takes the trust store keys instead.

### Example: MariaDB with your own authority

This sets up a MariaDB server at `db.example.net` with a certificate from an authority you make,
and HardcoreBan on Paper and Velocity trusting it.

1. On the database machine, make the authority and a certificate for the name the servers and the
   proxy connect to:

   ```bash
   # The authority. Keep ca-key.pem safe: it can sign certificates.
   openssl req -x509 -newkey rsa:4096 -nodes -days 3650 \
     -keyout ca-key.pem -out ca.pem -subj "/CN=Game database CA"
   # The database's certificate, for db.example.net
   openssl req -newkey rsa:2048 -nodes -keyout server-key.pem -out server.csr -subj "/CN=db.example.net"
   printf "subjectAltName=DNS:db.example.net\n" > san.ext
   openssl x509 -req -in server.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial \
     -days 825 -extfile san.ext -out server-cert.pem
   ```

2. Give MariaDB its certificate, in its server config (for example
   `/etc/mysql/mariadb.conf.d/50-server.cnf`), and restart MariaDB. The files must be readable by
   the user MariaDB runs as.

   ```ini title="50-server.cnf"
   [mariadb]
   ssl_ca = /etc/mysql/ssl/ca.pem
   ssl_cert = /etc/mysql/ssl/server-cert.pem
   ssl_key = /etc/mysql/ssl/server-key.pem
   ```

3. Copy only `ca.pem` to each game server and to the proxy. On each game server, put it in a trust
   store with `keytool`, which comes with Java:

   ```bash
   keytool -importcert -noprompt -alias db-ca -file ca.pem \
     -keystore /opt/minecraft/db-trust.p12 -storetype PKCS12 -storepass a-store-password
   ```

4. Set the connection in each server's `config.yml`:

   ```yaml title="config.yml"
   storage:
     type: "mysql"
     mysql:
       host: "db.example.net"
       port: 3306
       database: "minecraft"
       username: "hardcoreban"
       password: "a-long-password"
       ssl: true
       ssl-verify: true
       properties:
         trustCertificateKeyStoreUrl: "file:/opt/minecraft/db-trust.p12"
         trustCertificateKeyStoreType: "PKCS12"
         trustCertificateKeyStorePassword: "a-store-password"
   ```

   And in the proxy's `plugins/hardcoreban-velocity/config.yml`, the PEM file itself:

   ```yaml title="config.yml (proxy)"
   storage:
     type: "mysql"
     mysql:
       host: "db.example.net"
       ssl: true
       ssl-verify: true
       properties:
         serverSslCert: "/opt/velocity/db-ca.pem"
   ```

5. Restart the servers and the proxy. `/hcb info` shows the storage as
   `MySQL/MariaDB (hardcoreban@db.example.net:3306/minecraft, TLS verified)`; with
   `ssl-verify: false` it says `TLS NOT verified`.

If your database already has a certificate from your own authority, start at step 3 with that
authority's certificate. If it has a self-signed certificate and no authority, use the
certificate itself as `ca.pem`.

### Upgrading from 2.1.1 or older

Your connection keeps working as it did. On the first start of 2.1.2, HardcoreBan updates
`config.yml` (servers to `config-version: 4`, the old file kept as `config.v3-backup.yml`; the
proxy to `config-version: 3`, kept as `config.v2-backup.yml`):

- With `ssl` on (`true`, `yes` or `on`, quoted or not), it writes `ssl-verify: false`, so the
  connection stays encrypted without the check, as before. The console warns once:

  ```text
  storage.mysql.ssl is on, so storage.mysql.ssl-verify: false was written to config.yml to keep the database connection working as before. The connection is encrypted, but the database server's certificate is NOT checked: ...
  ```

- With `ssl` off, it writes `ssl-verify: true`, which matters only once you switch `ssl` on.
- An `ssl-verify` you already wrote is kept.

The update never switches the check on by itself. Two kinds of file keep connecting without the
check, and the console says so on every start until you add `ssl-verify` yourself: a `config.yml`
whose `mysql` section is written on one line (`mysql: {...}`), which stays at its old
`config-version`, and an older file HardcoreBan runs on instead (the `config.last-good.yml` saved by
2.1.1, when `config.yml` cannot be read, or a file with no `config-version`):

```text
storage.mysql.ssl is on, but this config.yml (config-version 3) predates storage.mysql.ssl-verify, so the database server's certificate is NOT checked, as before. ...
```

To switch the check on: make sure the certificate is trusted (a public authority, or your own
authority given as in the example above), set `ssl-verify: true`, and restart. Do it on one server
first: with `fail-closed: true`, a server that cannot read the ban list refuses every login. If the
certificate is refused, the console says so (see below); set `ssl-verify: false` and restart to
connect as before while you fix it.

### "The database server's certificate could not be verified"

```text
Cannot connect to MySQL/MariaDB (hardcoreban@db.example.net:3306/minecraft, TLS verified): the database server's certificate could not be verified, so the connection was refused. ... The driver said: ...
```

HardcoreBan did not connect, because `ssl-verify` is on and the certificate did not pass the
check. It retries every `retry-interval-seconds`, and meanwhile the database counts as down (see
[When the database is down](#when-the-database-is-down)). The usual causes:

- **The certificate is self-signed or from your own authority**, and the driver was not given it.
  Add it under `properties`, as in the [example](#example-mariadb-with-your-own-authority): the
  trust store on the servers, the PEM file on the proxy.
- **The trust store path or password is wrong.** The path is absolute; on the servers it starts with
  `file:`.
- **`host` is not a name in the certificate**, for example an IP address while the certificate is for
  `db.example.net`. Use the name, or make the certificate for the name you use.
- **The certificate has expired.** Make a new one.

The text after "The driver said:" is the driver's own reason. Until it is fixed you can set
`ssl-verify: false` and restart: the connection is encrypted again, without the check.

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
