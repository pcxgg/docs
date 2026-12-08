---
title: Updates and reports
description: How HardcoreBan tells admins about new releases, announcements and known problems, lists recent releases, downloads translations and sends an error report you confirm.
order: 100
---

HardcoreBan can ask the PCX service at `api.pcx.sh` what is new for it, and tells the server's
admins: a newer release, a warning when the server's Minecraft version needs a newer HardcoreBan
or the running version has a known problem, and the author's announcements. Three commands use the
same service when an admin runs them: `/hcb changelog`, `/hcb language download` and
`/hcb report`.

:::note[HardcoreBan 2.1.0 or later]
Everything on this page needs HardcoreBan 2.1.0 or later. Earlier versions never contact the
service and have none of these commands.
:::

Everything here only informs admins. HardcoreBan never downloads or installs an update, never
changes a setting because of an answer, and works exactly the same when the service cannot be
reached. Every part can be switched off in [`config.yml`](#switching-it-off).

## What HardcoreBan asks, and when

At start-up and then every six hours, HardcoreBan asks the service one question in the background:
what is new for HardcoreBan. Nothing about your server is sent beyond the request itself; the only
thing it names is the plugin and its version (`HardcoreBan/2.1.0`, in the request's user agent). The
service keeps nothing about who asked: no address, no server name.

The question is never asked while players wait. A slow or unreachable service delays nothing: not
the start-up, not a reload, not a command.

## What admins see

What the answer says is written to the console, and players with `hardcoreban.notify` (operators,
by default) are told when they join:

| Notice | Console | On join |
|--------|---------|---------|
| A newer release, with a link to it and its notes | once per server start | every join |
| This Minecraft version needs a newer HardcoreBan | once per server start, as a warning | every join |
| This HardcoreBan version has a known problem, with the reason and the version that fixes it | once per server start, as a warning | every join |
| An announcement from the author | once (see below) | once per admin |

For example, in the console:

```text
[HardcoreBan] HardcoreBan 2.2.0 is available (this server runs 2.1.0): https://get.pcx.sh/hardcoreban
```

and on join:

```text
HardcoreBan 2.2.0 is available; this server runs 2.1.0. https://get.pcx.sh/hardcoreban
```

The check repeats every six hours; a notice already logged is only logged again when it changes.
Join messages come from the last answer and never wait for the network.

## Announcements

The author can publish a short announcement for HardcoreBan, for example about a problem in a
range of versions. HardcoreBan only shows those meant for the version it runs. Each one is shown
once: logged in the console and told to each admin on their next join. Its id is then remembered in
`plugins/HardcoreBan/announcements-shown.txt`, so it is not repeated after a restart. Delete that
file to see them all again.

An announcement marked critical is not remembered: it is logged and shown to admins on every
server start for as long as the author keeps it up. It uses the `service-announcement-critical`
message instead of `service-announcement`.

Announcements are written in English.

## Compatibility and known problems

The service lists which HardcoreBan version each Minecraft version needs, and the HardcoreBan
versions that have a known problem. When the server's Minecraft version needs a newer HardcoreBan,
or the running version is one with a problem, HardcoreBan warns in the console and on admin join,
for example on join:

```text
HardcoreBan 2.1.0 has a known problem: <reason>. Update to 2.1.1. https://docs.pcx.sh/hardcoreban/
```

When no fix exists yet, the warning says so instead.

## /hcb changelog

```text
/hcb changelog
```

Lists the five most recent releases, newest first, with their dates and notes. It uses the answer
of the last check, or asks the service at once when there is none yet. Permission:
`hardcoreban.changelog` (operators). Works from the console.

```text
HardcoreBan releases (this server runs 2.1.0)
2.1.1 <date>
 - <one line of the release notes>
2.1.0 <date>
 - <one line of the release notes>
```

It lists the last answer HardcoreBan has from the service. With none yet (the check at start-up
failed), it asks right away, and when the service cannot be reached it answers
`The PCX service could not be reached (no answer); try again later.`

## /hcb language download

```text
/hcb language download <code>
```

Downloads a translation of the messages, for example `/hcb language download pt_br`. Permission:
`hardcoreban.language` (operators). Works from the console.

- The file is checked against the SHA-256 checksum the service sends; a file that does not match,
  is too large or is not valid YAML is not saved.
- It is saved as `plugins/HardcoreBan/messages_<code>.yml`, the file the
  [`language`](../messages.md#the-language-setting) setting reads. Set `language: "<code>"` in
  `config.yml` and run `/hcb reload` to use it (when it is already the language in use, a reload is
  enough).
- If a file of that name exists and you edited it or wrote it yourself, it is first kept as
  `messages_<code>.yml.backup-<date>-<time>`. HardcoreBan's own bundled copy and the last download,
  both unchanged, are replaced without a backup, and a file that is already current is left alone.
- English is built in: `/hcb language download en` answers that there is nothing to download.
- A message missing from the downloaded file falls back to English.

The file is only ever read as a messages file; nothing in it is run.

## Error reports

When HardcoreBan logs an error you cannot explain, an admin can send it to the author as a report.
A report is never sent on its own: only when an admin asks for one and then confirms it.

```text
/hcb report [notes]
/hcb report confirm
```

Permission: `hardcoreban.report` (operators). Works from the console.

1. `/hcb report` (optionally followed by a few words about what happened) prepares the report and
   shows a summary: the HardcoreBan version, the platform and Minecraft and Java versions, the
   first line of the last error HardcoreBan logged, how many lines of `config.yml` go with it, and
   your notes. Every line that would be sent is written to
   `plugins/HardcoreBan/report-preview.txt` for you to read.
2. `/hcb report confirm` within 5 minutes sends it. Each admin (and the console) confirms only the
   report they prepared. Without the confirm nothing is sent.
3. The answer is a private link at `paste.pcx.sh`, for example
   `https://paste.pcx.sh/tsuQZ9h67dSVNMi4f8ecAQMi`. Pass it on with a bug report on the
   [issue tracker](https://github.com/pcxgg/hardcoreban/issues).

What a report holds:

- the last error HardcoreBan logged since the server started, with its stack trace (or a line
  saying there was none);
- the HardcoreBan, platform, Minecraft and Java versions;
- `config.yml` with comments removed and every value that could be private replaced by
  `'[stripped]'`: passwords, tokens, keys, user names, hosts, webhook and other links, e-mail
  addresses and IP addresses;
- your notes.

The service removes anything that still looks like a password, key, token, webhook, connection
string or IP address before it stores the report, and keeps nothing about who sent it. The link
cannot be guessed, but anyone who has it can read the report, and the report is deleted 30 days
after it was sent. The service accepts a few reports a minute from one network; past that,
HardcoreBan says how many seconds to wait.

## Switching it off

Every part has its own switch under `service` in `config.yml`, and `service.enabled` switches them
all off at once. All are on by default; `/hcb reload` applies a change.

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
| `service.enabled` | `true` | The main switch. Off: HardcoreBan never contacts the service, and every switch below counts as off. |
| `service.updates` | `true` | Tell admins about a newer release. |
| `service.announcements` | `true` | Show the author's announcements. |
| `service.compatibility` | `true` | Warn when this Minecraft version needs a newer HardcoreBan, or this version has a known problem. |
| `service.changelog` | `true` | `/hcb changelog`. |
| `service.languages` | `true` | `/hcb language download`. |
| `service.reports` | `true` | `/hcb report`. |

With `updates`, `announcements` and `compatibility` all off, HardcoreBan makes no check at all.
`/hcb reload` applies the switches at once: switching one of those three on asks the service right
away, without waiting for the six-hourly check, and switching all three off stops that check.

A command whose switch is off is hidden from help and tab completion. When an admin runs it anyway,
it answers "This needs the PCX service, which is switched off in config.yml (`<setting>`)",
naming `service.enabled` when the main switch is off and otherwise the command's own switch, for
example `service.languages`.

## When the service cannot be reached

Nothing changes. HardcoreBan bans, enforces and saves exactly as before; there is simply no notice.
A failed check is one line at debug level (with `debug: true`) and the next check is six hours
later.

Only the commands an admin runs report a failure, to that admin, each in its own words:

- `/hcb changelog`, when it has no answer from the service yet:
  `The PCX service could not be reached (no answer); try again later.` With an earlier answer it
  lists that one and does not ask again.
- `/hcb language download de`:
  `The de messages could not be downloaded: the PCX service cannot be reached (...)`.
- `/hcb report confirm`: `The report could not be sent: the PCX service cannot be reached (...)`.
  `/hcb report` itself only prepares the report and never contacts the service.

To see whether the server can reach the service, run `/hcb changelog` after a start whose check
failed: it asks right away and either lists the releases or answers as above. With `debug: true`
the console also gets one line saying why (`PCX service unreachable: ...`). `/hcb reload` asks
the service only when it switches `updates`, `announcements` or `compatibility` on.

The [Velocity plugin](./velocity.md) never contacts the service.
