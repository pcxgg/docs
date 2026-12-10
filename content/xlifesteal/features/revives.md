---
title: Revives
description: Bring eliminated players back with the revive item and its menu, with /ls revive, or when a timed elimination runs out.
order: 40
---

A revived player comes back with `revive.hearts` (3 by default, between `hearts.minimum` and
`hearts.maximum`) and reads `You were revived with 3 ❤.` A banned player can join again; a
spectator gets `elimination.return-game-mode` back.

## The revive item

A beacon by default, named **Revive Beacon**.

![The player's inventory with a beacon in the first hotbar slot, its tooltip reading Revive Beacon, Right-click to bring back an eliminated player.](/screenshots/xlifesteal/xlifesteal-revive-item.png "The revive item: a beacon named Revive Beacon.")

Right-click it and a chest menu opens with every eliminated player, a page at a time, each as their
head with how long ago they were eliminated.

![The revive menu, titled Revive a player, with six eliminated players as heads in the top row.](/screenshots/xlifesteal/xlifesteal-revive-menu.png "Right-click the Revive Beacon to open the menu of eliminated players.")
![The revive menu with the tooltip of Alex: Eliminated 2d 3h 22m ago, Click to revive.](/screenshots/xlifesteal/xlifesteal-revive-menu-entry.png "Click a player to bring them back; one revive item is used.")
![The revive menu with no heads, only a totem of undying in the middle whose tooltip reads Nobody to revive, Players who lose their last heart are listed here.](/screenshots/xlifesteal/xlifesteal-revive-menu-empty.png "With nobody eliminated, the revive menu says so.")

Click a player to revive them: one revive item is taken at once and held until the database
answers. It is spent once the database has revived them, and handed back when it did not (the
player was revived in the meantime, on this server or another, or the database cannot be
reached), also when you left or the server restarted in between: you get it on your next join,
on any server sharing the database (`You got back 1 × Revive Beacon: ...`). Nothing happens when you no longer carry a revive item.

Only players in the game can use one: while you are eliminated or in spectator mode the item does
not open the menu (`revive-item-eliminated`), and a click in a menu that was opened earlier
revives nobody. The menu never lists you, so nobody can revive themselves.

Players get revive items from:

- **Crafting**, when `revive.item.recipe.enabled` is on:

  ```yaml title="config.yml"
  revive:
    item:
      recipe:
        enabled: true
        shape: ["DTD", "TBT", "DTD"]
        ingredients:
          D: "DIAMOND_BLOCK"
          T: "TOTEM_OF_UNDYING"
          B: "BEACON"
  ```

- **Staff**: `/ls giveitem revive <player> [amount]`, for example as an event prize or from a
  shop plugin's console command.

Like heart items, revive items carry a hidden mark: a renamed beacon does nothing, and a revive
item cannot be crafted into anything else. Using one needs no permission. Set the look with
`revive.item.material`, `custom-model-data` and `item-model`, and the text with `revive-item-name`
and `revive-item-lore` in `messages.yml`. `revive.item.enabled: false` switches the item off.

## Staff revives

- `/ls revive <player>` (permission `xlifesteal.revive`) revives a player without an item, online
  or not.
- `/ls gui` opens the same menu of eliminated players for staff; with `xlifesteal.revive` a click
  revives without an item.

## When the time is up

With a timed `elimination.duration`, the player is revived on their own when it runs out, with
the same `revive.hearts`.

## What else happens

Once the database has the revival:

- the Discord webhook posts `{player} was revived` (when webhooks are on);
- the `command-hooks.on-revived` commands run once;
- the `PlayerRevivedEvent` fires for other plugins. To stop a revival, another plugin cancels the
  `PlayerHeartGainEvent` with reason `REVIVE` that comes before a staff revive, or the
  `PlayerHeartExchangeEvent` that comes before a revive item is used (see
  [For developers](../developers.md)).

A revive on a network reaches every server at once for the player's next login: a server reads
a joining player from the database, and so does the proxy for a connection to a lifesteal
server. Players already online elsewhere see the change once their server re-reads the database
(every `refresh-interval-seconds`, 30 by default).
