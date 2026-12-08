---
title: Escalation and ranks
description: Ban lengths that grow with each death and drop again after a quiet stretch, and per-rank ban lengths and lives.
order: 30
---

## Escalation

`escalation.mode` decides how long a death ban lasts.

- **`constant`** (the default): every ban lasts `ban-duration`, or the rank's `ban-duration`.
- **`ladder`**: every player has a ban level. Each death ban raises it by one, and the ban lasts
  the step of `escalation.ladder` for that level.

```yaml title="config.yml"
escalation:
  mode: "ladder"
  ladder:
    - "1h"     # level 1
    - "6h"     # level 2
    - "1d"     # level 3
    - "7d"     # level 4
  decay-after: "7d"
  max-level: 0
```

### Levels

- The first death ban is level 1 and lasts the first step; the second is level 2, and so on.
- `max-level` caps the level. `0` means the number of steps (four above). A higher `max-level`
  than steps is allowed; levels past the last step repeat the last step.
- With [lives](./lives.md) on, only the death that takes the last life is a ban and raises the
  level.

### Decay

Each full `decay-after` period without a counted death lowers the level by one, never below 0.
With the settings above, a player at level 3 who survives two weeks is back to level 1, so their
next ban is level 2 (6 hours). `decay-after: 0` keeps levels for good.

In `constant` mode the stored level is left alone, so switching between the modes loses nothing.

### Seeing the level

`/hcb lives <player>` and `/hcb stats` show the ban level, and PlaceholderAPI has
`%hardcoreban_ban_level%`. Webhooks and command hooks get `{level}`; in `constant` mode it is `0`.

## Ranks

Ranks give groups of players their own ban length, ladder or lives. A player with the permission
`hardcoreban.rank.<name>` is in that rank; with several, the highest `priority` wins.

```yaml title="config.yml"
ranks:
  vip:
    priority: 10
    ban-duration: "6h"     # constant mode
    lives: 5               # starting and maximum lives
  veteran:
    priority: 20
    ladder:                # ladder mode
      - "30m"
      - "2h"
      - "12h"
```

| Key | What it sets |
|-----|--------------|
| `priority` | Which rank wins for a player with several (higher wins). Default `0`. |
| `ban-duration` | Ban length in `constant` mode. |
| `ladder` | The ladder in `ladder` mode. |
| `lives` | Starting and maximum lives (1 to 1000). |

Anything a rank leaves out comes from the main settings.

Rank names may use letters, digits, `-` and `_`, and are read in lower case. HardcoreBan creates
the permission `hardcoreban.rank.<name>` for each rank with the default "nobody", so operators
are not in every rank automatically. Grant it with your permission plugin, for example with
LuckPerms:

```bash
lp group vip permission set hardcoreban.rank.vip true
```

:::note
A rank is a permission, so it is known only while the player is online. Deaths always happen
online, so bans and lives use the rank. `/hcb lives` and `/hcb stats` for an offline player, and
placeholders for offline players, use the main settings.
:::
