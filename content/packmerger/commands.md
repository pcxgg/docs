---
title: Commands
description: Every PackMerger command and subcommand, with its syntax, permission and an example.
order: 20
---

The server command is `/packmerger`, with the alias `/pm`. Every subcommand needs the
`packmerger.admin` permission (operators have it by default). The console can run all of them.

On Paper and Folia the command is a Brigadier command: players without the permission do not see
it at all, and arguments are checked and completed as you type. On Spigot it is a regular Bukkit
command with the same subcommands and tab completion; a player without the permission is told
`You don't have permission to use this command.`

:::tip
A pack name with a space in it goes in double quotes: `/pm inspect "my pack.zip"`.
:::

## Summary

| Command | What it does |
|---|---|
| `/pm reload` | Reloads `config.yml` and the messages, then merges and uploads |
| `/pm merge` | Merges and uploads without reloading the config |
| `/pm status` | Shows the state of merging, hosting and delivery |
| `/pm apply [player]` | Sends the current pack again |
| `/pm validate` | Validates the merged pack |
| `/pm lint [page]` | Looks for deeper problems in the merged pack |
| `/pm diff [page]` | Compares the merged pack with the previous published one |
| `/pm inspect` | Shows which pack won each file in the last merge |
| `/pm preview <player>` | Sends a candidate pack to one player |
| `/pm priority ...` | Changes the priority order from in game |
| `/pm profile ...` | Lists or switches profiles |
| `/pm fetch [alias]` | Downloads remote packs again |
| `/pm fixup ...` | Turns off other plugins' own pack hosting |
| `/pm verbose [on\|off]` | Shows or switches debug logging |
| `/pm changelog` | Lists the recent PackMerger releases |
| `/pm language download <code>` | Downloads a translation of the messages |
| `/pm report [notes]` | Prepares an error report and shows it; `/pm report confirm` sends it |

The proxy plugins have their own command, `/pmproxy`; see [Proxy commands](#proxy-commands).

## Merging and reloading

### /pm reload

Reloads `config.yml` and the messages file off the main thread, restarts the upload provider (the
built-in web server keeps running when its port is unchanged), restarts the file watchers,
downloads remote packs whose `refresh` is `on-startup` or `on-reload`, then starts a merge and
upload. The pack that is already published keeps being offered while this happens.

A second `/pm reload` while one runs is refused with `A reload is already in progress.`

```text
/pm reload
```

### /pm merge

Stages plugin packs and API packs again, merges and uploads, without reading the config again. Use
it after changing a pack when hot reload is off, or to force a merge after a plugin rebuilt its
pack. A merge that is already running is not interrupted: `A merge is already in progress!`

```text
/pm merge
```

The sender is told what each step did: packs that were left out of the merge (unreadable, or over
a [`merge.limits`](/packmerger/configuration/merge#size-limits) cap), what the output optimisation
saved, then `Merge and upload complete!` with the URL, or why it failed.

## Status and sending

### /pm status

Shows, one line each: the server name, upload provider, last merge time, pack URL, hosting route
(which provider published the pack, and why a fallback was used), the built-in web server's port
and whether it is listening, the host in the URL and where it came from, the last reachability
check, the last upload result, the SHA-1, the pack size, whether a merge is running, the number of
packs in `packs/`, the plugin packs merged and each detected plugin's state, packs registered
through the API, other plugins that host their own pack, Bedrock and Floodgate state, the delivery
path, the proxy link, the log level, and whether the PCX service check is on.

```text
/pm status
```

### /pm apply

Sends the current pack again. Without an argument it goes to every online player; with a player
name or a selector (`@a`, `@p`, `@s` and the rest of the vanilla selectors) to those players.
Players get it even if they already have it.

| Syntax | Effect |
|---|---|
| `/pm apply` | Sends the pack to every online player |
| `/pm apply <player>` | Sends the pack to that player, or to every player the selector matches |

```text
/pm apply Steve
/pm apply @a
```

If nothing has been published yet, the answer is `No merged pack available. Run a merge first.`
`/pm apply` follows the same rules as the join-time send: it sends nothing while
`distribution.enabled` is `false`, and skips Bedrock players while
`distribution.skip-bedrock-players` is on.

## Checking the pack

These are described in more depth in [Validation and inspection](/packmerger/features/validation-and-inspection).

### /pm validate

Runs validation on the current merged pack, off the main thread: `pack.mcmeta` structure, JSON
syntax, missing textures and models, font glyph clashes, orphan files and the pack format against
the server version. Prints the count of warnings and errors, then each message.

```text
/pm validate
```

### /pm lint

Runs the linter on the merged pack: font codepoint collisions, file names the client ignores,
missing models, textures and sounds, model textures outside the block and item atlas, and
textures larger than `validation.lint.max-texture-size`. Chat shows 10 findings per page; the full
report is written to `plugins/PackMerger/output/lint-report.txt`.

| Syntax | Effect |
|---|---|
| `/pm lint` | Runs the linter and shows page 1 |
| `/pm lint <page>` | Shows that page of the last run; runs the linter first if the merged pack changed since |

```text
/pm lint
/pm lint 3
```

### /pm diff

Compares the merged pack with the previous published pack that had other content: files added,
removed and changed, with sizes, and the change in zip size. Chat shows 10 lines per page; the full
report is written to `plugins/PackMerger/output/last-diff-report.txt`.

| Syntax | Effect |
|---|---|
| `/pm diff` | Builds the diff and shows page 1 |
| `/pm diff <page>` | Shows that page of the last diff; builds it again first if the merged pack changed since |

```text
/pm diff
```

### /pm inspect

Shows what the last merge did, from its provenance record.

| Syntax | Effect |
|---|---|
| `/pm inspect` | The pack order, how many files each pack won, the total, the number of collisions and of JSON files merged |
| `/pm inspect <pack>` | The files this pack won, and the files it contributed to but lost |
| `/pm inspect collisions` | Files that two or more packs provided, with the winner and any merge notes (the first ones in chat; `export` has all of them) |
| `/pm inspect export` | Writes the full report to `plugins/PackMerger/output/last-merge-report.txt` |

```text
/pm inspect oraxen
/pm inspect collisions
```

## Preview

### /pm preview

Builds a candidate pack from the current packs and config, validates it, uploads it next to the
published pack and sends it to one player. Nobody else is affected until you confirm it. See
[Preview](/packmerger/features/preview).

| Syntax | Effect |
|---|---|
| `/pm preview <player>` | Builds a candidate and sends it to that player (a selector must match exactly one player) |
| `/pm preview` | Shows the pending preview, if any |
| `/pm preview confirm` | Publishes the candidate as if a merge had produced it |
| `/pm preview cancel` | Drops the candidate and sends the player the published pack again |

```text
/pm preview Steve
/pm preview confirm
```

## Priority and profiles

### /pm priority

Changes the `priority` list from in game, saves `config.yml` and merges again. When a profile is
active, its own `priority` list is changed instead of the top-level one. The pack must already be
in the list; positions start at 1, which is the highest priority.

| Syntax | Effect |
|---|---|
| `/pm priority list` | Shows the order, highest priority first, numbered |
| `/pm priority up <pack>` | Moves the pack one place higher |
| `/pm priority down <pack>` | Moves the pack one place lower |
| `/pm priority top <pack>` | Moves the pack to the top |
| `/pm priority bottom <pack>` | Moves the pack to the bottom |
| `/pm priority set <pack> <position>` | Puts the pack at that position |

```text
/pm priority top my-server-textures.zip
/pm priority set oraxen 2
```

:::caution[config.yml is saved by the server]
`/pm priority`, `/pm profile switch` and `/pm verbose on|off` write `config.yml` through the
server's own YAML writer, which rewrites the whole file. Values and comments are kept, but quoting
and spacing can change. Keep a copy if you track the file in version control.
:::

### /pm profile

Lists or switches [profiles](/packmerger/features/remote-packs-and-profiles#profiles).

| Syntax | Effect |
|---|---|
| `/pm profile` or `/pm profile list` | Lists every profile with its number of packs and marks the active one |
| `/pm profile switch <name>` | Sets `active-profile`, saves `config.yml` and merges with that profile's packs |

```text
/pm profile switch halloween
```

## Remote packs

### /pm fetch

Downloads [remote packs](/packmerger/features/remote-packs-and-profiles#remote-packs) again,
whatever their `refresh` setting says, then merges. Each pack's line says whether it was fetched,
was unchanged (cached), failed but the cached copy is used, or failed with no copy to use, and
when its next scheduled check is.

| Syntax | Effect |
|---|---|
| `/pm fetch` | Downloads every remote pack again |
| `/pm fetch <alias>` | Downloads one remote pack again |

```text
/pm fetch quality-armory
```

## Other plugins' pack hosting

### /pm fixup

ItemsAdder, Oraxen, Nexo and CraftEngine can host and send their own pack. `/pm fixup` turns that
off in their config so players get only the merged pack. See
[Other plugins hosting their own pack](/packmerger/features/plugin-packs#other-plugins-hosting-their-own-pack).

| Syntax | Effect |
|---|---|
| `/pm fixup` | Lists every setting that conflicts with PackMerger, with the command that fixes it |
| `/pm fixup itemsadder` | Backs up ItemsAdder's `config.yml` and writes the fix |
| `/pm fixup oraxen` | Backs up Oraxen's `settings.yml` and writes the fix |
| `/pm fixup nexo` | Backs up Nexo's `settings.yml` and writes the fix |
| `/pm fixup craftengine` | Backs up CraftEngine's `config.yml` and writes the fix |
| `/pm fixup dismiss` | Stops warning about the current findings |

```text
/pm fixup itemsadder
```

After a fix, PackMerger tells you which command makes the plugin pick it up.

## Logging

### /pm verbose

Shows or switches debug logging without a reload. `on` sets `log-level` to `debug`, `off` sets it
to `info`, and the choice is saved to `config.yml`.

| Syntax | Effect |
|---|---|
| `/pm verbose` | Shows whether debug logging is on |
| `/pm verbose on` | Switches to `debug` |
| `/pm verbose off` | Switches to `info` |

## PCX service

These three ask the PCX service (`api.pcx.sh`) and only when you run them. Each one answers
`This needs the PCX service, which is switched off in config.yml (...)` while its switch under
`service` is off. [Updates and reports](/packmerger/features/updates-and-reports) explains them in
full.

### /pm changelog

Lists the last five PackMerger releases, newest first, with their dates and release notes, and the
version this server runs.

```text
/pm changelog
```

### /pm language download

Downloads a translation of the messages, checks it against its SHA-256 and saves it as
`messages_<code>.yml`. A copy you edited is kept as a backup first. Set `language` in `config.yml`
and run `/pm reload` to use it.

```text
/pm language download de
```

### /pm report

Prepares an error report (the last error PackMerger logged, the server and Java versions,
`config.yml` with passwords, keys, addresses and links stripped, and your notes), shows a summary
and writes every line to `plugins/PackMerger/report-preview.txt`. Nothing is sent until you run
`/pm report confirm` within five minutes; you then get a private `paste.pcx.sh` link, kept for 30
days.

| Syntax | Effect |
|---|---|
| `/pm report` | Prepares a report |
| `/pm report <notes>` | Prepares a report with your notes, such as `/pm report fails after /pm fetch` |
| `/pm report confirm` | Sends the report you prepared |

## Proxy commands

The Velocity and BungeeCord plugins register `/pmproxy` (alias `/packmergerproxy`) on the proxy.
It needs `packmerger.proxy.admin`; the proxy console can always run it. It is not called `/pm`
because a proxy command would hide the backend's `/pm`.

| Syntax | Effect |
|---|---|
| `/pmproxy status` | The proxy plugin's version and message protocol, the mode, whether a secret is set, the pack it offers, each backend's last published pack and how many players were offered a pack this session |
| `/pmproxy reload` | Reads `config.properties` again without a restart; remembered packs are kept, and a changed pack is offered to online players when `resend-on-update=true` |

See [Proxies](/packmerger/features/proxies) for the setup.
