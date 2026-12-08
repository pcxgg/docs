---
title: Messages and languages
description: Edit xInventories' messages, the placeholders each message can use, the language setting and translations.
order: 60
---

Every message players see in chat comes from `plugins/xInventories/messages.yml` (English) or a
translation next to it. Menu titles, menu item names and lore, and some command output written
directly in the code (for example `/xinv whoami`, `/xinv lock`, `/xinv debug` and `/xinv sync`)
are English in every language.

## Editing messages

1. Open `messages.yml` and change the text of a key under `messages:`.
2. Run `/xinv reload`.

Messages use [MiniMessage](https://docs.advntr.dev/minimessage/format.html) for colour and style:
`<red>`, `<gold><bold>`, `<gradient:#5e4fa2:#9e7bb5>`, `<click:run_command:/xinv whoami>` and so
on. On Spigot, chat has no click or hover actions, so those tags show their text only.

```yaml title="messages.yml"
prefix: "<gradient:#5e4fa2:#9e7bb5><bold>xInventories</bold></gradient> <dark_gray>»</dark_gray> "

messages:
  inventory-switched: "<gray>Inventory switched: <aqua>{from_group}</aqua> → <green>{to_group}</green>"
  no-permission: "<red>You don't have permission to do this."
```

- `prefix` is put in front of most messages; set it to `""` for none. List lines (headers and
  entries) are sent without it.
- A key you delete or leave out falls back to the built-in English text.
- Placeholder values (player names, group names, reasons typed by staff, item names) are inserted
  as plain text: tags in them are never formatted, so they cannot add colours or click actions.
- A file with a YAML error is never read as empty: at startup the last copy that loaded
  (`messages.last-good.yml`) or the bundled messages are used, and on `/xinv reload` the reload is
  cancelled. Fix the file and reload.

The bundled files are written to the plugin folder when missing and never over an edited copy.
Delete one to get the version of a newer release.

## The language setting

| Key (config.yml) | Default | What it does |
|------------------|---------|--------------|
| `language` | `en` | Language of player messages: `en` (messages.yml) or the code of a `messages_<code>.yml` in the plugin folder. Without such a file, English is used with a warning. |
| `per-player-language` | `false` | Show each player messages in their own client's language when there is a file for it: `messages_de_de.yml`, then `messages_de.yml`. Others get `language`. |

A key a translation lacks is taken from the default language, then from messages.yml. Console
messages stay in English. Admin notices go to each admin in their own language.

### Languages that ship with xInventories

| Code | Language | File |
|------|----------|------|
| `en` | English | `messages.yml` |
| `de` | German (machine translation) | `messages_de.yml` |
| `es` | Spanish (machine translation) | `messages_es.yml` |
| `fr` | French (machine translation) | `messages_fr.yml` |

### Downloading a translation

`/xinv language download <code>` fetches a translation from the PCX service, checks its checksum
and saves it as `messages_<code>.yml` in the plugin folder, the code in lower case with an
underscore (`pt-BR` gives `messages_pt_br.yml`); a copy you edited is backed up first. Then set
`language` to that code (or turn on `per-player-language`) and run `/xinv reload`. Keys the
downloaded file lacks fall back to messages.yml. Needs `xinventories.language` and
`service.languages`. See [Updates and reports](./features/updates-and-reports.md#xinv-language-download).

### Adding a language

1. Copy `messages.yml` to `messages_<code>.yml`, for example `messages_pt_br.yml` or
   `messages_nl.yml`. Codes are two or three letters, optionally followed by `_` and a region.
   Write the code in lower case with an underscore (`messages_pt_br.yml`). A hyphen or capitals
   are read as the same language (`messages_pt-BR.yml` is `pt_br`), but keep one file per
   language: when two files name the same language, `messages_<code>.yml` in that standard form is
   read; when neither has that form, the first by name is (`messages_pt-BR.yml` before
   `messages_pt-br.yml`). The console names the file it ignores, and
   downloading that language with `/xinv language download <code>` removes it.
2. Translate the values. Keep the keys and the `{placeholders}` as they are. Keys you do not
   translate fall back to English.
3. Set `language: pt_br` in config.yml, or turn on `per-player-language`, and run `/xinv reload`.

A translation that cannot be read keeps the copy in force, or falls back to English, and is
reported in the console.

## Placeholders per message

Each message can use the placeholders listed for it, written `{name}`. A message marked "not shown
by this version" is in the file but not sent by any command or event.

### General

| Key | Placeholders |
|-----|--------------|
| `no-permission` | none |
| `player-not-found` | `{player}` |
| `player-not-online` | `{player}` |
| `invalid-syntax` | `{usage}` |
| `console-only` | not shown by this version |
| `player-only` | none |
| `world-not-found` | `{world}` |
| `reloaded` | none |
| `reload-failed` | none |
| `unknown-command` | `{command}` |
| `command-error` | none |

### Help

| Key | Placeholders |
|-----|--------------|
| `help-header` | not shown by this version |
| `help-entry` | not shown by this version |
| `help-footer` | not shown by this version |

### Inventory operations

| Key | Placeholders |
|-----|--------------|
| `inventory-saved` | `{player}` |
| `inventory-saved-self` | none |
| `inventory-loaded` | `{player}` |
| `inventory-loaded-self` | not shown by this version |
| `inventory-save-failed` | `{player}` |
| `inventory-load-failed` | `{player}` |
| `inventory-locked-elsewhere` | none |
| `reset-wrong-group` | `{current}`, `{group}` |
| `inventory-unreadable` | `{group}` |
| `inventory-items-unreadable` | `{count}`, `{group}` |
| `inventory-cleared` | not shown by this version |
| `inventory-switched` | `{from_group}`, `{to_group}` |
| `inventory-switch-same` | not shown by this version |
| `location-unsafe` | `{group}` |
| `return-success` | `{group}` |
| `return-no-location` | `{group}` |
| `return-unsafe` | `{group}` |
| `return-same-group` | `{group}` |
| `return-no-previous` | none |
| `return-failed` | `{group}` |
| `self-service-disabled` | none |
| `self-view-usage` | none |
| `self-view-groups` | `{groups}` |
| `self-view-current` | `{group}` |
| `self-view-creative` | none |
| `self-view-title` | `{group}` |
| `self-view-empty` | `{group}` |
| `self-view-unreadable` | `{group}` |
| `self-death-restored` | `{count}` |
| `self-death-paid` | `{cost}` |
| `self-death-none` | none |
| `self-death-too-old` | none |
| `self-death-other-group` | `{group}` |
| `self-death-cooldown` | `{seconds}` |
| `self-death-no-space` | `{count}` |
| `self-death-no-economy` | none |
| `self-death-cannot-pay` | `{cost}` |
| `self-death-nothing-left` | none |

### Group management

| Key | Placeholders |
|-----|--------------|
| `group-created` | `{group}` |
| `group-deleted` | `{group}` |
| `group-not-found` | `{group}` |
| `group-already-exists` | `{group}` |
| `group-cannot-delete-default` | none |
| `group-list-header` | none |
| `group-list-entry` | `{count}`, `{group}` |
| `group-list-empty` | none |
| `group-info-header` | `{group}` |
| `group-info-worlds` | `{worlds}` |
| `group-info-patterns` | `{patterns}` |
| `group-info-priority` | `{priority}` |
| `group-info-parent` | `{parent}` |
| `group-modified` | not shown by this version |

### World management

| Key | Placeholders |
|-----|--------------|
| `world-assigned` | `{group}`, `{world}` |
| `world-unassigned` | `{group}`, `{world}` |
| `world-not-assigned` | not shown by this version |
| `world-already-assigned` | not shown by this version |
| `world-list-header` | none |
| `world-list-entry` | `{group}`, `{world}` |
| `world-list-pattern` | `{group}`, `{world}` |
| `world-list-default` | `{group}`, `{world}` |

### Pattern management

| Key | Placeholders |
|-----|--------------|
| `pattern-added` | `{group}`, `{pattern}` |
| `pattern-removed` | `{group}`, `{pattern}` |
| `pattern-not-found` | `{group}`, `{pattern}` |
| `pattern-invalid` | `{pattern}` |
| `pattern-already-exists` | `{group}`, `{pattern}` |
| `pattern-list-header` | `{group}` |
| `pattern-list-entry` | `{pattern}` |
| `pattern-list-empty` | none |

### Cache management

| Key | Placeholders |
|-----|--------------|
| `cache-cleared` | `{count}` |
| `cache-player-cleared` | `{player}` |
| `cache-stats-header` | none |
| `cache-stats-size` | `{max}`, `{size}` |
| `cache-stats-hits` | `{hits}`, `{rate}` |
| `cache-stats-misses` | `{misses}` |
| `cache-stats-evictions` | `{evictions}` |

### Backup management

| Key | Placeholders |
|-----|--------------|
| `backup-created` | `{name}` |
| `backup-create-failed` | none |
| `backup-restored` | `{name}` |
| `backup-restore-failed` | none |
| `backup-deleted` | `{name}` |
| `backup-not-found` | `{name}` |
| `backup-list-header` | none |
| `backup-list-entry` | `{name}`, `{size}`, `{time}` |
| `backup-list-empty` | none |
| `backup-in-progress` | none |
| `backup-restore-confirm` | `{name}` |

### Conversion

| Key | Placeholders |
|-----|--------------|
| `convert-started` | `{source}` |
| `convert-complete` | `{count}` |
| `convert-failed` | none |
| `convert-not-found` | not shown by this version |
| `convert-in-progress` | none |

### Menus

| Key | Placeholders |
|-----|--------------|
| `gui-title-main` | not shown by this version |
| `gui-title-groups` | not shown by this version |
| `gui-title-group-editor` | not shown by this version |
| `gui-title-worlds` | not shown by this version |
| `gui-title-patterns` | not shown by this version |
| `gui-title-player-select` | not shown by this version |
| `gui-title-player-view` | not shown by this version |
| `gui-title-player-edit` | not shown by this version |
| `gui-title-cache` | not shown by this version |
| `gui-title-backups` | not shown by this version |
| `gui-title-confirm` | not shown by this version |
| `gui-item-back` | not shown by this version |
| `gui-item-close` | not shown by this version |
| `gui-item-next-page` | not shown by this version |
| `gui-item-prev-page` | not shown by this version |
| `gui-item-confirm` | not shown by this version |
| `gui-item-cancel` | not shown by this version |
| `gui-item-refresh` | not shown by this version |

### Errors and admin notices

| Key | Placeholders |
|-----|--------------|
| `error-generic` | not shown by this version |
| `error-storage` | not shown by this version |
| `error-storage-connect` | not shown by this version |
| `error-migration` | not shown by this version |
| `error-serialization` | not shown by this version |
| `error-deserialization` | not shown by this version |
| `admin-error` | `{message}` |
| `admin-warning` | `{message}` |

### Inventory history

| Key | Placeholders |
|-----|--------------|
| `versioning-disabled` | none |
| `manual-snapshots-disabled` | none |
| `player-must-be-online` | `{player}` |
| `no-versions-found` | `{group}`, `{player}` |
| `version-history-header` | `{count}`, `{player}` |
| `version-history-entry` | `{full_id}`, `{group}`, `{id}`, `{index}`, `{items}`, `{relative_time}`, `{time}`, `{trigger}` |
| `version-history-footer` | `{restore_usage}` |
| `version-not-found` | `{version}` |
| `version-restored` | `{player}`, `{version}` |
| `version-restore-failed` | `{error}`, `{player}` |
| `your-inventory-restored` | none |
| `snapshot-created` | `{group}`, `{player}`, `{version}` |
| `snapshot-failed` | `{player}` |

### Death recovery

| Key | Placeholders |
|-----|--------------|
| `death-recovery-disabled` | none |
| `no-deaths-found` | `{player}` |
| `death-history-header` | `{count}`, `{player}` |
| `death-history-entry` | `{cause}`, `{full_id}`, `{id}`, `{index}`, `{items}`, `{location}`, `{relative_time}`, `{time}` |
| `death-history-footer` | `{restore_usage}`, `{view_usage}` |
| `death-record-not-found` | `{death_id}` |
| `death-record-detail-header` | `{player}` |
| `death-record-detail-id` | `{id}` |
| `death-record-detail-time` | `{relative_time}`, `{time}` |
| `death-record-detail-location` | `{location}` |
| `death-record-detail-cause` | `{cause}` |
| `death-record-detail-items` | `{items}` |
| `death-inventory-restored` | `{death_id}`, `{player}` |
| `death-restore-failed` | `{error}`, `{player}` |
| `your-death-inventory-restored` | none |

### Merging

| Key | Placeholders |
|-----|--------------|
| `merge-no-pending` | none |
| `merge-unresolved-conflicts` | `{count}` |
| `merge-confirmed` | `{player}`, `{source}`, `{target}` |
| `merge-overflow-warning` | `{count}` |
| `merge-failed` | `{error}` |
| `merge-cancelled` | none |
| `merge-same-group` | none |
| `merge-preview-header` | `{player}`, `{source}`, `{strategy}`, `{target}` |
| `merge-conflicts-found` | `{count}` |
| `merge-overflow-preview` | `{count}` |
| `merge-use-gui` | none |
| `merge-confirm-prompt` | none |

### JSON export and import

| Key | Placeholders |
|-----|--------------|
| `export-list-header` | none |
| `export-list-empty` | none |
| `export-list-entry` | `{name}`, `{size}`, `{time}` |
| `export-in-progress` | `{target}` |
| `export-success` | `{count}`, `{file}` |
| `export-player-success` | `{file}`, `{group}`, `{player}` |
| `export-failed` | `{error}` |
| `export-group-required` | none |
| `import-validating` | `{file}` |
| `import-validation-success` | none |
| `import-validation-failed` | none |
| `import-in-progress` | `{file}` |
| `import-success` | `{failed}`, `{imported}`, `{skipped}` |
| `import-failed` | `{error}` |
| `import-player-in-progress` | `{file}`, `{player}` |
| `import-player-success` | `{group}`, `{player}` |
| `import-player-skipped` | `{player}` |

### Templates

| Key | Placeholders |
|-----|--------------|
| `template-list-header` | none |
| `template-list-empty` | none |
| `template-list-entry` | `{created}`, `{creator}`, `{display}`, `{name}` |
| `template-not-found` | `{name}` |
| `template-already-exists` | `{name}` |
| `template-created` | `{name}`, `{player}` |
| `template-create-failed` | `{error}` |
| `template-applied` | `{name}`, `{player}` |
| `template-applied-target` | `{name}` |
| `template-apply-failed` | `{name}` |
| `template-deleted` | `{name}` |
| `template-delete-failed` | `{name}` |
| `template-view-header` | `{name}` |
| `template-view-display` | `{value}` |
| `template-view-description` | `{value}` |
| `template-view-creator` | `{value}` |
| `template-view-created` | `{value}` |
| `template-view-items` | `{count}` |
| `template-view-level` | `{level}` |
| `template-view-effects` | `{count}` |
| `template-view-gui-hint` | none |
| `templates-reloaded` | `{count}` |
| `no-template-for-group` | `{group}` |
| `reset-not-allowed` | `{group}` |
| `inventory-reset` | `{group}`, `{template}` |
| `reset-failed` | none |

### Item restrictions

| Key | Placeholders |
|-----|--------------|
| `restriction-list-header` | `{group}` |
| `restriction-list-mode` | `{mode}` |
| `restriction-list-action` | `{action}` |
| `restriction-list-empty` | none |
| `restriction-list-patterns-header` | none |
| `restriction-list-pattern-entry` | `{pattern}`, `{status}` |
| `restriction-list-strip-header` | none |
| `restriction-added` | `{group}`, `{mode}`, `{pattern}` |
| `restriction-pattern-removed` | `{group}`, `{pattern}` |
| `restriction-not-found` | `{pattern}` |
| `restriction-mode-set` | `{group}`, `{mode}` |
| `restriction-mode-none` | none |
| `invalid-pattern` | `{error}`, `{pattern}` |
| `invalid-mode` | `{mode}` |
| `hold-item-to-test` | none |
| `item-is-restricted` | `{group}`, `{item}`, `{pattern}` |
| `item-not-restricted` | `{group}`, `{item}` |
| `strip-pattern-added` | `{group}`, `{pattern}` |
| `strip-pattern-removed` | `{group}`, `{pattern}` |
| `restriction-blocked` | `{items}` |
| `restriction-removed` | `{items}` |
| `player-required` | none |

### Economy

| Key | Placeholders |
|-----|--------------|
| `economy-disabled` | none |
| `economy-balance` | not shown by this version |
| `economy-balance-set` | not shown by this version |
| `economy-transfer-success` | not shown by this version |
| `economy-transfer-failed` | not shown by this version |
| `economy-insufficient-funds` | not shown by this version |

### Data expiration

Replies of `/xinv expiration`. See
[Staff tools](./features/staff-tools.md#data-expiration).

| Key | Placeholders |
|-----|--------------|
| `expiration-status-header` | none |
| `expiration-status-enabled` | `{enabled}` |
| `expiration-status-days` | `{days}` |
| `expiration-status-permission` | `{permission}` |
| `expiration-status-backup` | `{backup}` |
| `expiration-status-schedule` | `{schedule}` |
| `expiration-status-excluded` | `{count}` |
| `expiration-status-next-run` | `{time}` |
| `expiration-preview-scanning` | none |
| `expiration-preview-none` | none |
| `expiration-preview-header` | `{count}`, `{days}` |
| `expiration-preview-entry` | `{days}`, `{groups}`, `{name}`, `{uuid}` |
| `expiration-preview-more` | `{count}` |
| `expiration-preview-summary` | `{entries}`, `{players}` |
| `expiration-run-confirm` | `{entries}`, `{players}` |
| `expiration-run-start` | none |
| `expiration-run-dryrun-start` | none |
| `expiration-run-complete` | `{duration}`, `{entries}`, `{players}` |
| `expiration-run-dryrun-complete` | `{duration}`, `{entries}`, `{players}` |
| `expiration-run-backup` | `{name}` |
| `expiration-run-errors` | `{count}` |
| `expiration-run-error-entry` | `{error}` |
| `expiration-excluded` | `{player}` |
| `expiration-already-excluded` | `{player}` |
| `expiration-unexcluded` | `{player}` |
| `expiration-not-excluded` | `{player}` |
| `expiration-excluded-none` | none |
| `expiration-excluded-header` | `{count}` |
| `expiration-excluded-entry` | `{name}`, `{uuid}` |

### Temporary groups

Replies of `/xinv tempgroup`, and what the player in a temporary group is told. See
[Staff tools](./features/staff-tools.md#temporary-groups).

| Key | Placeholders |
|-----|--------------|
| `tempgroup-assigned` | `{duration}`, `{group}` |
| `tempgroup-extended` | `{duration}`, `{group}` |
| `tempgroup-removed` | `{group}` |
| `tempgroup-active` | `{group}`, `{remaining}` |
| `tempgroup-invalid-duration` | `{input}` |
| `tempgroup-assign-success` | `{duration}`, `{group}`, `{player}` |
| `tempgroup-assign-failed` | `{error}` |
| `tempgroup-not-assigned` | `{player}` |
| `tempgroup-remove-success` | `{group}`, `{player}` |
| `tempgroup-remove-failed` | `{player}` |
| `tempgroup-list-empty` | none |
| `tempgroup-list-header` | `{count}` |
| `tempgroup-list-entry` | `{group}`, `{player}`, `{remaining}` |
| `tempgroup-extend-success` | `{extension}`, `{player}`, `{remaining}` |
| `tempgroup-extend-failed` | `{error}` |
| `tempgroup-info-header` | `{player}` |
| `tempgroup-info-group` | `{group}` |
| `tempgroup-info-original` | `{group}` |
| `tempgroup-info-remaining` | `{time}` |
| `tempgroup-info-assigned-by` | `{by}` |
| `tempgroup-info-assigned-at` | `{time}` |
| `tempgroup-info-expires-at` | `{time}` |
| `tempgroup-info-reason` | `{reason}` |

### Item filter

Told to a player when a group's item filter takes items out of their inventory.

| Key | Placeholders |
|-----|--------------|
| `nbt-filter-removed` | `{count}`, `{group}` |

### PCX service

Sent on join to players with `xinventories.notify`, and the replies of `/xinv changelog`,
`/xinv language download` and `/xinv report`. See
[Updates and reports](./features/updates-and-reports.md).

| Key | Placeholders |
|-----|--------------|
| `update-available` | `{latest}` (the newer release), `{version}` (the running one), `{url}` (where to download it) |
| `service-announcement` | `{text}` (the announcement, in English), `{url}` (where to read more) |
| `service-announcement-critical` | `{text}`, `{url}` |
| `service-incompatible` | `{version}`, `{minecraft}` (the server's Minecraft version), `{required}` (the first release that supports it), `{url}` |
| `service-unsafe` | `{version}`, `{reason}`, `{fixed}` (the release with the fix), `{url}` (the documentation) |
| `service-unsafe-unfixed` | `{version}`, `{reason}`, `{url}` |
| `service-unreachable` | `{error}` |
| `service-off` | `{setting}` (the switch in config.yml that is off) |
| `changelog-header` | `{version}` (the running one) |
| `changelog-release` | `{version}`, `{date}` |
| `changelog-note` | `{note}` (one line of the release notes) |
| `changelog-empty` | none |
| `language-downloading` | `{code}` |
| `language-saved` | `{file}`, `{code}` |
| `language-saved-current` | `{file}`, `{code}` |
| `language-backup` | `{backup}` (where the edited copy was kept) |
| `language-unchanged` | `{file}` |
| `language-duplicate-removed` | `{file}` (the other file removed), `{kept}` (the file that holds the language) |
| `language-english` | none |
| `language-failed` | `{code}`, `{error}` |
| `report-header` | none |
| `report-summary` | `{plugin}`, `{version}`, `{platform}`, `{minecraft}`, `{java}` |
| `report-error` | `{error}` (the first line of the last error), `{lines}` |
| `report-config` | `{lines}` (lines of config.yml in the report) |
| `report-notes` | `{notes}` |
| `report-file` | `{file}` (where the full text is) |
| `report-confirm` | none |
| `report-nothing-pending` | none |
| `report-sending` | none |
| `report-sent` | `{url}` (the report's private link) |
| `report-rate-limited` | `{seconds}` |
| `report-failed` | `{error}` |

### Other

| Key | Placeholders |
|-----|--------------|
| `feature-not-implemented` | not shown by this version |
