---
title: Messages and languages
description: How to change PackMerger's messages, the placeholders each message has, and the messages that live in config.yml.
order: 40
---

## Editing messages

The replies to `/pm` commands are in `plugins/PackMerger/messages_en.yml`, written on first start.
Each line is a key and a [MiniMessage](https://docs.advntr.dev/minimessage/format.html) text:

```yaml title="messages_en.yml"
reload.complete: "<green>Configuration reloaded.</green> <gray>Re-merging...</gray>"
apply.sent-player: "<green>Force-sent resource pack to {player}</green>"
```

1. Edit the text, keeping the key on the left as it is.
2. Run `/pm reload`.

Placeholders are written `{name}` and are filled in before the text is read as MiniMessage. The
values put into placeholders are escaped, so a player name or an error text cannot inject
formatting.

A key missing from your file falls back to the bundled text, so a file from an older release keeps
working and picks up messages added later. PackMerger never rewrites the file. To start over,
delete it and run `/pm reload`.

## Languages

PackMerger ships English, in `messages_en.yml`. The `language` setting in `config.yml` picks
another file:

```yaml title="config.yml"
language: "de"   # reads messages_de.yml
```

1. Get a published translation with `/pm language download <code>` (for example
   `/pm language download de`). It is checked against its SHA-256 and saved as
   `plugins/PackMerger/messages_<code>.yml`. See
   [Updates and reports](/packmerger/features/updates-and-reports#downloading-a-translation).
2. Set `language` to the code and run `/pm reload`.

You can also write `messages_<code>.yml` yourself. Any message a translation lacks is taken from
`messages_en.yml`, and from the bundled English after that. A `language` whose file does not exist
logs a warning and English is used. Downloading again replaces a file nobody edited; one you edited
is first copied to `messages_<code>.yml.backup-<time>`. To change the English wording, edit
`messages_en.yml`.

Some output is not in the messages file and is always English: the `/pm inspect`, `/pm priority`,
`/pm profile` and `/pm fetch` replies, the hosting alerts admins see on join, the text of the
author's announcements, the console log, and the `/pmproxy` replies on the proxy.

## Messages in config.yml

These texts are part of `config.yml`, not the messages file. All are MiniMessage.

| Key | Default | Shown |
|---|---|---|
| `distribution.prompt-message` | `""` (Minecraft's default prompt) | In the client's resource pack prompt |
| `distribution.enforce-required.kick-message` | `"<red>This server requires its resource pack.</red> <gray>Rejoin and accept it to play.</gray>"` | To a player kicked for declining a required pack |
| `distribution.on-new-pack.notify-message` | `"<yellow>[PackMerger]</yellow> <gray>A new resource pack is available. Rejoin or use F3+T to reload.</gray>"` | To players with `packmerger.notify` when a new pack is published |
| `notifications.discord.templates.*` | see [Discord notifications](/packmerger/integrations#discord-notifications) | In Discord (Discord Markdown, not MiniMessage) |

The proxy plugin's `prompt=` in `config.properties` is plain text.

## Every message and its placeholders

### Reload

| Key | Placeholders | When |
|---|---|---|
| `reload.starting` | | `/pm reload` starts |
| `reload.complete` | | The config was reloaded; the merge starts |
| `reload.already-running` | | A reload is already running |
| `reload.failed` | `{error}` | The reload failed |

### Merge

| Key | Placeholders | When |
|---|---|---|
| `merge.already-running` | | A merge is already running |
| `merge.starting` | | A merge starts |
| `merge.failed-no-packs` | | No packs were found, or the merge produced nothing |
| `merge.upload-complete` | `{url}` | Merged and uploaded |
| `merge.upload-failed` | `{error}` | The upload failed |
| `merge.complete-no-upload` | | Merged, with `upload.auto-upload` off |
| `merge.failed` | `{error}` | The merge failed (including a rollback after failed validation) |
| `merge.optimized` | `{detail}` | What the output optimisation saved |
| `merge.packs-rejected` | `{count}`, `{packs}` | Packs were left out of the merge |

### Validate

| Key | Placeholders | When |
|---|---|---|
| `validate.no-pack` | | There is no merged pack yet (also used by `/pm lint` and `/pm diff`) |
| `validate.starting` | | `/pm validate` starts |
| `validate.complete` | `{warnings}`, `{errors}` | Validation finished |
| `validate.error-line` | `{message}` | One error |
| `validate.warning-line` | `{message}` | One warning |

### Lint and diff

| Key | Placeholders | When |
|---|---|---|
| `lint.starting` | | `/pm lint` starts |
| `lint.waiting-index` | | Waiting for the vanilla asset index to be built |
| `lint.summary` | `{count}`, `{categories}`, `{index}` | The lint summary |
| `lint.line` | `{line}` | One finding |
| `lint.failed` | `{error}` | Lint failed |
| `diff.no-previous` | | There is no earlier published pack to compare with |
| `diff.summary` | `{what}`, `{against}`, `{summary}` | The diff summary |
| `diff.line` | `{line}` | One line of the diff |
| `diff.failed` | `{error}` | The diff failed |
| `report.footer` | `{page}`, `{pages}`, `{command}`, `{next}`, `{file}` | Below a page of lint or diff output when more pages follow |
| `report.footer-last` | `{page}`, `{pages}`, `{file}` | Below the last page |

### Preview

| Key | Placeholders | When |
|---|---|---|
| `preview.building` | `{player}` | A preview is being built |
| `preview.sent` | `{sha1}`, `{player}`, `{errors}`, `{warnings}`, `{live}` | The preview was sent |
| `preview.same-as-live` | | The candidate equals the published pack |
| `preview.validation-failed` | | The candidate failed validation |
| `preview.player-left` | `{player}` | The player left before it was sent |
| `preview.status` | `{player}`, `{status}` | The player's client reported a status |
| `preview.pending` | `{sha1}`, `{player}`, `{time}`, `{errors}`, `{warnings}` | `/pm preview` with a preview pending |
| `preview.none` | | No preview is pending |
| `preview.one-player` | | The selector matched more than one player |
| `preview.cancelled` | `{player}` | `/pm preview cancel` |
| `preview.confirmed` | `{sha1}` | `/pm preview confirm` |
| `preview.confirm-refused` | `{reason}` | Confirm was refused |
| `preview.failed` | `{error}` | The preview failed |

### Status

| Key | Placeholders |
|---|---|
| `status.header` | |
| `status.server` | `{server}` |
| `status.upload-provider` | `{provider}` |
| `status.last-merge` | `{time}` |
| `status.pack-url` | `{url}` |
| `status.hosting-route` | `{route}` |
| `status.self-host` | `{port}`, `{state}` |
| `status.resolved-host` | `{host}`, `{source}` |
| `status.host-not-routable` | `{advice}` |
| `status.verification-passed` | `{time}`, `{detail}` |
| `status.verification-failed` | `{time}`, `{detail}` |
| `status.verification-skipped` | `{detail}` |
| `status.verification-pending` | `{detail}` |
| `status.sha1` | `{hash}` |
| `status.pack-size` | `{size}` |
| `status.merging` | `{status}` |
| `status.packs-in-folder` | `{count}` |
| `status.plugin-packs` | `{packs}` |
| `status.plugin-packs-off` | |
| `status.integration` | `{state}` |
| `status.api-packs` | `{packs}` |
| `status.last-upload-none` | |
| `status.last-upload-ok` | `{time}`, `{detail}` |
| `status.last-upload-failed` | `{time}`, `{detail}` |
| `status.hosts-clean` | `{checked}` |
| `status.host-conflict` | `{plugin}`, `{key}`, `{value}`, `{fix}`, `{id}` |
| `status.host-conflict-dismissed` | `{plugin}`, `{key}`, `{value}`, `{id}` |
| `status.bedrock-off` | `{floodgate}`, `{java}`, `{detect}` |
| `status.bedrock-on` | `{last}`, `{geyser}`, `{floodgate}`, `{java}`, `{detect}` |
| `status.delivery` | `{state}` |
| `status.proxy` | `{state}` |
| `status.logging` | `{level}`, `{verbose}` |
| `status.service` | `{state}`: `on` or `off` (on while `service.enabled` and at least one of `updates`, `announcements` and `compatibility` are on) |

### Verbose

| Key | Placeholders | When |
|---|---|---|
| `verbose.state` | `{state}`, `{level}` | `/pm verbose` |
| `verbose.enabled` | | `/pm verbose on` |
| `verbose.disabled` | | `/pm verbose off` |

### Fixup

| Key | Placeholders | When |
|---|---|---|
| `fixup.finding` | `{line}`, `{id}` | One conflicting setting, in `/pm fixup` |
| `fixup.none` | | No conflicting settings |
| `fixup.not-installed` | `{plugin}` | The plugin is not installed |
| `fixup.nothing` | `{plugin}`, `{detail}` | Nothing to change |
| `fixup.done` | `{file}` | The file was updated |
| `fixup.change` | `{key}`, `{value}` | One changed setting |
| `fixup.backup` | `{file}` | The backup's file name |
| `fixup.next` | `{reload}` | The command that applies the change |
| `fixup.failed` | `{plugin}`, `{error}` | The update failed |
| `fixup.dismissed` | `{count}` | `/pm fixup dismiss` |

### Apply

| Key | Placeholders | When |
|---|---|---|
| `apply.no-pack` | | Nothing published yet |
| `apply.sent-all` | `{count}` | `/pm apply` |
| `apply.sent-player` | `{player}` | `/pm apply <player>`, once per player |
| `apply.no-match` | | No player matched |
| `apply.player-error` | `{error}` | The player argument could not be read (also used by `/pm preview`) |

### PCX service

Sent on join to players with `packmerger.service`, and as the replies to `/pm changelog`,
`/pm language download` and `/pm report`. See [Updates and reports](/packmerger/features/updates-and-reports).

| Key | Placeholders | When |
|---|---|---|
| `update-available` | `{latest}`, `{version}`, `{url}` | On join: a newer release is out |
| `service-announcement` | `{text}`, `{url}` | On join: an announcement from the author |
| `service-announcement-critical` | `{text}`, `{url}` | On join: a critical announcement |
| `service-incompatible` | `{version}`, `{minecraft}`, `{required}`, `{url}` | On join: this Minecraft version needs a newer PackMerger |
| `service-unsafe` | `{version}`, `{reason}`, `{fixed}`, `{url}` | On join: this version has a known problem, fixed in `{fixed}` |
| `service-unsafe-unfixed` | `{version}`, `{reason}`, `{url}` | On join: this version has a known problem with no fix yet |
| `service-unreachable` | `{error}` | `/pm changelog` could not reach the service |
| `service-off` | `{setting}` | A command whose switch under `service` is off |
| `changelog-header` | `{version}` | `/pm changelog`, first line |
| `changelog-release` | `{version}`, `{date}` | One release |
| `changelog-note` | `{note}` | One line of a release's notes |
| `changelog-empty` | | No releases are listed |
| `language-downloading` | `{code}` | `/pm language download` starts |
| `language-saved` | `{file}`, `{code}` | Saved; `language` is set to another code |
| `language-saved-current` | `{file}`, `{code}` | Saved; it is the language in use |
| `language-backup` | `{backup}` | The old file had been edited and was kept |
| `language-unchanged` | `{file}` | The file already held this text |
| `language-english` | | `/pm language download en` |
| `language-failed` | `{code}`, `{error}` | The download failed |
| `report-header` | | `/pm report`, first line |
| `report-summary` | `{plugin}`, `{version}`, `{platform}`, `{minecraft}`, `{java}` | What the report says about the server |
| `report-error` | `{error}`, `{lines}` | The first line of the last error and its length |
| `report-config` | `{lines}` | How many lines of `config.yml` go with it |
| `report-notes` | `{notes}` | Your notes, when there are any |
| `report-file` | `{file}` | Where the full report is |
| `report-confirm` | | How to send it |
| `report-nothing-pending` | | `/pm report confirm` with no report waiting |
| `report-sending` | | Sending |
| `report-sent` | `{url}` | Sent, with the report's link |
| `report-rate-limited` | `{seconds}` | Too many reports right now |
| `report-failed` | `{error}` | The report could not be prepared or sent |
