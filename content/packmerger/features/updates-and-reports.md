---
title: Updates and reports
description: Update notices, announcements and compatibility warnings from the PCX service, and the changelog, language download and error report commands.
order: 110
---

PackMerger keeps its admins informed through the PCX service at `api.pcx.sh`: a newer release, a
note from the author, a warning when this Minecraft version needs a newer PackMerger or when the
running version has a known problem. Three commands use the same service when an admin runs them:
`/pm changelog`, `/pm language download <code>` and `/pm report`.

Everything here is advisory. It never changes the pack, the config or anything players see, every
part can be switched off, and PackMerger works exactly the same when the service cannot be
reached.

## What PackMerger asks, and when

At start-up and then every six hours, PackMerger asks the service one question in the background:
what is new for PackMerger. The request carries nothing about your server: the only thing it says
is the PackMerger version, in its User-Agent. The service keeps nothing about callers and logs no
addresses. Nothing is downloaded or installed on its own.

The check is skipped entirely when `service.updates`, `service.announcements` and
`service.compatibility` are all off. `/pm reload` applies these switches at once: switching one of
them on asks the service right away instead of at the next six-hourly check, and switching all
three off stops the check. `/pm status` shows `PCX service: on` while the check runs, and
`off` otherwise.

## What admins see

The answer is logged in the console, and players with `packmerger.service` (operators, through
`packmerger.admin`) are told when they join:

| Notice | Console | On join |
|---|---|---|
| A newer release, with its link and a one-line summary | Once per server start | Every join |
| This Minecraft version needs a newer PackMerger | Once per server start, as a warning | Every join |
| The running version has a known problem, with the reason and the release that fixes it | Once per server start, as a warning | Every join |
| An announcement from the author | See [Announcements](#announcements) | Once per server start |

The check repeats every six hours; a notice that is already in the console is only logged again
when something changes, such as a newer release.

`packmerger.service` is separate from `packmerger.notify`, which tells every player about a new
resource pack. Giving one does not give the other.

## Announcements

The author can publish a short announcement for PackMerger admins, for example about a problem in
a range of versions. PackMerger only shows the ones that apply to the version it runs.

- An announcement is shown once. Its id is remembered in `plugins/PackMerger/announcements-shown.txt`,
  so it is not repeated after a restart. Delete the file to see them all again.
- A `critical` announcement is never remembered: it is shown again on every start until the author
  withdraws it.
- In the console, `info` announcements are logged as information and `warning` and `critical` ones
  as warnings.
- Each admin sees each current announcement once per server start, on their next join.

Announcements are written in English.

## Compatibility and known problems

The service knows which PackMerger release first supports each Minecraft version, and which
versions have a known problem. When the server's Minecraft version needs a newer PackMerger, or
the running version is one to avoid, PackMerger says so in the console and to admins on join, with
the release to update to (or that there is no fix yet). Nothing else changes: PackMerger keeps
running as before.

## /pm changelog

```text
/pm changelog
```

Lists the last five releases, newest first, each with its date and release notes, and the version
this server runs. It uses the answer of the last check, and asks the service when there is none
yet.

- Permission: `packmerger.admin`.
- Off while `service.changelog` (or `service.enabled`) is `false`.

## Downloading a translation

```text
/pm language download <code>
```

Downloads a published translation of the messages, such as `de` or `pt_br`, and saves it as
`plugins/PackMerger/messages_<code>.yml`. To use it, set `language: "<code>"` in `config.yml` and
run `/pm reload`. See [Messages and languages](/packmerger/messages#languages).

- The file is checked against the SHA-256 the service sends; a file that does not match is not
  saved. It is only ever read as YAML.
- A file you edited is kept: before a download replaces it, the old file is copied to
  `messages_<code>.yml.backup-<date>-<time>`. A file nobody edited is replaced, and one that already
  holds the same text is left alone (`... is already up to date.`).
- `en` is built in; there is nothing to download.
- A translation written for an older release may lack newer messages; those are shown in English.
- Permission: `packmerger.admin`. Off while `service.languages` (or `service.enabled`) is `false`.

## Error reports

When PackMerger logs an error you cannot explain, `/pm report` sends it to the author. Nothing is
ever sent on its own: an admin runs the command, reads what it holds and confirms.

```text
/pm report [notes]
/pm report confirm
```

1. `/pm report`, optionally with a few words about what happened (`/pm report fails after /pm fetch`),
   prepares a report and shows what it holds:
   - the last error PackMerger logged, with its stack trace (or a line saying there was none);
   - the PackMerger, server, Minecraft and Java versions;
   - `config.yml` with every comment removed and every password, key, token, user name, host,
     address, link and webhook replaced by `'[stripped]'`;
   - your notes.

   Every line that would be sent is written to `plugins/PackMerger/report-preview.txt`, so you can
   read all of it first.
2. `/pm report confirm` from the same sender within five minutes sends it (each player, the console
   and RCON have their own pending report). After five minutes, or if you never confirm, nothing is
   sent.
3. You get a link at `paste.pcx.sh`. Pass it on with your bug report: it is the only way back to the
   report.

What happens to it:

- The service strips secrets a second time on arrival: anything that looks like a password, key,
  token, webhook URL, database connection string, credentials in a link or an IP address is replaced
  by `[redacted]`.
- It keeps nothing about the sender: no address, no server name.
- The link cannot be guessed, but anyone who has it can read the report. Reports are deleted after
  30 days.
- Too many reports in a short time answers `Too many reports are being sent right now; try again in
  <seconds> seconds.` PackMerger does not retry on its own.

Permission: `packmerger.admin`. Off while `service.reports` (or `service.enabled`) is `false`.

## Switching it off

Every part has its own switch under `service` in `config.yml`, and `service.enabled` switches them
all off at once:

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
|---|---|---|
| `service.enabled` | `true` | Off: PackMerger never contacts the service, and every part below is off |
| `service.updates` | `true` | Tell admins about a newer release |
| `service.announcements` | `true` | Show the author's announcements |
| `service.compatibility` | `true` | Warn when this Minecraft version needs a newer PackMerger, or this version has a known problem |
| `service.changelog` | `true` | `/pm changelog` |
| `service.languages` | `true` | `/pm language download <code>` |
| `service.reports` | `true` | `/pm report` |

A part works only while both its own switch and `service.enabled` are on. A command whose switch is
off answers `This needs the PCX service, which is switched off in config.yml (service.reports).`,
naming the switch to turn on. `/pm reload` applies a change.

## When the service cannot be reached

Every request runs in the background with a short timeout and never holds up the server, a reload
or a command. When the service is down, blocked by a firewall or the server is offline, the check
logs one line at `debug` level and shows nothing; the notices from the last good answer stay, and
the next check tries again.

Only the commands an admin runs report a failure, to that admin, each in its own words:

- `/pm changelog`, when it has no answer from the service yet:
  `The PCX service could not be reached (no answer); try again later.` With an earlier answer it
  lists that one and does not ask again.
- `/pm language download de`:
  `The de messages could not be downloaded: the PCX service cannot be reached (...)`.
- `/pm report confirm`: `The report could not be sent: the PCX service cannot be reached (...)`.
  `/pm report` itself only prepares the report and never contacts the service.

To see whether the server can reach the service, run `/pm changelog` after a start whose check
failed: it asks right away and either lists the releases or answers as above. With
`log-level: debug` the console also gets one line saying why (`PCX service unreachable: ...`).
`/pm reload` asks the service only when it switches `updates`, `announcements` or `compatibility`
on.

The current state of every PCX plugin, with versions to avoid and recent releases, is also on
[status.pcx.sh](https://status.pcx.sh/packmerger).
