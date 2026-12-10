---
title: Hearts and kills
description: How hearts work as maximum health, what a kill moves, deaths that are not kills, and what a killer at the maximum gets.
order: 10
---

## Hearts are health

Every player has a number of hearts, stored in the database. Their hearts are their maximum
health: one heart is two health points, so a player with 10 hearts has the usual 20 points, and a
player with 15 has 30. The maximum health changes as soon as the hearts do, and is applied again
when the player joins or respawns.

| Setting | Default | Meaning |
|---------|---------|---------|
| `hearts.starting` | 10 | Hearts a player starts with on their first join |
| `hearts.minimum` | 1 | The fewest hearts a player lives with; fewer is eliminated |
| `hearts.maximum` | 20 | The most anyone can have (512 at most) |

`/hearts` (or `/ls hearts`) shows a player their hearts; with `xlifesteal.hearts.others` staff can
look up anyone, online or not.

## A kill

When a player is killed by another player:

1. The victim loses `kills.hearts` (1) and the killer gains the same.
2. The killer never goes past `hearts.maximum`. A killer already there gets a heart item for each
   heart instead, with `kills.at-maximum: item` (the default), or nothing with `nothing`. The victim
   loses the hearts either way. The items are given for what the database recorded, once it has
   the kill: a killer who has left, or a kill made while the database is down, gets them on the
   next join (or as soon as the database is back), each item once.
3. Both are told: the victim `<killer> took 1 ❤ from you. You have 9 ❤ left.`, the killer
   `You took 1 ❤ from <victim>. You have 11 ❤.`
4. A victim who falls below `hearts.minimum` is eliminated. See [Elimination](./elimination.md).

The two halves are one change in the database: hearts are never taken from the victim without
reaching the killer, even when two servers share the database or it goes down in the middle.
Another plugin can stop a kill from moving hearts by cancelling either half's event (see
[For developers](../developers.md)).

A kill can be refused by the fair-play rules: the same victim again within the anti-farm
cooldown, a player in their grace period, a world without heart transfers, a death that kept the
inventory. A refused kill costs and gives nothing. See [Fair play](./fair-play.md).

Set `kills.enabled: false` to stop kills from moving hearts at all (heart items, revives and staff
changes still work).

## Other deaths

Falls, mobs, lava, drowning and every other death without a killing player cost nothing by
default. With `other-deaths.enabled: true` they cost `other-deaths.hearts` (1), and the player reads
`Your death cost you 1 ❤. You have 9 ❤ left.` Such a death can eliminate a player like a kill.

## Leaving in combat

With the combat tag on (the default), a player who leaves the server during a fight counts as
killed by the last player who fought them. See [Fair play](./fair-play.md#combat-tag).

## Heart history

Every change of a player's hearts is kept: kills on both sides, other deaths, staff changes,
withdrawals, heart items and revives, with the time, the other player and the world.
`/ls history <player>` shows the latest ten. See [Staff tools](./staff-tools.md).
