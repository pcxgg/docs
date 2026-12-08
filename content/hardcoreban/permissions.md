---
title: Permissions
description: Every HardcoreBan permission node, its default and what it grants, with suggested sets for players, staff and admins.
order: 30
---

## Server permissions

| Permission | Default | What it grants |
|------------|---------|----------------|
| `hardcoreban.admin` | op | Every permission below except `hardcoreban.revive.item`, `hardcoreban.bypass` and the ranks |
| `hardcoreban.ban` | op | `/hcb ban`; the extend and shorten buttons in the ban menu |
| `hardcoreban.unban` | op | `/hcb unban` (`pardon`, `reset`); the pardon button in the ban menu |
| `hardcoreban.check` | op | `/hcb check` |
| `hardcoreban.list` | op | `/hcb list` |
| `hardcoreban.gui` | op | `/hcb gui` (the menu itself; its buttons need `unban`, `ban` and `history`) |
| `hardcoreban.history` | op | `/hcb history`; the history button in the ban menu |
| `hardcoreban.lives` | op | `/hcb lives`, to show and change lives |
| `hardcoreban.revive` | op | `/hcb revive` for free, without a revive item |
| `hardcoreban.revive.item` | everyone | `/hcb revive` while holding a revive item (only while `revive.item.enabled` is on) |
| `hardcoreban.reviveitem` | op | `/hcb reviveitem`, to give revive items |
| `hardcoreban.display` | everyone | `/hcb display`, to switch your own action bar or boss bar |
| `hardcoreban.stats` | everyone | `/hcb stats` for yourself |
| `hardcoreban.stats.others` | op | `/hcb stats <player>` for anyone |
| `hardcoreban.top` | everyone | `/hcb top` |
| `hardcoreban.reload` | op | `/hcb reload` |
| `hardcoreban.info` | op | `/hcb info` |
| `hardcoreban.notify` | op | Told on join about a newer release, announcements and known problems (2.1.0 or later) |
| `hardcoreban.changelog` | op | `/hcb changelog` (2.1.0 or later) |
| `hardcoreban.language` | op | `/hcb language download`, which writes a messages file (2.1.0 or later) |
| `hardcoreban.report` | op | `/hcb report`, which sends an error report after a confirm (2.1.0 or later) |
| `hardcoreban.bypass` | nobody | Deaths never ban this player, cost no life and do not tag them in combat |
| `hardcoreban.rank.<name>` | nobody | Puts the player in the rank `<name>` from the `ranks` section |

"op" means operators have it by default; "everyone" means every player has it unless you take it
away; "nobody" means it must be granted explicitly, and operators do not get it either.

:::caution[Operators are banned too]
`hardcoreban.bypass` is not given to operators, not even through `hardcoreban.admin`. An operator
who dies in a hardcore world is banned like anyone else. Grant the bypass to the accounts that
should never be death-banned (for example builders or staff alts).
:::

Notes:

- The bypass is checked at the moment of death. A ban given with `/hcb ban` applies to bypass
  players as well.
- Players with the bypass get no lives prefix in the player list and no lives counter.
- `hardcoreban.rank.<name>` is created for every rank in `config.yml` with the default "nobody",
  so operators are not put into every rank. See
  [Escalation and ranks](./features/escalation-and-ranks.md#ranks).
- Revoking `hardcoreban.revive.item` stops players from reviving with the item; the item itself
  stays in their inventory.
- `hardcoreban.notify`, `hardcoreban.changelog`, `hardcoreban.language` and `hardcoreban.report`
  are children of `hardcoreban.admin`. Take away `hardcoreban.notify` from staff who should not see
  update notices on join. See [Updates and reports](./features/updates-and-reports.md).

## Velocity permission

| Permission | Default | What it grants |
|------------|---------|----------------|
| `hardcoreban.admin` | nobody (proxy permission plugin) | `/vhardcoreban` and every subcommand |

## Suggested sets

The defaults already fit most servers: players can see their own statistics, the top lists and
switch their displays; operators can do everything. With a permission plugin such as LuckPerms,
these are sensible groups.

### Players

The defaults: `hardcoreban.stats`, `hardcoreban.top`, `hardcoreban.display` and
`hardcoreban.revive.item`. Nothing to add.

To hide the statistics from players entirely, set `stats.enabled: false` in `config.yml` or take
away `hardcoreban.stats` and `hardcoreban.top`.

### Moderators

Look up and lift bans, but not issue them:

```text
hardcoreban.check
hardcoreban.list
hardcoreban.history
hardcoreban.gui
hardcoreban.unban
hardcoreban.stats.others
```

### Staff

Everything a moderator has, plus:

```text
hardcoreban.ban
hardcoreban.revive
hardcoreban.lives
hardcoreban.reviveitem
```

### Admins

```text
hardcoreban.admin
```

Add `hardcoreban.bypass` only to accounts whose deaths should never count. On a network, give
admins `hardcoreban.admin` on the proxy as well for `/vhardcoreban`.
