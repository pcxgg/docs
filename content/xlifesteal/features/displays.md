---
title: Displays
description: The hearts counter on the action bar, the combat and grace boss bars, and how players switch them off for themselves.
order: 60
---

## The hearts counter

Above the hotbar, every player sees their hearts and the maximum: `9 / 20 ❤` (`9 ❤ / 20` in
1.0.0). The text is `actionbar-hearts` in `messages.yml` (placeholders `<hearts>` and `<maximum>`). Switch it off for
everyone with `displays.action-bar.enabled: false`.

![The bottom of the game screen: the text 12 / 20 ❤ above twelve health hearts, the hunger bar and the hotbar.](/screenshots/xlifesteal/xlifesteal-action-bar.png "The hearts counter above the hotbar shows your hearts and the maximum.")

## Boss bars

| Bar | Shown | Text | Settings |
|-----|-------|------|----------|
| Combat | While a player is in combat (see [Fair play](./fair-play.md#combat-tag)) | `bossbar-combat`: `In combat with <player>: <time>` | `displays.boss-bar.combat` |
| Grace | While a new player is protected (see [Fair play](./fair-play.md#grace-period)) | `bossbar-grace`: `New player protection: <time>` | `displays.boss-bar.grace` |

Each bar has `enabled`, `color` (`PINK`, `BLUE`, `RED`, `GREEN`, `YELLOW`, `PURPLE`, `WHITE`) and
`style` (`SOLID`, `SEGMENTED_6`, `SEGMENTED_10`, `SEGMENTED_12`, `SEGMENTED_20`). The combat bar is
red and segmented by default, the grace bar green and solid. `displays.boss-bar.enabled: false`
switches both off.

![A red boss bar in ten segments, almost full, titled In combat with Rival: 14s.](/screenshots/xlifesteal/xlifesteal-combat-boss-bar.png "In a fight, both players see a red boss bar counting down the combat tag.")
![A green boss bar, three quarters full, titled New player protection: 22m 27s.](/screenshots/xlifesteal/xlifesteal-grace-boss-bar.png "With the grace period on, new players see a green boss bar counting down their protection.")

```yaml title="config.yml"
displays:
  update-ticks: 20        # 5 to 1200; 20 ticks is one second
  action-bar:
    enabled: true
  boss-bar:
    enabled: true
    combat:
      enabled: true
      color: "RED"
      style: "SEGMENTED_10"
    grace:
      enabled: true
      color: "GREEN"
      style: "SOLID"
```

## Players choose for themselves

Each player can switch either display off, and on again:

```text
/ls display action-bar off
/ls display boss-bar on
```

The permission is `xlifesteal.display`, which every player has by default. The choice is saved
with the player's hearts in the database, so it lasts across restarts and, on a network sharing
one MySQL or MariaDB database, follows the player to every server.
