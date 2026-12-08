---
title: Messages and languages
description: How to edit xHomes's messages in MiniMessage, every message key with its placeholders, and the language setting.
order: 50
---

Every message xHomes sends is in `plugins/xHomes/messages.yml`, written on first start.

## Editing messages

1. Open `plugins/xHomes/messages.yml`.
2. Change the text between the quotes. Keep the key on the left as it is.
3. Run `/xh reload`.

Messages use [MiniMessage](https://docs.advntr.dev/minimessage/format) on every platform, Spigot
included: `<red>`, `<gold>`, `<bold>`, `<#ff8800>`, `<gradient:gold:yellow>` and so on.
Placeholders are written as tags too, such as `<home>`. Their values are inserted as plain text, so
a player can never add formatting through a home name.

```yaml title="messages.yml"
home-set: "<green>Home <white><home></white> saved! <gray>(<count>/<limit>)"
home-teleported: "<gradient:gold:yellow>Welcome back to <home>.</gradient>"
```

You only need to keep the messages you change. A key that is missing from your file uses the
built-in text, so after an update new messages appear in English until you add them. A
`messages.yml` that is not valid YAML is reported in the console and on `/xh reload`, and the
built-in messages are used until it is fixed.

## The language setting

```yaml title="config.yml"
language: "en"
```

| Code | Language | File |
|------|----------|------|
| `en` | English | `messages.yml` |

English is the only language bundled with xHomes. Translations made since are downloaded with
`/xh language download <code>`, which saves `messages_<code>.yml` in the plugin folder:

```text
/xh language download de
```

Then set `language: "de"` and run `/xh reload`. A message missing from a translation is shown in
English. A `language` with no messages file is reported in the console and replaced by `en`. The
download is checked against its SHA-256 before it is saved, and a file you edited is kept as a
backup before a later download replaces it. See
[Updates and reports](/xhomes/features/updates-and-reports#language-downloads).

To change the wording, edit the messages file itself. To have a translation added for everyone,
[open an issue](https://github.com/pcxgg/xhomes/issues).

## Every message

### Commands

| Key | Placeholders | Default |
|-----|--------------|---------|
| `no-permission` | | `<red>You don't have permission to do that.` |
| `unknown-subcommand` | `<label>`: the command as typed | `<red>Unknown subcommand. Use <white>/<label> help</white>.` |
| `usage` | `<usage>`: the subcommand's syntax | `<red>Usage: <white><usage>` |
| `players-only` | | `<red>Only a player can use this command.` |
| `storage-error` | `<error>`: what went wrong | `<red>The database could not be read: <error>` |

### Help

| Key | Placeholders | Default |
|-----|--------------|---------|
| `help-header` | `<version>` | `<gold><bold>xHomes</bold></gold> <gray>v<version>` |
| `help-entry` | `<usage>`, `<description>`: one of the `help-*` lines | `<yellow><usage></yellow> <gray>- <description>` |
| `help-reload` | | `Reload config.yml and the messages` |
| `help-info` | | `Show the version, platform and database state` |
| `help-home` | | `Teleport to one of your homes` |
| `help-set` | | `Set a home where you stand, or move one here` |
| `help-delete` | | `Delete one of your homes` |
| `help-list` | | `List your homes` |
| `help-changelog` | | `Show the recent xHomes releases` |
| `help-language` | | `Download a translation of these messages` |
| `help-report` | | `Send the last error to the xHomes author (you see it first)` |

The `help-*` lines are also the descriptions of the short commands.

### Reload

| Key | Placeholders | Default |
|-----|--------------|---------|
| `reload-done` | | `<green>xHomes reloaded.` |
| `reload-problem` | `<problem>`: a setting replaced by its default | `<yellow>config.yml: <problem>` |
| `reload-failed` | `<error>`: why the files could not be read | `<red>Reload failed, the previous settings stay active: <error>` |
| `reload-storage-changed` | | `<yellow>The storage settings changed; they take effect after a server restart.` |

### Info

| Key | Placeholders | Default |
|-----|--------------|---------|
| `info-header` | `<version>`, `<platform>`: Paper, Folia or Spigot | `<gold><bold>xHomes</bold></gold> <gray>v<version> on <platform>` |
| `info-storage` | `<storage>`: the database, `<state>`: one of the `info-state-*` lines | `<gray>Storage: <white><storage></white> (<state>)` |
| `info-state-connected` | | `connected` |
| `info-state-loading` | | `loading` |
| `info-state-disconnected` | | `not connected` |
| `info-state-failing` | | `failing, retrying` |
| `info-data` | `<homes>`: homes in memory, `<pending>`: changes not yet saved | `<gray>Homes: <white><homes></white>, unsaved changes: <white><pending>` |
| `info-error` | `<error>`: the last database error | `<red>Last error: <error>` |
| `info-features` | `<service>`, `<metrics>`, `<webhooks>`: `state-on` or `state-off` | `<gray>PCX service: <white><service></white>, metrics: <white><metrics></white>, webhooks: <white><webhooks>` |

### PCX service

Sent on join to players with `xhomes.notify`, except `service-unreachable`, which answers an admin
whose `/xh changelog` could not reach the service, and `service-off`, which answers an admin whose
`/xh changelog`, `/xh language` or `/xh report` is switched off in `config.yml`. See
[Updates and reports](/xhomes/features/updates-and-reports).

| Key | Placeholders | Default |
|-----|--------------|---------|
| `update-available` | `<latest>`: the newer release, `<version>`: the running one, `<url>`: where to download it | `<gold>xHomes <white><latest></white> is available; this server runs <version>. <gray><url>` |
| `service-announcement` | `<text>`: the announcement (in English), `<url>`: where to read more | `<gold>xHomes news:</gold> <white><text></white> <gray><url>` |
| `service-announcement-critical` | `<text>`, `<url>` | `<red><bold>xHomes warning:</bold></red> <white><text></white> <gray><url>` |
| `service-incompatible` | `<version>`: the running one, `<minecraft>`: the server's Minecraft version, `<required>`: the first release that supports it, `<url>` | `<red>xHomes <version> does not support Minecraft <minecraft>; <required> or newer does. <gray><url>` |
| `service-unsafe` | `<version>`, `<reason>`, `<fixed>`: the release with the fix, `<url>`: the documentation | `<red>xHomes <version> has a known problem: <reason>. Update to <fixed>. <gray><url>` |
| `service-unsafe-unfixed` | `<version>`, `<reason>`, `<url>` | `<red>xHomes <version> has a known problem: <reason>. There is no fix yet. <gray><url>` |
| `service-unreachable` | `<error>`: why | `<red>The PCX service could not be reached (<error>); try again later.` |
| `service-off` | `<setting>`: the `config.yml` switch that is off (`service.enabled`, `service.changelog`, `service.languages` or `service.reports`) | `<red>This needs the PCX service, which is switched off in config.yml (<setting>).` |

### Changelog

| Key | Placeholders | Default |
|-----|--------------|---------|
| `changelog-header` | `<version>`: the running one | `<gold><bold>xHomes</bold> releases</gold> <gray>(this server runs <version>)` |
| `changelog-release` | `<version>`, `<date>`: when it was released | `<yellow><version></yellow> <gray><date>` |
| `changelog-note` | `<note>`: one line of the release notes | `<gray> - <note>` |
| `changelog-empty` | | `<gray>No releases are listed yet.` |

### Language downloads

| Key | Placeholders | Default |
|-----|--------------|---------|
| `language-downloading` | `<code>`: the language code | `<gray>Downloading the <white><code></white> messages...` |
| `language-saved` | `<file>`: the messages file, `<code>` | `<green>Saved <white><file></white>. To use it, set <white>language: "<code>"</white> in config.yml and run <white>/xh reload</white>.` |
| `language-saved-current` | `<file>` | `<green>Saved <white><file></white>. Run <white>/xh reload</white> to use it.` |
| `language-backup` | `<backup>`: where the edited copy was kept | `<yellow>The file had been edited; your copy is kept as <white><backup></white>.` |
| `language-unchanged` | `<file>` | `<gray><file> is already up to date.` |
| `language-english` | | `<yellow>English is built in; there is nothing to download.` |
| `language-failed` | `<code>`, `<error>`: why | `<red>The <white><code></white> messages could not be downloaded: <error>` |

`language-saved-current` is used when `language` is already set to the downloaded code.

### Error reports

| Key | Placeholders | Default |
|-----|--------------|---------|
| `report-header` | | `<gold>This error report would be sent to the xHomes author:` |
| `report-summary` | `<plugin>`, `<version>`, `<platform>`, `<minecraft>`, `<java>`: what the report says about the server | `<gray><plugin> <version> on <platform>, Minecraft <minecraft>, Java <java>` |
| `report-error` | `<error>`: the first line of the last error, `<lines>`: how many lines it has | `<gray>Error: <white><error></white> (<lines> lines)` |
| `report-config` | `<lines>`: how many lines of `config.yml` go with it | `<gray>config.yml: <white><lines></white> lines, with passwords, addresses and links stripped` |
| `report-notes` | `<notes>`: what you added | `<gray>Your notes: <white><notes>` |
| `report-file` | `<file>`: where the full text is | `<gray>Every line that would be sent is in <white><file></white>.` |
| `report-confirm` | | `<yellow>Run <white>/xh report confirm</white> within 5 minutes to send it. Nothing is sent otherwise.` |
| `report-nothing-pending` | | `<red>No report is waiting; run <white>/xh report [notes]</white> first.` |
| `report-sending` | | `<gray>Sending the report...` |
| `report-sent` | `<url>`: the report's private link | `<green>Report sent: <white><url></white> (kept 30 days; anyone with the link can read it).` |
| `report-rate-limited` | `<seconds>`: how long to wait | `<red>Too many reports are being sent right now; try again in <seconds> seconds.` |
| `report-failed` | `<error>`: why | `<red>The report could not be sent: <error>` |

### Homes

In all of these, `<home>` is the home's name, `<count>` how many homes the player has, and
`<limit>` how many they may have (a number, or the `home-limit-unlimited` word).

| Key | Placeholders | Default |
|-----|--------------|---------|
| `home-set` | `<home>`, `<count>`, `<limit>` | `<green>Home <white><home></white> set. <gray>(<count>/<limit>)` |
| `home-moved` | `<home>` | `<green>Home <white><home></white> moved here.` |
| `home-limit-reached` | `<count>`, `<limit>` | `<red>You have <count> of <limit> homes. Delete one before setting another.` |
| `home-limit-unlimited` | | `unlimited` |
| `home-invalid-name` | | `<red>A home name is up to 32 letters, digits, - or _.` |
| `home-not-found` | `<home>` | `<red>You have no home called <white><home></white>.` |
| `home-none` | `<command>`: how this player sets a home | `<gray>You have no homes yet. Set one with <white><command> <name></white>.` |
| `home-list` | `<count>`, `<limit>`, `<homes>`: the names, separated by commas | `<gold>Your homes <gray>(<count>/<limit>)</gray>: <white><homes>` |
| `home-deleted` | `<home>` | `<green>Home <white><home></white> deleted.` |
| `home-teleported` | `<home>` | `<green>Welcome to <white><home></white>.` |
| `home-world-missing` | `<home>`, `<world>`: the world the home is in | `<red>Your home <white><home></white> is in the world <white><world></white>, which is not loaded on this server.` |
| `home-unavailable` | | `<red>Homes are not available right now. Try again in a moment.` |

- `home-set` is for a new home, `home-moved` for a home the player already had.
- `home-limit-unlimited` is shown in place of `<limit>` for a player with `xhomes.bypass`, and by
  the `%xhomes_limit%` placeholder.
- In `home-none`, `<name>` is not a placeholder: xHomes fills no value for it, so it shows as
  the literal text `<name>`. Keep it, or replace it with a word of your own.
- `home-unavailable` is shown while the homes have not been read from the database yet (just after
  a start, or while the database is unreachable).

### States

| Key | Default | Used for |
|-----|---------|----------|
| `state-on` | `on` | A switch that is on, in `/xh info` |
| `state-off` | `off` | A switch that is off, in `/xh info` |

A key that is in neither your file nor xHomes's own shows as `[xHomes] missing message '<key>'` in
red, which only happens if the plugin jar is damaged.
