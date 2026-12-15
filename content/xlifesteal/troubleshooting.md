---
title: Troubleshooting and FAQ
description: Common xLifesteal problems with their console messages, causes and fixes, and answers to frequent questions.
order: 90
---

When something does not behave as expected, run `/ls info` first: it shows the platform, the
database state, unsaved changes and the last database error. For more detail, set `debug: true`
and run `/ls reload`.

## A kill moved no heart

**Cause:** a fair-play rule refused it, or kills are off.

- The same killer killed the same victim within `anti-farm.cooldown` (30 minutes). Both players
  were told, for example `You killed Steve too recently: no heart this time (12m left).`
- The victim or the killer is in their grace period (`grace-period`), the two share an IP address
  (`anti-farm.same-ip`), or the victim has played less than `anti-farm.minimum-playtime`.
- The death happened in a world outside `world-rules.worlds`, in one of
  `world-rules.no-transfer-worlds`, or kept the inventory with `world-rules.keep-inventory: true`.
  These send no message.
- `kills.enabled` is `false`, or another plugin cancelled the heart events.

**Fix:** with `debug: true`, the console names the rule for every kill that moved no hearts. See
[Fair play](./features/fair-play.md).

## The killer did not gain a heart, but the victim lost one

**Cause:** the killer was already at `hearts.maximum`. With `kills.at-maximum: item` they get a heart
item for each heart instead (`You already have the most hearts there are, so you get 1 heart
item(s) instead.`); with `nothing`, nothing.

The items come once the database has the kill. A killer who left first, or a kill made while the
database was down, is owed them in the database and gets them on their next join, on any server
sharing it (`You received 1 heart item(s) you were owed.`), so there is nothing to give by hand.

## /hearts or /withdraw does not exist

```text
config.yml: short-commands.hearts: /hearts is already a command of <plugin>, so it is not registered; give it another name in config.yml
```

**Cause:** another plugin or the server owns the name. **Fix:** give the short command another
`name` (or switch it off) under `short-commands` and run `/ls reload`. `/ls hearts` always works.

## A heart item does nothing

- **At the maximum:** the player already has `hearts.maximum` hearts and is told so.
- **Heart items are off:** `heart-item.enabled: false` makes every heart item do nothing.
- **It is not a real heart item:** an item renamed to "Heart" in an anvil, or made by another
  plugin, is an ordinary item. Only items xLifesteal made count; give real ones with
  `/ls giveitem heart <player>`.

The same holds for the revive item and `revive.item.enabled`.

## A recipe does not work

The recipe is off by default: set `heart-item.recipe.enabled` or `revive.item.recipe.enabled` to
`true`. A recipe with a mistake is switched off, and the console and `/ls reload` name the problem,
for example a character of the shape without a material in `ingredients`, or a material that does
not exist.

## config.yml problems

```text
config.yml: hearts.minimum: 25 is above hearts.maximum (20), using 20
```

A value xLifesteal cannot use is replaced by its default (or the nearest allowed value), and each
one is named in the console at start-up and in the reply to `/ls reload`. Fix the value and reload.

```text
****************************************************************
config.yml cannot be used (...). xLifesteal runs with the last configuration that loaded (config.last-good.yml) until config.yml is fixed; then run /ls reload.
****************************************************************
```

**Cause:** the file is not valid YAML, usually a tab, a missing space after a colon or an unclosed
quote. **Fix:** correct the line the error names and run `/ls reload`. Nothing is lost meanwhile.

## The database cannot be reached

```text
... Data is kept in memory meanwhile; check the storage section of config.yml.
```

**Cause:** the MySQL or MariaDB server is down, unreachable, or the settings under `storage.mysql`
are wrong. `/ls info` shows `failing, retrying` and the last error.

**Fix:** check host, port, database, user and password, and that the database server accepts
connections from this machine. The game goes on meanwhile; changes are retried every
`retry-interval-seconds` and kept on disk in `pending-writes.bin` across restarts. See
[Storage and networks](./storage.md#when-the-database-is-down).

## "The database server's certificate could not be verified"

**Cause:** `ssl` and `ssl-verify` are on, and the database's certificate is not trusted (self-signed
or from your own authority, and not given to the driver) or not issued for the name in `host`.

**Fix:** give the driver the certificate, or use the name in the certificate as `host`, then
restart. To connect as before while you fix it, set `ssl-verify: false` and restart. See
[When the certificate is refused](./storage.md#when-the-certificate-is-refused).

## "storage.mysql.ssl-verify was written as false"

**Cause:** xLifesteal 1.0.2 updated a config that had `ssl` on. The connection stays encrypted, as
before, but the certificate is not checked. The warning is shown once.

**Fix:** nothing is needed to keep running. To check the certificate, see
[Upgrading from 1.0.1 or older](./storage.md#upgrading-from-101-or-older).

## The database is newer than the plugin

```text
The database schema version 4 is newer than this version of the plugin understands (3); update the plugin
```

**Cause:** another server on the same database runs a newer xLifesteal. **Fix:** run the same
version on every server.

## The proxy does not keep eliminated players out

- `/vls info` says `The proxy reads no data`: `storage.type` is still `none`. Set it to `mysql` with
  the servers' database and restart the proxy.
- `/vls info` shows an error such as `the database has no tables with prefix 'xlifesteal_' yet`:
  the `table-prefix` differs from the servers', or no server has started on that database yet.
- `lifesteal-servers` must hold the server names exactly as the proxy's config names them.
- `elimination.minimum-hearts` and `elimination.duration` must match the servers' `hearts.minimum`
  and `elimination.duration`.
- The proxy reads a player who connects to a lifesteal server from the database, so an
  elimination or a revival counts at once. A player a lifesteal server refuses as eliminated, or
  kicks because they were eliminated while playing, is sent to the `redirect-server`; with none
  set, to the proxy's next server (a player refused while switching stays where they are).

See [Velocity and BungeeCord](./features/proxy.md).

## Placeholders show as %xlifesteal_hearts%

```text
PlaceholderAPI did not accept the %xlifesteal_...% placeholders; they show as written until the server restarts
```

**Cause:** PlaceholderAPI was not ready when xLifesteal registered, or it is a version that does not
take them (`Could not register the PlaceholderAPI placeholders ...`). **Fix:** restart the server,
and update PlaceholderAPI if the message names an incompatible version. Check with
`/papi parse me %xlifesteal_hearts%`.

## The Discord webhook sends nothing

The console names the problem at start-up and on `/ls reload`:

```text
config.yml: webhooks.enabled is true but webhooks.url is empty; webhooks are off
```

Also check that the event itself is on (`webhooks.eliminated.enabled`, `webhooks.revived.enabled`).
A failing Discord is logged once and never affects the game.

## A command hook does not run

```text
The on-eliminated command 'lp user Steve parent add eliminated' is not a known command
```

**Cause:** the plugin that owns the command is missing or the command is misspelt. Hooks run as
the console; a leading slash is ignored. Test the command in the console with a real name.

## /ls info says "Development build"

**Cause:** the server jar was not downloaded from SpigotMC (for example, it was built locally), so
it carries no buyer details. **Fix:** use the jar from your SpigotMC download.

## The plugin jar is damaged

```text
The plugin jar is damaged: ... - xLifesteal is disabled until the jar is replaced
```

**Fix:** download the zip again from SpigotMC and replace the jar.

## FAQ

**Does a player keep their items when eliminated?** xLifesteal changes hearts only. Items follow the
server's own rules (and `world-rules.keep-inventory` only decides whether a death that keeps the
inventory costs hearts).

**Can a player have more than 20 hearts?** Raise `hearts.maximum`, up to 512.

**Can players trade hearts?** Yes: `/withdraw` turns hearts into heart items, which can be dropped,
traded or sold like any item. Take away `xlifesteal.withdraw` or switch heart items off to prevent
it.

**Do hearts carry over between servers?** On one shared MySQL or MariaDB database, yes. With SQLite
each server keeps its own. See [Storage and networks](./storage.md).

**Where do I report a bug?** In the discussion tab of the xLifesteal page on SpigotMC. An error
report from `/ls report` (see [Integrations](./integrations.md#the-pcx-service)) helps.
