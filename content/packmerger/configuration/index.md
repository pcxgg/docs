---
title: Configuration overview
description: How PackMerger's config.yml is laid out, the top-level options, and complete examples for common setups.
sidebar_label: Overview
---

PackMerger is configured in `plugins/PackMerger/config.yml`. The file is written on first start,
with a comment above every option. Edit it, then run `/pm reload`.

## Files

| File | What it holds |
|---|---|
| `plugins/PackMerger/config.yml` | Every setting, described on these pages |
| `plugins/PackMerger/messages_en.yml` | The text of the command replies; see [Messages](/packmerger/messages) |
| `plugins/PackMerger/messages_<code>.yml` | A translation of the messages, used when `language` is `<code>` |
| `plugins/PackMerger/config.last-good.yml` | A copy of the last `config.yml` that loaded, used when `config.yml` is not valid YAML; written by PackMerger |
| `plugins/PackMerger/dismissed-warnings.yml` | Warnings hidden with `/pm fixup dismiss`; written by PackMerger |
| `config.properties` in the proxy plugin's folder | The Velocity and BungeeCord plugin's settings; see [Proxies](/packmerger/features/proxies#proxy-configuration) |

## How settings are read

- **Missing keys use their default.** Every option on these pages has a default, and a file that
  lacks an option behaves as if the default were written there.
- **Older files are updated.** A `config.yml` with an older `config-version` is updated on
  start-up and on `/pm reload`. Keys that moved are rewritten (the old `update-check` section becomes `service`, and
  `update-check.enabled: false` becomes `service.enabled: false`), and `config-version` is set to
  the current version, or added when the file has none. Every other line and comment stays as you
  wrote it, and the file as it was is kept as `config.v<version>-backup.yml`. Options the file does
  not list are not added; they use their defaults, and the console says so.
- **`config-version`** is the config format version. Do not edit it by hand. The
  `config.yml reports version ...` notice only appears when the update above failed and the file
  is read as it is; the console line before it says why. While PackMerger runs on
  `config.last-good.yml` (below) and that copy is older, the notice names `config.last-good.yml`.
- **A broken file never turns into the defaults.** Every `config.yml` that loads, at start-up and on
  `/pm reload`, is saved as `config.last-good.yml`. When `config.yml` is not valid YAML at start-up,
  PackMerger runs with that copy, so the merge order, upload and distribution settings stay what
  they were, and the console says so, naming the line and column of the problem:
  `config.yml cannot be used (config.yml is not valid YAML (... at line 12, column 3)). PackMerger
  runs with the last configuration that loaded (config.last-good.yml) until config.yml is fixed;
  then run /pm reload.` Without a copy (the first start), PackMerger runs on the defaults but does
  nothing on its own: no automatic merge, upload or file watching, and no PCX service request,
  until the file is fixed and `/pm reload` is run. A broken `config.yml` is never updated or
  overwritten, and the copy is only ever written from a file that loaded.
- **A single bad value** (the file is valid YAML) falls back to that option's default, with a
  console line naming the key.
- **Environment variables.** Secrets can be read from the server process's environment instead of
  being written in the file: write `"${NAME}"`. This works in `upload.polymath.secret`, every
  `upload.s3` value that is a credential (`access-key`, `secret-key`), `distribution.proxy-secret`,
  `notifications.discord.webhook-url`, and a remote pack's `url` and `auth` values. An unset
  variable is reported in the console.
- **Reloading.** `/pm reload` applies every change. When `config.yml` is not valid YAML, the reload
  changes nothing: the settings in use stay, and you are told why
  (`Reload failed: config.yml is not valid YAML (... at line 12, column 3). The settings in use are
  unchanged; fix the file and run /pm reload.`). A few commands also save `config.yml` for you:
  `/pm priority`, `/pm profile switch` and `/pm verbose on|off`; they refuse while the file is not
  valid YAML, so it is never overwritten.

## Sections

| Section | Page |
|---|---|
| `config-version`, `server-name`, `priority`, `server-packs`, `active-profile`, `profiles`, `language`, `log-level`, `notifications`, `service` | This page |
| `remote-packs`, `plugin-packs` | [Pack sources](/packmerger/configuration/sources) |
| `merge` | [Merge settings](/packmerger/configuration/merge) |
| `upload` | [Upload settings](/packmerger/configuration/upload) |
| `distribution` | [Distribution settings](/packmerger/configuration/distribution) |
| `validation` | [Validation settings](/packmerger/configuration/validation) |
| `bedrock` | [Bedrock and Geyser](/packmerger/features/bedrock#configuration) |

## Server identity and pack order

| Key | Type | Default | What it does |
|---|---|---|---|
| `config-version` | number | `12` | The config format version. PackMerger updates an older file to the current one on start-up and on `/pm reload`; do not edit. |
| `server-name` | text | `""` | This server's name, used to find its entry in `server-packs`, to name its output file and its Polymath id, and to make its pack id. Empty reads `server-name` from `server.properties`, and uses `default` if that is missing or empty. |
| `priority` | list of text | `["main-pack.zip", "ui-overhaul.zip", "custom-models.zip"]` in the bundled file, empty if the key is absent | The merge order, highest priority first. A zip pack is named with its `.zip`, an unzipped folder by its folder name, and a remote, plugin or API pack by its alias. Names that match no pack are ignored. |

Packs that are in `packs/` (or staged as plugin, remote or API packs) but not in `priority` are
still merged, below every listed pack, sorted by name: `01-base.zip` is above `02-extras.zip`.
[How merging works](/packmerger/features/merging#priority-order) has the details.

:::tip
The bundled `priority` list names three example packs. Replace them with your own; names that do
not exist are skipped without an error, so a leftover example does no harm, but it is confusing in
`/pm priority list`.
:::

### server-packs

Lets each server on a network merge a slightly different pack from the same `config.yml`. Each key
is a server name, matched against `server-name` without regard to case.

| Key | Type | Default | What it does |
|---|---|---|---|
| `server-packs.<server>.additional` | list of text | `[]` | Packs merged on this server only, below everything else |
| `server-packs.<server>.exclude` | list of text | `[]` | Packs left out on this server |

```yaml title="config.yml"
server-packs:
  lobby:
    additional:
      - "lobby-textures.zip"
    exclude: []
  survival:
    additional:
      - "survival-textures.zip"
    exclude:
      - "ui-pack.zip"
```

A server with an entry here writes its merged pack to `output/<server-name>-merged-pack.zip`
instead of `output/merged-pack.zip`.

:::note
A pack in `packs/` that no list mentions is merged on every server, as an unlisted pack. To keep a
pack to one server, list it in that server's `additional` and in every other server's `exclude`,
or keep it out of the other servers' `packs/` folders.
:::

### Profiles

A profile is a named `priority` list with its own `server-packs`. When `active-profile` names a
profile, its lists replace the top-level `priority` and `server-packs`. Switch with
`/pm profile switch <name>`. See [Profiles](/packmerger/features/remote-packs-and-profiles#profiles).

| Key | Type | Default | What it does |
|---|---|---|---|
| `active-profile` | text | `""` | The profile in use. Empty uses the top-level lists. A name that is not under `profiles` logs a warning and uses the top-level lists. |
| `profiles.<name>.priority` | list of text | `[]` | The profile's merge order |
| `profiles.<name>.server-packs` | section | `{}` | The profile's per-server packs, written like the top-level `server-packs` |

## Language

| Key | Type | Default | What it does |
|---|---|---|---|
| `language` | text | `"en"` | The language of the messages. `en` uses `messages_en.yml`; another code, such as `de` or `pt_br`, uses `messages_<code>.yml` in the plugin folder, and any message it lacks is shown in English. Get a published translation with `/pm language download <code>`. A file that does not exist logs a warning and English is used; a value that is not a language code is read as `en`. |

## Logging

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `log-level` | text | `"info"` | `debug`, `info`, `warning`, `error` | The lowest level shown in the console. `debug` logs every file merge, pack send, resource pack status, validation check and file watcher event. `/pm verbose on` and `off` switch between `debug` and `info` and save the choice here. |

## Notifications

`notifications.discord` posts to a Discord webhook when something needs your attention. It is off
until `enabled` is `true` and `webhook-url` is set. See
[Discord notifications](/packmerger/integrations#discord-notifications) for what each event means
and the template placeholders.

| Key | Type | Default | What it does |
|---|---|---|---|
| `notifications.discord.enabled` | true/false | `false` | Turns the webhook on |
| `notifications.discord.webhook-url` | text | `""` | The webhook URL. Must start with `https://`; `${NAME}` reads it from an environment variable. |
| `notifications.discord.username` | text | `"PackMerger"` | The name the messages are posted under |
| `notifications.discord.events.rollback` | true/false | `true` | A merge failed validation and the previous pack stays live |
| `notifications.discord.events.upload-failure` | true/false | `true` | An upload failed on every provider |
| `notifications.discord.events.hosting-health` | true/false | `true` | Hosting has a problem (a fallback is in use, the self-host check failed, the self-host URL is not reachable from outside), and again once it clears |
| `notifications.discord.events.publish` | true/false | `false` | A pack with new content was published |
| `notifications.discord.rate-limit.per-event-seconds` | number | `300` | At most one message per event in this time; later ones are counted and the count is added to the next message |
| `notifications.discord.rate-limit.max-per-minute` | number | `10` | At most this many messages a minute in total |
| `notifications.discord.templates.<name>` | text | built in | Replaces one message. Names: `rollback`, `upload-failure`, `hosting-problem`, `hosting-recovered`, `publish`. |

## PCX service

At start-up and every six hours PackMerger asks the PCX service (`api.pcx.sh`) what is new for
PackMerger: a newer release, announcements from the author, and whether this Minecraft version or
this PackMerger version has a known problem. Nothing about your server is sent with the check;
the request only carries the PackMerger version. The answer is logged and told on join to players
with `packmerger.service`; it never changes anything on its own, and when the service cannot be
reached PackMerger works exactly the same. The same section switches the three commands that use
the service. `/pm reload` applies a change to these switches at once: switching `updates`,
`announcements` or `compatibility` on asks the service right away, and with all three off the
six-hourly check stops. See [Updates and reports](/packmerger/features/updates-and-reports).

| Key | Type | Default | What it does |
|---|---|---|---|
| `service.enabled` | true/false | `true` | Off: PackMerger never contacts the service, and every switch below is off too |
| `service.updates` | true/false | `true` | Tell admins about a newer release |
| `service.announcements` | true/false | `true` | Show the author's announcements, each once (`critical` ones on every start) |
| `service.compatibility` | true/false | `true` | Warn when this Minecraft version needs a newer PackMerger, or this version has a known problem |
| `service.changelog` | true/false | `true` | Allow `/pm changelog` |
| `service.languages` | true/false | `true` | Allow `/pm language download <code>` |
| `service.reports` | true/false | `true` | Allow `/pm report`, which sends nothing until an admin confirms |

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

## Example setups

### A single server with its own packs

Two packs of your own in `packs/`, hosted by the built-in web server, sent on join, required.

```yaml title="config.yml"
priority:
  - "server-textures.zip"      # wins clashes
  - "ui-overhaul"              # an unzipped folder

upload:
  provider: "self-host"
  self-host:
    port: -1                   # Minecraft port + 1
    public-host: "play.example.com"

distribution:
  required: true
  enforce-required:
    enabled: true
  on-new-pack:
    action: "notify"
```

### An item plugin plus your own textures

Oraxen generates a pack; your textures must win clashes, and Oraxen must stop sending its own pack.

```yaml title="config.yml"
priority:
  - "server-textures.zip"
  - "oraxen"                   # staged from plugins/Oraxen/pack/pack.zip

plugin-packs:
  enabled: true
  merge-delay-seconds: 10      # let Oraxen finish building on startup
```

Then run `/pm fixup oraxen` once and `/oraxen reload all`. See [Plugin packs](/packmerger/features/plugin-packs).

### A panel-hosted server behind a CDN

The panel gave the server a second port, and a CDN serves `https://cdn.example.com/rp.zip` from
`http://<server>:25570/pack`. If the server cannot reach itself through the CDN, the check only
warns.

```yaml title="config.yml"
upload:
  provider: "self-host"
  self-host:
    port: 25570
    public-url: "https://cdn.example.com/rp.zip"
```

### Self-host with Cloudflare R2 as the fallback

```yaml title="config.yml"
upload:
  provider: "self-host"
  fallback: ["s3"]             # used when self-host can't be reached
  s3:
    endpoint: "https://<account-id>.r2.cloudflarestorage.com"
    region: "auto"
    bucket: "my-packs"
    access-key: "${S3_ACCESS_KEY}"
    secret-key: "${S3_SECRET_KEY}"
    public-url-base: "https://packs.example.com"
```

### A Velocity network with one pack

The lobby merges the pack and pushes it to the proxy; the proxy offers it everywhere. See
[Proxies](/packmerger/features/proxies) for the proxy side.

```yaml title="config.yml (lobby backend)"
distribution:
  enabled: true
  proxy-notify: true
  proxy-secret: "${PACKMERGER_SECRET}"
  proxy-handshake:
    enabled: true
```
