---
title: Messages and languages
description: How to edit xLifesteal's messages, the placeholders each one takes, the language setting and downloading translations.
order: 50
---

## Editing messages

Every message players and staff see is in `plugins/xLifesteal/messages.yml`, in
[MiniMessage](https://docs.advntr.dev/minimessage/format) format: `<red>`, `<bold>`, `<gradient>`,
`<newline>` and the rest. Edit the file and run `/ls reload`.

- Placeholders are written as tags, such as `<player>`. Their values are inserted as plain text, so
  a player's name can never add formatting.
- A key missing from the file falls back to the built-in text, so you only need to keep the
  messages you change.
- The comment above each message in the file lists its placeholders. The tables below list them
  too.

## Languages

`language` in `config.yml` picks the file: `en` uses `messages.yml`; any other code uses
`messages_<code>.yml` in the same folder. A message missing from a translation is shown in English.

| Code | Language | File |
|------|----------|------|
| `en` | English | `messages.yml` |

Translations can be downloaded from the PCX service:

```text
/ls language download de
```

This fetches the translation, checks it against its SHA-256 and saves it as `messages_de.yml`. A
file you had edited is kept as a backup first, and the reply names it. Then set `language: "de"` in
`config.yml` and run `/ls reload`. Needs `xlifesteal.language`, and `service.languages` on.

To translate xLifesteal yourself, copy `messages.yml` to `messages_<code>.yml` (for example
`messages_pt_br.yml`) and translate the text, keeping the tags. Ask in the discussion on the
SpigotMC page if you would like it bundled.

## Placeholders by message

### Commands and general

| Messages | Placeholders |
|----------|--------------|
| `no-permission`, `players-only`, `storage-busy` | none |
| `unknown-subcommand` | `<label>`: the command as typed |
| `usage` | `<usage>`: the subcommand's syntax |
| `player-not-online`, `player-not-found` | `<player>` |
| `storage-error` | `<error>` |
| `storage-unconfirmed` | none |
| `answer-in-console` | none |
| `heart-items-delivered` | `<count>`: heart items |
| `item-returned` | `<count>`, `<item>`: the item's name (a revive item handed back) |
| `help-header` | `<version>` |
| `help-entry` | `<usage>`, `<description>` (one of the `help-*` lines) |
| `reload-done`, `reload-storage-changed` | none |
| `reload-problem` | `<problem>`: a setting replaced by its default |
| `reload-failed` | `<error>` |
| `info-header` | `<version>`, `<platform>` |
| `info-storage` | `<storage>`, `<state>` (one of `info-state-*`) |
| `info-data` | `<players>`: players in memory, `<pending>`: changes not saved yet |
| `info-error` | `<error>` |
| `info-features` | `<service>`, `<metrics>`, `<webhooks>` (`state-on` or `state-off`) |
| `info-licence` | `<buyer>`: the buyer's SpigotMC user id, `<download>`: the download id |
| `info-licence-development` | none |

### Hearts and kills

| Messages | Placeholders |
|----------|--------------|
| `hearts-self` | `<hearts>`, `<maximum>` |
| `hearts-other` | `<player>`, `<hearts>` |
| `hearts-changed` | `<player>`, `<hearts>`: their hearts now |
| `hearts-change-cancelled` | `<player>` |
| `kill-lost` (to the victim) | `<player>`: the killer, `<lost>`, `<hearts>`: hearts left |
| `kill-gained` (to the killer) | `<player>`: the victim, `<gained>`, `<hearts>` |
| `kill-at-maximum` | `<player>`, `<maximum>` |
| `kill-heart-items` | `<player>`, `<count>`: heart items, `<maximum>` |
| `kill-heart-items-later` | `<player>`, `<count>`: heart items |
| `death-lost` | `<lost>`, `<hearts>` |
| `cause-kill`, `cause-kill-won` | `<player>`: the other player |
| `cause-death`, `cause-admin`, `cause-withdraw`, `cause-item`, `cause-revive`, `cause-other` | none |

The `cause-*` lines are the reasons in the heart history and in the elimination webhook.

### Fair play and combat

| Messages | Placeholders |
|----------|--------------|
| `no-transfer-victim` | `<player>`: the killer |
| `no-transfer-cooldown`, `no-transfer-victim-in-grace`, `no-transfer-killer-in-grace` | `<player>`: the victim, `<time>`: how long the reason lasts |
| `no-transfer-same-ip`, `no-transfer-new-victim` | `<player>` |
| `combat-tagged`, `combat-tagged-safe` | `<player>`: the other player or mob, `<time>`: how long the fight lasts |
| `combat-log-opponent` | `<player>`: who left |

`combat-tagged-safe` is used instead of `combat-tagged` when `combat-tag.combat-log` is off.

### Heart items, elimination and revives

| Messages | Placeholders |
|----------|--------------|
| `heart-item-name`, `heart-item-lore`, `revive-item-name`, `revive-item-lore` | none (`<newline>` splits the lore) |
| `withdraw-done` | `<amount>`, `<hearts>`: hearts left |
| `withdraw-too-many` | `<available>`, `<minimum>` |
| `withdraw-cancelled`, `heart-item-off`, `heart-item-eliminated`, `revive-item-off`, `revive-item-eliminated` | none |
| `heart-item-used` | `<hearts>` |
| `heart-item-at-maximum` | `<maximum>` |
| `eliminated-kick`, `eliminated-login`, `eliminated-spectator` | none |
| `eliminated-kick-timed`, `eliminated-login-timed`, `eliminated-spectator-timed` | `<time>`: how long is left |
| `revived` | `<hearts>` |
| `revive-done` | `<player>`, `<hearts>` |
| `revive-not-eliminated`, `revive-cancelled`, `revive-item-missing` | `<player>` |
| `eliminate-done`, `eliminate-already` | `<player>` |
| `eliminate-off` | none |
| `giveitem-done` | `<player>`, `<count>`, `<item>`: the item's name |

The `-timed` forms are used when `elimination.duration` is not permanent.

### Lists and menus

| Messages | Placeholders |
|----------|--------------|
| `top-header` | `<page>`, `<pages>` |
| `top-entry` | `<rank>`, `<player>`, `<hearts>` |
| `top-empty` | none |
| `history-header`, `history-empty` | `<player>` |
| `history-entry` | `<time>`: how long ago, `<change>`: `+1` or `-1`, `<hearts>`: afterwards, `<reason>`: a `cause-*` line, `<world>` (`-` for none) |
| `revive-menu-title`, `admin-menu-title` (several pages), `revive-menu-title-one-page`, `admin-menu-title-one-page` (one page, 1.0.1 or later) | `<page>`, `<pages>`, `<count>`: eliminated players |
| `revive-menu-empty`, `admin-menu-empty` and their `-lore` (1.0.1 or later) | none |
| `revive-menu-entry` | `<player>` |
| `revive-menu-entry-lore`, `admin-menu-entry-lore-view-only` (staff without `xlifesteal.revive`, 1.0.1 or later) | `<player>`, `<time>`: how long ago they were eliminated |
| `menu-previous`, `menu-next`, `menu-close` | none |

### Displays

| Messages | Placeholders |
|----------|--------------|
| `actionbar-hearts` | `<hearts>`, `<maximum>` |
| `bossbar-combat` | `<player>`, `<time>` |
| `bossbar-grace` | `<time>` |
| `display-changed` | `<kind>` (`display-action-bar` or `display-boss-bar`), `<state>` (`state-on` or `state-off`) |

### The PCX service

| Messages | Placeholders |
|----------|--------------|
| `update-available` | `<latest>`, `<version>`, `<url>` |
| `service-announcement`, `service-announcement-critical` | `<text>`, `<url>` |
| `service-incompatible` | `<version>`, `<minecraft>`, `<required>`, `<url>` |
| `service-unsafe` | `<version>`, `<reason>`, `<fixed>`, `<url>` |
| `service-unsafe-unfixed` | `<version>`, `<reason>`, `<url>` |
| `service-unreachable` | `<error>` |
| `changelog-header` | `<version>` |
| `changelog-release` | `<version>`, `<date>` |
| `changelog-note` | `<note>` |
| `language-downloading` | `<code>` |
| `language-saved`, `language-saved-current` | `<file>`, `<code>` |
| `language-backup` | `<backup>` |
| `language-unchanged` | `<file>` |
| `language-failed` | `<code>`, `<error>` |
| `report-summary` | `<plugin>`, `<version>`, `<platform>`, `<minecraft>`, `<java>` |
| `report-error` | `<error>`: its first line, `<lines>` |
| `report-config` | `<lines>` |
| `report-notes` | `<notes>` |
| `report-file` | `<file>` |
| `report-sent` | `<url>` |
| `report-rate-limited` | `<seconds>` |
| `report-failed` | `<error>` |

### Units

`unit-day`, `unit-hour`, `unit-minute` and `unit-second` are written after numbers in every time
(`1d 2h 3m 4s`); `duration-permanent` is the word for an elimination that never ends. `state-on` and
`state-off` are the words for a switch.

## Proxy messages

The Velocity and BungeeCord plugins keep their messages in the proxy's `config.yml`, under
`messages`, also in MiniMessage format. Reload with `/vls reload`.

| Message | Placeholders |
|---------|--------------|
| `eliminated-refused`, `eliminated-redirected` | `<server>` |
| `eliminated-refused-timed`, `eliminated-redirected-timed` | `<server>`, `<time>`: how long the elimination lasts |
| `unavailable` | none (shown with `fail-closed` while the data cannot be read) |
| `hearts-online` | `<player>`, `<hearts>`, `<server>` |
| `hearts-offline` | `<player>`, `<hearts>`, `<time>`: since they last joined |
| `hearts-never-joined` | `<player>`, `<hearts>` |
| `info` | `<storage>`, `<state>`, `<players>` |
| `help-header` | `<version>` |
| `usage` | `<usage>` |
| `player-not-found` | `<player>` |
| `storage-error`, `info-error`, `reload-failed` | `<error>` |
| `reload-problem` | `<problem>` |
| `help-info`, `help-reload`, `help-hearts`, `no-storage`, `reload-done`, `reload-storage-changed` | none |
