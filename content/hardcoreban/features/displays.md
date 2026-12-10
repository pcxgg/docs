---
title: Displays and effects
description: The lives counter on the action bar, countdown boss bars, lives in the player list and harmless lightning.
order: 70
---

All displays are off by default. When none is on, HardcoreBan runs nothing for them at all.

## Action bar lives counter

Above the hotbar, while the player is in a hardcore world:

```yaml title="config.yml"
lives:
  enabled: true          # the counter needs lives
displays:
  update-ticks: 20       # refresh every second
  action-bar:
    enabled: true
```

It shows `actionbar-lives` (`❤ 2/3 lives`), or `actionbar-last-life` (`❤ Last life!`) when one
life is left. It is not shown to banned players, outside hardcore worlds or to players with
`hardcoreban.bypass`.

![The action bar reading a red heart, 3/3 lives.](/screenshots/hardcoreban/hardcoreban-hud-actionbar-lives.png "The lives counter above the hotbar.")
![The action bar reading a dark red heart and Last life! in bold.](/screenshots/hardcoreban/hardcoreban-hud-actionbar-last-life.png "With one life left it warns instead.")

## Boss bar countdowns

One boss bar counts down whichever of these applies, in this order:

| Countdown | Shown while | Message | Default colour and style |
|-----------|-------------|---------|--------------------------|
| `spectator` | The player serves a [spectator-mode](./spectator-mode.md) ban | `bossbar-spectator` | `WHITE`, `SOLID` |
| `combat` | The player is [in combat](./combat-logging.md#combat-logging) (needs `combat-log.enabled`) | `bossbar-combat` | `RED`, `SEGMENTED_10` |
| `grace` | The player is in their [grace period](./combat-logging.md#grace-period) | `bossbar-grace` | `GREEN`, `SOLID` |

![A white boss bar titled Spectating: 23h 59m 56s left.](/screenshots/hardcoreban/hardcoreban-hud-bossbar-spectator.png "The spectator countdown of a spectator-mode ban.")
![A red segmented boss bar titled In combat: 13s left, partly empty.](/screenshots/hardcoreban/hardcoreban-hud-bossbar-combat.png "The combat countdown empties as the tag runs out.")
![A green boss bar titled New player protection: 6d 23h 59m left.](/screenshots/hardcoreban/hardcoreban-hud-bossbar-grace.png "The grace-period countdown for new players.")

The combat countdown reads `In combat: 13s left` from 2.1.1; 2.1.0 leaves out `left`.

```yaml title="config.yml"
displays:
  boss-bar:
    enabled: true
    spectator:
      enabled: true
      color: "WHITE"
      style: "SOLID"
    combat:
      enabled: true
      color: "RED"
      style: "SEGMENTED_10"
    grace:
      enabled: false     # no bar for the grace period
      color: "GREEN"
      style: "SOLID"
```

The bar empties as the time runs out. Colours: `PINK`, `BLUE`, `RED`, `GREEN`, `YELLOW`,
`PURPLE`, `WHITE`. Styles: `SOLID`, `SEGMENTED_6`, `SEGMENTED_10`, `SEGMENTED_12`,
`SEGMENTED_20`.

## Players choose for themselves

Each player can switch the action bar or the boss bar off, and on again, for themselves:

```text
/hcb display actionbar off
/hcb display bossbar on
```

The choice is saved with their player data and applies within one refresh. The command needs
`hardcoreban.display` (everyone by default) and exists only while one of the two displays is
switched on in `config.yml`.

## Lives in the player list

```yaml title="config.yml"
lives:
  enabled: true
effects:
  lives-prefix:
    player-list: true
```

Each name in the player list gets the `lives-prefix` message in front of it (`3❤ Steve` by
default), or `lives-prefix-spectator` (`☠ Steve`) while the player serves a spectator-mode ban.
Players with `hardcoreban.bypass` keep their plain name. The same prefix is available to other
plugins as `%hardcoreban_lives_prefix%` (see [Integrations](../integrations.md#placeholderapi)).

:::caution
This sets the player-list name directly. If another plugin also sets player-list names (a tab
list plugin), use `%hardcoreban_lives_prefix%` in that plugin instead and leave this off.
:::

## Effects

```yaml title="config.yml"
effects:
  lightning:
    on-ban: true          # when a death bans
    on-life-lost: false   # when a death costs a life but does not ban
```

The lightning strikes where the player died. It does no damage and starts no fire.

## Changing the texts

Every text above is a message in `messages.yml`: `actionbar-lives`, `actionbar-last-life`,
`bossbar-spectator`, `bossbar-combat`, `bossbar-grace`, `lives-prefix` and
`lives-prefix-spectator`. See [Messages and languages](../messages.md).
