---
title: Fair play
description: Anti-farm, the grace period for new players, the combat tag with combat logging, and the worlds where hearts move.
order: 50
---

Fair-play rules decide which deaths move hearts. A kill they refuse costs the victim nothing and
gives the killer nothing.

## Anti-farm

On by default. Three checks, each refusing a kill:

| Setting | Default | Refuses |
|---------|---------|---------|
| `anti-farm.cooldown` | `30m` | A kill of the same victim by the same killer within this time of the last one that counted |
| `anti-farm.same-ip` | `false` | A kill between two players connecting from the same IP address (alt accounts) |
| `anti-farm.minimum-playtime` | `0s` (off) | A kill of a victim who has played less than this on this server in total |

The victim reads `That death cost you no heart.`; the killer is told which rule refused it, for
example `You killed Steve too recently: no heart this time (12m left).` The texts are the
`no-transfer-*` messages.

`same-ip` is off by default because players behind one router (a family, a school, a LAN party)
share an address. `anti-farm.enabled: false` switches all three off.

## Grace period

Off by default. With `grace-period.enabled: true`, a new player is protected for
`grace-period.duration` (30 minutes) after their first join:

- kills and other deaths cost them no hearts;
- they cannot take hearts from others either, so the protection cannot be used to farm.

A green boss bar counts the time down (see [Displays](./displays.md)), and
`%xlifesteal_grace_left%` shows it in a scoreboard.

## Combat tag

On by default. A hit between two players puts both in combat for `combat-tag.duration` (15
seconds after the last hit), shown as a red boss bar: `In combat with Steve: 12s`. With
`combat-tag.include-mobs: true`, a hit by a mob counts as a fight too.

With `combat-tag.combat-log: true` (the default), leaving the server in combat counts as a death:

- after a fight with a player, a kill by the last player who fought them, who reads
  `Steve left the fight; it counts as your kill.`;
- after a fight with a mob, a death without a killer, which costs hearts only with
  `other-deaths.enabled`.

Being kicked and the server shutting down never count. A player entering combat is told so, with
the warning about leaving when combat logging is on. The killing blow of a fight does not start
a new combat tag.

## World rules

| Setting | Default | What it does |
|---------|---------|--------------|
| `world-rules.worlds` | `[]` | The worlds where kills and deaths move hearts and the combat tag applies. Empty: every world |
| `world-rules.no-transfer-worlds` | `[]` | Worlds where kills and deaths move no hearts (an arena, say) |
| `world-rules.keep-inventory` | `false` | A death that keeps the inventory costs no hearts |

World names are matched in any case. With `keep-inventory: true`, a death where the player keeps
their items (the `keepInventory` game rule, or another plugin that keeps them) moves no hearts;
with `false` (the default), hearts move whatever happens to the items. Deaths these rules exclude
move no hearts and send no message.

## Checking why a kill did not count

Turn on `debug: true` and run `/ls reload`: the console then logs every kill that moved no hearts
and the rule that refused it.
