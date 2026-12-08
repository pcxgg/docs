---
title: Proxies
description: Offer the pack from a Velocity or BungeeCord proxy - the proxy plugins, their config.properties, signed messages, the handshake and per-server packs.
order: 80
---

On a network, players move between backends. If every backend sends the pack itself, players are
asked again on every switch. PackMerger's proxy plugins offer the pack once per session from the
proxy, under one stable pack id, so an update or a server switch replaces the pack in place instead
of stacking a second copy.

| Jar | Proxy | Java |
|---|---|---|
| `packmerger-velocity-<version>.jar` | Velocity 3.4 and newer | 21 or newer |
| `packmerger-bungee-<version>.jar` | BungeeCord 1.21 and newer, and its forks | 17 or newer |

Both are built from the same core and behave the same, apart from the
[BungeeCord differences](#bungeecord-differences). They do not host anything: they reuse whatever
hosting your backends use, and only need the pack's URL and SHA-1. The step-by-step network setup
is in [Networks and stored files](/packmerger/networks).

:::caution[Update the proxy and the backends together]
Messages between the backends and the proxy plugin carry a protocol version. Each side refuses
messages of another version and logs which side runs the older PackMerger. Always install the same
release on the proxy and on every backend.
:::

## Getting the pack to the proxy

Two ways, which can be combined:

- **Pushed by a backend.** Set `distribution.proxy-notify: true` on the backend (or backends) that
  merge the pack. After every new upload, the backend sends the URL and SHA-1 (and any
  [per-client-version variants](/packmerger/features/client-versions)) to the proxy over the
  `packmerger:pack` plugin channel. Plugin messages travel through a connected player, so when
  nobody is online the push waits for the next player who joins; `/pm status` shows
  `Proxy link: ... update pending until a player joins` meanwhile.
- **Written in the proxy's config.** Set `url=` (and `sha1=`) in the proxy plugin's
  `config.properties`. It is used until a backend publishes a pack.

The proxy stores what it was sent in `state.properties`, so a proxy restart keeps offering the last
pushed pack. A `url=` you edit in `config.properties` takes over again on the next proxy start or
`/pmproxy reload`. With `resend-on-update=true` (the default), players already online are offered
an updated pack straight away.

## Signing the messages

Set the same long random secret as `secret=` in the proxy's `config.properties` and as
`distribution.proxy-secret` in every backend's `config.yml`. On both sides, `${NAME}` reads an
environment variable. Messages are then signed with HMAC-SHA256, and the proxy refuses unsigned,
forged and replayed (older) updates, so a backend without the secret cannot replace the network
pack.

Without a secret, the proxy accepts any backend's update and logs a warning on startup, and the
handshake below cannot work. BungeeCord requires a secret.

## One pack, or one per server

| `mode=` | What the proxy offers |
|---|---|
| `network` (default) | One pack everywhere: the latest one a backend published (or `url=` until then). If several backends run PackMerger with `proxy-notify`, list the one that owns the network pack in `accept-from=`; the proxy warns when two backends publish competing packs. |
| `per-server` | Each backend's own pack, offered when a player connects to that backend. Backends that never published one get `url=`. The pack replaces the previous server's in place. |

## Avoiding a double send

When the proxy offers the pack, the backends must not send it as well, or players are offered it
twice. Either:

- set `distribution.enabled: false` on the backends, so only the proxy sends it; or
- turn on [the handshake](#the-handshake), so the backends send only when the proxy does not.

PackMerger warns about a double send on startup. With `proxy-notify: true`, the backend sends its
pack under the proxy's pack id, so even when both offer it, the second offer replaces the first and
players never end up with two copies; they may still see two prompts.

## The handshake

`distribution.proxy-handshake.enabled` (off by default) makes the proxy the deliverer and keeps each
backend as a fallback:

1. A player reaches a backend. The proxy offers the pack (Velocity) or asks the backend to send it
   (BungeeCord).
2. The proxy tells that backend, in a message signed with the shared secret, which pack it delivers
   to that player.
3. If it is the backend's own pack (same SHA-1), the backend does not send it again. If the proxy
   says nothing within `timeout-ticks` (60, three seconds), or delivers a different pack, the
   backend sends its own pack as usual.

So players are offered the pack once while the proxy plugin works, and still get it when the plugin
is missing, misconfigured or down.

The handshake needs `distribution.proxy-secret` (unsigned confirmations are ignored), keeps
`distribution.enabled: true`, delays the join-time send to `timeout-ticks` (or `join-delay-ticks`,
if longer), and turns [configuration-phase delivery](/packmerger/features/delivery#before-join-configuration-phase)
off. `/pm status` shows it on the `Delivery` and `Proxy link` lines. A backend that never gets a
confirmation logs `No acknowledgement from the proxy for <player> within <n> ticks` once, asking
whether the PackMerger proxy plugin is installed with the same secret.

## BungeeCord differences

BungeeCord has no API for sending resource packs, so the Bungee plugin cannot send the pack itself.
It asks PackMerger on the backend the player is on to send it, with a signed request, about a
second after the player reaches the backend. That means:

- `secret=` and `distribution.proxy-secret` are required; backends refuse unsigned requests. Without
  a secret the Bungee plugin logs a severe message on startup and sends nothing.
- PackMerger must be installed on the backends players connect to (with
  `distribution.enabled: false` there, or the handshake on). The proxy asks once per pack and
  session: a player whose backend has no PackMerger gets the pack only after the next update, or
  their next login on a backend that has it.
- `ip_forward: true` must be set in BungeeCord's `config.yml`, and the backends must accept it
  (`bungeecord: true` in `spigot.yml`, or Paper's proxy settings), so the backend sees the same
  player UUID as the proxy. Requests are for one player's UUID; without forwarding the UUIDs differ
  and the backend refuses them with `the offer is for another player`.

## Proxy configuration

The proxy plugin's settings are in `config.properties`, in `plugins/packmerger/` on Velocity and
`plugins/PackMerger/` on BungeeCord. The file is created with comments on first start; keys a later
release adds are appended to an existing file.

| Key | Default | What it does |
|---|---|---|
| `url` | empty | Download URL of the pack to offer until a backend publishes one. Optional. |
| `sha1` | empty | SHA-1 (hex) of the pack at `url`. Optional, but without it clients download again every time. |
| `required` | `false` | Sends the pack with the client's "required" flag |
| `prompt` | empty | Plain-text prompt shown with the offer. Empty uses Minecraft's default. |
| `secret` | empty | The shared secret; the same value as `distribution.proxy-secret` on every backend. `${NAME}` reads an environment variable. Required for BungeeCord. |
| `mode` | `network` | `network` or `per-server` (see above). An unknown value logs a warning and uses `network`. |
| `accept-from` | empty | `network` mode: comma-separated proxy server names allowed to publish the network pack. Empty accepts any backend. |
| `resend-on-update` | `true` | Offers an updated pack to players who are already online; the pack keeps its id, so the client swaps it in place |

```properties title="config.properties"
url=
sha1=
required=false
prompt=
secret=${PACKMERGER_SECRET}
mode=network
accept-from=lobby
resend-on-update=true
```

## Proxy commands

`/pmproxy` (alias `/packmergerproxy`) needs `packmerger.proxy.admin`; the proxy console can always
run it.

- `/pmproxy status` shows the plugin version and message protocol, the mode (and `accept-from`),
  whether a secret is set, `required` and `resend-on-update`, the network pack or the fallback,
  every backend's last published pack with its variants, and how many players were offered a pack
  this session.
- `/pmproxy reload` reads `config.properties` again without a restart. Remembered packs are kept, an
  edited `url=` takes over, and a changed pack is offered to online players when
  `resend-on-update=true`.

## Proxy log messages

| Message | Meaning |
|---|---|
| `no pack yet. Set 'url' in .../config.properties or enable distribution.proxy-notify on a backend.` | Nothing to offer yet |
| `no 'secret' set in config.properties: pack messages are not ...` | Running without a secret; any backend can replace the pack |
| `ignored a pack message from <server>: bad signature (the secrets on the proxy and the backend differ)` | The secrets differ between that backend and the proxy |
| `ignored a pack message from <server>: the message is not signed` | The backend has no `distribution.proxy-secret` while the proxy has a secret |
| `ignored a pack message from <server>: '<server>' is not listed in accept-from` | That backend is not allowed to publish the network pack |
| `ignored a pack message from <server>: older than the pack it already published` | A replayed or out-of-order message was refused |
| `backends '<a>' and '<b>' both publish a pack, but network mode offers only one` | Set `accept-from=` or `mode=per-server` |
| `pack messages from <server> are signed, but this proxy has no secret to check them` | Set `secret=` on the proxy |
