---
title: Updates and reports
description: Update notices, announcements and compatibility warnings from the PCX service, the changelog, translation downloads and opt-in error reports, and how to switch each one off.
order: 100
---

xInventories can ask the PCX service at `api.pcx.sh` what is new for xInventories: a newer
release, an announcement from the author, or a known problem with the version you run. Admins see
the answer in the console and when they join. Three admin commands use the same service when you
run them: `/xinv changelog`, `/xinv language download` and `/xinv report`.

Everything here is advisory and optional. xInventories works the same with the service switched
off or out of reach, and nothing in your configuration or gameplay changes because of an answer.

## What xInventories asks, and when

Once at startup, and again every six hours, xInventories asks one question: what is new for
xInventories. The request is a plain read of xInventories' public record. It carries the plugin's
name and version (`xInventories/<version>` as its user agent) and nothing else about your server:
no server name, address, player names or settings. The service keeps nothing about who asked.

The question runs in the background with a five-second timeout. Startup, reloads and commands never
wait for it.

Nothing is downloaded or installed on its own. A translation is only downloaded, and a report only
sent, when an admin runs the command for it.

## What admins see

What the answer says is logged in the console and told, on join, to players with
`xinventories.notify` (operators by default):

| Notice | Console | On join |
|--------|---------|---------|
| A newer release, with its download link and a one-line summary | Once per server start | Every join, while it is newer |
| This Minecraft version needs a newer xInventories | Once per server start, as a warning | Every join |
| The running version has a known problem, with the reason and the version that fixes it | Once per server start, as a warning | Every join |
| An announcement from the author | Once (see below) | Once per server start for each admin |

The console line for an update reads like:

```text
[xInventories] xInventories 1.4.0 is available (this server runs 1.3.2): https://get.pcx.sh/xinventories - Faster group switches.
```

The join messages are `update-available`, `service-incompatible`, `service-unsafe`,
`service-unsafe-unfixed`, `service-announcement` and `service-announcement-critical`; change their
wording in messages.yml (see [Messages and languages](../messages.md#pcx-service)). Joining never
contacts the service: it shows what the last check found.

## Announcements

The author can post a short announcement for xInventories, for example about a bug in a range of
versions. Only announcements meant for the version you run are shown, and each has a level:

- `info` is logged as information, `warning` and `critical` as warnings.
- An `info` or `warning` announcement is shown once. Its id is written to
  `plugins/xInventories/announcements-shown.txt`, one per line, so it is not repeated after a
  restart. Delete a line (or the file) to see it again.
- A `critical` announcement is never remembered: it is shown on every start until the author takes
  it down.

Each admin sees each current announcement once per server start, on their next join.

## Compatibility and known problems

The service lists which xInventories version each Minecraft version needs, and the xInventories
versions that have a known problem. When the version you run is too old for your Minecraft
version, or falls in a range with a known problem, admins are warned with the reason and the
version to update to (or that there is no fix yet). xInventories keeps running either way; the
warning is for you to act on.

## /xinv changelog

```text
/xinv changelog
```

Lists the five most recent xInventories releases, newest first, each with its date and release
notes, under a header with the version this server runs. It uses the answer from the last check,
or asks the service when there is none yet.

- Permission: `xinventories.changelog` (operators by default).
- Works from the console.
- When the service cannot be reached: `The PCX service could not be reached (no answer); try again
  later.`

## /xinv language download

```text
/xinv language download <code>
```

Downloads a translation of the messages from the service and saves it as
`plugins/xInventories/messages_<code>.yml`. Codes are two or three letters, optionally followed by
`_` and a region: `de`, `nl`, `pt_br`. Case and hyphens do not matter: `pt-BR` is saved as
`messages_pt_br.yml`, and the reply says `language: "pt_br"`.

- Permission: `xinventories.language` (operators by default).
- Works from the console.
- Example: `/xinv language download nl` answers `Saved messages_nl.yml. To use it, set
  language: "nl" in config.yml and run /xinv reload.` When `language` is already `nl`, it only asks
  for `/xinv reload`.

How the file is handled:

- The download is checked against the SHA-256 checksum the service sends, and read as YAML, before
  anything is written. A file that does not match or does not parse is not saved.
- The saved file starts with a comment line holding the checksum of the downloaded text, so a later
  download can tell whether you edited it. An unedited file is replaced. An edited one, or one
  without that line (such as the `messages_de.yml` that ships with xInventories), is first copied to
  `messages_<code>.yml.backup-<date>-<time>`, and the reply names the backup.
- Another file for the same language under a different spelling (`messages_pt-br.yml`) is removed
  so only `messages_pt_br.yml` remains, and the reply says `Removed messages_pt-br.yml, another file
  for the same language; messages_pt_br.yml holds it now.` When edited, it is first copied to
  `messages_pt-br.yml.backup-<date>-<time>`, and the reply names each backup.
- Downloading the same text again answers `messages_<code>.yml is already up to date.` It still
  removes another spelling of the file, as above, and says so.
- English is built in: `/xinv language download en` answers `English is built in; there is nothing
  to download.`
- A translation can be older than the plugin. Any message it lacks is taken from messages.yml, as
  for any translation.

The file is not used until you set `language` to that code (or turn on `per-player-language`) and
run `/xinv reload`. See [Messages and languages](../messages.md#the-language-setting).

## Error reports

When xInventories logs an error you cannot explain, `/xinv report` packs what the author needs into
one report and gives you a link to pass on with a bug report. Nothing is ever sent automatically.

```text
/xinv report [notes]
/xinv report confirm
```

- Permission: `xinventories.report` (operators by default).
- Works from the console.

1. `/xinv report Happens after /xinv reload` prepares a report and shows what it holds:

   ```text
   This error report would be sent to the xInventories author:
   xinventories 1.3.2 on Paper 26.3-41-main (MC: 26.3), Minecraft 26.3, Java 25.0.1
   Error: 2026-12-07T12:00:00Z SEVERE: Failed to save inventory (42 lines)
   config.yml: 310 lines, with passwords, addresses and links stripped
   Your notes: Happens after /xinv reload
   Every line that would be sent is in plugins/xInventories/report-preview.txt.
   Run /xinv report confirm within 5 minutes to send it. Nothing is sent otherwise.
   ```

2. Read `plugins/xInventories/report-preview.txt` if you want to see every line.
3. `/xinv report confirm` within five minutes sends it, and answers with the link:
   `Report sent: https://paste.pcx.sh/<id> (kept 30 days; anyone with the link can read it).`

What a report holds:

- xInventories' version, the server software and version, the Minecraft version and the Java
  version;
- the last error xInventories logged since the server started, with its stack trace (or `No error
  was recorded since the server started.`);
- config.yml, with comments removed and every value that could be private replaced by
  `[stripped]`: the values of keys named for a password, secret, token, key, user name, host,
  address, URL, webhook or email, and any value that holds a link or an IP address. groups.yml and your data are not included;
- your notes, if you wrote any.

The service strips passwords, tokens, keys, webhook URLs, connection strings and IP addresses a
second time before it stores the report, and keeps nothing about who sent it. The report is at
`paste.pcx.sh/<id>`, where the id is long and random, so it cannot be guessed, but anyone you give
the link to can read it. It is deleted 30 days after it was sent.

Each admin (and the console) has one prepared report at a time; preparing another replaces it, and
`/xinv report confirm` with nothing prepared, or after five minutes, answers `No report is waiting;
run /xinv report [notes] first.` When too many reports are being sent, the reply says how many
seconds to wait; xInventories never retries on its own.

## Switching it off

Each part has its own switch under `service:` in config.yml. `service.enabled: false` turns every
part off, whatever its own switch says, and xInventories then never contacts the service.
`/xinv reload` applies changes at once: switching `updates`, `announcements` or `compatibility` on
asks the service right away, and with all three off the six-hourly check stops.

```yaml title="config.yml"
service:
  enabled: true
  updates: true
  announcements: true
  compatibility: true
  changelog: true
  languages: true
  reports: true
```

| Key | Default | What it does |
|-----|---------|--------------|
| `service.enabled` | `true` | Off: xInventories never contacts the service, and the three commands are unavailable. |
| `service.updates` | `true` | Tell admins about a newer release. |
| `service.announcements` | `true` | Show the author's announcements. |
| `service.compatibility` | `true` | Warn when this Minecraft version needs a newer xInventories, or this version has a known problem. |
| `service.changelog` | `true` | Allow `/xinv changelog`. |
| `service.languages` | `true` | Allow `/xinv language download`. |
| `service.reports` | `true` | Allow `/xinv report`. |

With `updates`, `announcements` and `compatibility` all off, the startup and six-hourly check does
not run at all. A command whose switch is off is left out of the help and tab completion. Typed by
an admin who has its permission, it answers `This needs the PCX service, which is switched off in
config.yml (service.reports).`, naming `service.enabled` when that is off, otherwise the command's
own switch (message `service-off`). Without the permission the answer is `no-permission`, as for
any command.

## When the service cannot be reached

A timeout, a DNS or TLS error, a firewall or an answer xInventories does not understand all have the
same effect: one line at debug level (visible with `debug: true`), no notice, and the next check six
hours later. Nothing is shown to players, and the last good answer stays.

Only the commands an admin runs report a failure, to that admin, each in its own words:

- `/xinv changelog`, when it has no answer from the service yet:
  `The PCX service could not be reached (no answer); try again later.` With an earlier answer it
  lists that one and does not ask again.
- `/xinv language download de`:
  `The de messages could not be downloaded: the PCX service cannot be reached (...)`.
- `/xinv report confirm`: `The report could not be sent: the PCX service cannot be reached (...)`.
  `/xinv report` itself only prepares the report and never contacts the service.

To see whether the server can reach the service, run `/xinv changelog` after a start whose check
failed: it asks right away and either lists the releases or answers as above. With `debug: true`
the console also gets one line saying why (`PCX service unreachable: ...`). `/xinv reload` asks
the service only when it switches `updates`, `announcements` or `compatibility` on.

Service status is at `status.pcx.sh`.
