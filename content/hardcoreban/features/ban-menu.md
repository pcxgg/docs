---
title: Ban menu, history and statistics
description: The /hcb gui ban menu, the ban history with cause and place, player statistics and top lists.
order: 80
---

## The ban menu

`/hcb gui` (or `/hcb menu`) opens a chest menu of the active bans for staff with `hardcoreban.gui`.

```yaml title="config.yml"
admin-gui:
  enabled: true      # on by default
  steps:
    - "1h"
    - "1d"
```

**The list** shows each banned player as a head, 45 to a page, with the time left, what started
the ban, who issued it and the reason (`gui-ban-lore`). Arrows at the bottom turn the page; the
barrier closes the menu. Click a head to open that ban.

**A ban** shows its details (`gui-ban-details`: time left, length, source, banned by, reason) and
these buttons:

| Button | Does | Needs |
|--------|------|-------|
| Milk bucket: Pardon | Lifts the ban now, as `/hcb unban` | `hardcoreban.unban` |
| Green panes: Shorten by a step | Brings the end of the ban closer by that step; never before now | `hardcoreban.ban` |
| Red panes: Extend by a step | Moves the end of the ban later by that step | `hardcoreban.ban` |
| Book: Show the history | Closes the menu and runs `/hcb history` for the player | `hardcoreban.history` |
| Arrow: Back to the list | Returns to the page you came from | |

There is one shorten and one extend button per entry in `admin-gui.steps`, up to three, largest
step on the outside. Permanent bans have no extend or shorten buttons. Shortening a ban to the
present ends it.

If the ban ended or was replaced while the menu was open, a click tells you so
(`gui-ban-changed`) and redraws the list, so you never change the wrong ban.

Nothing can be taken out of or put into the menu. Switch it off with `admin-gui.enabled: false`;
`/hcb gui` then no longer exists.

## Ban history

Every ban is kept in the history, with:

- the date it was issued, what started it (death, combat log, admin, or a ban imported from
  1.1.x), and its length;
- for death bans, the cause of death, the world and the block coordinates;
- how it ended: still active, expired, pardoned, revived, replaced by a newer ban, or removed
  (on another server or in the database), with who lifted it and why.

`/hcb history <player>` shows the ten most recent, newest first:

```text
Ban history of Steve, newest first:
 - 2026-12-06 21:14 death, 1d: active, 18h 2m left
      died of lava in world_nether at -112 38 405
 - 2026-11-30 18:02 admin, 3d: pardoned by Alex (Appeal accepted)
```

Dates use the server's time zone.

## Statistics and top lists

HardcoreBan records every counted death (cause, place, how long that life lasted, whether a killer
gained a life) and keeps counters per player. `/hcb stats` and `/hcb top` show them.

```yaml title="config.yml"
stats:
  enabled: true      # on by default; deaths and survival times are recorded either way
```

`/hcb stats [player]` shows:

- status: alive, banned or spectator, with the time left;
- lives and the maximum (while lives are on);
- counted deaths, bans and the ban level;
- the current life and the longest life so far;
- the last death and how long ago it was;
- the five most recent deaths with date, how long that life lasted and the cause.

Players see their own with `hardcoreban.stats` (everyone by default); anyone's needs
`hardcoreban.stats.others`.

`/hcb top <deaths|survival|bans> [page]` ranks players, ten per page:

| List | Ranks by |
|------|----------|
| `deaths` | Counted deaths |
| `survival` | The longest life: the longest finished one, or the current one if it is longer (not while banned) |
| `bans` | Bans received from deaths |

A life starts at the player's first join and again each time they are back in the game after a
ban. Players with nothing to show are left out. The same lists are available as placeholders,
for example `%hardcoreban_top_survival_1_name%`. See [Integrations](../integrations.md#placeholderapi).
