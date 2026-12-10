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
    properties: ""            # e.g. "sslMode=verify-full" to also check the certificate
    pool:
      maximum-pool-size: 10
      minimum-idle: 2
```

- `use-ssl` encrypts the connection without checking the certificate (MySQL `sslMode=REQUIRED`,
  MariaDB `sslMode=trust`, PostgreSQL `sslmode=require`). `properties` adds or overrides JDBC
  parameters, for example to verify the certificate.
- `table-prefix` is put in front of every table name, so several servers or plugin copies can keep
  separate data in one database. Letters, digits and `_` only. Changing it on an existing database
  starts with new, empty tables; the old ones are not renamed.
- Tables are created and upgraded at startup; each database records its schema version in
  `<prefix>schema_version`. A database written by a newer xInventories is refused: storage does not
  start and nothing is changed.

Every key is on [config.yml](./configuration.md#storage).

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
