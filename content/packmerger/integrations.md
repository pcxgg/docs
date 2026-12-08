---
title: Integrations
description: Discord notifications, the plugins PackMerger works with, PlaceholderAPI and metrics.
order: 50
---

## PlaceholderAPI

PackMerger has no PlaceholderAPI placeholders and does not use PlaceholderAPI. Plugins that need the
pack's URL or SHA-1 can read them through the [API](/packmerger/developers).

## Command hooks

PackMerger does not run commands on events. To react to a merge, an upload or a failed validation,
use [Discord notifications](#discord-notifications) or the [Bukkit events](/packmerger/developers#events).

## Discord notifications

`notifications.discord` posts to a Discord webhook when something needs your attention. Set it up:

1. In Discord, open the channel's settings, then Integrations, Webhooks, and create a webhook. Copy
   its URL.
2. Put the URL in an environment variable of the server process (recommended), or straight into
   `webhook-url`.
3. Turn it on and run `/pm reload`:

```yaml title="config.yml"
notifications:
  discord:
    enabled: true
    webhook-url: "${PACKMERGER_DISCORD_WEBHOOK}"
    username: "PackMerger"
    events:
      rollback: true
      upload-failure: true
      hosting-health: true
      publish: false
    rate-limit:
      per-event-seconds: 300
      max-per-minute: 10
```

The URL must start with `https://`. An unset variable or a wrong URL is logged, and nothing is sent.
The webhook's token is never logged.

### Events

| Event (`events.<name>`) | Posted when | Template | Placeholders |
|---|---|---|---|
| `rollback` (on) | A merge failed validation and the previous pack stays live | `rollback` | `{server}`, `{errors}`, `{warnings}` |
| `upload-failure` (on) | An upload (after a merge or a re-publish) failed on every provider | `upload-failure` | `{server}`, `{error}` |
| `hosting-health` (on) | The pack is hosted through a fallback, the self-host check failed, or the self-host URL is not reachable from outside (checked on each publish) | `hosting-problem` | `{server}`, `{detail}` |
| `hosting-health` (on) | That problem has cleared | `hosting-recovered` | `{server}`, `{provider}` |
| `publish` (off) | A pack with new content was published | `publish` | `{server}`, `{sha1}`, `{url}`, `{provider}` |

`{url}` has its query string removed, so a signed S3 URL is not posted. Unknown placeholders become
empty.

### Templates

Leave a template out to use the default. Discord Markdown and `:emoji:` codes work. Mentions are
turned off, so an error text can never ping anyone.

```yaml title="config.yml"
notifications:
  discord:
    templates:
      rollback: ":warning: **{server}**: the merged pack failed validation ({errors} errors, {warnings} warnings); the previous pack stays live."
      upload-failure: ":x: **{server}**: pack upload failed; players keep the previous pack. {error}"
      hosting-problem: ":warning: **{server}**: {detail}"
      hosting-recovered: ":white_check_mark: **{server}**: pack hosting is healthy again ({provider})."
      publish: ":package: **{server}**: published pack `{sha1}` through {provider}."
```

These are the defaults.

### Rate limits

Posts are sent in the background, never on the server thread. At most one message per event is sent
every `per-event-seconds` (300); later ones are counted, and the count is added to the next message.
At most `max-per-minute` (10) messages are sent in total. When Discord answers `429`, sending pauses
for as long as Discord asks.

For running the Discord server itself, see [Kovu](/more/kovu), a Discord bot from the maker of
the PCX plugins.

## Plugins PackMerger works with

| Plugin | What PackMerger does |
|---|---|
| Oraxen, Nexo, ItemsAdder, ModelEngine, EliteMobs, FreeMinecraftModels, Nova, BetterHUD, ValhallaMMO, vane-core, BackpackPlus, BetterStructures, CannonRTP, EternalTD, InfiniteVehicles, MegaBlockSurvivors, ResurrectionChest, BetterModel, MythicCrucible, CraftEngine, MMOInventory, RealisticSurvival | Merges the pack they generate. See [Plugin packs](/packmerger/features/plugin-packs). |
| ItemsAdder, Oraxen, Nexo, CraftEngine | Reports when they also host or send their own pack, and `/pm fixup` turns that off. See [Other plugins hosting their own pack](/packmerger/features/plugin-packs#other-plugins-hosting-their-own-pack). |
| ViaVersion | Reads each player's client protocol to send them a [per-client-version pack](/packmerger/features/client-versions). |
| Floodgate, Geyser | Recognises Bedrock players so they are not sent the Java pack. |
| Geyser | Receives the converted Bedrock pack and item mappings. See [Bedrock and Geyser](/packmerger/features/bedrock). |
| Polymath | Hosts the pack. See [Hosting](/packmerger/features/hosting#polymath). |
| Any other plugin | Can add its pack and react to merges through the [API](/packmerger/developers). |

PackMerger declares no dependencies on any of them; each integration switches on when the plugin is
installed.

## Metrics

PackMerger reports anonymous usage statistics to [bStats](https://bstats.org/plugin/bukkit/PackMerger/32086)
(server count, versions and similar). Nothing that identifies a player is sent. To opt out, set
`enabled: false` in `plugins/bStats/config.yml`; that turns bStats off for every plugin on the
server.
