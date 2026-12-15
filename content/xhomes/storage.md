---
title: Storage and networks
description: SQLite and MySQL or MariaDB in xHomes, how homes are saved, and how to set up servers that share a database.
order: 70
---

xHomes keeps every home in a database: an SQLite file by default, or a MySQL or MariaDB server.
Players never wait for it. Homes are held in memory, changes are written in the background, and a
change made while the database is unreachable is kept until it can be saved.

:::caution[Restart needed]
Every setting under `storage` takes effect after a server restart. `/xh reload` says so when it
sees a change.
:::

## SQLite (the default)

```yaml title="config.yml"
storage:
  type: "sqlite"
  sqlite:
    file: "data.db"
```

The homes are in `plugins/xHomes/data.db`. There is nothing to set up: SQLite and its driver come
with every Spigot and Paper server. `file` may also be an absolute path. SQLite suits a single
server.

## MySQL or MariaDB

Use a database server when you already run one, want homes in your usual database backups, or want
several servers on one database. The MySQL driver comes with Spigot and Paper, and it talks to
MariaDB too.

1. Create a database and a user for xHomes. For example, in the MySQL or MariaDB console:

   ```sql
   CREATE DATABASE minecraft;
   CREATE USER 'xhomes'@'%' IDENTIFIED BY 'a-long-password';
   GRANT CREATE, SELECT, INSERT, UPDATE, DELETE ON minecraft.* TO 'xhomes'@'%';
   ```

2. Set the `storage` section of `config.yml`:

   ```yaml title="config.yml"
   storage:
     type: "mysql"            # also for MariaDB
     table-prefix: "xhomes_"
     mysql:
       host: "db.example.net"
       port: 3306
       database: "minecraft"
       username: "xhomes"
       password: "a-long-password"
       ssl: false             # true to encrypt the connection
       ssl-verify: true       # with ssl: check the database's certificate
       properties: {}
     pool:
       maximum-size: 2
       connection-timeout-ms: 5000
   ```

3. Restart the server. xHomes creates its tables on start.
4. Run `/xh info`. The storage line should read
   `Storage: MySQL/MariaDB (xhomes@db.example.net:3306/minecraft) (connected)`.

`mysql.properties` passes extra settings to the MySQL driver, for example
`serverTimezone: "UTC"`. They win over xHomes's own: with `ssl: false` xHomes sets
`sslMode` to `DISABLED`, with `ssl: true` to `VERIFY_IDENTITY` (or `REQUIRED` with
`ssl-verify: false`), and a `sslMode` under `properties` replaces any of them. For a database on
another machine, encrypt the connection: see [Encrypted connections](#encrypted-connections).

:::note[Switching between SQLite and MySQL]
xHomes does not copy homes from one database to the other. After you change `storage.type`, it
starts with whatever homes the new database holds, and the old ones stay in the old database.
:::

## Encrypted connections

For a database on another machine, encrypt the connection. Two settings under `storage.mysql`
decide how:

| Setting | What it does |
|---------|--------------|
| `ssl` | `true` encrypts the connection to the database. Default `false`. |
| `ssl-verify` | With `ssl` on, also checks the database server's certificate: that it comes from an authority Java trusts (or one you give it) and that it was issued for the name in `host`. Default `true`. |

Without the check the connection is still encrypted, but a machine between the server and the
database could pose as the database and read or change the homes, and read the password. So keep
`ssl-verify: true`, and set `host` to the name in the certificate (`db.example.net`), not an IP
address the certificate does not list.

`ssl-verify` is in xHomes 1.0.1 or later. Up to 1.0.0, `ssl: true` encrypted without checking the
certificate.

### Your own certificate

A certificate from a public authority (most hosted databases have one) works as it is. A
self-signed certificate, or one from your own authority, has to be given to the database driver
under `storage.mysql.properties`, with an absolute path. xHomes uses the driver the server has, and
each driver takes its own keys:

| Driver | Properties |
|--------|------------|
| MySQL Connector/J (Spigot, Paper and Folia ship it; it talks to MariaDB too) | `trustCertificateKeyStoreUrl`, `trustCertificateKeyStoreType` and `trustCertificateKeyStorePassword`: a trust store holding the certificate |
| MariaDB Connector/J (only if your server has it instead) | `serverSslCert`: the certificate's PEM file |

A driver ignores the other's keys, so you can give both.

### Example: MariaDB with your own authority

This sets up a MariaDB server at `db.example.net` with a certificate from an authority you make,
and xHomes on Paper trusting it.

1. On the database machine, make the authority and a certificate for the name the game servers
   connect to:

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

3. Copy only `ca.pem` to the game server, and put it in a trust store with `keytool`, which comes
   with Java:

   ```bash
   keytool -importcert -noprompt -alias db-ca -file ca.pem \
     -keystore /opt/minecraft/db-trust.p12 -storetype PKCS12 -storepass a-store-password
   ```

4. Set the connection in `config.yml`:

   ```yaml title="config.yml"
   storage:
     type: "mysql"
     mysql:
       host: "db.example.net"
       port: 3306
       database: "minecraft"
       username: "xhomes"
       password: "a-long-password"
       ssl: true
       ssl-verify: true
       properties:
         trustCertificateKeyStoreUrl: "file:/opt/minecraft/db-trust.p12"
         trustCertificateKeyStoreType: "PKCS12"
         trustCertificateKeyStorePassword: "a-store-password"
   ```

5. Restart the server and run `/xh info`. The storage line ends in `, TLS)`; with
   `ssl-verify: false` it ends in `, TLS without certificate check)`.

If your database already has a certificate from your own authority, start at step 3 with that
authority's certificate. If it has a self-signed certificate and no authority, use the
certificate itself as `ca.pem`.

### Upgrading from 1.0.0

Your connection keeps working as it did. On the first start of 1.0.1, xHomes updates `config.yml`
to `config-version: 3` (the old file is kept as `config.v2-backup.yml`):

- With `ssl` on (`true`, `yes` or `on`, quoted or not), it writes `ssl-verify: false`, so the
  connection stays encrypted without the check, as before. The console warns once:

  ```text
  storage.mysql.ssl-verify was set to false because ssl is on: the database connection stays encrypted as before, but the database server's certificate is NOT checked, ...
  ```

- With `ssl` off, it writes `ssl-verify: true`, which matters only once you switch `ssl` on.
- An `ssl-verify` you already wrote is kept.

The same holds when `config.yml` cannot be read on that first start and xHomes runs on the
`config.last-good.yml` that 1.0.0 saved.

To switch the check on: make sure the certificate is trusted (a public authority, or your own
authority given as in the example above), set `ssl-verify: true`, and restart. If the certificate is
refused, the console says so (see below); set it back to `false` and restart to connect as before
while you fix it.

### "The database server's certificate could not be verified"

```text
Cannot connect to MySQL/MariaDB (xhomes@db.example.net:3306/minecraft, TLS): The database server's certificate could not be verified, so xHomes refused the connection (storage.mysql.ssl-verify is on: ...). ... The driver said: ...
```

xHomes did not connect, because `ssl-verify` is on and the certificate did not pass the check.
Homes are kept in memory and saved once the database can be reached. The usual causes:

- **The certificate is self-signed or from your own authority**, and the driver was not given it.
  Add the trust store under `properties`, as in the [example](#example-mariadb-with-your-own-authority).
- **The trust store path or password is wrong.** The path is absolute and starts with `file:`.
- **`host` is not a name in the certificate**, for example an IP address while the certificate is for
  `db.example.net`. Use the name, or make the certificate for the name you use.
- **The certificate has expired.** Make a new one.

The text after "The driver said:" is the driver's own reason. Until it is fixed you can set
`ssl-verify: false` and restart: the connection is encrypted again, without the check.

## Tables

With the default prefix `xhomes_`:

| Table | What it holds |
|-------|---------------|
| `xhomes_schema_version` | Which version of the table layout the database has |
| `xhomes_homes` | One row per home: the player's UUID, the home's name, world, position, direction and when it was created and last moved |

xHomes updates the tables itself when a new version needs it. A database that a newer xHomes has
updated cannot be used by an older one.

## How saving works

- Every command reads and changes the homes in memory, so it answers at once.
- Each change is written to the database in the background, in order.
- If the database is unreachable, xHomes logs it once, keeps the changes in memory and tries again
  every `retry-interval-seconds` (10 by default). `/xh info` shows `failing, retrying`, the number
  of unsaved changes and the last error. When the database is back, the console says
  `The database is reachable again; queued changes are being written.`
- While the database is unreachable, xHomes also keeps the waiting changes in
  `plugins/xHomes/pending-writes.bin`. If the server stops before the database is back, they are read from that file on the next start and
  saved then. The file is deleted once everything is saved.
- The homes are read again from the database every `refresh-interval-seconds` (30 by default), to
  pick up changes another server made.

:::danger[Do not delete pending-writes.bin]
That file holds changes the database does not have yet. Deleting it while the server is stopped
loses them. If xHomes cannot read it, it moves it aside as `pending-writes.bin.unreadable-<time>`
and says so in the console, so nothing is destroyed.
:::

Just after a start, before the homes have been read for the first time, home commands answer
`Homes are not available right now. Try again in a moment.`, so that an empty list is never
mistaken for "no homes".

## Several servers

xHomes has no proxy plugin: each server that should have homes runs its own xHomes. What matters is
whether those servers share their homes.

A home is a place in a world, stored by the world's name. A home set on your survival server in
the world `world` would, on a creative server that also has a world called `world`, teleport the
player to the same coordinates in a different map. So:

### Separate homes per server (most networks)

Give each server its own homes. Either point each server at its own SQLite file (the default), or,
on one MySQL database, give each server its own table prefix:

```yaml title="survival/plugins/xHomes/config.yml"
storage:
  type: "mysql"
  table-prefix: "survival_homes_"
```

```yaml title="skyblock/plugins/xHomes/config.yml"
storage:
  type: "mysql"
  table-prefix: "skyblock_homes_"
```

Each server then has its own homes and its own limit.

### Shared homes

Use the same database and the same table prefix only when the servers really share their worlds:
the same worlds, under the same names, on every server. Then:

1. Set `storage.type: "mysql"` and the same `host`, `database` and `table-prefix` on every server.
2. Use the same `homes` section on every server, so limits agree.
3. Restart each server.

What you get:

- A player has one set of homes and one limit across all the servers. Two servers adding a home
  for the same player at the same moment cannot take them over the limit; the database decides,
  and the player whose home did not fit is told the limit is reached.
- A home set or deleted on one server shows on the others within `refresh-interval-seconds`.
- A home whose world is not loaded on the server the player is on is kept, and the player is told
  which world it is in.
- Every server takes its times from the database's clock, so a server whose own clock is off does
  not confuse the others. The console notes it:
  `This server's clock is 4s behind the database's; times are taken from the database so that every server agrees.`

A home set while the database was unreachable is accepted on that server at once and checked
against the limit when it is saved. If another server filled the player's limit in the meantime,
it is not saved, and the console says so.

## Backups

- SQLite: copy `plugins/xHomes/data.db` (with `data.db-wal` and `data.db-shm` if they exist)
  while the server is stopped.
- MySQL or MariaDB: dump the `<prefix>homes` and `<prefix>schema_version` tables with your usual
  tools.
