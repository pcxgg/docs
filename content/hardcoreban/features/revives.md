---
title: Revives
description: End a ban early with /hcb revive, for free as staff or with a revive item that players can craft or be given.
order: 50
---

A revive ends a player's ban early. It is recorded as a revive in the history (with who did it and
why), posts the `revive` [webhook](../integrations.md#discord-webhooks), runs the `on-revive`
[command hooks](../integrations.md#command-hooks), and tells the revived player who revived them
if they are online (`revived-by`).

```text
/hcb revive <player> [reason]
```

## Staff revives

Anyone with `hardcoreban.revive` (operators by default) revives any banned player for free, from
the game or the console, whatever started the ban.

## The revive item

With the item on, every player with `hardcoreban.revive.item` (everyone by default) can revive
another player: hold the item in the main hand and run `/hcb revive <player>`. One item is used
up, plus `xp-cost` experience levels if set.

```yaml title="config.yml"
revive:
  item:
    enabled: true
    material: "NETHER_STAR"
    name: "<gold>Revive Token"
    custom-model-data: 0
    item-model: ""
    xp-cost: 0
```

Rules for item revives:

- You cannot revive yourself.
- A player [banned by staff](./death-bans.md#bans-by-staff) cannot be revived with an item.
- The target must be banned right now.
- Nothing is taken if the revive does not happen.

Right-clicking with the item does nothing except show the `revive-item-hint` message, so it
cannot be placed or used up by accident. The item is recognised by a hidden marker, so a renamed
copy of the same material is not a revive item, and changing `material` or `name` later does not
make items already handed out useless.

### Getting revive items

- **Staff give them**: `/hcb reviveitem <player> [amount]` (permission `hardcoreban.reviveitem`).
  The player must be online.
- **Players craft them**, with the recipe on:

```yaml title="config.yml"
revive:
  item:
    enabled: true
    recipe:
      enabled: true
      shape:
        - "GDG"
        - "DTD"
        - "GDG"
      ingredients:
        G: "GOLD_BLOCK"
        D: "DIAMOND"
        T: "TOTEM_OF_UNDYING"
```

`shape` has 1 to 3 rows of 1 to 3 characters, all the same length; each character is an entry
under `ingredients`, a space is an empty slot. A shape that does not fit, or an ingredient that is
not an item, is reported and the recipe stays off until it is fixed. Changes apply with
`/hcb reload`.

### Resource packs

`custom-model-data` (a number) and `item-model` (a key such as `"minecraft:totem_of_undying"`,
Minecraft 1.21.4 and later) give the item its own look. The lore is the `revive-item-lore`
message; `<newline>` starts a new line.

## After a revive

- An online player in spectator mode is put back into the game at once; an offline player can join
  again.
- The player keeps the lives they were given with the ban (see [Lives](./lives.md#lives-after-a-ban)).
- Other plugins can stop a revive by cancelling `PlayerHardcoreReviveEvent`; the reviver then gets
  `revive-cancelled` and keeps their item. See [For developers](../developers.md).
