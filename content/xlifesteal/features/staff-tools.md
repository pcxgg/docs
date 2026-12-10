---
title: Staff tools
description: Change a player's hearts, eliminate and revive, give items, read the heart history, the top list and the menu of eliminated players.
order: 70
---

Every staff command works from the console too, except `/ls gui`, which opens a menu. A command
that changes hearts is logged in the console with the staff member's name.

## Looking up a player

- `/ls hearts <player>` (`xlifesteal.hearts.others`): their hearts. The player can be online,
  known to this server, or only in the database.
- `/ls history <player>` (`xlifesteal.history`): their ten latest heart changes, newest first:

  ```text
  Latest heart changes of Steve:
  5m ago: -1 ❤ to 9 ❤, killed by Alex (world)
  1h ago: +1 ❤ to 10 ❤, a heart item (world)
  ```

  The reasons are `killed by`, `killed`, `died`, `changed by staff`, `withdrawn as items`,
  `a heart item` and `revived` (the `cause-*` messages). Staff changes made from the console show
  `-` as the world.

## Changing hearts

`/ls hearts <player> add|set|remove <amount>` (`xlifesteal.hearts.edit`), online or not:

```text
/ls hearts Steve add 2
/ls hearts Steve remove 1
/ls hearts Steve set 10
```

The result never goes past `hearts.maximum`. A player taken below `hearts.minimum` is eliminated as
a kill would eliminate them; in `minimum` mode the hearts stop at the minimum instead. Another plugin
can cancel the change, and the command then says it could not be made.

## Eliminating and reviving

- `/ls eliminate <player>` (`xlifesteal.eliminate`) takes every heart. Refused with
  `elimination.mode: minimum`, and for a player who is already eliminated.
- `/ls revive <player>` (`xlifesteal.revive`) brings a player back with `revive.hearts`, without a
  revive item.

## The menu of eliminated players

`/ls gui` (`xlifesteal.gui`) opens a chest menu with every eliminated player as their head, with
how long ago they were eliminated, a page at a time. With `xlifesteal.revive`, a click revives the
player; without it the menu is only a list, and its entries say so. The title is
`admin-menu-title` in `messages.yml` (`admin-menu-title-one-page` when everyone fits on one page);
the buttons are `menu-previous`, `menu-next` and `menu-close`. The one-page title, the view-only
entries and the explanation in the empty menu are xLifesteal 1.0.1 or later; 1.0.0 always shows
the page numbers.

![The staff menu, titled Eliminated players, with six eliminated players as heads in the top row and a barrier in the middle of the bottom row.](/screenshots/xlifesteal/xlifesteal-staff-menu.png "The staff menu lists every eliminated player as their head.")
![The staff menu with the tooltip of Alex: Eliminated 2d 3h 22m ago, Click to revive.](/screenshots/xlifesteal/xlifesteal-staff-menu-entry.png "Each head shows how long ago the player was eliminated; staff with xlifesteal.revive click it to revive them.")
![The staff menu as staff without xlifesteal.revive see it, with the tooltip of Alex: Eliminated 23s ago, You cannot revive players.](/screenshots/xlifesteal/xlifesteal-staff-menu-view-only.png "Staff without xlifesteal.revive can look but not revive; the entries say so.")

![Page 1 of 2 of the staff menu, all 45 slots filled with heads, with the Next page arrow at the bottom right hovered.](/screenshots/xlifesteal/xlifesteal-staff-menu-page-1.png "With more than 45 eliminated players the menu has pages; the arrow opens the next one.")
![Page 2 of 2 of the staff menu with seven heads, and the Previous page arrow at the bottom left hovered.](/screenshots/xlifesteal/xlifesteal-staff-menu-page-2.png "The last page, with the arrow back to the previous one.")

![The staff menu with no heads, only a totem of undying in the middle whose tooltip reads Nobody is eliminated, Players who lose their last heart are listed here.](/screenshots/xlifesteal/xlifesteal-staff-menu-empty.png "When nobody is eliminated, the menu says so.")

## Giving items

`/ls giveitem <heart|revive> <player> [amount]` (`xlifesteal.giveitem`) gives a player online on
this server heart items or revive items. What does not fit in their inventory drops at their feet.
Useful from other plugins' console commands, for example a shop, a vote reward or a crate.

## The top list

`/ls top [page]` (`xlifesteal.top`, every player by default): the players with the most hearts, ten
to a page; players with the same hearts share a place. `%xlifesteal_top_<n>_name%` and
`%xlifesteal_top_<n>_hearts%` put the same list on a hologram or a scoreboard (see
[Integrations](../integrations.md)).
