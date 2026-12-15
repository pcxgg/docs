---
title: config.yml
description: Every key in xInventories' config.yml, with its type, default and what it changes, and complete examples for common setups.
order: 40
sidebar_label: config.yml
---

`plugins/xInventories/config.yml` holds every setting except the groups, which are in
[groups.yml](./groups-yml.md). Apply changes with `/xinv reload`; the few that need a restart say
so. Keys are listed in the order of the bundled file.

:::note[A file that cannot be read]
config.yml, groups.yml, messages.yml and the `messages_<code>.yml` translations are parsed
strictly: a file with a YAML error is never read as empty or as the defaults. Each file that loads
is copied to `<name>.last-good.yml`. At startup a broken file is reported and its last-good copy
used; without one, a broken config.yml or groups.yml keeps xInventories disabled until it is fixed.
On `/xinv reload` a broken file cancels the reload and keeps every setting in force. See
[Troubleshooting](./troubleshooting.md#xinventories-will-not-start-a-config-file-cannot-be-read).
:::

## storage

Where inventories are stored. See [Storage and networks](./storage-and-networks.md) for choosing
a backend and moving between them.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `storage.type` | text | `yaml` | `yaml`, `sqlite`, `mysql`, `mariadb` or `postgresql`. `mariadb` uses the `mysql` section with MariaDB's own driver. An unknown value falls back to `yaml` with a warning. Changing it and running `/xinv reload` switches the backend (it does not copy data; use `/xinv convert` first). |
| `storage.table-prefix` | text | `xinventories_` | Put in front of every SQL table name (all types but `yaml`). Letters, digits and `_` only; lower-cased. An invalid prefix falls back to the default with a warning. Changing it on an existing database starts with new, empty tables; the old ones are not renamed. |
| `storage.item-format` | text | `bukkit` | How items are written. `bukkit`: Bukkit's serialization, works everywhere. `paper-bytes`: Paper's own format, compressed, upgraded by the server after Minecraft updates; Paper and Folia only (falls back to `bukkit` on Spigot). |
| `storage.migrate-item-format` | true/false | `true` | After `item-format` changed, convert the stored records once at the next start, after copying them. |
| `storage.sqlite.file` | text | `data/inventories.db` | The SQLite file, relative to the plugin folder. |
| `storage.mysql.host` | text | `localhost` | Database host (types `mysql` and `mariadb`). |
| `storage.mysql.port` | number | `3306` | Database port. |
| `storage.mysql.database` | text | `xinventories` | Database name. |
| `storage.mysql.username` | text | `root` | User name. |
| `storage.mysql.password` | text | `""` | Password. |
| `storage.mysql.use-ssl` | true/false | `false` | Encrypt the connection. Turn on when the database is on another machine. |
| `storage.mysql.ssl-verify` | true/false | `true` | With `use-ssl`: check the server's certificate and host name (MySQL `sslMode=VERIFY_IDENTITY`, MariaDB `sslMode=verify-full`) against the authorities Java trusts, or the certificate named in `properties` (MariaDB `serverSslCert=/path/to/ca.pem`; MySQL `trustCertificateKeyStoreUrl=file:/path/to/trust.p12`, `trustCertificateKeyStoreType`, `trustCertificateKeyStorePassword`). `false` encrypts without checking (MySQL `REQUIRED`, MariaDB `trust`). Written as `false` when a config from before 1.3.1 had `use-ssl: true`. 1.3.1 or later. See [Encrypted connections](./storage-and-networks.md#encrypted-connections). |
| `storage.mysql.properties` | text | `""` | Extra JDBC URL parameters, `key=value&key=value`, which override the plugin's own: for example `serverSslCert=/path/to/ca.pem` (MariaDB) to trust your own certificate, or `serverTimezone=UTC`. |
| `storage.mysql.pool.maximum-pool-size` | number | `10` | Most connections in the HikariCP pool. |
| `storage.mysql.pool.minimum-idle` | number | `2` | Idle connections kept open. |
| `storage.mysql.pool.connection-timeout` | number (ms) | `30000` | How long to wait for a connection. |
| `storage.mysql.pool.idle-timeout` | number (ms) | `600000` | When an idle connection is closed. |
| `storage.mysql.pool.max-lifetime` | number (ms) | `1800000` | Longest life of a connection. |
| `storage.postgresql.host` | text | `localhost` | PostgreSQL host (type `postgresql`). |
| `storage.postgresql.port` | number | `5432` | Port. |
| `storage.postgresql.database` | text | `xinventories` | Database name. |
| `storage.postgresql.username` | text | `postgres` | User name. |
| `storage.postgresql.password` | text | `""` | Password. |
| `storage.postgresql.use-ssl` | true/false | `false` | Encrypt the connection; `sslmode=disable` when false. |
| `storage.postgresql.ssl-verify` | true/false | `true` | With `use-ssl`: `sslmode=verify-full` against the authorities Java trusts, or the file named in `properties` (`sslrootcert=/path/to/ca.pem`). `false` is `sslmode=require` (encrypted, not checked). 1.3.1 or later. |
| `storage.postgresql.properties` | text | `""` | Extra JDBC parameters, for example `sslrootcert=/path/to/ca.pem` or `currentSchema=minecraft`. |
| `storage.postgresql.pool.*` | numbers | as `mysql.pool` | The same five pool settings as `storage.mysql.pool`. |

:::caution[Restart or reload]
A new backend opens on `/xinv reload`. The MariaDB and PostgreSQL drivers are downloaded the first
time they are needed, so that server needs internet access then.
:::

## cache

Recently used inventories are kept in memory, and saves are written in batches.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `cache.enabled` | true/false | `true` | Keep loaded inventories in memory. |
| `cache.max-size` | number | `1000` | Most entries in the cache. |
| `cache.ttl-minutes` | number | `30` | An entry not used for this long is dropped. `0` keeps entries until the size limit. |
| `cache.write-behind-seconds` | number | `5` | Saves are collected and written to storage this often. Saves waiting for the write are kept apart from the cache, so the size limit and expiry never drop one. |

## features

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `features.separate-gamemode-inventories` | true/false | `true` | Master switch for per-gamemode inventories. When false, a gamemode change never switches inventories, whatever the groups say. See [Per-gamemode inventories](./features/gamemode-inventories.md). |
| `features.save-on-world-change` | true/false | `true` | Save the inventory of the group being left on every group switch. Leave it on: with it off, a player's items in the old group are not saved when they leave it. |
| `features.save-on-gamemode-change` | true/false | `true` | Save the current gamemode's inventory before loading the next one. |
| `features.async-saving` | true/false | `true` | Write saves off the server thread (recommended). |
| `features.clear-on-death` | true/false | `false` | When a player dies, delete the stored inventory of the group they were in, in every group. When false, a group can still turn it on for itself with `clear-on-death` in groups.yml. |
| `features.admin-notifications` | true/false | `true` | Send errors and warnings to online players with `xinventories.admin`. |

## player

What a group saves and restores for every setting its `settings` in groups.yml do not set (and
does not inherit from a parent group). A setting a group sets itself always wins. Each key is
explained with the group settings on [Saved player state](./features/player-state.md).

| Key | Type | Default |
|-----|------|---------|
| `player.save-health` | true/false | `true` |
| `player.save-hunger` | true/false | `true` |
| `player.save-saturation` | true/false | `true` |
| `player.save-exhaustion` | true/false | `true` |
| `player.save-experience` | true/false | `true` |
| `player.save-potion-effects` | true/false | `true` |
| `player.save-ender-chest` | true/false | `true` |
| `player.save-inventory` | true/false | `true` |
| `player.save-gamemode` | true/false | `false` |
| `player.save-flying` | true/false | `true` |
| `player.save-allow-flight` | true/false | `true` |
| `player.save-fall-distance` | true/false | `true` |
| `player.save-fire-ticks` | true/false | `true` |
| `player.save-maximum-air` | true/false | `true` |
| `player.save-remaining-air` | true/false | `true` |
| `player.save-display-name` | true/false | `false` |
| `player.save-statistics` | true/false | `false` |
| `player.save-advancements` | true/false | `false` |
| `player.save-recipes` | true/false | `false` |

The other group settings (gamemode separation, clear on join or death, economy and the extra
state such as `save-location`) have no entry here; their defaults are listed on
[groups.yml](./groups-yml.md#settings).

## backup

Backups made by `/xinv backup create`, by the automatic schedule and before data expiration.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `backup.auto-backup` | true/false | `true` | Make a backup on a schedule. |
| `backup.interval-hours` | number | `24` | Hours between automatic backups (counted from startup). |
| `backup.max-backups` | number | `7` | Backups kept; older ones are deleted. `0` keeps every backup. |
| `backup.compression` | true/false | `true` | Write backups gzip-compressed (`.gz`) instead of plain YAML (`.yml`). |
| `backup.directory` | text | `backups` | Folder for backups, relative to the plugin folder. |

## performance

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `performance.batch-size` | number | `100` | Not used by this version. Imports have their own `batchSize` in import-mapping.yml. |
| `performance.thread-pool-size` | number | `4` | Threads for storage work. Needs a restart. |
| `performance.save-delay-ticks` | number | `1` | Not used: world changes are handled in the event itself, so no tick is left in which items could be moved before the switch starts. |

## versioning

Inventory history. See [History and death recovery](./features/history-and-deaths.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `versioning.enabled` | true/false | `true` | Keep earlier versions of each player's inventory. `/xinv history`, `restore` and `snapshot` need it. |
| `versioning.max-versions-per-player` | number | `10` | Versions kept per player per group; the oldest go first. |
| `versioning.min-interval-seconds` | number | `300` | Automatic versions of one player are at least this far apart. Manual snapshots ignore it. |
| `versioning.retention-days` | number | `7` | Versions older than this are deleted (checked once a day). |
| `versioning.trigger-on.world-change` | true/false | `true` | Store a version when a player switches group. |
| `versioning.trigger-on.disconnect` | true/false | `true` | Store a version when a player leaves the server. |
| `versioning.trigger-on.manual` | true/false | `true` | Allow `/xinv snapshot`. |

## death-recovery

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `death-recovery.enabled` | true/false | `true` | Record each player's inventory when they die, so staff can restore it with `/xinv deaths`. |
| `death-recovery.max-deaths-per-player` | number | `5` | Death records kept per player. |
| `death-recovery.retention-days` | number | `3` | Death records older than this are deleted. |
| `death-recovery.store-location` | true/false | `true` | Keep where the player died. |
| `death-recovery.store-death-cause` | true/false | `true` | Keep the cause of death. |
| `death-recovery.store-killer` | true/false | `true` | Keep the killer's name (player or mob). |

## locking

`/xinv lock` freezes a player's inventory.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `locking.enabled` | true/false | `true` | Allow locks. When false, `/xinv lock` and `unlock` say locking is disabled. Needs a restart to load stored locks after turning it on. |
| `locking.default-message` | MiniMessage | `<red>Your inventory is currently locked.` | Shown on the action bar of a locked player, followed by the reason and remaining time. |
| `locking.allow-admin-bypass` | true/false | `true` | Players with `xinventories.lock.bypass` (ops by default) ignore locks. |

## shared-slots

Slots whose contents stay the same in every group, for example a server menu compass. See
[Templates, restrictions and shared slots](./features/templates-and-restrictions.md#shared-slots).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `shared-slots.enabled` | true/false | `true` | Use the slots below. With no slots, nothing happens. |
| `shared-slots.slots` | list | `[]` | Each entry has `slot: <n>` or `slots: [n, ...]`, a `mode` (`PRESERVE`, `LOCK` or `SYNC`; default `PRESERVE`) and an optional `item` with `type`, `amount`, `display-name` and `lore`. |

```yaml title="config.yml"
shared-slots:
  enabled: true
  slots:
    - slot: 8                 # last hotbar slot
      mode: LOCK              # players cannot move or drop it
      item:
        type: COMPASS
        display-name: "&6Server Menu"
        lore:
          - "&7Right-click to open"
    - slots: [36, 37, 38, 39] # boots, leggings, chestplate, helmet
      mode: PRESERVE
```

Slot numbers: `0`-`8` hotbar, `9`-`35` the rest of the inventory, `36` boots, `37` leggings, `38`
chestplate, `39` helmet, `40` off hand. Item names and lore use `&` colour codes.

## economy

Per-group balances through Vault. See [Integrations](./integrations.md#per-group-economy-vault).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `economy.enabled` | true/false | `true` | Turn the economy integration on. |
| `economy.provider` | text | `VAULT` | The only provider; not read otherwise. |
| `economy.separate-by-group` | true/false | `true` | Keep a balance per group. With Vault installed, xInventories then registers itself as the Vault economy (at high priority) and stores the balances. When false, xInventories passes balances through to your existing economy plugin. |

## sync

Network sync for servers that share one database. Off by default. See
[Storage and networks](./storage-and-networks.md#network-sync).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `sync.enabled` | true/false | `false` | Turn network sync on. Needs Redis. |
| `sync.mode` | text | `REDIS` | Only `REDIS` works. Any other value keeps sync off and logs an error. |
| `sync.server-id` | text | `server-1` | This server's name on the network. Must differ on every server. |
| `sync.redis.host` | text | `localhost` | Redis host. |
| `sync.redis.port` | number | `6379` | Redis port. |
| `sync.redis.password` | text | `""` | Redis password; empty for none. |
| `sync.redis.channel` | text | `xinventories:sync` | Redis pub/sub channel for sync messages. The same on every server. |
| `sync.redis.timeout` | number (ms) | `5000` | Redis connection timeout. |
| `sync.conflicts.strategy` | text | `LAST_WRITE_WINS` | Only `LAST_WRITE_WINS` is implemented: the per-player lock keeps two servers from saving one player. Other values (`MERGE`, `PROMPT_ADMIN`) log a warning. |
| `sync.conflicts.merge-rules.inventory` | text | `NEWER` | Not used (would be used by `MERGE`). `NEWER`, `OLDER`, `CURRENT_SERVER`. |
| `sync.conflicts.merge-rules.experience` | text | `HIGHER` | Not used. `HIGHER`, `LOWER`, `NEWER`, `OLDER`. |
| `sync.conflicts.merge-rules.health` | text | `CURRENT_SERVER` | Not used. `HIGHER`, `LOWER`, `CURRENT_SERVER`, `NEWER`. |
| `sync.conflicts.merge-rules.potion-effects` | text | `UNION` | Not used. `UNION`, `INTERSECTION`, `NEWER`. |
| `sync.transfer-lock.enabled` | true/false | `true` | Announce lock hand-overs to the other servers. No effect on normal joins and quits. |
| `sync.transfer-lock.timeout-seconds` | number | `10` | How long a joining player waits for another server to release their lock, and the lock's lifetime in Redis. A server refreshes its players' locks every third of this, so a crashed server's locks expire after it. |
| `sync.heartbeat.interval-seconds` | number | `30` | How often each server announces itself. |
| `sync.heartbeat.timeout-seconds` | number | `90` | A server not heard from for this long shows as unhealthy in `/xinv sync servers`. |
| `sync.proxy-companion` | true/false | `false` | Listen for the Velocity companion. Only turn it on when the companion is installed on the proxy. |

## import-sources

Where `/xinv import` finds HuskSync's and MySQLPlayerDataBridge's data. Nothing is read until an
import is started. See [Importing from other plugins](./features/importing.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `import-sources.husksync.type` | text | `MYSQL` | `MYSQL`, `MARIADB` or `POSTGRESQL`. |
| `import-sources.husksync.host` | text | `""` | Empty: read the connection from HuskSync's own `plugins/HuskSync/config.yml`. |
| `import-sources.husksync.port` | number | `3306` | Port. |
| `import-sources.husksync.database` | text | `HuskSync` | Database name. |
| `import-sources.husksync.username` | text | `root` | User name. |
| `import-sources.husksync.password` | text | `""` | Password. |
| `import-sources.husksync.use-ssl` | true/false | `false` | Encrypt the connection. |
| `import-sources.husksync.ssl-verify` | true/false | `true` | Check the server's certificate, as `storage.mysql.ssl-verify`. 1.3.1 or later. |
| `import-sources.husksync.properties` | text | `""` | Extra JDBC URL parameters, as `storage.mysql.properties`. |
| `import-sources.husksync.users-table` | text | `husksync_users` | HuskSync's users table. |
| `import-sources.husksync.user-data-table` | text | `husksync_user_data` | HuskSync's snapshot table. |
| `import-sources.mpdb.type` | text | `MYSQL` | `MYSQL` or `MARIADB`. |
| `import-sources.mpdb.host` | text | `""` | Database host. |
| `import-sources.mpdb.port` | number | `3306` | Port. |
| `import-sources.mpdb.database` | text | `minecraft` | Database name. |
| `import-sources.mpdb.username` | text | `root` | User name. |
| `import-sources.mpdb.password` | text | `""` | Password. |
| `import-sources.mpdb.use-ssl` | true/false | `false` | Encrypt the connection. |
| `import-sources.mpdb.ssl-verify` | true/false | `true` | Check the server's certificate, as `storage.mysql.ssl-verify`. 1.3.1 or later. |
| `import-sources.mpdb.properties` | text | `""` | Extra JDBC URL parameters, as `storage.mysql.properties`. |
| `import-sources.mpdb.inventory-table` | text | `mpdb_inventory` | Inventory table. |
| `import-sources.mpdb.ender-chest-table` | text | `mpdb_enderchest` | Ender chest table. |
| `import-sources.mpdb.experience-table` | text | `mpdb_experience` | Experience table. |

## audit

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `audit.enabled` | true/false | `true` | Log inventory changes to `data/audit.db` for `/xinv audit` and the audit menu. |
| `audit.retention-days` | number | `30` | Entries older than this are deleted (checked daily). |
| `audit.log-views` | true/false | `false` | Also log when staff view a player's inventory. Can produce many entries. |
| `audit.log-saves` | true/false | `false` | Log every inventory save and load (joins, quits, world and gamemode changes). Off by default: on a busy server they would be most of the log. Config version 3 (xInventories 1.3.1 or later) adds the key as `false` to a config.yml without it. |

## anti-dupe

Checks every group switch for signs of duplication. Detections are logged, sent to admins and
fired as `DupeDetectionEvent`; they never block anything unless `freeze-on-detection` is on. See
[Safe switches and anti-dupe](./features/safe-switches.md#anti-dupe-detection).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `anti-dupe.enabled` | true/false | `true` | Run the checks. |
| `anti-dupe.sensitivity` | text | `MEDIUM` | `LOW`, `MEDIUM` or `HIGH`. How much a group's stored inventory may grow between leaving and re-entering it before it is reported: an increase of more than 3 times (LOW), 2 times (MEDIUM) or 1.5 times (HIGH) the number of items the player left with, when they left with more than 10. |
| `anti-dupe.min-switch-interval-ms` | number (ms) | `500` | Group switches the player's own movement causes faster than this are reported. Without the key: 200 (LOW), 500 (MEDIUM) or 1000 (HIGH). |
| `anti-dupe.freeze-on-detection` | true/false | `false` | After a high-severity detection, block the player's item drops, pickups, clicks and use until they log out. |
| `anti-dupe.notify-admins` | true/false | `true` | Tell online players with `xinventories.admin`. |
| `anti-dupe.log-detections` | true/false | `true` | Log every detection to the console. |

## webhooks

Discord messages for audit entries and anti-dupe detections. See
[Integrations](./integrations.md#discord-webhooks).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `webhooks.enabled` | true/false | `false` | Send messages. Also needs `url`. |
| `webhooks.url` | text | `""` | The Discord webhook URL (Server settings, Integrations, Webhooks, Copy Webhook URL). Not an http(s) URL: webhooks stay off with a warning. |
| `webhooks.username` | text | `xInventories` | Name the messages are posted under. Empty: the webhook's own. |
| `webhooks.avatar-url` | text | `""` | Avatar image URL. Empty: the webhook's own. |
| `webhooks.server-name` | text | `""` | What `{server}` stands for. Empty: `sync.server-id`. |
| `webhooks.max-per-minute` | number | `20` | At most this many messages in any minute, 1 to 120. More are dropped, and the next message sent says how many. |
| `webhooks.audit.enabled` | true/false | `true` | Send audit entries (needs `audit.enabled`). |
| `webhooks.audit.actions` | list | `[]` | Audit actions to send. Empty: the destructive ones (`INVENTORY_CLEAR`, `ITEM_REMOVE`, `BULK_OPERATION`, `BULK_CLEAR`, `BULK_RESET_STATS`). |
| `webhooks.audit.title` | text | `{action}: {target}` | Embed title. |
| `webhooks.audit.description` | text | `**{actor}** {action_text} **{target}**{in_group}\n{details}` | Embed text. |
| `webhooks.audit.color` | colour | `#E67E22` | Embed colour, `#RRGGBB`. |
| `webhooks.dupe.enabled` | true/false | `true` | Send anti-dupe detections (needs `anti-dupe.enabled`). |
| `webhooks.dupe.min-severity` | text | `MEDIUM` | Lowest severity sent: `LOW`, `MEDIUM` or `HIGH`. |
| `webhooks.dupe.title` | text | `Possible dupe: {player}` | Embed title. |
| `webhooks.dupe.description` | text | `**{player}** triggered **{type}** ({severity}) on {server}.\n{details}` | Embed text. |
| `webhooks.dupe.color` | colour | `#E74C3C` | Embed colour. |

## self-service

What players may do with their own inventories. Each part also needs its permission (both
default to false). See [History and death recovery](./features/history-and-deaths.md#player-self-service).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `self-service.view.enabled` | true/false | `false` | Allow `/xinv mine view <group>`: a read-only look at your inventory in another group. |
| `self-service.death-restore.enabled` | true/false | `false` | Allow `/xinv mine death`: get back what you dropped at your last death and nobody picked up. |
| `self-service.death-restore.cooldown-seconds` | number | `600` | Seconds between two restores of one player. |
| `self-service.death-restore.max-age-seconds` | number | `600` | Seconds after the death during which it can be restored (at least 1). |
| `self-service.death-restore.cost` | decimal | `0.0` | Money a restore costs through Vault. Above 0 needs Vault and an economy plugin; without one, restores are refused. |

## group-checks

When a player's group is worked out again while they stay in one world.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `group-checks.regions` | true/false | `true` | Switch players as they cross the borders of WorldGuard regions that groups are bound to. Needs WorldGuard. See [Region groups](./features/region-groups.md). |
| `group-checks.region-debounce-ticks` | number | `10` | Ticks (20 = 1 second) a player must stay on the new side of a border before their group is checked, 1 to 200. |
| `group-checks.condition-recheck-seconds` | number | `0` | Recheck every online player's conditional groups this often and switch them when the result changed. `0`: only on join and world change. |

## service

What xInventories asks the PCX service (`api.pcx.sh`) for: update notices, announcements and
compatibility warnings at startup and every six hours, and the three admin commands that use it.
Each part needs `service.enabled` as well as its own switch. Nothing about the server is sent with
the checks, and when the service cannot be reached nothing changes. `/xinv reload` applies the
switches at once, and a check switched on asks right away. See
[Updates and reports](./features/updates-and-reports.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `service.enabled` | true/false | `true` | Off: xInventories never contacts the service, and `/xinv changelog`, `/xinv language` and `/xinv report` say they are switched off. |
| `service.updates` | true/false | `true` | Tell admins about a newer release, in the console and on join (`xinventories.notify`). |
| `service.announcements` | true/false | `true` | Show the author's announcements: each one once, a critical one on every start. |
| `service.compatibility` | true/false | `true` | Warn when this Minecraft version needs a newer xInventories, or this version has a known problem. |
| `service.changelog` | true/false | `true` | Allow `/xinv changelog`: the recent releases. |
| `service.languages` | true/false | `true` | Allow `/xinv language download <code>`: get a translation of the messages. |
| `service.reports` | true/false | `true` | Allow `/xinv report [notes]`: send the last error, config.yml with passwords, addresses and links stripped, and your notes, after you have seen it and confirmed with `/xinv report confirm`. |

```yaml title="config.yml"
service:
  enabled: true
  updates: true
  announcements: true
  compatibility: true
  changelog: true
  languages: true
  reports: true
```

## startup, metrics, language and debug

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `startup.show-banner` | true/false | `true` | Print the ASCII banner at startup. |
| `startup.show-stats` | true/false | `true` | Print storage type, group count and sync status at startup. |
| `metrics` | true/false | `true` | Send anonymous usage statistics to [bStats](https://bstats.org/plugin/bukkit/xInventories). bStats' own `plugins/bStats/config.yml` can also turn it off for every plugin. |
| `language` | text | `en` | Language of player messages: `en` (messages.yml) or the code of a `messages_<code>.yml` in the plugin folder: `de`, `es`, `fr`, one you add or one downloaded with `/xinv language download`. See [Messages and languages](./messages.md). |
| `per-player-language` | true/false | `false` | Show each player messages in their own client's language when there is a file for it (`de_de`, then `de`); others get `language`. |
| `debug` | true/false | `false` | Verbose logging. |
| `config-version` | number | `4` | Used to upgrade the file automatically. Do not change it. 1.3.1 writes version 4: `ssl-verify` beside every `use-ssl` (see [Upgrading from 1.3.0 or older](./storage-and-networks.md#upgrading-from-130-or-older)). |

## expiration

These keys are not in the bundled config.yml. Add the section to turn on automatic deletion of
inactive players' data; `/xinv expiration` works with the defaults. See
[Staff tools](./features/staff-tools.md#data-expiration).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `expiration.enabled` | true/false | `false` | Delete the stored data of inactive players on the schedule below. |
| `expiration.inactivity-days` | number | `90` | Days since a player's last activity before their data expires. |
| `expiration.exclude-permission` | text | `xinventories.expiration.exempt` | Online players with this permission are never expired. |
| `expiration.backup-before-delete` | true/false | `true` | Make a backup before deleting anything. |
| `expiration.schedule` | cron | `0 4 * * 0` | When the automatic run happens (minute hour day month weekday; the default is Sundays at 04:00, server time). |
| `expiration.excluded-players` | list | `[]` | UUIDs never expired. `/xinv expiration exclude` writes this list. |

:::danger
Expiration deletes every group's stored inventory of the players it finds. Run
`/xinv expiration preview` first, and keep `backup-before-delete` on.
:::

## Examples

### A single server on SQLite

```yaml title="config.yml"
storage:
  type: sqlite
  sqlite:
    file: "data/inventories.db"

backup:
  auto-backup: true
  interval-hours: 24
  max-backups: 7

# Keep your existing economy plugin's balance in every group
economy:
  enabled: false
```

### A network of servers on one MySQL database

Every server gets the same `storage` and `sync.redis`, and its own `server-id`. The full setup is
on [Storage and networks](./storage-and-networks.md#setting-up-a-network-step-by-step).

```yaml title="config.yml (server lobby)"
storage:
  type: mysql
  table-prefix: "xinventories_"
  mysql:
    host: "db.internal"
    port: 3306
    database: "xinventories"
    username: "xinv"
    password: "change-me"
    use-ssl: true
    ssl-verify: true            # for your own certificate, see Storage and networks

sync:
  enabled: true
  mode: REDIS
  server-id: "lobby"          # survival-1, creative-1 ... on the others
  redis:
    host: "redis.internal"
    port: 6379
    password: "change-me-too"
  transfer-lock:
    timeout-seconds: 10
  proxy-companion: true       # only with xInventories-Velocity on the proxy
```

### Players restore their own deaths for a fee

```yaml title="config.yml"
self-service:
  view:
    enabled: true
  death-restore:
    enabled: true
    cooldown-seconds: 1800    # once every 30 minutes
    max-age-seconds: 300      # within 5 minutes of dying
    cost: 250.0               # taken through Vault
```

Then grant `xinventories.command.mine` and `xinventories.command.mine.death` to players.
