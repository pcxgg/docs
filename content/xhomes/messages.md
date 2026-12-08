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

English is the only language bundled with xHomes, and `en` is the only value `language` accepts;
any other code is reported and replaced by `en`. To change the wording, or to translate xHomes for
your server, edit `messages.yml` itself. To have a translation bundled with xHomes,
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
| `info-features` | `<updates>`, `<metrics>`, `<webhooks>`: `state-on` or `state-off` | `<gray>Update checker: <white><updates></white>, metrics: <white><metrics></white>, webhooks: <white><webhooks>` |

### Update checker

| Key | Placeholders | Default |
|-----|--------------|---------|
| `update-available` | `<latest>`: the newer release, `<version>`: the running one, `<url>`: where to download it | `<gold>xHomes <white><latest></white> is available; this server runs <version>. <gray><url>` |

Sent on join to players with `xhomes.notify`.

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

### Units and states

| Key | Default | Used for |
|-----|---------|----------|
| `unit-day` | `d` | Written after a number of days |
| `unit-hour` | `h` | Hours |
| `unit-minute` | `m` | Minutes |
| `unit-second` | `s` | Seconds |
| `duration-permanent` | `permanent` | A span that never ends |
| `state-on` | `on` | A switch that is on, in `/xh info` |
| `state-off` | `off` | A switch that is off, in `/xh info` |

No xHomes message shows a length of time, so the `unit-*` and `duration-permanent` lines change
nothing you can see.

A key that is in neither your file nor xHomes's own shows as `[xHomes] missing message '<key>'` in
red, which only happens if the plugin jar is damaged.
