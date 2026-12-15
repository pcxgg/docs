---
title: Storage and networks
description: SQLite and MySQL or MariaDB storage, sharing hearts between servers, what happens when the database is down, and the tables xLifesteal creates.
order: 70
---

## SQLite: one server

The default. xLifesteal keeps its data in `plugins/xLifesteal/data.db`, with nothing to set up:
SQLite and its driver come with every Spigot and Paper server.

```yaml title="config.yml"
storage:
  type: "sqlite"
  sqlite:
    file: "data.db"      # in the plugin folder, or an absolute path
```

## MySQL or MariaDB: a network

To share hearts, eliminations and history between servers, put every lifesteal server on one MySQL
or MariaDB database. The MySQL driver comes with Spigot and Paper.

1. Create a database and a user for it on your database server.
2. On every lifesteal server, set the same database and the same `table-prefix`:

   ```yaml title="config.yml"
   storage:
     type: "mysql"
     table-prefix: "xlifesteal_"
     refresh-interval-seconds: 30
     mysql:
       host: "db.example.internal"
       port: 3306
       database: "lifesteal"
       username: "lifesteal"
       password: "a strong password"
       ssl: false
       ssl-verify: true
       properties: {}
     pool:
       maximum-size: 2
       connection-timeout-ms: 5000
   ```

3. Restart each server. `/ls info` shows the database and `connected`.
4. For the proxy, see [Velocity and BungeeCord](./features/proxy.md).

:::note[MySQL 8 and later]
MySQL 8 and later log users of the default `caching_sha2_password` plugin in without an encrypted
connection only when the driver may fetch the server's public key. With `ssl: false`, add
`allowPublicKeyRetrieval` under `properties`, on every server and on the proxy:

```yaml title="config.yml"
storage:
  mysql:
    ssl: false
    properties:
      allowPublicKeyRetrieval: "true"
```

Without it the login fails, with `Public Key Retrieval is not allowed` on the servers and
`RSA public key is not available client side` on the proxy (often only after the database
restarts, which empties its cache of recent logins). `ssl: true` works too. MariaDB does not
need it, and ignores it.
:::

## Encrypted connections

For a database on another machine, encrypt the connection. Two settings under `storage.mysql`, on
the servers and on the proxy, decide how:

| Setting | What it does |
|---------|--------------|
| `ssl` | `true` encrypts the connection to the database. Default `false`. |
| `ssl-verify` | With `ssl` on, also checks the database server's certificate: that it comes from an authority Java trusts (or one you give it) and that it was issued for the name in `host`. Default `true`. |

Without the check the connection is still encrypted, but a machine between your server and the
database could pose as the database and read or change everything sent, the password included.
So keep `ssl-verify: true`, and set `host` to the name in the certificate (`db.example.net`), not
an IP address the certificate does not list.

`ssl-verify` is in xLifesteal 1.0.2 or later. Up to 1.0.1, `ssl: true` encrypted without checking
the certificate.

### Your own certificate

A certificate from a public authority (a hosted database's usually is) works as it is. A
self-signed certificate, or one from your own authority, has to be given to the database driver
under `storage.mysql.properties`, with an absolute path. Each driver takes its own keys, and
ignores the other's, so one block can serve the servers and the proxy:

| Where | Driver | Properties |
|-------|--------|------------|
| Spigot, Paper and Folia | MySQL Connector/J, which the server ships | `trustCertificateKeyStoreUrl`, `trustCertificateKeyStoreType` and `trustCertificateKeyStorePassword`: a trust store holding the certificate |
| Velocity and BungeeCord | MariaDB Connector/J, in the proxy jar | `serverSslCert`: the certificate's PEM file |

A MySQL Connector/J jar put in the proxy's `driver` folder (see
[The database driver](./features/proxy.md#the-database-driver)) takes the trust store keys instead.

### Example: MariaDB with your own authority

This sets up a MariaDB server at `db.example.net` with a certificate from an authority you make,
and xLifesteal on Paper and the proxy trusting it.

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

3. Copy only `ca.pem` to each lifesteal server and to the proxy. On each lifesteal server, put it
   in a trust store with `keytool`, which comes with Java:

   ```bash
   keytool -importcert -noprompt -alias db-ca -file ca.pem \
     -keystore /opt/minecraft/db-trust.p12 -storetype PKCS12 -storepass a-store-password
   ```

4. Set the connection in each `config.yml`. This block works on the servers and the proxy alike
   (the proxy reads `serverSslCert`, the servers the trust store):

   ```yaml title="config.yml"
   storage:
     type: "mysql"
     mysql:
       host: "db.example.net"
       port: 3306
       database: "lifesteal"
       username: "lifesteal"
       password: "a strong password"
       ssl: true
       ssl-verify: true
       properties:
         serverSslCert: "/opt/minecraft/db-ca.pem"
         trustCertificateKeyStoreUrl: "file:/opt/minecraft/db-trust.p12"
         trustCertificateKeyStoreType: "PKCS12"
         trustCertificateKeyStorePassword: "a-store-password"
   ```

5. Restart the servers and the proxy. `/ls info` shows the database as
   `MySQL/MariaDB (lifesteal@db.example.net:3306/lifesteal, TLS, certificate checked)`; with
   `ssl-verify: false` it says `TLS, certificate NOT checked`.

If your database already has a certificate from your own authority, start at step 3 with that
authority's certificate. If it has a self-signed certificate and no authority, use the
certificate itself as `ca.pem`.

### Upgrading from 1.0.1 or older

Your connection keeps working as it did. On the first start of 1.0.2, xLifesteal updates
`config.yml` to `config-version: 2`, on the servers and on the proxy, and keeps the old file as
`config.v1-backup.yml`:

- With `ssl` on (`true`, `yes` or `on`, quoted or not, in any case), it writes
  `ssl-verify: false`, so the connection stays encrypted without the check, as before. The
  console warns once:

  ```text
  storage.mysql.ssl-verify was written as false, so the encrypted connection keeps working as before. The database server's certificate is NOT checked: ...
  ```

- With `ssl` off, it writes `ssl-verify: true`, which matters only once you switch `ssl` on.
- An `ssl-verify` you already wrote is kept.

The same holds when `config.yml` cannot be used on that first start and xLifesteal runs on the
`config.last-good.yml` that 1.0.1 saved.

To switch the check on: make sure the certificate is trusted (a public authority, or your own
authority given as in the example above), set `ssl-verify: true`, and restart. If the certificate is
refused, the console says so (see below); set `ssl-verify: false` and restart to connect as before
while you fix it.

### When the certificate is refused

```text
Cannot connect to MySQL/MariaDB (lifesteal@db.example.net:3306/lifesteal, TLS, certificate checked): the database server's certificate could not be verified, so the connection was refused. storage.mysql.ssl-verify is true: ... The driver said: ...
```

xLifesteal did not connect, because `ssl-verify` is on and the certificate did not pass the check.
It retries every `retry-interval-seconds`, and meanwhile the database counts as down (see
[When the database is down](#when-the-database-is-down)). The usual causes:

- **The certificate is self-signed or from your own authority**, and the driver was not given it.
  Add it under `properties`, as in the [example](#example-mariadb-with-your-own-authority): the
  trust store on the servers, the PEM file on the proxy.
- **The trust store path or password is wrong.** Paths are absolute; the trust store's starts
  with `file:`.
- **`host` is not a name in the certificate**, for example an IP address while the certificate is for
  `db.example.net`. Use the name, or make the certificate for the name you use.
- **The certificate has expired.** Make a new one.

The text after "The driver said:" is the driver's own reason. Until it is fixed you can set
`ssl-verify: false` and restart: the connection is encrypted again, without the check.

:::caution[Restart needed]
A change to `storage` takes effect only after a restart. `/ls reload` says so when it sees one.
:::

Moving from SQLite to MySQL starts with an empty database: hearts in `data.db` are not copied
over.

## How changes are written

- Every heart change is written as a change ("one heart less"), not as a new number, so two
  servers changing the same player at the same moment never overwrite each other.
- A kill is one change for both players: the victim's loss and the killer's gain are saved
  together or not at all.
- Changes are kept in memory and written in the background, so a slow database never holds up the
  game.
- Each server re-reads the data every `refresh-interval-seconds` (30), to pick up what other
  servers changed, and reads a player who logs in from the database there and then.

## When the database is down

The game goes on. Changes wait in memory, and in `plugins/xLifesteal/pending-writes.bin` on disk,
and are retried every `retry-interval-seconds` (10) until the database is back. The console says
so once:

```text
... Data is kept in memory meanwhile; check the storage section of config.yml.
```

`/ls info` shows `failing, retrying`, the number of unsaved changes and the last error. A server
stopped while the database is down keeps its unsaved changes in `pending-writes.bin` and writes
them after the next start:

```text
3 change(s) from the last run had not reached the database; they were read back from pending-writes.bin and are written once it is reachable.
```

:::danger
Do not delete `pending-writes.bin` while it exists: it holds heart changes that the database does
not have yet.
:::

Eliminations and revives are announced (webhook, command hooks, events) when the database has the
change, so a change made while it was down is announced when it is saved.

Changes that hand over items are the exception: `/withdraw`, using a heart item and reviving with
a revive item wait for the database instead of being queued. While it is down they are refused
with `The database could not be read: ...` and nothing changes; when it is up, the items are given
or spent for exactly what the database applied (fewer heart items when another server took some
of the hearts meanwhile, none at all when it took them all).

Each of these changes carries an id, and is settled exactly once from what the database says
under that id, across timeouts, crashes and restarts:

- **Withdrawing.** The hearts become heart items owed to the player in the same database
  transaction that takes them, so a withdrawal the database made can never be lost: the items are
  handed over at once, or on the player's next join on any server sharing the database if they
  left or the server stopped first.
- **Heart items and revive items.** The item is taken from the player when the change starts, and
  written to `plugins/xLifesteal/item-escrow.bin` under the change's id before the database is
  asked. It is spent when the database made the change and handed back when it did not; an item
  still held when the server stops is settled after the next start. An item handed back to a
  player who is not online is owed to them in the database, so whichever server they join next
  gives it to them. An item handed back to a player who is online leaves `item-escrow.bin` on disk
  before it goes into their inventory.
- **Handing over owed items.** A hand-over (a claim) is written to `item-escrow.bin` before the
  database is asked, and removed from it on disk before the items go into the player's inventory.
  A claim cut short by a crash or a lost answer before that is handed back under the same id, so
  its items are owed again once and arrive with the next hand-over; so is one whose player left
  before the items could be given (it is written back first).

A player waits at most 30 seconds for an answer, and is told
`The database has not confirmed your change yet...` when it does not come in time or is lost on
the way. The change is not forgotten, also after a restart: a late answer completes it, and when
the answer is lost the database decides it for good under its id once it is reachable again. A
change decided as not made is recorded as cancelled, so a statement of it that reaches the
database late (a connection that timed out on the server's side) changes nothing. Either way the
player gets exactly what the database made: the heart items, the heart, the revive, or their item
back. Nothing is handed over twice.

When the server crashes at the very moment an item goes into an inventory, xLifesteal chooses
never to hand it over twice over never losing it: the item has left `item-escrow.bin` before it is
given, so a crash right after the give cannot owe it again. A crash in that instant can lose it,
as a crash loses anything a player got since the server last saved them. Everywhere an item is
owed again instead of given (the player left, the file could not be written), it is written back
first, so nothing is lost there.

:::danger
Do not delete `item-escrow.bin` while it exists: it holds items players paid with and hand-overs
that the database has not settled yet.
:::

## Tables

With the default prefix `xlifesteal_`:

| Table | Holds |
|-------|-------|
| `xlifesteal_schema_version` | The version of the table layout |
| `xlifesteal_hearts` | Each player's name, hearts, first join, last join, elimination and `/ls display` choices |
| `xlifesteal_heart_changes` | The heart history: every change, with its reason, the other player and the world |
| `xlifesteal_owed_items` | Items owed to players (heart items for a kill at the maximum or a withdrawal, an item handed back for a change that was not made) and the claims that handed them over |
| `xlifesteal_cancelled_changes` | Heart changes whose answer was lost and that the database decided were not made, so they are never applied late |

The tables are created and updated on start-up. A database written by a newer xLifesteal than the
one running is refused with a message to update the plugin. The proxy plugin only reads; it waits
for a server to create the tables.

## Backups

For SQLite, copy `data.db` while the server is stopped. For MySQL or MariaDB, use your database's
own backup tool (`mysqldump`, `mariadb-dump`) on all five tables: `xlifesteal_schema_version`,
`xlifesteal_hearts`, `xlifesteal_heart_changes`, `xlifesteal_owed_items` and
`xlifesteal_cancelled_changes` (with your own `table-prefix`).
