---
title: Commands
description: Every xLifesteal command on the server and on the proxy, with syntax, permission and an example.
order: 20
---

The command is `/xlifesteal`, with the aliases `/lifesteal` and `/ls`. This guide writes `/ls`.
`/ls help` lists the subcommands the sender may use; a subcommand whose feature is switched off
(heart items, the PCX service parts) is left out.

From a remote console (RCON), an answer that has to wait for the database or the PCX service
(`/ls history`, a player the server does not have in memory, `/ls changelog` before the first
answer, `/ls language download`, `/ls report`) is shown in the server console, and the remote
console is told so: its reply cannot wait without freezing the server. Players and the server
console get every answer themselves.

## Player commands

| Command | Permission | What it does |
|---------|------------|--------------|
| `/ls hearts` | `xlifesteal.hearts` | Your hearts and the maximum |
| `/ls withdraw [amount]` | `xlifesteal.withdraw` | Turns hearts into heart items, 1 by default |
| `/ls top [page]` | `xlifesteal.top` | The players with the most hearts, ten to a page |
| `/ls display <action-bar\|boss-bar> <on\|off>` | `xlifesteal.display` | Your own hearts counter or boss bar off or on |

### hearts

`/ls hearts [player] [add|set|remove <amount>]`

With no argument, your own hearts: `You have 9 ❤ (at most 20).` With a name, that player's hearts
(needs `xlifesteal.hearts.others`): online, known to the server, or looked up in the database. The
`add`, `set` and `remove` forms are for staff; see [below](#staff-commands).

```text
/ls hearts
/ls hearts Steve
```

### withdraw

`/ls withdraw [amount]`

Turns `amount` of your hearts (1 when left out) into heart items, one item per heart. You always
keep `hearts.minimum`: asking for more says how many you can withdraw. Only when
`heart-item.enabled` is on. See [Heart items](./features/heart-items.md).

```text
/ls withdraw
/ls withdraw 3
```

### top

`/ls top [page]`

The players with the most hearts, ten to a page. Players with the same hearts share a place. A page
past the end shows the last page.

### display

`/ls display <action-bar|boss-bar> <on|off>`

Switches your own hearts counter (`action-bar`) or boss bar (`boss-bar`) off or on. The choice is
saved with your hearts in the database, so it lasts across restarts and follows you to every
server that shares the database. See [Displays](./features/displays.md).

```text
/ls display action-bar off
```

## Short commands

Two subcommands also have a short command for players. Each runs the subcommand with the same
permission, and can be renamed, given aliases or switched off under `short-commands` in
`config.yml`.

| Command | Same as | Permission |
|---------|---------|------------|
| `/hearts [player]` | `/ls hearts [player]` | `xlifesteal.hearts` |
| `/withdraw [amount]` | `/ls withdraw [amount]` | `xlifesteal.withdraw` |

A name another plugin or the server already uses is skipped and reported in the console; rename
the short command or switch it off. See [short-commands](./configuration.md#short-commands).

## Staff commands

| Command | Permission | What it does |
|---------|------------|--------------|
| `/ls hearts <player>` | `xlifesteal.hearts.others` | Another player's hearts |
| `/ls hearts <player> add\|set\|remove <amount>` | `xlifesteal.hearts.edit` | Changes a player's hearts |
| `/ls history <player>` | `xlifesteal.history` | The player's ten latest heart changes |
| `/ls revive <player>` | `xlifesteal.revive` | Brings an eliminated player back |
| `/ls eliminate <player>` | `xlifesteal.eliminate` | Takes every heart, which eliminates the player |
| `/ls giveitem <heart\|revive> <player> [amount]` | `xlifesteal.giveitem` | Gives heart items or revive items |
| `/ls gui` | `xlifesteal.gui` | The menu of eliminated players |

### hearts add, set and remove

`/ls hearts <player> add|set|remove <amount>`

Changes the hearts of any player the server knows, online or not. `add` and `remove` take 1 or
more, `set` takes 0 or more, never past 512. The result stays within `hearts.maximum`; a player
taken below `hearts.minimum` is eliminated as if a kill had done it. The change is in the player's
history as "changed by staff" and in the console.

```text
/ls hearts Steve add 2
/ls hearts Steve set 10
```

### history

`/ls history <player>`

The ten latest heart changes, newest first: how long ago, the change (`+1`, `-1`), the hearts
afterwards, why (killed by, killed, died, changed by staff, withdrawn as items, a heart item,
revived) and the world. Read from the database.

### revive

`/ls revive <player>`

Brings an eliminated player back with `revive.hearts`, without a revive item. Works for players who
are offline: they come back the next time they join. See [Revives](./features/revives.md).

### eliminate

`/ls eliminate <player>`

Takes every heart from the player, which eliminates them exactly as losing their last heart would
(a kick with `elimination.mode: ban`, spectator mode with `spectator`). Refused with
`elimination.mode: minimum`, where nobody is eliminated.

### giveitem

`/ls giveitem <heart|revive> <player> [amount]`

Gives a player online on this server heart items or revive items (1 when left out). Refused when
that item is switched off.

```text
/ls giveitem revive Alex
/ls giveitem heart Steve 5
```

### gui

`/ls gui`

Opens a chest menu of the eliminated players, a page at a time, each as their head with how long
ago they were eliminated. Staff with `xlifesteal.revive` revive a player by clicking them; without
it the menu is only a list. See [Staff tools](./features/staff-tools.md).

## Admin commands

| Command | Permission | What it does |
|---------|------------|--------------|
| `/ls info` (or `/ls version`) | `xlifesteal.info` | Version, platform, database state, cached players and unsaved changes, and the licence line |
| `/ls reload` | `xlifesteal.reload` | Reloads `config.yml` and the messages |
| `/ls changelog` | `xlifesteal.changelog` | The recent xLifesteal releases |
| `/ls language download <code>` | `xlifesteal.language` | Downloads a translation of the messages |
| `/ls report [notes]` | `xlifesteal.report` | Prepares an error report to send to the author |
| `/ls report confirm` | `xlifesteal.report` | Sends the prepared report |

`/ls reload` lists every setting it had to replace with its default. A `storage` change needs a
restart and says so. The service commands are described on [Integrations](./integrations.md#the-pcx-service).

## Proxy commands

On a Velocity or BungeeCord proxy with the xLifesteal proxy jar, staff with `xlifesteal.admin` have
`/vls`:

| Command | What it does |
|---------|--------------|
| `/vls hearts <player>` | The player's hearts, and the server they are on or how long ago they were last seen |
| `/vls info` | The database state and how many players are known |
| `/vls reload` | Reloads the proxy's `config.yml` |

See [Velocity and BungeeCord](./features/proxy.md).
