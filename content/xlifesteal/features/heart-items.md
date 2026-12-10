---
title: Heart items
description: Turn hearts into items with /withdraw, use them with a right-click, craft them with a recipe, and dress them up for a resource pack.
order: 20
---

A heart item is a heart in item form: something to keep for later, trade, give to a friend or put
in a shop. A nether star by default, named **Heart**.

![The player's inventory with a stack of three nether stars in the hotbar, its tooltip reading Heart, Right-click to gain a heart.](/screenshots/xlifesteal/xlifesteal-heart-item.png "A heart item: a nether star named Heart; right-click it to gain a heart.")

## Getting heart items

- **`/withdraw [amount]`** (or `/ls withdraw`) turns that many of your hearts into heart items,
  one item per heart, 1 when no amount is given. You always keep `hearts.minimum`: asking for more
  tells you how many you can withdraw. Needs `xlifesteal.withdraw`, which every player has by
  default. The items arrive once the database has taken the hearts, as many as it took; while
  the database cannot be reached, `/withdraw` is refused and you keep your hearts. The database
  owes you the items from the moment it takes the hearts: leave (or the server stops) before they
  arrive and you get them when you next join, on any server sharing the database.
- **A kill at the maximum.** A killer already at `hearts.maximum` gets a heart item for each heart
  the kill would have given, with `kills.at-maximum: item` (the default), once the database has
  the kill; a killer who is not online then gets them on their next join.
- **Crafting**, when `heart-item.recipe.enabled` is on.
- **Staff**: `/ls giveitem heart <player> [amount]`.

An item that does not fit in the inventory is dropped at the player's feet.

## Using one

Right-click with a heart item in hand: one item is used and you gain a heart
(`You gained a heart. You have 11 ❤.`). One item per click. The item is taken from your hand at
once and held until the database answers: it pays for the heart once the database has given it,
and comes back to you when the database does not give it (it cannot be reached, or you reached
`hearts.maximum` on another server meanwhile), even if you left in between: then you get it on
your next join, on any server sharing the database (`You received 1 heart item(s) you were
owed.`). At `hearts.maximum`
nothing is used and you are told so. The click never places or uses the item as its material would.

An eliminated player cannot use a heart item to come back: the item is kept and they are told
that only a revive brings them back. A click another plugin has refused (a protected region, for
example) uses nothing either.

Using a heart item needs no permission. Another plugin can stop it by cancelling the
`PlayerHeartExchangeEvent` (reason `ITEM`) that comes first; the gain event (reason `ITEM`) follows
once the database gave the heart (see [For developers](../developers.md)).

## Only real heart items count

Every heart item carries a hidden mark that xLifesteal sets when it makes the item. A nether star
renamed to "Heart" in an anvil does nothing, and a heart item cannot be used as an ingredient
to craft anything else. The mark never changes between versions, so items from earlier versions
keep working.

## The recipe

Off by default. When on, a shaped recipe makes one heart item:

```yaml title="config.yml"
heart-item:
  recipe:
    enabled: true
    shape: ["DGD", "GNG", "DGD"]   # up to three rows of up to three characters
    ingredients:                   # a material for each character; a space is an empty slot
      D: "DIAMOND_BLOCK"
      G: "GOLD_BLOCK"
      N: "NETHER_STAR"
```

A recipe with a mistake (a character without a material, a material that does not exist) is
switched off and named in the console and by `/ls reload`.

## Look and resource packs

```yaml title="config.yml"
heart-item:
  material: "NETHER_STAR"
  custom-model-data: 0              # for resource packs that use custom model data
  item-model: ""                    # an item model key, Minecraft 1.21.4 and later
```

The name and lore are `heart-item-name` and `heart-item-lore` in `messages.yml`
(`<newline>` splits the lore into lines).

## Switching them off

`heart-item.enabled: false` turns the whole feature off: `/withdraw` is gone from help and
refused, killers at the maximum get nothing, `/ls giveitem heart` is refused, and heart items that
already exist do nothing when used.
