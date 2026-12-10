---
title: Messages and languages
description: How to edit HardcoreBan's messages, the placeholders each one takes, and the bundled languages.
order: 50
---

Everything players and staff read comes from the messages file, including the help texts, the
menu, the names of death causes and the duration units. Console log lines stay in English.

## The language setting

```yaml title="config.yml"
language: "en"
```

| Code | Language | File |
|------|----------|------|
| `en` | English | `messages.yml` |
| `de` | German (machine translation) | `messages_de.yml` |
| `es` | Spanish (machine translation) | `messages_es.yml` |
| `fr` | French (machine translation) | `messages_fr.yml` |
| `it` | Italian (machine translation) | `messages_it.yml` |
| `pl` | Polish (machine translation) | `messages_pl.yml` |

The file for the chosen language is written to `plugins/HardcoreBan/` the first time it is used.

Other languages can be downloaded with `/hcb language download <code>` (HardcoreBan 2.1.0 or
later), for example `/hcb language download pt_br`. The file is saved as `messages_<code>.yml`;
set `language: "pt_br"` and run `/hcb reload` to use it. See
[Updates and reports](./features/updates-and-reports.md#hcb-language-download).

Corrections to the translations are welcome on
[GitHub](https://github.com/pcxgg/hardcoreban/issues).

## Editing messages

1. Open the language's file in `plugins/HardcoreBan/`.
2. Change the text. Messages use [MiniMessage](https://docs.advntr.dev/minimessage/format):
   `<red>`, `<bold>`, `<gradient:gold:red>`, `<newline>` and so on.
3. Run `/hcb reload`.

- **Placeholders** are tags such as `<time>` and `<player>`. Their values are inserted as plain
  text, so a player name can never inject formatting. The older `{time}` form is understood too.
- **You only need the messages you change.** A key missing from your file falls back to the
  bundled text of your language, then to English. You can delete everything you leave as it is.
- **A file that is not valid YAML** is reported at reload and the bundled messages are used until
  it is fixed; the rest of the plugin is unaffected.
- **Your own language:** besides the six codes above, HardcoreBan reads any
  `messages_<code>.yml` in its folder, downloaded or written by you (2.1.0 or later), with English
  for every key it does not have. A code with no file falls back to English and is reported. On
  earlier versions, translate one of the six files instead (for example set `language: "en"` and
  translate `messages.yml`).

Duration units and other plain words are plain text: no colours there.

## Placeholders per message

### Players

| Key | Shown when | Placeholders |
|-----|------------|--------------|
| `death-ban` | A death in a hardcore world bans | `<time>`: ban length |
| `kick-message` | Kick screen after a death ban | `<time>`: time left, `<reason>`, `<by>`, `<source>` |
| `join-banned` | Login refused while banned | `<time>`: time left, `<reason>`, `<by>`, `<source>` |
| `spectator-death` | A death starts spectator time | `<time>`: its length |
| `spectator-join` | A player joins (or is moved into spectator) during spectator time | `<time>`: time left, `<reason>`, `<by>`, `<source>` |
| `gamemode-reset` | A player is back after their ban | `<gamemode>`: the game mode they got back |
| `life-lost` | A death cost a life and lives remain | `<lives>`: lives left, `<max>` |
| `last-life` | As `life-lost`, with one life left | `<lives>`, `<max>` |
| `grace-death` | A death in the grace period | `<time>`: grace time left |
| `killer-reward` | A killer gained a life | `<player>`: the victim, `<lives>`, `<max>` |
| `combat-tagged` | A player enters combat | `<time>`: how long the tag lasts |
| `actionbar-lives` | Action bar lives counter | `<lives>`, `<max>` |
| `actionbar-last-life` | The same with one life left | `<lives>`, `<max>` |
| `bossbar-spectator` | Spectator countdown | `<time>`: time left |
| `bossbar-combat` | Combat countdown (`In combat: <time> left` by default from 2.1.1; `In combat: <time>` before) | `<time>`: time left |
| `bossbar-grace` | Grace-period countdown | `<time>`: time left |
| `lives-prefix` | In front of each name in the player list; the name follows it | `<lives>`, `<max>` |
| `lives-prefix-spectator` | The same while the player is a spectator | `<lives>`, `<max>` |
| `admin-ban-kick` | Kick screen for `/hcb ban` | `<time>`, `<reason>`, `<by>`, `<source>` |
| `database-unavailable` | Login refused because the ban list cannot be read and `fail-closed` is on | none |

### Commands

| Key | Placeholders |
|-----|--------------|
| `no-permission`, `players-only`, `list-empty`, `reload-done`, `reload-storage-changed`, `lives-disabled`, `not-loaded`, `revive-self`, `revive-need-item` | none |
| `unknown-subcommand` | `<label>`: the command as typed |
| `usage` | `<usage>`: the correct syntax |
| `help-header` | `<version>` |
| `help-entry` | `<usage>`, `<description>` |
| `help-ban`, `help-unban`, `help-check`, `help-list`, `help-history`, `help-lives`, `help-revive`, `help-reviveitem`, `help-gui`, `help-stats`, `help-top`, `help-display`, `help-reload`, `help-info`, `help-changelog`, `help-language`, `help-report` | none (the `<description>` of each subcommand) |
| `player-not-found`, `player-offline`, `ban-cancelled`, `unbanned`, `not-banned`, `check-not-banned`, `history-header`, `history-empty`, `revived`, `revive-cancelled`, `revive-admin-ban` | `<player>` |
| `invalid-duration` | `<error>`: what is wrong |
| `invalid-page` | `<page>` |
| `invalid-number` | `<amount>` |
| `storage-error`, `reload-failed` | `<error>` |
| `reload-problem` | `<problem>` |
| `banned` | `<player>`, `<time>` |
| `check-banned` | `<player>`, `<time>`: time left, `<source>`, `<by>`, `<reason>` |
| `check-banned-auto` | `<player>`, `<time>`, `<source>` (a death or combat-log ban; 2.1.1 or later) |
| `list-header` | `<count>`, `<page>`, `<pages>` |
| `list-entry` | `<player>`, `<time>`: time left, `<source>` |
| `history-entry` | `<date>`, `<source>`, `<duration>`, `<status>` |
| `history-death` | `<cause>`, `<world>`, `<x>`, `<y>`, `<z>` (block coordinates) |
| `history-status-active` | `<time>`: time left |
| `history-status-expired`, `history-status-replaced` | none |
| `history-status-pardoned`, `history-status-revived`, `history-status-removed` | `<by>`, `<reason>` (the two below, or empty) |
| `history-lifted-by` | `<player>` |
| `history-lift-reason` | `<reason>` |
| `revived-by` | `<by>`: who revived them |
| `revive-need-xp` | `<levels>` |
| `revive-item-lore` | none; `<newline>` starts a new line |
| `revive-item-hint` | none |
| `revive-item-given` | `<player>`, `<amount>` |
| `display-changed` | `<display>`, `<state>` |
| `display-name-actionbar`, `display-name-bossbar` | none (the `<display>` above) |
| `lives-show` | `<player>`, `<lives>`, `<max>`, `<level>`: ban level |
| `lives-changed` | `<player>`, `<lives>`, `<max>` |

`<source>` is one of the `source-*` words (see below). Where a reason or the issuer is missing,
`<reason>` and `<by>` are `reason-none` (`none given`) and `by-unknown` (`unknown`) from 2.1.1, and
`-` before. Webhooks and command hooks still get `-`.

| Key | Placeholders |
|-----|--------------|
| `reason-none`, `by-unknown` | none (stand in for a missing reason or issuer) |

### Ban menu

Menu titles take colours but no hover or click events. Lore lines are separated by `<newline>`.
New in 2.1.1: `gui-ban-lore-auto`, `gui-ban-details-auto`, `gui-reason-more`, `gui-empty-lore`,
`gui-history-lore`, `gui-extend-lore`, `gui-shorten-lore`, `gui-shorten-ends`,
`gui-shorten-ends-lore`, `gui-permanent` and `gui-permanent-lore`.

| Key | Placeholders |
|-----|--------------|
| `gui-title` | `<count>`, `<page>`, `<pages>` |
| `gui-ban-title` | `<player>` |
| `gui-ban-name`, `gui-ban-lore`, `gui-ban-details` | `<player>`, `<time>`: time left (in the menu: whole minutes, rounded up), `<duration>`: ban length, `<source>`, `<by>`, `<reason>` |
| `gui-ban-lore-auto`, `gui-ban-details-auto` | `<player>`, `<time>`, `<duration>`, `<source>` (death and combat-log bans) |
| `gui-reason-more` | `<reason>`: one more line of a long reason |
| `gui-empty`, `gui-empty-lore`, `gui-previous`, `gui-next`, `gui-close`, `gui-back`, `gui-pardon`, `gui-pardon-lore`, `gui-history`, `gui-history-lore`, `gui-permanent`, `gui-permanent-lore`, `gui-shorten-ends-lore` | none |
| `gui-extend`, `gui-shorten`, `gui-shorten-ends`, `gui-extend-lore`, `gui-shorten-lore` | `<step>`: how much one click changes, `<after>`: when the ban would then end |
| `gui-ban-changed` | `<player>` |
| `gui-expiry-changed` | `<player>`, `<time>`: time left now |

### Statistics and info

| Key | Placeholders |
|-----|--------------|
| `status-alive`, `status-banned`, `status-spectator` | none; also used by `%hardcoreban_status%` |
| `unit-day`, `unit-hour`, `unit-minute`, `unit-second` | none; the suffix after a number of days, hours, minutes, seconds (plain text) |
| `duration-permanent` | none; the word for a permanent ban |
| `stats-none`, `stats-header` | `<player>` |
| `stats-status` | `<status>` |
| `stats-status-time` | `<status>`: banned or spectator, `<time>`: time left |
| `stats-lives` | `<lives>`, `<max>` |
| `stats-counts` | `<deaths>`, `<bans>`, `<level>` |
| `stats-survival` | `<current>`: the life in progress, `<longest>`: the longest life |
| `stats-last-death` | `<cause>`, `<ago>`: how long ago |
| `stats-lives-header` | none |
| `stats-life-entry` | `<date>`, `<survived>`: how long that life lasted, `<cause>` |
| `top-name-deaths`, `top-name-survival`, `top-name-bans` | none; the `<category>` below |
| `top-header` | `<category>`, `<page>`, `<pages>` |
| `top-entry` | `<rank>`, `<player>`, `<value>` |
| `top-empty` | `<category>` |
| `info-header` | `<version>`, `<platform>` |
| `info-storage` | `<storage>`, `<state>` |
| `info-state-disconnected`, `info-state-loading`, `info-state-connected`, `info-state-failing` | none; the `<state>` above |
| `info-bans` | `<bans>`, `<pending>`, `<players>` |
| `info-bedrock` | `<prefix>`: Floodgate's name prefix |
| `info-clock` | `<offset>`: difference between this server's clock and the database's |
| `info-error` | `<error>` |
| `state-on`, `state-off` | none; the `<state>` in `display-changed` |

### Sources and causes

| Key | Used as |
|-----|---------|
| `source-death`, `source-combat-log`, `source-admin`, `source-legacy`, `source-other` | What started a ban (`<source>`) |
| `source-spectator` | A ban served as a spectator; `<source>`: one of the words above |
| `cause-<damage cause>` | Causes of death (`<cause>`), by Minecraft damage cause: `cause-fall`, `cause-lava`, `cause-entity-attack` and so on, plus `cause-combat-log` and `cause-unknown` |

A damage cause with no `cause-*` message is shown by its own name in lower case (`NEW_CAUSE` as
"new cause"). The bundled file lists: `kill`, `world-border`, `contact`, `entity-attack`,
`entity-sweep-attack`, `projectile`, `suffocation`, `fall`, `fire`, `fire-tick`, `melting`,
`lava`, `drowning`, `block-explosion`, `entity-explosion`, `void`, `lightning`, `suicide`,
`starvation`, `poison`, `magic`, `wither`, `falling-block`, `thorns`, `dragon-breath`,
`fly-into-wall`, `hot-floor`, `campfire`, `cramming`, `dryout`, `freeze`, `sonic-boom`, `custom`,
`unknown` and `combat-log`.

:::note
The `{cause}` and `{source}` values passed to [webhooks and command hooks](./integrations.md)
follow the `language` setting. A script that matches on them should be written for the language
you use.
:::

### Updates and reports

The messages of the [PCX service](./features/updates-and-reports.md), in HardcoreBan 2.1.0 or
later. The join notices go to players with `hardcoreban.notify`.

| Key | Placeholders |
|-----|--------------|
| `update-available` | `<latest>`: the newer release, `<version>`: the running one, `<url>`: where to download it |
| `service-announcement`, `service-announcement-critical` | `<text>`: the announcement (in English), `<url>`: where to read more |
| `service-incompatible` | `<version>`, `<minecraft>`: the server's Minecraft version, `<required>`: the first release that supports it, `<url>` |
| `service-unsafe` | `<version>`, `<reason>`, `<fixed>`: the release with the fix, `<url>`: the documentation |
| `service-unsafe-unfixed` | `<version>`, `<reason>`, `<url>` |
| `service-unreachable` | `<error>`: why |
| `service-off` | `<setting>`: the switch to turn on in config.yml (`service.enabled`, `service.changelog`, `service.languages` or `service.reports`) |
| `changelog-header` | `<version>`: the running one |
| `changelog-release` | `<version>`, `<date>` |
| `changelog-note` | `<note>`: one line of the release notes |
| `changelog-empty`, `language-english`, `report-header`, `report-confirm`, `report-nothing-pending`, `report-sending` | none |
| `language-downloading` | `<code>` |
| `language-saved` | `<file>`, `<code>` |
| `language-saved-current`, `language-unchanged` | `<file>` |
| `language-backup` | `<backup>`: where the edited copy was kept |
| `language-failed` | `<code>`, `<error>` |
| `report-summary` | `<plugin>`, `<version>`, `<platform>`, `<minecraft>`, `<java>` |
| `report-error` | `<error>`: the first line of the last error, `<lines>` |
| `report-config` | `<lines>`: how many lines of `config.yml` go with it |
| `report-notes` | `<notes>` |
| `report-file` | `<file>`: where the full text is |
| `report-sent` | `<url>`: the report's private link |
| `report-rate-limited` | `<seconds>`: how long to wait |
| `report-failed` | `<error>` |

## Velocity messages

The proxy plugin's few messages are in its own `config.yml`, under `messages`. See
[Velocity](./features/velocity.md#configuration).
