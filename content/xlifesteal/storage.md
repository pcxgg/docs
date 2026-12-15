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
