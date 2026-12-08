---
title: Distribution settings
description: The distribution section of config.yml - how and when the pack is sent, retries, required packs, new packs, client-version variants and the proxy link.
order: 40
---

The `distribution` section decides how the pack reaches players. [Delivery](/packmerger/features/delivery)
explains the flow; this page lists the keys.

## Sending

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `distribution.enabled` | true/false | `true` | | Sends the pack to players. With `false` the pack is merged and uploaded but this server never sends it, not even with `/pm apply`; use it when a proxy plugin delivers the pack. |
| `distribution.required` | true/false | `false` | | Marks the pack as required in the request: the client's prompt has no "proceed without" button. On its own it kicks nobody. |
| `distribution.enforce-required.enabled` | true/false | `false` | | With `required: true`, kicks a player who declines the pack, or whose download still fails after the retries. `INVALID_URL` and `FAILED_RELOAD` never kick, because they point at a hosting or pack problem that would lock everyone out. |
| `distribution.enforce-required.kick-message` | text (MiniMessage) | `"<red>This server requires its resource pack.</red> <gray>Rejoin and accept it to play.</gray>"` | | The kick message |
| `distribution.prompt-message` | text (MiniMessage) | `""` | | The text shown in the client's prompt. Empty uses Minecraft's default. |
| `distribution.use-add-resource-pack` | true/false | `false` | | `false`: PackMerger removes its own previous pack from the player, then sends the new one. `true`: it only sends, and the client swaps the pack in place (same pack id). Packs from a proxy or other plugins are never removed either way. |
| `distribution.join-delay-ticks` | number | `20` | `0` or more | How long after join the pack is sent, in ticks (20 ticks is one second). 10 to 40 works well. |
| `distribution.skip-bedrock-players` | true/false | `true` | | Does not send the Java pack to Bedrock players who join through Geyser. They are recognised through the Floodgate or Geyser API when one is installed. |

## Configuration phase

Offers the pack while the client is still connecting, the moment vanilla sends the
`resource-pack` from `server.properties`, so players enter the world with the pack already applied.
Needs Paper or Folia 1.21.7 or newer; elsewhere the pack is sent after join and a notice is logged.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `distribution.configuration-phase.enabled` | true/false | `false` | | Turns configuration-phase delivery on. Not used while `proxy-handshake` is on. |
| `distribution.configuration-phase.timeout-seconds` | number | `60` | `1` or more | The longest the connection waits for the client's answer. Large packs on slow connections need longer. |

## Per-client-version variants

`distribution.variants` (default `{}`, off) serves clients that join through ViaVersion a pack built
for their own pack format. Each entry is a band of client protocol numbers. See
[Per-client-version packs](/packmerger/features/client-versions) for when a separate zip is built.

| Key | Type | Allowed | What it does |
|---|---|---|---|
| `distribution.variants.<name>` | section | name: letters, digits, `-`, `_`, at most 32 characters | One band. The name is used in file names, S3 keys and Polymath ids. |
| `distribution.variants.<name>.protocols` | text | a protocol number (`"763"`) or an inclusive range (`"763-765"`) | The client protocols in this band |
| `distribution.variants.<name>.pack-format` | number | `1` or more | The resource pack format of those clients (the major number) |

An invalid entry, or one whose protocols overlap an earlier entry, is ignored with a warning. At
most 32 bands are used.

```yaml title="config.yml"
distribution:
  variants:
    legacy:
      protocols: "763"        # 1.20 / 1.20.1
      pack-format: 15
    pre-overlay-fix:
      protocols: "765"        # 1.20.3 / 1.20.4
      pack-format: 22
```

## Retries

When a client reports `FAILED_DOWNLOAD` or `DISCARDED` for PackMerger's pack, it is sent again.
`INVALID_URL` and `FAILED_RELOAD` are not retried, because sending again cannot fix them; the
console explains what to check instead.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `distribution.retry.max-attempts` | number | `3` | `0` or more | Re-sends per player per session. `0` turns retries off. |
| `distribution.retry.delay-ticks` | number | `40` | `1` or more | How long to wait before each re-send, in ticks (40 is two seconds) |

## New packs

What happens to players who are online when a pack with new content is published. A merge with
identical content has the same SHA-1 and is not a new pack. Players who joined before any pack
existed are always sent the first one, whatever this says.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `distribution.on-new-pack.action` | text | `"notify"` | `none`, `notify`, `resend` | `none`: players get it on their next join. `notify`: players with `packmerger.notify` get the message below. `resend`: every online player is sent the new pack straight away, which may interrupt play. |
| `distribution.on-new-pack.notify-message` | text (MiniMessage) | `"<yellow>[PackMerger]</yellow> <gray>A new resource pack is available. Rejoin or use F3+T to reload.</gray>"` | | The `notify` message. Empty sends nothing. |

## Proxy link

For networks with the PackMerger plugin on Velocity or BungeeCord. See
[Proxies](/packmerger/features/proxies).

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `distribution.proxy-notify` | true/false | `false` | | Pushes every new pack's URL and SHA-1 (and its variants) to the proxy plugin over the `packmerger:pack` plugin channel. A push needs an online player; when nobody is online it waits for the next one to join. |
| `distribution.proxy-secret` | text | `""` | | The shared secret that signs the messages between this server and the proxy plugin (HMAC-SHA256). Use the same value as `secret` in the proxy's `config.properties`. `${NAME}` reads an environment variable. Required for BungeeCord. |
| `distribution.proxy-handshake.enabled` | true/false | `false` | | Lets the proxy plugin deliver the pack while this server stays the fallback: it sends its own pack only when the proxy does not confirm, in time, that it delivers the same one. Needs `proxy-secret`. |
| `distribution.proxy-handshake.timeout-ticks` | number | `60` | `1` or more | How long to wait for the proxy's confirmation, in ticks. BungeeCord asks about a second after the player arrives, so keep this above 20. |

:::caution
Use a long random string for `proxy-secret`, and do not reuse Velocity's player-forwarding secret.
Without a secret, any backend can replace the network pack, and a BungeeCord proxy cannot ask this
server to send the pack at all.
:::

## The whole section

```yaml title="config.yml"
distribution:
  enabled: true
  required: false
  enforce-required:
    enabled: false
    kick-message: "<red>This server requires its resource pack.</red> <gray>Rejoin and accept it to play.</gray>"
  prompt-message: ""
  use-add-resource-pack: false
  join-delay-ticks: 20
  configuration-phase:
    enabled: false
    timeout-seconds: 60
  variants: {}
  retry:
    max-attempts: 3
    delay-ticks: 40
  skip-bedrock-players: true
  on-new-pack:
    action: "notify"
    notify-message: "<yellow>[PackMerger]</yellow> <gray>A new resource pack is available. Rejoin or use F3+T to reload.</gray>"
  proxy-notify: false
  proxy-secret: ""
  proxy-handshake:
    enabled: false
    timeout-ticks: 60
```

:::note
Older configs may still have a `distribution.cache` section. It does nothing; delete it. The pack is
sent on every join, because the client drops server packs when it disconnects, and the client's
own cache (by SHA-1) already avoids downloading an unchanged pack again.
:::
