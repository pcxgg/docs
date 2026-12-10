---
title: Permissions
description: Every xLifesteal permission node, its default and what it grants, with suggested sets for players, staff and admins.
order: 30
---

## Every node

| Permission | Default | Grants |
|------------|---------|--------|
| `xlifesteal.admin` | op | Every node below |
| `xlifesteal.hearts` | everyone | `/ls hearts` and `/hearts` for your own hearts |
| `xlifesteal.withdraw` | everyone | `/ls withdraw` and `/withdraw` |
| `xlifesteal.top` | everyone | `/ls top` |
| `xlifesteal.display` | everyone | `/ls display` |
| `xlifesteal.hearts.others` | op | `/ls hearts <player>`: another player's hearts |
| `xlifesteal.hearts.edit` | op | `/ls hearts <player> add\|set\|remove <amount>` |
| `xlifesteal.history` | op | `/ls history <player>` |
| `xlifesteal.revive` | op | `/ls revive <player>`, and reviving by a click in `/ls gui` |
| `xlifesteal.eliminate` | op | `/ls eliminate <player>` |
| `xlifesteal.giveitem` | op | `/ls giveitem heart\|revive <player> [amount]` |
| `xlifesteal.gui` | op | `/ls gui`, the menu of eliminated players |
| `xlifesteal.info` | op | `/ls info` |
| `xlifesteal.reload` | op | `/ls reload` |
| `xlifesteal.changelog` | op | `/ls changelog` |
| `xlifesteal.language` | op | `/ls language download <code>` (writes a messages file) |
| `xlifesteal.report` | op | `/ls report` (sends an error report after a confirm) |
| `xlifesteal.notify` | op | A message on join about a newer release, announcements and known problems |

Using a heart item or a revive item needs no permission: holding one is enough. Crafting them
needs none either, when a recipe is switched on.

On the proxy, `xlifesteal.admin` grants `/vls` (hearts, info and reload). Set it with the proxy's
permissions plugin.

## Suggested sets

The defaults already fit most servers: players get their own hearts, withdraw, the top list and
their display switches, and operators get everything. With a permissions plugin such as
LuckPerms:

**Players** (the defaults, nothing to add):

```text
xlifesteal.hearts
xlifesteal.withdraw
xlifesteal.top
xlifesteal.display
```

**Helpers**, who look things up but change nothing:

```text
xlifesteal.hearts.others
xlifesteal.history
xlifesteal.gui
```

**Moderators**, who also fix mistakes and run events:

```text
xlifesteal.hearts.others
xlifesteal.hearts.edit
xlifesteal.history
xlifesteal.revive
xlifesteal.eliminate
xlifesteal.giveitem
xlifesteal.gui
```

**Admins**: `xlifesteal.admin`, which also includes `info`, `reload`, the PCX service commands and
the join notices.

:::tip
To keep players from turning hearts into items, take away `xlifesteal.withdraw` (or switch heart
items off with `heart-item.enabled: false`). To hide another player's hearts from everyone but
staff, leave `xlifesteal.hearts.others` with operators, as it is by default.
:::
