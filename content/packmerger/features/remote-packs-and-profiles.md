---
title: Remote packs and profiles
description: Merge packs downloaded from a URL, keep them current on a schedule, and switch whole pack sets with profiles.
order: 100
---

## Remote packs

A remote pack is downloaded from an HTTP(S) URL into `packs/.remote-cache/<alias>.zip` and merged
like any other pack. Put it in the priority order by its alias, without `.zip`. Every key is listed
in [Pack sources](/packmerger/configuration/sources#remote-packs).

```yaml title="config.yml"
priority:
  - "server-textures.zip"
  - "quality-armory"            # the remote pack, by alias

remote-packs:
  quality-armory:
    url: "https://github.com/user/repo/releases/latest/download/pack.zip"
    refresh: "on-startup"
    schedule: "every 6h"
    auth:
      type: "bearer"
      token: "${GITHUB_TOKEN}"
```

### When it is downloaded

| `refresh` | Downloaded |
|---|---|
| `on-startup` (default) | When the plugin starts, and on `/pm reload` |
| `on-reload` | On `/pm reload` |
| `manual` | Only with `/pm fetch` |

Whatever `refresh` says, `/pm fetch` downloads every remote pack again and `/pm fetch <alias>` one
of them, and then merges. A `schedule` also downloads it on a timer.

- **Caching.** ETag and Last-Modified are honoured: an origin that answers `304 Not Modified` keeps
  the cached copy.
- **Failures.** If a download fails but a cached copy exists, the cached copy is used and a warning
  is logged, so a network hiccup does not take your pack offline. If there is no cached copy either,
  the pack is skipped with an error.
- **Size and time limits.** Downloads are written to disk, refused when the announced size is over
  `merge.limits.max-remote-download-mb` (512), and stopped once they pass it. A download that
  receives no data for 60 seconds, or takes more than 10 minutes in total, is stopped; the cached
  copy keeps being used.
- **Plain HTTP** is refused unless `allow-http: true` is set.
- **Removing it.** Delete the entry from `remote-packs`; its cached copy is deleted on the next
  merge.
- **Logs.** The console shows the configured URL, never the one with environment variables filled
  in, so tokens in the URL are not logged.

### Scheduled refresh

`schedule` downloads the pack again on its own, on top of `refresh`, and merges only when the zip's
bytes changed. A `304`, a matching `sha256` pin, or a download with identical bytes causes no merge.

| Form | Example | Meaning |
|---|---|---|
| Interval | `every 30m` | 30 minutes after the previous check. Units `m`, `h`, `d`; at least one minute. |
| Cron | `0 4 * * *` | Five fields in the server's time zone: minute, hour, day of month, month, day of week. |

Cron fields take `*`, numbers, ranges (`1-5`), lists (`1,15`) and steps (`*/15`). Day of week is 0
to 7, where 0 and 7 are both Sunday. Names such as `MON` and `JAN` are not supported. Checks run
once a minute, and `/pm fetch` shows the next scheduled check. An invalid schedule is logged and
ignored; the pack still follows its `refresh`.

### Pinning with sha256

`sha256: "<64 hex digits>"` pins a remote pack to one exact zip:

- a download with another hash is thrown away and logged;
- a cached copy with another hash (after you change the pin) is never merged: it is set aside as
  `<alias>.zip.unpinned`, replaced once a download matches the pin, and used again if you change the
  pin back to match it;
- while the cached copy matches the pin, nothing is downloaded at all.

An invalid pin skips the pack with a warning, so unverified content is never merged by mistake.

:::caution
PackMerger only checks a remote pack the way it checks every pack during a merge. You are trusting
whatever is at the URL. Point at a fixed release where you can, and pin it with `sha256`.
:::

### Private sources

```yaml title="config.yml"
remote-packs:
  internal-ui:
    url: "https://artifacts.internal.example.com/packs/ui-latest.zip"
    refresh: "on-reload"
    auth:
      type: "basic"
      username: "${ARTIFACT_USER}"
      password: "${ARTIFACT_PW}"
```

`${NAME}` reads an environment variable of the server process, in `url`, `token`, `username` and
`password`, so secrets do not have to be written in `config.yml`.

## Profiles

A profile is a whole pack composition: its own `priority` list and its own `server-packs`. Switch
between them in one step, for seasonal events or to try a different set of packs.

```yaml title="config.yml"
active-profile: "default"
profiles:
  default:
    priority:
      - "main-pack.zip"
      - "ui-overhaul.zip"
    server-packs: {}
  halloween:
    priority:
      - "halloween-overlay.zip"
      - "main-pack.zip"
      - "ui-overhaul.zip"
    server-packs:
      survival:
        additional:
          - "halloween-survival.zip"
        exclude: []
```

- When `active-profile` names a profile, its `priority` and `server-packs` replace the top-level
  ones. When it is empty, or there is no `profiles` section, the top-level lists are used.
- An `active-profile` that names no profile logs a warning and the top-level lists are used.
- `/pm profile` lists the profiles with their number of packs and marks the active one.
- `/pm profile switch halloween` sets `active-profile`, saves `config.yml`, reloads the settings and
  merges with the new profile.
- While a profile is active, `/pm priority` changes that profile's `priority` list.

Packs outside the profile's `priority` list that are still in `packs/` are merged as unlisted packs,
below the listed ones. To keep a pack out of a profile, take it out of `packs/`, or `exclude` it in
the profile's `server-packs` for each server.
