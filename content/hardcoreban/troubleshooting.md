---
title: Troubleshooting and FAQ
description: Common HardcoreBan problems with their console messages, causes and fixes, and answers to frequent questions.
order: 90
---

Start with `/hcb info`: it shows the platform, the storage and its state, the number of active bans
and unsaved changes, and the last database error. Turn on `debug: true` and `/hcb reload` to see
in the console why each death did or did not ban.

## Deaths do not ban

Turn on `debug: true`; each death then logs the reason. Common causes:

| Debug line or symptom | Cause | Fix |
|-----------------------|-------|-----|
| `... died in <world>, which is not a hardcore world` | The world is not listed | Add its folder name to `worlds.hardcore-worlds`, or set `include-dimensions: true` for its Nether and End |
| `... died in <world> but has hardcoreban.bypass` | The player has the bypass | Remove `hardcoreban.bypass` from them or their group |
| `... which death-causes does not count` | That kind of death is switched off | Check `death-causes` |
| `... during their grace period` | The player is new | Wait, or shorten `grace-period` |
| `... has 2 lives left` | Lives are on and lives remain | Working as intended; see [Lives](./features/lives.md) |
| `... the ban was replaced by the command-hooks.replace-ban commands` | `replace-ban` is on | Switch it off, or check the other plugin's command |
| `The hardcore ban of ... was cancelled by another plugin` | A plugin cancelled `PlayerHardcoreBanEvent` | Check your other plugins |
| No line at all | Another plugin cancelled the death itself (a totem or revive plugin) | Expected: HardcoreBan only counts deaths that happen |

At load, `worlds.hardcore-worlds: no worlds listed and affect-all-worlds is false, so no death will
ever be banned` and `death-causes: every cause is off, so no death will ever be counted` point at
the same problems.

## An operator or staff member was banned

Operators are not exempt. `hardcoreban.bypass` is not given to operators, not even through
`hardcoreban.admin`; grant it explicitly. See [Permissions](./permissions.md).

## Every login is refused: "Hardcore bans cannot be checked right now"

The ban list could not be read since startup (the database is down or the settings are wrong) and
`fail-closed` is `true`. The console says `The ban list is unknown, so access is DENIED until this
is fixed (fail-closed: true).` with the database error before it, for example
`Cannot connect to MySQL/MariaDB (root@localhost:3306/minecraft): ...`.

Fix the database or the `storage` settings and restart the server. HardcoreBan retries every
`storage.retry-interval-seconds` and lets players in as soon as the list is read
(`Connected to the ban database.`). If you prefer to let everyone in while the database is down,
set `fail-closed: false`. See [Storage and networks](./storage.md#when-the-database-is-down).

## "The database server's certificate could not be verified"

**Cause:** `ssl` and `ssl-verify` are on, and the database's certificate is not trusted (self-signed
or from your own authority, and not given to the driver) or not issued for the name in `host`.
With `fail-closed: true` logins are refused until it is fixed.

**Fix:** give the driver the certificate, or use the name in the certificate as `host`, then
restart. To connect as before while you fix it, set `ssl-verify: false` and restart. See
[Encrypted connections](./storage.md#the-database-servers-certificate-could-not-be-verified).

## "storage.mysql.ssl-verify: false was written to config.yml"

**Cause:** HardcoreBan 2.1.2 updated a config that had `ssl` on. The connection stays encrypted, as
before, but the certificate is not checked. The warning is shown once. A warning that the file
"predates storage.mysql.ssl-verify" comes on every start until you add `ssl-verify` yourself.

**Fix:** nothing is needed to keep running. To check the certificate, see
[Upgrading from 2.1.1 or older](./storage.md#upgrading-from-211-or-older).

## The config file cannot be used

The console shows, between lines of asterisks:

- `config.yml cannot be used (config.yml is not valid YAML: ...). HardcoreBan keeps enforcing with
  the last configuration that loaded (config.last-good.yml) until config.yml is fixed; then run
  /hardcoreban reload.`
  The plugin runs on the last configuration that loaded. Fix the YAML (an online YAML checker
  helps: look for tabs, missing quotes and wrong indentation) and run `/hcb reload`.
- `config.yml cannot be used (...) and there is no earlier configuration to fall back on.
  HardcoreBan runs on the defaults with fail-closed ON and without a database: EVERY LOGIN IS
  REFUSED until config.yml is fixed and the server restarted.`
  Fix the file and restart the server.

`/hcb reload` with a broken file answers `Reload failed, the previous settings stay active: ...`
and changes nothing.

## A setting is ignored

A value HardcoreBan cannot use is replaced by its default and reported in the console and by
`/hcb reload`, for example `config.yml: escalation.mode: 'steps' is not constant or ladder, using
constant`. Read the message, fix the value and reload. The `storage` section only applies after a
restart (`The storage settings changed; they take effect after a server restart.`).

## A player is stuck in spectator mode

- **Their ban is still running.** `/hcb check <player>`. With
  [spectator mode](./features/spectator-mode.md) on, spectating until the end is intended.
- **They were made a spectator by something else.** HardcoreBan only switches back players it put
  into spectator itself, so staff in spectator are never touched. Set their game mode by hand.
- **On a server with `hardcore=true`** a player whose ban ended while they were on the death
  screen is switched back right after they respawn.

## "No player named ... is online or has played while HardcoreBan was installed"

HardcoreBan looks names up among online players and in its own records. A player who never joined
while HardcoreBan was installed is unknown. Use their UUID instead, or wait until they have joined
once.

## "The ban database has not been read yet; try again in a moment."

`/hcb lives` and `/hcb display` change player data, which is only possible once the database has
been read. Wait for `Loaded ... active ban(s) and ... player record(s).` in the console, or fix
the database (see above).

## Unsaved changes

- `N change(s) could not be written to the database; they were saved to disk and will be retried
  on the next start.` The database was unreachable at shutdown. Nothing is lost: the changes are in
  `pending-writes.bin`.
- `N unsaved change(s) from the last run were restored and will be written once the database is
  reachable.` The next start picked them up. Leave `pending-writes.bin` alone.

## "Database schema version ... is newer than this version of HardcoreBan understands"

A newer HardcoreBan has written to the database. Update the plugin on this server (and the proxy)
to the same version.

## The Velocity proxy lets banned players through

Run `/vhcb status`.

| What you see | Cause | Fix |
|--------------|-------|-----|
| `Not enforcing: the proxy needs the backend servers' MySQL/MariaDB database.` | `storage.type` is `none` or `sqlite` on the proxy | Set it to `mysql` with the backends' database and restart the proxy |
| `The ban database is not ready: the database has no HardcoreBan tables with prefix '...'` in the console | No backend has created the tables yet, or the `table-prefix` differs | Start a backend on MySQL, and use the same `table-prefix` on both sides |
| `The ban database is not ready: the database still has the 1.1.x schema` | The backends still run 1.1.x | Update and start a backend first; it upgrades the database |
| `Hardcore servers: none` | `hardcore-servers` is empty | List the server names from `velocity.toml` |
| A server name that does not match | Names must match `velocity.toml` | Fix the name (case does not matter) |
| The player is "spectating (let through)" | They serve a spectator-mode ban | Intended |

A new ban reaches the proxy within `refresh-interval-seconds`; the backend refuses the player in
the meantime.

`redirect-server 'lobby' is not a server in velocity.toml; banned players are refused instead`
means the redirect target does not exist. `redirect-server: '...' is one of the hardcore-servers`
means it points at a hardcore server, which is not allowed.

## Discord webhooks are not posted

- `webhooks.enabled is true but webhooks.url is empty; webhooks are off`: paste the webhook URL.
- `webhooks.url: '...' is not an http(s) URL; webhooks are off`: copy the whole URL from Discord.
- `Discord answered the ban webhook with HTTP 404`: the webhook was deleted; create a new one.
- `Could not send the ban webhook: ...`: the server cannot reach Discord (firewall, DNS).
- Check that the event's own `enabled` is `true`.

## The revive item cannot be crafted

- `revive.item.recipe: '<c>' in the shape has no ingredient, the revive item cannot be crafted`
  (or another shape problem): every character in `shape` needs an entry under `ingredients`, and
  all rows must be 1 to 3 characters long and the same length.
- `revive.item.recipe.ingredients.<c>: '...' is not an item; the revive item cannot be crafted`:
  use a material name such as `DIAMOND`.
- The recipe also needs `revive.item.enabled: true`.
- `revive.item.item-model needs Minecraft 1.21.4 or later; ignoring it`: leave `item-model` empty
  on older servers, or use `custom-model-data`.

## Placeholders show as text

- PlaceholderAPI must be installed and enabled when HardcoreBan starts; look for
  `Registered the PlaceholderAPI placeholders %hardcoreban_...%` in the console.
- `%hardcoreban_lives%` shows `-` while lives are off.
- See the full list in [Integrations](./integrations.md#placeholderapi).

## A command hook does nothing

- `The on-ban command '...' is not a known command`: the command does not exist (check the plugin
  that provides it, and leave out the leading slash).
- Values are cleaned: characters other than letters, digits, spaces and `_ . - , : ! ?` are
  removed. See [Integrations](./integrations.md#command-hooks).
- Turn on `debug: true` to log every command before it runs.

## A message shows "[HardcoreBan] missing message '...'"

A message key is missing from both your file and the bundled files, usually after a typo in the
key name. Correct the key, or delete the line to use the bundled text.

## No update notice appears

HardcoreBan 2.1.0 or later asks the PCX service at start-up and every six hours. When nothing is
shown:

- Check that `service.enabled` and `service.updates` are on in `config.yml`, and that the admin has
  `hardcoreban.notify`.
- There may be nothing to say: the running version is the latest one.
- The server may not reach `api.pcx.sh` (no outbound internet, a firewall). Run `/hcb changelog`:
  after a failed check it asks the service right away, and answers
  `The PCX service could not be reached (no answer); try again later.` when it cannot. With
  `debug: true` that attempt also logs one line saying why (`PCX service unreachable: ...`).
  `/hcb reload` does not ask the service unless it switches a check on. HardcoreBan works the same
  without the service. Release status is also on [status.pcx.sh](https://status.pcx.sh/hardcoreban).

See [Updates and reports](./features/updates-and-reports.md).

## FAQ

### Does HardcoreBan contact anything on the internet?

HardcoreBan 2.1.0 or later asks the PCX service at `api.pcx.sh` what is new for HardcoreBan, at start-up and
every six hours, and sends nothing about your server. An error report is only sent when an admin
runs `/hcb report` and confirms it. Switch it all off with `service.enabled: false`. bStats is
separate; see [Integrations](./integrations.md#metrics).

### Does HardcoreBan put the server in hardcore mode?

No. It works on any server. Set `hardcore=true` in `server.properties` if you also want the
vanilla hardcore hearts and death screen.

### Does the ban count down while the player is offline?

Yes. Bans end at a fixed time, online or offline.

### Can a player see how long they are banned for?

Yes: the login screen shows the time left, and `/hcb stats` and `%hardcoreban_time_remaining%`
show it too.

### Is anything lost if the database goes down?

No. Changes are kept in memory and in `pending-writes.bin` and written once the database is back.

### Can I use HardcoreBan for some worlds and not others?

Yes. Only the worlds in `worlds.hardcore-worlds` (and their Nether and End) count; deaths in any
other world cost nothing.

### How do I reset everyone for a new season?

Use a new `storage.table-prefix` (for example `season2_`) and restart. The old tables stay in the
database untouched.

### Where do I report a bug?

On the [issue tracker](https://github.com/pcxgg/hardcoreban/issues). Include the output of
`/hcb info` and the console lines around the problem. On 2.1.0 or later, `/hcb report` followed by
`/hcb report confirm` sends the last error and your stripped `config.yml`, and gives you a
`paste.pcx.sh` link to put in the issue. See
[Error reports](./features/updates-and-reports.md#error-reports).
