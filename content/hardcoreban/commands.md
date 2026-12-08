---
title: Commands
description: Every HardcoreBan command on the server and on the Velocity proxy, with syntax, permission and an example.
order: 20
---

The server command is `/hardcoreban`, with the aliases `/hcb` and `/hcban`. `/hcb` and `/hcb help`
list the subcommands you are allowed to use. Every command works from the console as well, except
the ones marked "players only".

## Summary

| Command | Permission | What it does |
|---------|------------|--------------|
| `/hcb ban <player> <duration> [reason]` | `hardcoreban.ban` | Ban a player |
| `/hcb unban <player> [reason]` | `hardcoreban.unban` | Lift a ban (also `pardon`, `reset`) |
| `/hcb check [player]` | `hardcoreban.check` | Is a player banned, for how long |
| `/hcb list [page]` | `hardcoreban.list` | Active bans |
| `/hcb history <player>` | `hardcoreban.history` | Past bans |
| `/hcb lives <player> [add\|set\|remove <amount>]` | `hardcoreban.lives` | Show or change lives |
| `/hcb revive <player> [reason]` | `hardcoreban.revive` or `hardcoreban.revive.item` | Revive a banned player |
| `/hcb reviveitem <player> [amount]` | `hardcoreban.reviveitem` | Give revive items |
| `/hcb gui [page]` | `hardcoreban.gui` | Ban menu (also `menu`) |
| `/hcb stats [player]` | `hardcoreban.stats` | Statistics |
| `/hcb top <deaths\|survival\|bans> [page]` | `hardcoreban.top` | Top lists |
| `/hcb display <actionbar\|bossbar> <on\|off>` | `hardcoreban.display` | Switch your own displays |
| `/hcb reload` | `hardcoreban.reload` | Reload the config and messages |
| `/hcb info` | `hardcoreban.info` | Version, platform, database state |
| `/hcb changelog` | `hardcoreban.changelog` | The recent releases and what changed (2.1.0 or later) |
| `/hcb language download <code>` | `hardcoreban.language` | Download a translation of the messages (2.1.0 or later) |
| `/hcb report [notes]` | `hardcoreban.report` | Show an error report; `/hcb report confirm` sends it (2.1.0 or later) |

Some subcommands only exist while their feature is on. Otherwise they are hidden from help and tab
completion, and answer "You don't have permission". `changelog`, `language` and `report` are the
exception: an admin with their permission gets "This needs the PCX service, which is switched off
in config.yml (`<setting>`)", naming `service.enabled` when that is off and otherwise the
command's own switch. A sender without the permission still gets "You don't have permission".

- `gui` needs `admin-gui.enabled: true` (on by default).
- `stats` and `top` need `stats.enabled: true` (on by default).
- `display` needs `displays.action-bar.enabled` or `displays.boss-bar.enabled`.
- `revive` for players without `hardcoreban.revive` needs `revive.item.enabled: true`.
- `changelog`, `language` and `report` need `service.enabled` and their own switch under `service`
  (`service.changelog`, `service.languages`, `service.reports`; all on by default).

### Durations

Wherever a command or the config takes a length of time, write a number and a unit, and join
several: `30m`, `12h`, `7d`, `1d12h`, `2w`. Units are `s`, `m`, `h`, `d` and `w` (the long forms
such as `min`, `hours` and `days` work too). `permanent` (or `perm`, `forever`, `never`) means no
end.

### Player names

Players are looked up among those online first, then in HardcoreBan's own records, so anyone who
has played while HardcoreBan was installed can be named while offline. A UUID works as well. With
Floodgate installed, Bedrock names work with or without Floodgate's prefix.

## Server commands

### ban

`/hcb ban <player> <duration> [reason]`. Permission: `hardcoreban.ban`.

Bans a player for the given length, whether they are online or not. An online player is kicked
with the `admin-ban-kick` message. A staff ban always keeps the player out, also when
[spectator mode](./features/spectator-mode.md) is on, and it applies to players with
`hardcoreban.bypass` too (the bypass only covers deaths). A new ban replaces any ban the player
already has.

```text
/hcb ban Steve 3d Griefing the spawn
```

### unban

`/hcb unban <player> [reason]`, also `/hcb pardon` and `/hcb reset`. Permission:
`hardcoreban.unban`.

Lifts the player's ban now. The history records who lifted it and why. An online player in
spectator mode is put back into the game at once; an offline one gets their game mode back when
they next join.

```text
/hcb unban Steve Appeal accepted
```

### check

`/hcb check [player]`. Permission: `hardcoreban.check`.

Shows whether the player is banned, the time left, what started the ban, who issued it and the
reason. Without a name it checks yourself (players only; the console must name someone).

```text
/hcb check Steve
```

### list

`/hcb list [page]`. Permission: `hardcoreban.list`.

Lists the active bans, ten per page, with the time left and what started each one.

```text
/hcb list 2
```

### history

`/hcb history <player>`. Permission: `hardcoreban.history`.

The player's last ten bans, newest first: date, what started it, length and how it ended (active,
expired, pardoned, revived, replaced by a newer ban, removed), with who lifted it and why. Death
bans also show the cause, world and block coordinates. See
[Ban menu, history and statistics](./features/ban-menu.md#ban-history).

```text
/hcb history Steve
```

### lives

`/hcb lives <player> [add|set|remove <amount>]`. Permission: `hardcoreban.lives`.

Without an action, shows the player's lives, their maximum and their ban level. `add`, `remove`
and `set` change the lives; the result is kept between 0 and the maximum. `<amount>` is a whole
number of 0 or more. Only works while `lives.enabled` is `true`.

```text
/hcb lives Steve
/hcb lives Steve add 1
/hcb lives Steve set 3
```

:::note
A [rank](./features/escalation-and-ranks.md#ranks) comes from a permission, so it is only known
while the player is online. For an offline player the command uses the lives settings without the
rank.
:::

### revive

`/hcb revive <player> [reason]`. Permission: `hardcoreban.revive`, or `hardcoreban.revive.item`
with a revive item.

Ends a banned player's ban as a revive. Staff with `hardcoreban.revive` revive anyone for free.
Other players must hold a [revive item](./features/revives.md) in their main hand (and have the
experience levels it costs, if any); the item is used up. With the item you cannot revive yourself
or a player banned by staff.

```text
/hcb revive Alex Saved by the village
```

### reviveitem

`/hcb reviveitem <player> [amount]`. Permission: `hardcoreban.reviveitem`.

Gives an online player revive items, one by default, up to 2304. What does not fit in their
inventory is dropped at their feet.

```text
/hcb reviveitem Alex 3
```

### gui

`/hcb gui [page]`, also `/hcb menu`. Permission: `hardcoreban.gui`. Players only.

Opens the ban menu: every active ban as a player head, 45 per page, and per ban the buttons to
pardon, extend, shorten or show the history. See
[Ban menu, history and statistics](./features/ban-menu.md#the-ban-menu).

```text
/hcb gui
```

### stats

`/hcb stats [player]`. Permission: `hardcoreban.stats`; `hardcoreban.stats.others` for other
players.

Shows status (alive, banned or spectator, with the time left), lives (when lives are on), deaths,
bans, ban level, the current and the longest life, the last death and the five most recent deaths.
Without a name it shows your own (players only).

```text
/hcb stats
/hcb stats Steve
```

### top

`/hcb top <deaths|survival|bans> [page]`. Permission: `hardcoreban.top`.

Top lists, ten per page: most counted deaths, longest lives, or most bans.

```text
/hcb top survival
```

### display

`/hcb display <actionbar|bossbar> <on|off>`. Permission: `hardcoreban.display`. Players only.

Switches the lives counter on the action bar, or the countdown boss bar, off or on again for
yourself. The choice is saved with your player data. See [Displays and effects](./features/displays.md).

```text
/hcb display bossbar off
```

### reload

`/hcb reload`. Permission: `hardcoreban.reload`.

Reloads `config.yml` and the messages file. Values that cannot be used are listed. A change to the
`storage` section is reported and only takes effect after a restart. If the file is not valid
YAML, the reload fails and the previous settings stay in force.

### info

`/hcb info`. Permission: `hardcoreban.info`.

Shows the version and platform, the storage and its state (not connected, connected but ban list
not loaded yet, connected, last operation failed), the number of active bans, known players and
unsaved changes, the Floodgate prefix if Floodgate is installed, the clock difference to the
database if there is one, and the last database error. The first thing to run when something
looks wrong; see [Troubleshooting](./troubleshooting.md).

### changelog

`/hcb changelog`. Permission: `hardcoreban.changelog`. Needs HardcoreBan 2.1.0 or later.

Lists the five most recent HardcoreBan releases, newest first, with their dates and notes, from the
PCX service. See [Updates and reports](./features/updates-and-reports.md#hcb-changelog).

### language

`/hcb language download <code>`. Permission: `hardcoreban.language`. Needs HardcoreBan 2.1.0 or
later.

Downloads a translation of the messages from the PCX service, checks it against its checksum and
saves it as `messages_<code>.yml` in the plugin folder (an edited copy is kept as a backup first).
Set `language` to the code and run `/hcb reload` to use it. See
[Updates and reports](./features/updates-and-reports.md#hcb-language-download).

```text
/hcb language download pt_br
```

### report

`/hcb report [notes]`, then `/hcb report confirm`. Permission: `hardcoreban.report`. Needs
HardcoreBan 2.1.0 or later.

Prepares an error report with the last error HardcoreBan logged, the server and Java versions,
`config.yml` with passwords, addresses and links stripped, and your notes. It shows a summary and
writes every line to `plugins/HardcoreBan/report-preview.txt`. Nothing is sent until you run
`/hcb report confirm` within 5 minutes; the answer is a private `paste.pcx.sh` link, deleted after
30 days. See [Updates and reports](./features/updates-and-reports.md#error-reports).

```text
/hcb report happens after /hcb reload
/hcb report confirm
```

## Velocity commands

On the proxy the command is `/vhardcoreban`, alias `/vhcb`. Every subcommand needs
`hardcoreban.admin` (give it with your proxy's permission plugin). The proxy only reads bans; they
are issued and lifted on the backend servers.

| Command | What it does |
|---------|--------------|
| `/vhcb check <player>` | Whether the player is banned (or spectating, and let through), for how long, and the reason |
| `/vhcb list [page]` | Active bans, ten per page |
| `/vhcb status` | Version, protected servers, storage, connection, whether the ban list is current, fail-closed, active bans, age of the last read, database clock offset, last error |
| `/vhcb reload` | Reload the proxy's `config.yml` (the `storage` section needs a proxy restart) |

`/vhcb` without a subcommand shows this list. See [Velocity](./features/velocity.md).
