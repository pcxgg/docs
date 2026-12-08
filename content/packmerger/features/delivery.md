---
title: Delivery
description: How and when PackMerger sends the pack to players - on join, before join, retries, required packs and new packs.
order: 40
---

Once a pack is published, PackMerger sends it to players. Every option mentioned here is in
[Distribution settings](/packmerger/configuration/distribution). `/pm status` shows the path in use
on its `Delivery` line.

## On every join

The Minecraft client drops server resource packs when it disconnects, so PackMerger sends the pack
on every join, `join-delay-ticks` (20, one second) after the player joins. The client keeps
downloads by SHA-1, so an unchanged pack is applied from its own cache without being downloaded
again.

- **One pack id.** PackMerger always sends its pack under the same id, derived from `server-name`
  (with `proxy-notify` on, the network id the proxy plugin uses). Sending it again replaces
  PackMerger's own pack on the client; packs from a proxy or other plugins are never removed. With
  `use-add-resource-pack: false` (the default) PackMerger removes its previous pack and then sends;
  with `true` it only sends and the client swaps it in place.
- **Early joiners.** A player who joins before any pack has been published is remembered and sent
  the pack the moment the first one is published, whatever `on-new-pack` says.
- **Available from the first second.** On startup and after `/pm reload`, the merged pack from the
  last run is published again straight away, before the (delayed) merge. Players who join early get
  a pack, and a first merge that fails validation really leaves the previous pack live.
- **Bedrock players.** With `skip-bedrock-players` (on by default), players who join through Geyser
  are not sent the Java pack. They are recognised through the Floodgate API, the Geyser API, or
  both, whichever is installed.
- **Prompt.** `prompt-message` replaces the text of the client's prompt (MiniMessage). Empty keeps
  Minecraft's default.

## Before join (configuration phase)

With `configuration-phase.enabled: true`, on Paper and Folia 1.21.7 and newer, the pack is offered
while the client is still connecting, the way vanilla sends the pack in `server.properties`.
Players enter the world with it already applied, instead of seeing the prompt after they arrive.

- The connection waits for the client's answer, up to `timeout-seconds` (60).
- A player who loaded the pack is not sent it again at join.
- With `required` and `enforce-required`, a player who declines is disconnected before joining.
- A failed or timed-out download, a pack published while the player was connecting, and every later
  send (new packs, `/pm apply`, retries) use the join-time send instead.
- On Spigot and on Paper before 1.21.7, a notice is logged and the pack is sent at join.
- It is not used while the [proxy handshake](/packmerger/features/proxies#the-handshake) is on.

## Retries

When a client reports `FAILED_DOWNLOAD` or `DISCARDED` for PackMerger's pack, PackMerger sends it
again after `retry.delay-ticks` (40, two seconds), up to `retry.max-attempts` (3) times per session.
Status reports about other plugins' packs are ignored.

Two statuses are not retried, because sending again cannot fix them. The console explains what to
check instead:

| Status | What it means | Where to look |
|---|---|---|
| `INVALID_URL` | The client could not use the URL | The URL is not a full `http(s)` URL the client can reach: check `upload.self-host.public-url`, or your S3 or Polymath URL |
| `FAILED_RELOAD` | The pack downloaded, but the client failed to apply it | The client's `latest.log` for the resource reload error, and `/pm validate` |

When the retries run out, the console logs `Resource pack delivery to <player> failed ... giving up
for this session` with the URL. `/pm apply <player>` sends it again.

## Required packs

| Setting | Effect |
|---|---|
| `required: true` | The client's prompt has no "proceed without" button. Nobody is kicked by PackMerger. |
| `required: true` and `enforce-required.enabled: true` | PackMerger also kicks a player who declines, or whose download still fails after the retries, with `enforce-required.kick-message`. |

`INVALID_URL` and `FAILED_RELOAD` never kick, because they point at a hosting or pack problem that
would lock everyone out.

```yaml title="config.yml"
distribution:
  required: true
  enforce-required:
    enabled: true
    kick-message: "<red>This server requires its resource pack.</red> <gray>Rejoin and accept it to play.</gray>"
  prompt-message: "<yellow>This server uses custom items. Please accept the pack.</yellow>"
```

## When a new pack is published

A merge with the same content as the published pack has the same SHA-1 and is not a new pack:
nothing happens. When the content did change, `on-new-pack.action` decides what happens to players
who are online:

| Action | What happens |
|---|---|
| `none` | Nothing; players get the new pack on their next join. |
| `notify` (default) | Players with `packmerger.notify` (everyone, by default) get `on-new-pack.notify-message`. |
| `resend` | Every online player is sent the new pack straight away. This may interrupt play while it loads. |

## Sending by hand

`/pm apply` sends the current pack to every online player, and `/pm apply <player>` to one player or
a selector. Both follow the same rules as the join-time send: nothing is sent while
`distribution.enabled` is `false`, and Bedrock players are skipped.

## Turning delivery off

With `distribution.enabled: false`, the pack is still merged and uploaded, but this server never
sends it. Use this on network backends when the proxy plugin delivers the pack; see
[Proxies](/packmerger/features/proxies).
