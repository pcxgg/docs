---
title: Updates and reports
description: Update notices, announcements and known-problem warnings from the PCX service, the changelog, language downloads and opt-in error reports, and how to switch each one off.
order: 30
---

xHomes keeps you informed through the PCX service at `api.pcx.sh`: it tells you when a newer
release is out, when your Minecraft version needs a newer xHomes, and when the version you run has
a known problem. Three admin commands use the same service when you run them: the changelog, a
language download and an error report.

Everything here is advice for admins. Nothing is downloaded or installed on its own, players
without [`xhomes.notify`](/xhomes/permissions) never see any of it, and every part can be switched
off.

## What is sent

At start-up and then every six hours, xHomes asks the service one question: what is new for
xHomes. The request carries nothing about your server beyond the request itself: the only thing it
says is the plugin's name and version, in the User-Agent (`XHomes/1.1.0`). The service keeps no record of who asked and logs no addresses.

`/xh changelog` and `/xh language download` make the same kind of request when you run them.

The only time anything about your server leaves it is an [error report](#error-reports), and only
when an admin runs `/xh report` and then confirms it.

## What admins see

What the service says is logged in the console, and players with `xhomes.notify` (operators by
default) are told when they join.

| Notice | Console | On join |
|--------|---------|---------|
| A newer release | Once per server start, with its link and notes | Every join, `update-available` |
| Your Minecraft version needs a newer xHomes | A warning, once per server start | Every join, `service-incompatible` |
| Your xHomes version has a known problem | A warning, once per server start, with the reason and the release that fixes it | Every join, `service-unsafe` (or `service-unsafe-unfixed` while there is no fix) |
| An announcement from the author | Once, ever (see below) | Once per admin per server start |

The check repeats every six hours; the console only shows a notice again when something changed,
such as an even newer release.

```text
[xHomes] xHomes 1.2.0 is available (this server runs 1.1.0): https://get.pcx.sh/xhomes - Folia support.
[xHomes] xHomes 1.1.0 does not support Minecraft 26.3; 1.2.0 or newer does. Update: https://get.pcx.sh/xhomes
[xHomes] xHomes 1.1.0 has a known problem: can lose homes on MySQL; update to 1.1.1. https://docs.pcx.sh/xhomes/
```

## Announcements

Now and then the author posts a short announcement: a known problem, an important fix, a change
you should know about. An announcement can be meant only for some xHomes versions; xHomes shows
only the ones meant for the version it runs.

- Each announcement is logged once, at the level it was posted with (`[info]`, `[warning]` or
  `[critical]`), and its id is written to `plugins/xHomes/announcements-shown.txt`, so it is not
  shown again after a restart.
- A `critical` announcement is never remembered: it is logged again on every start for as long as
  the author keeps it up.
- Admins with `xhomes.notify` see each current announcement once per server start, on their next
  join (`service-announcement`, or `service-announcement-critical`).

Delete `announcements-shown.txt` to see every current announcement again on the next start.
Announcements are in English.

## /xh changelog

```text
/xh changelog
```

Lists the five most recent xHomes releases with their dates and notes, using the answer from the
last check (or asking the service at once when there is none yet).

- Permission: `xhomes.changelog` (operators by default).
- Works from the console.

```text
xHomes releases (this server runs 1.1.0)
1.2.0 2026-12-05
 - Folia support.
```

## Language downloads

```text
/xh language download <code>
```

Downloads a translation of the messages from the service, for example `/xh language download de`
or `/xh language download pt_br`.

1. xHomes downloads the file, checks it against the SHA-256 the service sends, and checks that it is
   valid YAML. A file that fails either check is not saved.
2. It saves it as `plugins/xHomes/messages_<code>.yml`. If that file exists and you edited it, your
   copy is kept first as `messages_<code>.yml.backup-<date>-<time>`. A file that already holds the
   same text is left alone.
3. Set `language: "<code>"` in `config.yml` and run `/xh reload`. When `language` already is that
   code, `/xh reload` is enough.

A message missing from a translation is shown in English. English is built in, so
`/xh language download en` has nothing to download.

- Permission: `xhomes.language` (operators by default).
- Works from the console.

## Error reports

When xHomes logs an error you cannot explain, an error report sends the details to the author in
one step and gives you a link to pass on with a bug report. A report is only ever sent when an
admin asks for it and confirms it.

```text
/xh report [notes]
/xh report confirm
```

1. `/xh report [notes]` prepares the report and shows a summary. Nothing is sent yet. The report
   holds:
   - the xHomes version, the server software and version, the Minecraft version and the Java version;
   - the last error xHomes logged since the server started, with its stack trace (or a line saying
     there was none);
   - your `config.yml`, with comments removed and every password, user name, host, address, link,
     token and key replaced by `'[stripped]'`;
   - your notes, if you typed any.
2. Every line that would be sent is written to `plugins/xHomes/report-preview.txt`. Read it.
3. `/xh report confirm` within 5 minutes sends it. Without the confirm, nothing is sent. Each admin
   (and the console) confirms only the report they prepared.
4. The answer is a link at `paste.pcx.sh`:
   `Report sent: https://paste.pcx.sh/... (kept 30 days; anyone with the link can read it).`

On arrival the service strips anything that still looks like a password, secret, token, key,
webhook link, database connection string or IP address, and keeps nothing about the sender: no
address, no server name. The report is deleted after 30 days. The link cannot be guessed, but anyone
you give it to can read the report.

When many reports arrive at once, the service asks you to wait:
`Too many reports are being sent right now; try again in 60 seconds.` xHomes never retries by
itself.

- Permission: `xhomes.report` (operators by default).
- Works from the console.

## Switching it off

Each part has its own switch under `service` in `config.yml`, and `service.enabled` switches them
all off at once. A part works only when both `service.enabled` and its own switch are on.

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
| `service.enabled` | `true` | Off: xHomes never contacts the service, and the three commands are left out of help and say the service is switched off |
| `service.updates` | `true` | Tell admins about a newer release |
| `service.announcements` | `true` | Show the author's announcements |
| `service.compatibility` | `true` | Warn when this Minecraft version needs a newer xHomes, or this xHomes version has a known problem |
| `service.changelog` | `true` | `/xh changelog` |
| `service.languages` | `true` | `/xh language download` |
| `service.reports` | `true` | `/xh report` |

With `updates`, `announcements` and `compatibility` all off, xHomes does not ask the service at
start-up or every six hours. A command whose switch is off is left out of `/xh help` and tab
completion, and answers
`This needs the PCX service, which is switched off in config.yml (<setting>).`, where `<setting>`
is `service.enabled` or the command's own switch.

Changes take effect with `/xh reload`, at once: switching `updates`, `announcements` or
`compatibility` on asks the service right away instead of at the next six-hourly check, and
switching all three off stops the six-hourly check. `/xh info` shows `PCX service: on` while the
check runs.

## When the service cannot be reached

xHomes works exactly the same. Each request waits at most a few seconds in the background and never
holds up the server, a reload or a command. A failed check is one line in the console with
`debug: true` and nothing otherwise; xHomes keeps what it knew and tries again at the next check.
Only the commands an admin runs report a failure, to that admin, each in its own words:

- `/xh changelog`, when it has no answer from the service yet:
  `The PCX service could not be reached (no answer); try again later.` With an earlier answer it
  lists that one and does not ask again.
- `/xh language download de`:
  `The de messages could not be downloaded: the PCX service cannot be reached (...)`.
- `/xh report confirm`: `The report could not be sent: the PCX service cannot be reached (...)`.
  `/xh report` itself only prepares the report and never contacts the service.

To see whether the server can reach the service, run `/xh changelog` after a start whose check
failed: it asks right away and either lists the releases or answers as above. With `debug: true`
the console also gets one line saying why (`PCX service unreachable: ...`). `/xh reload` asks
the service only when it switches `updates`, `announcements` or `compatibility` on.

For the versions every plugin supports, current announcements and versions to avoid, see
<https://status.pcx.sh/xhomes>.
