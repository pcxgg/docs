---
title: Permissions
description: Every PackMerger permission node, its default and what it grants.
order: 30
---

## Server plugin

| Permission | Default | Grants |
|---|---|---|
| `packmerger.admin` | Operators | Every `/packmerger` (`/pm`) subcommand, including `/pm changelog`, `/pm language download` and `/pm report`. Also the admin notices on join: a hosting problem (the pack is probably not downloadable), plugins whose packs are not being merged, and other plugins that host their own pack. Includes `packmerger.service`. |
| `packmerger.service` | Operators | The PCX service notices on join: a newer PackMerger release, the author's announcements, and warnings when this Minecraft version needs a newer PackMerger or this version has a known problem. See [Updates and reports](/packmerger/features/updates-and-reports). |
| `packmerger.notify` | Everyone | The chat message sent when a new pack is published and `distribution.on-new-pack.action` is `notify`. |

There are no per-subcommand nodes: `packmerger.admin` is all or nothing. `packmerger.service` is its
only child, so you can give the service notices to staff who should not run commands.

Players do not need any permission to receive the pack itself. Every player is sent it on join
while `distribution.enabled` is `true`, except Bedrock players when
`distribution.skip-bedrock-players` is on.

## Proxy plugins

| Permission | Default | Grants |
|---|---|---|
| `packmerger.proxy.admin` | Nobody (the proxy console always may) | `/pmproxy status` and `/pmproxy reload` on Velocity or BungeeCord |

Give it through your proxy's permission plugin (LuckPerms on Velocity, or the `permissions`
section of BungeeCord's `config.yml`).

## Suggested sets

| Role | Give | Notes |
|---|---|---|
| Players | nothing | `packmerger.notify` is already true for everyone. Negate it if you do not want players told about new packs. |
| Staff | nothing, or `packmerger.notify` only | `packmerger.admin` lets its holder reorder packs, rewrite other plugins' configs with `/pm fixup` and push packs to everyone, so keep it for admins. |
| Staff who should hear about updates | `packmerger.service` | Release, announcement and known-problem notices on join, without any command. |
| Admins | `packmerger.admin` | Also gives the join notices about hosting and plugin packs, and `packmerger.service`. |
| Network admins | `packmerger.admin` on each backend, `packmerger.proxy.admin` on the proxy | |

With LuckPerms on the backend:

```bash
lp group admin permission set packmerger.admin true
lp group default permission set packmerger.notify false   # optional: no "new pack" chat message
lp group mod permission set packmerger.service true        # optional: update notices for staff
```
