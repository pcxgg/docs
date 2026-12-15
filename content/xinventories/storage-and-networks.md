---
title: Storage and networks
description: Choose a storage backend, move between them, back up, and share inventories across a network with Redis and the Velocity companion.
order: 80
---

## Storage backends

| `storage.type` | Where the data is | Good for |
|----------------|-------------------|----------|
| `yaml` (default) | One file per player, group and gamemode in `plugins/xInventories/data/players/` | Small servers; easy to read and edit by hand |
| `sqlite` | One file, `data/inventories.db` | One server of any size; no setup |
| `mysql` | A MySQL server, through a HikariCP connection pool | Networks and large servers |
| `mariadb` | A MariaDB server, with MariaDB's own driver (uses the `mysql` settings) | Networks and large servers |
| `postgresql` | A PostgreSQL server (the `postgresql` settings) | Networks and large servers |

A network whose servers share inventories needs one of the three database servers. MySQL's and
SQLite's drivers come with the server; the MariaDB (4.0.0) and PostgreSQL (42.7.15) drivers are
downloaded from Maven Central into `plugins/xInventories/libraries/` the first time they are
needed and checked against a SHA-256 checksum, so the server needs internet access once.

History (versions) and death records are stored in the same backend. The audit log
(`data/audit.db`), confiscated items (`data/confiscations.db`) and locks (`data/locks.yml`) are
always local files.

### Database connection

```yaml title="config.yml"
storage:
  type: mariadb
  table-prefix: "xinventories_"
  mysql:                      # used by mysql and mariadb
    host: "db.example.net"
    port: 3306
    database: "xinventories"
    username: "xinv"
    password: "change-me"
    use-ssl: true
    ssl-verify: true          # check the server's certificate and host name (the default)
    properties: ""            # e.g. "serverSslCert=/path/to/ca.pem" for your own certificate (MariaDB)
    pool:
      maximum-pool-size: 10
      minimum-idle: 2
```

- `use-ssl` encrypts the connection, and `ssl-verify` (on by default) also checks the database
  server's certificate and that it is for `host`. See
  [Encrypted connections](#encrypted-connections). `properties` adds or overrides JDBC
  parameters.
- `table-prefix` is put in front of every table name, so several servers or plugin copies can keep
  separate data in one database. Letters, digits and `_` only. Changing it on an existing database
  starts with new, empty tables; the old ones are not renamed.
- Tables are created and upgraded at startup; each database records its schema version in
  `<prefix>schema_version`. A database written by a newer xInventories is refused: storage does not
  start and nothing is changed.

Every key is on [config.yml](./configuration.md#storage).

## Encrypted connections

For a database on another machine, encrypt the connection. Two settings in each database section
(`storage.mysql`, `storage.postgresql`, and the import sources `import-sources.husksync` and
`import-sources.mpdb`) decide how:

| Setting | What it does |
|---------|--------------|
| `use-ssl` | `true` encrypts the connection to the database. Default `false`. |
| `ssl-verify` | With `use-ssl` on, also checks the database server's certificate: that it comes from an authority Java trusts (or one you give it) and that it was issued for the name in `host`. Default `true`. |

Without the check the connection is still encrypted, but a machine between the server and the
database could pose as the database and read the password and every inventory. So keep
`ssl-verify: true`, and set `host` to the name in the certificate (`db.example.net`), not an IP
address the certificate does not list.

`ssl-verify` is in xInventories 1.3.1 or later. Up to 1.3.0, `use-ssl: true` encrypted without
checking the certificate.

| `storage.type` | `ssl-verify: true` | `ssl-verify: false` |
|----------------|--------------------|---------------------|
| `mysql` | `sslMode=VERIFY_IDENTITY` | `sslMode=REQUIRED` |
| `mariadb` | `sslMode=verify-full` | `sslMode=trust` |
| `postgresql` | `sslmode=verify-full` | `sslmode=require` |

### Your own certificate

A certificate from a public authority (a hosted database's usually is) works as it is. A
self-signed certificate, or one from your own authority, has to be given to the driver in the
section's `properties`, with an absolute path. Each driver takes its own parameter:

| `storage.type` | Driver | In `properties` |
|----------------|--------|-----------------|
| `mysql` | MySQL Connector/J, which the server ships | `trustCertificateKeyStoreUrl=file:/path/to/trust.p12&trustCertificateKeyStoreType=PKCS12&trustCertificateKeyStorePassword=...`: a trust store holding the certificate |
| `mariadb` | MariaDB Connector/J, downloaded by xInventories | `serverSslCert=/path/to/ca.pem`: the certificate's PEM file |
| `postgresql` | PostgreSQL JDBC, downloaded by xInventories | `sslrootcert=/path/to/ca.pem`: the certificate's PEM file |

The import sources take the same parameters, by their `type` (`MYSQL`, `MARIADB`, `POSTGRESQL`).

### Example: MariaDB with your own authority

This sets up a MariaDB server at `db.example.net` with a certificate from an authority you make,
and xInventories trusting it.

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

3. Copy only `ca.pem` to each game server, for example to `/opt/minecraft/db-ca.pem`.
4. Set the connection in `config.yml`:

   ```yaml title="config.yml"
   storage:
     type: mariadb
     mysql:
       host: "db.example.net"
       port: 3306
       database: "xinventories"
       username: "xinv"
       password: "change-me"
       use-ssl: true
       ssl-verify: true
       properties: "serverSslCert=/opt/minecraft/db-ca.pem"
   ```

   With `type: mysql` instead, put `ca.pem` in a trust store with `keytool`, which comes with Java,
   and name that:

   ```bash
   keytool -importcert -noprompt -alias db-ca -file ca.pem \
     -keystore /opt/minecraft/db-trust.p12 -storetype PKCS12 -storepass a-store-password
   ```

   ```yaml title="config.yml"
       properties: "trustCertificateKeyStoreUrl=file:/opt/minecraft/db-trust.p12&trustCertificateKeyStoreType=PKCS12&trustCertificateKeyStorePassword=a-store-password"
   ```

5. Run `/xinv reload` (or restart), then `/xinv status`: storage is reachable.

If your database already has a certificate from your own authority, start at step 3 with that
authority's certificate. If it has a self-signed certificate and no authority, use the
certificate itself as `ca.pem`.

### Upgrading from 1.3.0 or older

Your connections keep working as they did. On the first start of 1.3.1, xInventories updates
`config.yml` to `config-version: 4`, with a copy of the old file in
`plugins/xInventories/config-backups/`. In each of the four database sections:

- With `use-ssl: true`, it writes `ssl-verify: false`, so the connection stays encrypted without
  the check, as before. The console warns once per section:

  ```text
  config.yml: storage.mysql.ssl-verify was written as false, so the encrypted database connection keeps working as before. The database server's certificate is NOT checked: ...
  ```

- With `use-ssl: false`, it writes `ssl-verify: true`, which matters only once you switch
  `use-ssl` on.
- An `ssl-verify` you already wrote is kept.

The update never switches the check on by itself. When `config.yml` cannot be rewritten, or
xInventories starts from `config.last-good.yml` (still the old version), a section with
`use-ssl: true` and no `ssl-verify` keeps connecting without the check, and the console says so:

```text
config.yml is from before config version 4 and could not be migrated (...), so storage.mysql keeps encrypting without checking the database server's certificate, as before. ...
```

To switch the check on: make sure the certificate is trusted (a public authority, or your own
authority given as in the example above), set `ssl-verify: true`, and run `/xinv reload`. If the
certificate is refused, the console says so (see below); set `ssl-verify: false` and reload to
connect as before while you fix it.

### When the certificate is refused

```text
The MariaDB server's TLS certificate did not verify, so the connection was refused. With use-ssl and ssl-verify on, the certificate must be signed by an authority Java trusts and be issued for the host 'db.example.net'. ... The driver said: ...
```

xInventories did not connect, because `ssl-verify` is on and the certificate did not pass the
check. For storage, xInventories keeps running in protected mode and tries again (see
`/xinv status`); an import stops with this message. The usual causes:

- **The certificate is self-signed or from your own authority**, and the driver was not given it.
  Add it to `properties`, as in the [example](#example-mariadb-with-your-own-authority).
- **The path or the trust store password is wrong.** Paths are absolute; the trust store's starts
  with `file:`.
- **`host` is not a name in the certificate**, for example an IP address while the certificate is for
  `db.example.net`. Use the name, or make the certificate for the name you use.
- **The certificate has expired.** Make a new one.

The text after "The driver said:" is the driver's own reason. Until it is fixed you can set
`ssl-verify: false` and reload: the connection is encrypted again, without the check.

## Moving to another backend

`/xinv convert <from> <to>` copies every stored inventory from one backend to the other. It writes
the saves still waiting in memory first, reads every player from the source and writes them to the
target. The source is not changed. Types: `yaml`, `sqlite`, `mysql`, `mariadb`, `postgresql`.

1. Make a backup: `/xinv backup create before-convert`.
2. Fill in the target's settings in config.yml (for example the `mysql` section), but keep
   `storage.type` on the current backend.
3. Run the conversion:

   ```text
   /xinv convert yaml sqlite
   ```

   It reports how many players were moved and how many errors there were; a record that could not
   be read is reported and not copied.
4. Set `storage.type` to the new backend and run `/xinv reload`. The plugin says
   `Storage backend switched: YAML -> SQLITE`.

:::caution
Convert while players are offline, or right before the reload: saves made on the old backend after
the conversion are not on the new one.
:::

## Item format

`storage.item-format` sets how items are written:

- `bukkit` (default): Bukkit's serialization. Works on every server.
- `paper-bytes`: Paper's own format, gzip-compressed. It records the Minecraft data version, so the
  server upgrades stored items itself after a Minecraft update. Paper and Folia only.

Every record says which format it is in, so both formats are read side by side and new saves use
the configured one. After the setting changes, the stored player records are converted once at the
next start (`storage.migrate-item-format: true`), after a copy is made:
`backups/item-format-<time>/` holds the YAML files or a copy of the SQLite file; on a database
server a `<prefix>player_data_bak_<time>` table holds the old rows. A record is rewritten only when
it was read completely and was not saved meanwhile; anything else is left as it is and reported.

```text
/xinv itemformat                      # what is configured, what new saves use, the last conversion
/xinv itemformat verify               # read every record and count the formats
/xinv itemformat migrate paper-bytes  # convert now
```

Inventory versions and death records are not converted; they keep the format they were written in.

:::caution[Moving from Paper to Spigot]
On Spigot `paper-bytes` falls back to `bukkit` with a startup warning, and records already stored
in Paper's format cannot be read there: such a player is told their inventory cannot be loaded and
the record is left untouched. Before moving a server from Paper to Spigot, run
`/xinv itemformat migrate bukkit` on Paper.
:::

## Backups

A backup is one file with every stored inventory, in `plugins/xInventories/backups/` (compressed
`.gz` with `backup.compression`). With `backup.auto-backup` (on by default) one is made every
`interval-hours` (24) and the newest `max-backups` (7) are kept.

```text
/xinv backup create before-reset
/xinv backup list
/xinv backup restore a1b2c3d4 confirm
/xinv backup delete a1b2c3d4
```

![The Backup Manager menu with a backup hovered; its tooltip reads before-reset, Date: a date and time with the time zone, Size: 1.66 KB, Players: 4, Compressed: Yes, Left-click: Restore, Right-click: Delete.](/screenshots/xinventories/xinventories-backup-manager.png "The backup manager, in the admin menu, lists backups with their date and size, to restore or delete.")

:::danger
`/xinv backup restore <id> confirm` writes the backup over the current data. Without `confirm` the
command only warns.
:::

A record that could not be read is listed at the end of the backup file and in the console instead
of being left out silently. Backups cover inventories; history and death records are not in them.

## Network sync

For networks where several servers share one database. Off by default. It needs Redis, which
holds a per-player lock (only the server a player is on may load and save them), the handoff record
and the messages that tell the other servers to drop their cached copies.

:::danger
Servers that share a database **without** network sync can overwrite each other's saves: a player
who leaves one server and joins another may load an inventory the first server has not finished
writing. Turn sync on for every server that shares the database.
:::

How a player moves from server A to server B:

1. While the player is on A, A holds their lock in Redis (`xinventories:lock:<uuid>`), refreshed
   every third of `sync.transfer-lock.timeout-seconds`, so only A loads and saves them. A crashed
   server's locks expire after that timeout.
2. When they leave A, A saves them, writes every save still waiting to the database, stores a
   handoff record (`xinventories:handoff:<uuid>`, kept 30 minutes) listing the version of each
   record it wrote, and only then releases the lock. If the write or the record fails, A keeps the
   lock (and keeps refreshing it) and retries every 5 seconds.
3. B's join waits for the lock, up to `timeout-seconds`, with the player's switch guard held: they
   cannot move items until it is done. If A still holds it after that, nothing is loaded or saved
   and the player is disconnected with a message to rejoin.
4. Once B has the lock it reads the handoff record. Every load of that player's records must then
   find at least the versions A wrote. A read that comes back older or missing (a stale cache, a
   lagging database) is retried every 250 ms until `timeout-seconds`; if it is still older, the
   load fails like an unreadable record (nothing applied, nothing saved) rather than applying old
   data.

Every save gives a record a version above any this server has seen for it, and at least the clock
in milliseconds, so versions count up across servers.

### Setting up a network step by step

1. **Prepare the services.** A MySQL, MariaDB or PostgreSQL database and a Redis server that every
   backend server can reach.
2. **Move existing data into the database** on the server that has it: fill in the database
   settings, run `/xinv convert yaml mysql` (or from `sqlite`), set `storage.type: mysql` and run
   `/xinv reload`. See [Moving to another backend](#moving-to-another-backend).
3. **Use the same groups everywhere.** Inventories are stored by group name, so a group must have
   the same name on every server whose players should share it. Copy groups.yml to every backend
   and adjust the world lists; a group that only exists on one server is simply never used on the
   others.
4. **Configure every backend** with the same `storage` and `sync.redis` settings and its own
   `server-id`:

   ```yaml title="config.yml"
   storage:
     type: mysql
     mysql:
       host: "db.internal"
       database: "xinventories"
       username: "xinv"
       password: "change-me"

   sync:
     enabled: true
     mode: REDIS
     server-id: "survival-1"     # unique per server
     redis:
       host: "redis.internal"
       port: 6379
       password: ""
       channel: "xinventories:sync"
     transfer-lock:
       timeout-seconds: 10
   ```

5. **Optional: install the Velocity companion** (below) and set `sync.proxy-companion: true` on
   every backend.
6. **Restart every backend**, then check with `/xinv sync status` and `/xinv sync servers`: each
   server should be listed as healthy.

`sync.mode` only accepts `REDIS`; any other value keeps sync off and logs an error.
`sync.conflicts.strategy` is always `LAST_WRITE_WINS`: the lock is what keeps two servers from
saving the same player.

### Commands for networks

```text
/xinv sync status           # connection, this server's ID, settings
/xinv sync servers          # every server, its players and when it was last heard from
/xinv sync locks            # which online players' locks are held, and by whom
/xinv sync lock Steve       # who holds Steve's lock
/xinv sync unlock Steve     # release it by force (xinventories.command.sync.unlock)
/xinv sync invalidate Steve # drop Steve's cached data on every server
```

Use `/xinv sync unlock` only when a server is gone for good and you cannot wait for the lock to
expire.

## Velocity companion

`xInventories-Velocity-<version>.jar` is an optional plugin for a Velocity proxy (3.4.0 and later,
Java 17 or newer). It goes in the proxy's `plugins/` folder and has no configuration.

On the channel `xinventories:handoff` it tells the server a player is leaving that they are about
to switch, and the server they arrive on where they came from. It drops any message on that channel
that it did not send, so players cannot fake one.

On the backends, set `sync.proxy-companion: true` (only with the companion installed). Then:

- the server being left saves the player and writes the save to the database as the switch starts,
  so a crash before its quit handling runs loses less;
- a server that players switch to while its sync is off logs an error once, since servers sharing a
  database without sync overwrite each other's saves.

The handoff above does not depend on the companion; network sync works the same without it.

:::caution
Without the companion on the proxy, leave `sync.proxy-companion` off: the backends would then
accept the plugin channel from players' own clients, and each fake notice costs one save.
:::
