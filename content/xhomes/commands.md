---
title: Commands
description: Every xHomes command and subcommand, with its syntax, permission and an example.
order: 20
---

The command is `/xhomes`, or `/xh` for short. The four home subcommands also have a short command
of their own for players (`/home`, `/sethome`, `/delhome`, `/homes`); see
[Short commands](/xhomes/features/short-commands) to rename or switch them off.

In the syntax, `<name>` must be given and `[name]` may be left out.

## Summary

| Command | Permission | What it does |
|---------|------------|--------------|
| `/xh help` | none | Lists the commands you may use |
| `/xh home [name]` | `xhomes.home` | Teleports you to a home |
| `/xh set [name]` | `xhomes.set` | Sets a home where you stand, or moves one here |
| `/xh delete <name>` | `xhomes.delete` | Deletes one of your homes |
| `/xh list` | `xhomes.list` | Lists your homes and your limit |
| `/xh info` | `xhomes.info` | Version, platform and database state |
| `/xh reload` | `xhomes.reload` | Reloads `config.yml` and the messages |
| `/xh changelog` | `xhomes.changelog` | The recent releases and what changed |
| `/xh language download <code>` | `xhomes.language` | Downloads a translation of the messages |
| `/xh report [notes]` | `xhomes.report` | Prepares an error report; `/xh report confirm` sends it |
| `/home [name]` | `xhomes.home` | Short for `/xh home` |
| `/sethome [name]` | `xhomes.set` | Short for `/xh set` |
| `/delhome <name>` | `xhomes.delete` | Short for `/xh delete` |
| `/homes` | `xhomes.list` | Short for `/xh list` |

Subcommand aliases:

| Subcommand | Aliases |
|------------|---------|
| `home` | `tp` |
| `delete` | `del`, `remove` |
| `list` | `homes` |
| `info` | `version` |

Subcommand names are not case-sensitive. Tab completion offers the subcommands you may use and,
after `home` or `delete`, the names of your own homes.

## Home names

A home name is 1 to 32 characters: letters, digits, `-` and `_`. Upper and lower case are the
same name: `/sethome Base` sets the home `base`, and `/home BASE` finds it. Names are stored and
shown in lower case.

Without a name, `/xh set` and `/xh home` use the default home, `home` unless you change
[`homes.default-name`](/xhomes/configuration#homes).

## /xh help

```text
/xh help
```

Lists the subcommands you have permission for, each with its syntax and a one-line description.
`/xh` with nothing after it does the same. Needs no permission.

A subcommand that does not exist answers `Unknown subcommand. Use /xh help.`, and one you lack the
permission for answers `You don't have permission to do that.` A service command (`changelog`,
`language`, `report`) switched off under `service` in `config.yml` is left out of the list and
answers `This needs the PCX service, which is switched off in config.yml (<setting>).` instead.

## /xh home

```text
/xh home [name]
/home [name]
```

Teleports you to one of your homes. Without a name, to your default home.

- Permission: `xhomes.home` (everyone by default).
- Players only; the console is told `Only a player can use this command.`
- Example: `/home base` answers `Welcome to base.` after the teleport.

What else you may see:

- `You have no homes yet. Set one with /sethome <name>.` when you have none and typed no name.
- `You have no home called mine.` when the name does not match one of your homes.
- `Your home base is in the world farmworld, which is not loaded on this server.` when the home's
  world is not loaded. The home is kept; it works again once the world is back.

Another plugin can cancel the teleport (for example a combat plugin); xHomes then says nothing and
that plugin should explain. See [For developers](/xhomes/developers#hometeleportevent).

## /xh set

```text
/xh set [name]
/sethome [name]
```

Sets a home where you stand, including the direction you face. Without a name, sets the default
home. If you already have a home of that name, it is moved here instead.

- Permission: `xhomes.set` (everyone by default).
- Players only.
- Example: `/sethome base` answers `Home base set. (1/3)`; again somewhere else, `Home base moved
  here.`

A new home needs room under your limit. At the limit you see
`You have 3 of 3 homes. Delete one before setting another.` Moving a home you already have always
works, even at or over the limit. See [Homes and limits](/xhomes/features/homes-and-limits).

## /xh delete

```text
/xh delete <name>
/delhome <name>
```

Deletes one of your homes. The name is required, so a typo never deletes the default home.

- Permission: `xhomes.delete` (everyone by default).
- Players only.
- Example: `/delhome base` answers `Home base deleted.`; `/delhome` alone answers
  `Usage: /delhome <name>`.

## /xh list

```text
/xh list
/homes
```

Lists the names of your homes, in alphabetical order, with how many you have and how many you may
have.

- Permission: `xhomes.list` (everyone by default).
- Players only.
- Example: `/homes` answers `Your homes (2/3): base, home`. A player without a limit sees
  `(2/unlimited)`.

## /xh info

```text
/xh info
```

Shows the xHomes version and platform, the database and its state, how many homes are in memory,
how many changes are waiting to be saved, the last database error if there is one, and whether the
PCX service check, metrics and webhooks are on.

- Permission: `xhomes.info` (operators by default).
- Works from the console.

```text
xHomes v1.0.0 on Paper
Storage: MySQL/MariaDB (minecraft@db.example.net:3306/minecraft) (connected)
Homes: 412, unsaved changes: 0
PCX service: on, metrics: on, webhooks: off
```

The state after the storage is one of `connected`, `loading` (connected, homes not read yet),
`not connected` and `failing, retrying`. The password is never shown.

## /xh reload

```text
/xh reload
```

Reads `config.yml` and the messages file again and applies them at once: limits, rank permissions,
short commands, webhooks, the language and every message.

- Permission: `xhomes.reload` (operators by default).
- Works from the console.
- Example: `/xh reload` answers `xHomes reloaded.`, then one line for each setting it could not
  use, such as `config.yml: homes.default-limit: 5000 is outside 0..1000, using 3`.

:::caution[Storage needs a restart]
The `storage` section is not applied by a reload. When it changed, `/xh reload` says
`The storage settings changed; they take effect after a server restart.`
:::

If `config.yml` is not valid YAML, the reload fails with
`Reload failed, the previous settings stay active: ...` and nothing changes.

## /xh changelog

```text
/xh changelog
```

Lists the five most recent xHomes releases, each with its date and notes.

- Permission: `xhomes.changelog` (operators by default).
- Works from the console.
- Off with `service.changelog: false`.

More in [Updates and reports](/xhomes/features/updates-and-reports#xh-changelog).

## /xh language

```text
/xh language download <code>
```

Downloads a translation of the messages, checks it, and saves it as `messages_<code>.yml` in the
plugin folder. An edited copy of that file is kept as a backup first. Then set `language` to the
code and run `/xh reload`.

- Permission: `xhomes.language` (operators by default).
- Works from the console.
- Off with `service.languages: false`.
- Example: `/xh language download de` answers `Saved messages_de.yml. To use it, set
  language: "de" in config.yml and run /xh reload.`

More in [Updates and reports](/xhomes/features/updates-and-reports#language-downloads).

## /xh report

```text
/xh report [notes]
/xh report confirm
```

Prepares an error report for the xHomes author: the last error xHomes logged, the server, Minecraft
and Java versions, `config.yml` with passwords, addresses and links stripped, and your notes. You
see a summary, every line is written to `plugins/xHomes/report-preview.txt`, and nothing is sent
until you run `/xh report confirm` within 5 minutes. The answer is a link at `paste.pcx.sh` that
you can pass on with a bug report; it expires after 30 days.

- Permission: `xhomes.report` (operators by default).
- Works from the console.
- Off with `service.reports: false`.
- Example: `/xh report happens after /xh reload`, then `/xh report confirm`.

More in [Updates and reports](/xhomes/features/updates-and-reports#error-reports).
