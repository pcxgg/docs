---
title: Troubleshooting and FAQ
description: Real problems with xInventories, from its own error messages, with the cause and the fix, and answers to common questions.
order: 100
---

`/xinv whoami` (which group a player is in and why), `/xinv world list` (the group of every world)
and `/xinv debug player <name>` answer most questions. Set `debug: true` in config.yml and run
`/xinv reload` for detailed logging.

## Startup and configuration

### xInventories will not start: a config file cannot be read

The console shows, at SEVERE:

```text
config.yml cannot be read (...) and there is no config.last-good.yml to start from. xInventories will not start: the defaults could open the wrong storage backend. Fix config.yml and restart the server.
```

or the same for `groups.yml`.

**Cause.** The file is not valid YAML (a tab, a missing space after `:`, unbalanced quotes), and
there is no copy from an earlier successful start. xInventories refuses to start rather than run
with defaults that could open an empty storage backend or put every world in one group.

**Fix.** Correct the line the error names (an online YAML checker helps) and restart. Once a file
has loaded, a copy is kept as `config.last-good.yml` / `groups.last-good.yml`; a later broken file
then starts from that copy with the message `Starting from the last configuration that loaded`,
and you fix the file and run `/xinv reload`.

### /xinv reload says the reload failed

**Cause.** A file could not be read. The reload is cancelled and every setting in force is kept;
the storage backend is not switched. The command lists each problem, for example
`- groups.yml cannot be read: ...`.

**Fix.** Correct the file and run `/xinv reload` again. While config.yml or groups.yml cannot be
read, a change a command writes to it first copies the broken file to
`config.yml.unreadable-<time>` / `groups.yml.unreadable-<time>`, so your edits are not lost.

### Every player starts with an empty inventory after a restart

**Cause.** Usually `storage.type` (or the database settings) no longer point at the data: a typo
in the type logs `Invalid storage type, defaulting to YAML`, a changed `table-prefix` starts with
new tables, or a different `sqlite.file` is a new file.

**Fix.** Check the startup log and `/xinv debug storage`, put the settings back and run
`/xinv reload`. Nothing was deleted; the old data is still where it was.

### The libraries cannot be downloaded

The console shows `Failed to load xInventories` after `Downloading ...` lines, or `Checksum
mismatch`.

**Cause.** The server cannot reach Maven Central (`repo1.maven.org` / `repo.maven.apache.org`) on
first start, or a download was cut off.

**Fix.** Allow outgoing HTTPS for the first start, or copy the `plugins/xInventories/libraries/`
folder from a server where it worked. A file with the wrong checksum is downloaded again.

### "The MariaDB server's TLS certificate did not verify, so the connection was refused"

The same with MySQL or PostgreSQL in place of MariaDB.

**Cause.** `use-ssl` and `ssl-verify` are on, and the database's certificate is not trusted
(self-signed or from your own authority, and not named in `properties`) or not issued for the
name in `host`.

**Fix.** Name the certificate in the section's `properties`, or use the name in the certificate as
`host`, then run `/xinv reload`. To connect as before while you fix it, set `ssl-verify: false`.
See [Encrypted connections](./storage-and-networks.md#when-the-certificate-is-refused).

### "ssl-verify was written as false, so the encrypted database connection keeps working as before"

**Cause.** xInventories 1.3.1 updated a config whose section had `use-ssl: true`. The connection
stays encrypted, as before, but the certificate is not checked. The warning is shown once.

**Fix.** Nothing is needed to keep running. To check the certificate, see
[Upgrading from 1.3.0 or older](./storage-and-networks.md#upgrading-from-130-or-older).

## Updates and reports

### "The PCX service could not be reached" or no update notices

`/xinv changelog` answers `The PCX service could not be reached (no answer); try again later.`, or
`/xinv language download` and `/xinv report confirm` say `the PCX service cannot be reached (...)`.
Admins never get update notices.

**Cause.** The server cannot open an HTTPS connection to `api.pcx.sh` (a firewall, a host that
blocks outgoing traffic, a DNS problem), or the service is down. The startup and six-hourly checks
fail quietly: with `debug: true` the console shows a `[DEBUG] PCX service unreachable: ...` line.

**Fix.** Allow outgoing HTTPS to `api.pcx.sh`, or check `status.pcx.sh`. To test the connection,
run `/xinv changelog`: after a failed check it asks the service right away (`/xinv reload` only
asks when it switches a check on). Nothing else is affected: xInventories works the same without
the service. To stop it trying, set `service.enabled: false`.

### /xinv changelog, language or report says "This needs the PCX service, which is switched off"

`This needs the PCX service, which is switched off in config.yml (service.languages).`

**Cause.** The switch in brackets is off: `service.enabled`, or the command's own switch under
`service:` (`changelog`, `languages` or `reports`). While it is off the command is also left out of
the help and tab completion. A player without the command's permission gets `You don't have
permission to do this.` instead.

**Fix.** Turn the switch on and run `/xinv reload`.

### The error report says "No error was recorded since the server started."

**Cause.** `/xinv report` sends the last error xInventories logged (a severe message, or a warning
with a stack trace) since the server started. There was none, or it came from another plugin.

**Fix.** Reproduce the problem, then run `/xinv report` again. You can still send the report with
your notes describing what goes wrong.

### "Too many reports are being sent right now; try again in <n> seconds."

**Cause.** The service accepts a few reports a minute from one network, and a limited number a day
overall.

**Fix.** Wait the seconds it names and run `/xinv report` and `/xinv report confirm` again; the
report you prepared is used up by the first confirm.

## Inventories

### A player lost their inventory after a world change

**Cause.** In nearly every case the player is now in a different group than expected, so they see
that group's inventory; their items are stored under the other group.

**Fix.**

1. Run `/xinv whoami` as the player (or `/xinv debug player <name>`) to see their group and why.
2. Check `/xinv world list`: a world named in no group falls into `default-group`; a world named
   in `worlds` wins over any pattern.
3. Look at their other groups with `/xinv gui editor <player> <group>`, or their history with
   `/xinv history <player>`, and restore with `/xinv restore`.
4. If a group was renamed, or `separate-gamemode-inventories` changed, the stored data is under the
   old name or slot; move it with `/xinv merge`.

### "Your <group> inventory could not be read"

The player sees `Your survival inventory could not be read, so it was not loaded and nothing will
be saved over it. Staff have been notified.` and the console has
`Could not read the inventory of <uuid> in group '<group>' (...)`.

**Cause.** The stored record is damaged (a corrupt or truncated file, a database error), or it is
in Paper's item format and the server runs Spigot.

**Fix.** The record is untouched. For a Paper-format record on Spigot, run the server on Paper
once and use `/xinv itemformat migrate bukkit`. Otherwise restore a version (`/xinv history`,
`/xinv restore`) or a [backup](./storage-and-networks.md#backups), or fix the YAML file in
`data/players/` by hand. The player keeps what they carry meanwhile.

### "<n> item(s) in your <group> inventory could not be read and were left out"

**Cause.** Some items in the record could not be read (an unknown material after a downgrade, a
removed custom item, broken item data). The rest was loaded.

**Fix.** The original record was copied to `plugins/xInventories/data/quarantine/` before anything
was saved over it; the console names the file. Restore from there or from a version if the items
matter.

### Items were removed when a player entered or left a group

**Cause.** The group has [item restrictions](./features/templates-and-restrictions.md#item-restrictions)
or `strip-on-exit` patterns. With `on-violation: REMOVE` or `DROP` the items leave the inventory
being put away.

**Fix.** Use `on-violation: MOVE_TO_VAULT` so players can claim them with `/xinv vault claim`
(grant `xinventories.command.vault`), or adjust the patterns. `/xinv restrict <group> test` checks
the item in your hand.

### A conditional group catches players who do not meet its conditions

**Cause.** A conditional group that lists a world is also a plain world group for it. A player who
fails the conditions falls through to world matching, which does not look at conditions, and the
highest priority wins.

**Fix.** Give the conditional group a lower priority than the plain group for the same world. See
[Groups and patterns](./features/groups.md#conditions).

### A group with "*" in its worlds matches nothing

**Cause.** `worlds` takes exact names; `*` is not a wildcard there.

**Fix.** Use `patterns: [".*"]`, or give the group only conditions and no worlds.

### A shared slot item shows "<gold>" in its name

**Cause.** Shared slot item names and lore use `&` colour codes, not MiniMessage.

**Fix.** Write `display-name: "&6Server Menu"`.

### A lock does nothing

**Cause.** The player has `xinventories.lock.bypass`, which operators have by default, while
`locking.allow-admin-bypass` is true. Or `locking.enabled` is false.

**Fix.** Test on a player who is not an op, or set `locking.allow-admin-bypass: false`.

## Economy

### Every player's balance is 0

**Cause.** Vault is installed and `economy.enabled` and `economy.separate-by-group` are on (the
defaults), so xInventories is the server's Vault economy with a separate balance per group,
starting at 0.

**Fix.** To keep your economy plugin's balance, set `economy.enabled: false` (or
`separate-by-group: false`) and restart. See [Integrations](./integrations.md#per-group-economy-vault).

## Networks

### "Your inventory is still being saved by another server. Please rejoin in a few seconds."

The player is disconnected and the console has `Not loading <player>'s inventory: another server
still held their network lock after <n>ms. Disconnecting them; nothing was loaded or saved.`

**Cause.** The server they came from had not finished writing their inventory within
`sync.transfer-lock.timeout-seconds`, or that server crashed holding the lock, or it cannot reach
the database and keeps the lock while it retries (its console shows
`Could not write <player>'s inventory to storage on quit; keeping their network lock and retrying`).

**Fix.** Usually rejoining works. Check the other server and the database; `/xinv sync lock
<player>` shows who holds the lock. A crashed server's locks expire after `timeout-seconds`. Use
`/xinv sync unlock <player>` only when the holder is gone for good.

### "Players switch servers through the proxy ... but network sync is off here"

**Cause.** The Velocity companion reported a server switch to a backend whose `sync.enabled` is
false. Servers sharing a database without sync overwrite each other's saves.

**Fix.** Turn on [network sync](./storage-and-networks.md#network-sync) on every backend that shares
the database, or give that server its own database or `table-prefix`.

### "Gave up loading <uuid>'s '<group>' inventory"

**Cause.** After a server switch, the database kept returning an older copy of a record than the
previous server wrote, until `timeout-seconds` ran out. The load fails like an unreadable record:
nothing is applied or saved.

**Fix.** Check database replication or lag; the player can rejoin once the database has caught up.

### Saves could not be written at shutdown

The console shows `<n> save(s) could not be written at shutdown; they are kept in
pending-writes.bin`.

**Cause.** The database was unreachable while the server stopped.

**Fix.** Nothing to do: the next start writes them from `pending-writes.bin`, each only where the
database does not hold a newer version. A `pending-writes.bin` that cannot be read completely is
kept as `pending-writes.bin.unreadable-<time>` and reported.

### /xinv sync says "Network sync is not enabled or not connected"

**Cause.** `sync.enabled` is false, `sync.mode` is not `REDIS`, or Redis could not be reached at
startup (`Failed to initialize Redis sync service`).

**Fix.** Check the `sync` section and that Redis is reachable from the server, then restart.

## Imports

### HuskSync players are refused

**Cause.** The import needs Paper, and snapshots from HuskSync 2.x, from Fabric servers, or from a
Minecraft version newer than 1.21.8 (other than this server's own) cannot be converted.

**Fix.** Run the import on Paper; refused players are listed in `/xinv import report`.

### MySQLPlayerDataBridge players are skipped

**Cause.** MySQLPlayerDataBridge encodes items its own way; without it installed on the importing
server, the items cannot be decoded.

**Fix.** Install MySQLPlayerDataBridge on the server running the import, then import again.

## FAQ

**Does it work on Spigot and Folia?**
Yes. One jar runs on Spigot, Paper and Folia, 1.20.5 to 26.3. On Spigot chat has no click or hover
actions and Paper's item format is not available. See [the overview](./index.md#platforms-and-versions).

**How do I share inventories between servers?**
Point every server at the same MySQL, MariaDB or PostgreSQL database and turn on `sync` with Redis.
See [Storage and networks](./storage-and-networks.md#setting-up-a-network-step-by-step).

**Can creative and survival have different inventories in the same world?**
Yes, with `separate-gamemode-inventories: true` in the group's settings (the default). See
[Per-gamemode inventories](./features/gamemode-inventories.md).

**How do I exclude a player from switching?**
Give them `xinventories.bypass`, or `xinventories.bypass.<group>` for one group.

**How do I match many worlds with similar names?**
Use a pattern: `patterns: ["skyblock_.*"]` matches `skyblock_1`, `skyblock_2` and so on.

**Can I edit a player's inventory?**
Yes: `/xinv gui editor <player> [group]`, or `/xinv gui`, Player Management, a player, a group.

**How do I give back what a player died with?**
`/xinv deaths <player>` lists their deaths; `/xinv deaths <player> restore <id>` restores one.
Players can restore their own last death with `/xinv mine death` if you turn it on. See
[History and death recovery](./features/history-and-deaths.md).

**Can each group have its own money?**
Yes, with Vault: it is on by default. See [Integrations](./integrations.md#per-group-economy-vault).

**How do I import from PerWorldInventory?**
`/xinv import detect`, then `/xinv import preview pwi` and `/xinv import pwi --confirm`. See
[Importing from other plugins](./features/importing.md).

**How do I set up a group that only some players get?**
Add `conditions` to the group (a permission, a schedule, a cron expression or placeholders). See
[Groups and patterns](./features/groups.md#conditions).

Still stuck? [Open an issue](https://github.com/pcxgg/xinventories/issues) with the console output
around the problem and your config.yml and groups.yml.
