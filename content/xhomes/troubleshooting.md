---
title: Troubleshooting and FAQ
description: What xHomes's console and chat messages mean, why they happen and how to fix them, plus common questions.
order: 90
---

Start with `/xh info`: it shows the database and its state, unsaved changes and the last database
error. For more detail in the console, set `debug: true` in `config.yml` and run `/xh reload`.

## Commands

### /home runs another plugin's command

The console said, at startup or on `/xh reload`:

```text
config.yml: short-commands.home: /home is already a command of Essentials, so it is not registered; give it another name in config.yml
```

**Cause:** another plugin had the name first. xHomes never takes a name another plugin, the server
or xHomes's own `/xhomes` uses.

**Fix:** use `/xh home`, or give the short command another name under `short-commands` and run
`/xh reload`. See [Short commands](/xhomes/features/short-commands).

### The short commands do not exist on Spigot

```text
This server's command map cannot be reached (...), so the short commands are not registered; the /<command> <subcommand> forms work as usual.
```

**Cause:** this Spigot build does not let xHomes reach its command list.

**Fix:** players use `/xh home`, `/xh set`, `/xh delete` and `/xh list`. Report the server version
on the [issue tracker](https://github.com/pcxgg/xhomes/issues).

### "short-commands.set.name: /home is used twice under short-commands"

**Cause:** two short commands were given the same name or alias. The second one is switched off
(or the alias dropped).

**Fix:** give each a different name.

### "Only a player can use this command."

**Cause:** a home subcommand was run from the console or a command block. Homes belong to the
player who types the command, so only players can use them. `/xh info` and `/xh reload` work from
the console.

## Homes

### Homes are not available right now

A player sees `Homes are not available right now. Try again in a moment.`

**Cause:** xHomes has not read the homes from the database yet. Right after a start this lasts a
moment. If it lasts, the database is unreachable.

**Fix:** run `/xh info`. A state of `not connected` or `failing, retrying` comes with the last
error; see [Database errors](#database-errors).

### "Your home base is in the world farmworld, which is not loaded on this server."

**Cause:** the home's world is not loaded: it was unloaded or renamed, or the home was set on
another server that shares the database.

**Fix:** load the world again (under the same name), or let the player delete the home with
`/delhome base`. xHomes never deletes a home for this.

### A player cannot set a home, though they have a rank

They see `You have 3 of 3 homes. Delete one before setting another.`

**Cause:** the rank's permission is missing, the rank is not under `homes.limits`, or the rank's
number is not higher than `homes.default-limit` (a rank never lowers the limit, and one at or below
the default changes nothing).

**Fix:** check that `homes.limits` names the rank, that `/xh reload` reported no problem with it,
and that the player has `xhomes.limit.<rank>` (with LuckPerms:
`/lp user <name> permission check xhomes.limit.vip`). Rank names are lower case in the permission.

### Operators are limited too

**Cause:** by design. Operators do not get `xhomes.bypass` or rank permissions automatically.

**Fix:** grant `xhomes.bypass` (or a rank) to the accounts that should have more.

### A player has more homes than their limit

**Cause:** the limit was lowered or the player lost a rank. xHomes never removes homes for that.
They keep and can use every home, and cannot add one until they are below the limit.

### /home does nothing

**Cause:** another plugin cancelled the teleport through `HomeTeleportEvent` (a combat or region
plugin, for example). xHomes says nothing then; the plugin that cancelled should.

## Configuration

### config.yml cannot be used

A boxed warning at startup:

```text
config.yml cannot be used (config.yml is not valid YAML: ...). xHomes runs with the last configuration that loaded (config.last-good.yml) until config.yml is fixed; then run /xh reload.
```

**Cause:** `config.yml` is not valid YAML, often a tab or a missing quote.

**Fix:** correct the line the message names (a YAML checker helps) and run `/xh reload`.

:::danger[Without a database]
If the warning says `xHomes runs on the defaults WITHOUT A DATABASE`, there was no earlier
configuration to fall back on. Nothing is saved until `config.yml` is fixed and the server
restarted.
:::

### A setting was replaced by its default

```text
config.yml: homes.default-limit: 5000 is outside 0..1000, using 3
```

**Cause:** the value is not one xHomes can use. Every such line names the setting, the value and
what is used instead.

**Fix:** correct the value and run `/xh reload`. Allowed values are in
[Configuration](/xhomes/configuration).

### "language: 'de' is not bundled and messages_de.yml does not exist"

**Cause:** `language` names a language whose messages file is not in the plugin folder. xHomes
uses English until it is.

**Fix:** run `/xh language download de`, then `/xh reload`; or set `language: "en"`. See
[Messages and languages](/xhomes/messages#the-language-setting).

### "config-version 2 was written by a newer version of xHomes"

**Cause:** the `config.yml` came from a newer xHomes than the one running. Settings this version
does not know are ignored.

**Fix:** update xHomes, or use the `config.v<N>-backup.yml` that the newer version kept.

### messages.yml is not valid YAML

```text
config.yml: messages.yml is not valid YAML: ...; using the bundled messages until it is fixed
```

**Fix:** correct the file and run `/xh reload`. Until then players see the built-in messages.

### Storage changes did nothing

**Cause:** the `storage` section applies on restart only. `/xh reload` says
`The storage settings changed; they take effect after a server restart.`

**Fix:** restart the server.

## Database errors

### The database is unreachable

```text
Cannot connect to MySQL/MariaDB (xhomes@db.example.net:3306/minecraft): Connection refused Data is kept in memory meanwhile; check the storage section of config.yml.
Could not save the ... (1 change(s) queued, kept in memory and retried every 10s): ... Data is kept in memory meanwhile; check the storage section of config.yml.
```

The message is logged once per distinct error; repeats go to the debug log only.

**Cause:** the database server is down, unreachable from this machine, or the host, port, user,
password or database name is wrong.

**Fix:** check the `storage` section and that the database accepts connections from this server.
Players keep using their homes meanwhile; changes are saved when the database is back, and
`The database is reachable again; queued changes are being written.` confirms it.

### "The database server's certificate could not be verified"

**Cause:** `ssl` and `ssl-verify` are on, and the database's certificate is not trusted (self-signed
or from your own authority, and not given to the driver) or not for the name in `host`.

**Fix:** give the driver the certificate, or use the name in the certificate as `host`. See
[Encrypted connections](/xhomes/storage#the-database-servers-certificate-could-not-be-verified).

### "storage.mysql.ssl-verify was set to false because ssl is on"

**Cause:** xHomes 1.0.1 updated a config that had `ssl: true`. The connection stays encrypted, as
before, but the certificate is not checked. The warning is shown once.

**Fix:** nothing is needed to keep running. To check the certificate, see
[Upgrading from 1.0.0](/xhomes/storage#upgrading-from-100).

### Changes were kept for the next start

```text
2 change(s) could not be written to the database before shutdown (...); they were saved to pending-writes.bin and are written on the next start. Check the storage section of config.yml.
```

**Cause:** the server stopped while the database was unreachable. The changes are safe in
`pending-writes.bin` and are saved on the next start once the database can be reached. If the line
ends in `and are lost` instead, the file could not be written either; see
[Could not write pending-writes.bin](#could-not-write-pending-writesbin).

### Changes were read back after a restart

```text
3 change(s) from the last run had not reached the database; they were read back from pending-writes.bin and are written once it is reachable.
```

**Cause:** the server stopped while the database was unreachable. Nothing is lost; the changes are
saved once the database can be reached.

### pending-writes.bin cannot be read

```text
pending-writes.bin cannot be read: it ends early (truncated). It was moved to pending-writes.bin.unreadable-1733580000000 and the changes in it are not replayed; keep that file if you need to recover them.
```

**Cause:** the file was damaged (a full disk, say) or written by a newer xHomes.

**Fix:** free disk space and keep the `.unreadable-` file if those changes matter; it is not
read again. The changes in it were the last ones made while the database was down.

### "Could not write pending-writes.bin"

**Cause:** the plugin folder is not writable or the disk is full. Unsaved changes are then only in
memory and are lost if the server stops before the database is back.

**Fix:** make `plugins/xHomes/` writable and free disk space.

### "The database schema version 2 is newer than this version of the plugin understands"

**Cause:** a newer xHomes has used this database, and an older one is running now.

**Fix:** update xHomes on this server to the version the others run.

### "A home ... set while the database was unreachable, was not saved"

**Cause:** servers share a database, and the player filled their limit on another server while
this one could not reach the database.

**Fix:** nothing to fix; the database kept the limit. The player sees the home gone after the next
refresh.

### "The database thread did not finish within 5000 ms"

**Cause:** the database was slow at shutdown. The last changes are written immediately after; any
that still cannot be written go to `pending-writes.bin` for the next start.

## Integrations

### Placeholders show as written

`%xhomes_homes%` appears as text on a scoreboard.

**Cause:** PlaceholderAPI was not installed or enabled when xHomes started, or refused the
expansion. The console says
`PlaceholderAPI did not accept the %xhomes_...% placeholders; they show as written until the server restarts`
or `Could not register the PlaceholderAPI placeholders (this PlaceholderAPI version may be incompatible; everything else works)`.

**Fix:** install or update PlaceholderAPI and restart the server.

### %xhomes_limit% is empty

**Cause:** the player is offline. A limit depends on permissions, which only an online player has.

### The webhook posts nothing

**Cause:** one of: `webhooks.enabled` is false; `webhooks.url` is empty or not an `http(s)` address
(the console says `webhooks.enabled is true but webhooks.url is empty; webhooks are off` or
`webhooks.url: '...' is not an http(s) URL`); `webhooks.home-set.enabled` is false; the player moved
an existing home, which posts nothing; or Discord refused the message
(`Discord answered the home-set webhook with HTTP 404; check webhooks.url in config.yml`).

**Fix:** correct the setting, or create a new webhook in Discord and paste its URL, then run
`/xh reload`.

### No update notice, or "The PCX service could not be reached"

`/xh changelog` answers `The PCX service could not be reached (no answer); try again later.`;
`/xh language download` and `/xh report confirm` say `the PCX service cannot be reached (...)` after
`could not be downloaded` or `could not be sent`.

**Cause:** the server cannot reach `api.pcx.sh` (a firewall, no outbound internet, a DNS
problem), or the notices are switched off under `service` in `config.yml`. A failed check is only
logged with `debug: true` (`PCX service unreachable: ...`); xHomes works the same without it.

**Fix:** allow outbound HTTPS to `api.pcx.sh`, or leave it: the check tries again every six hours.
To test the connection, run `/xh changelog`: after a failed check it asks the service right away
(`/xh reload` only asks when it switches a check on).
The current release is always on <https://status.pcx.sh/xhomes>. See
[Updates and reports](/xhomes/features/updates-and-reports).

### /xh changelog, language or report answers "You don't have permission to do that."

**Cause:** you lack `xhomes.changelog`, `xhomes.language` or `xhomes.report`.

**Fix:** grant the permission.

### "This needs the PCX service, which is switched off in config.yml (...)"

**Cause:** the switch named in the message (`service.enabled`, `service.changelog`,
`service.languages` or `service.reports`) is `false` in `config.yml`.

**Fix:** set it to `true` and run `/xh reload`. The command works at once, without a restart.

### "Error: No error was recorded since the server started."

**Cause:** `/xh report` sends the last error xHomes logged since the server started, and there was
none, for example after a restart.

**Fix:** wait until the error happens again, then run `/xh report` before restarting. Describe the
problem in the notes either way.

### The plugin jar is damaged

```text
The plugin jar is damaged: ... - xHomes is disabled until the jar is replaced
```

**Fix:** download the jar again from <https://get.pcx.sh/xhomes> and replace it.

## FAQ

### Is there a teleport delay or cooldown?

No. `/home` teleports at once. To add a warmup, a cooldown or a combat block, use a plugin that
listens to `HomeTeleportEvent`; see [For developers](/xhomes/developers#hometeleportevent).

### Can staff see or visit other players' homes?

No. Every command acts on the player's own homes.

### Can I move homes from Essentials or another plugin?

xHomes has no importer. Homes from another plugin stay in that plugin.

### Can I move homes from SQLite to MySQL?

xHomes does not copy homes between databases. After you change `storage.type`, it starts with the
homes the new database holds.

### Does xHomes need a proxy plugin on a network?

No. Each server runs xHomes; whether they share homes depends on the database and table prefix.
See [Storage and networks](/xhomes/storage#several-servers).

### Where do I report a bug?

On the [issue tracker](https://github.com/pcxgg/xhomes/issues). Include the server version,
`/xh info` and the console lines from xHomes (with `debug: true` if you can). After an error,
`/xh report` prepares a report with the error and your stripped `config.yml`, shows it to you, and
after `/xh report confirm` gives you a `paste.pcx.sh` link to add to the issue. See
[Error reports](/xhomes/features/updates-and-reports#error-reports).
