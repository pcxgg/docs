---
title: Homes and limits
description: What a home is in xHomes, how the default home works, and how limits per rank are worked out.
order: 10
---

## What a home is

A home is a named place that belongs to one player: a world, a position and the direction the
player faced when they set it. Players set homes with `/sethome <name>` (or `/xh set <name>`) and
teleport back with `/home <name>`.

- **Names** are 1 to 32 letters, digits, `-` or `_`, and are not case-sensitive. `Base`, `base`
  and `BASE` are the same home, shown as `base`.
- **One home per name.** Setting a home with a name the player already has moves that home to
  where they stand (`Home base moved here.`); it does not add another.
- **The world is stored by name.** A home in a world that is not loaded on this server cannot be
  used: the player is told which world it is in, and the home is kept until the world is back or
  the player deletes it.
- **Homes are private.** Every command acts on the player's own homes. There are no commands for
  staff to visit or edit other players' homes.

The teleport is immediate, on every platform: Spigot teleports at once, Paper and Folia
asynchronously. Before it happens, xHomes fires `HomeTeleportEvent`, which another plugin can
cancel (see [For developers](/xhomes/developers#hometeleportevent)).

## The default home

Players who only want one home do not need names. `/sethome` and `/home` without a name use the
default home, called `home`. Change the name with `homes.default-name`:

```yaml title="config.yml"
homes:
  default-name: "base"
```

The default home is an ordinary home that happens to have that name: it counts towards the limit,
shows in `/homes`, and can be deleted with `/delhome base`. A player who has no homes and types
`/home` is told how to set one: `You have no homes yet. Set one with /sethome <name>.` The command
shown is the short command if it is registered, and `/xh set` otherwise.

## Limits

Every player may have `homes.default-limit` homes, 3 unless you change it. Ranks raise that number
for the players who hold their permission:

```yaml title="config.yml"
homes:
  default-limit: 3
  limits:
    vip: 5
    mvp: 10
    staff: 25
```

Give `xhomes.limit.vip` to your VIP group in your permissions plugin, `xhomes.limit.mvp` to MVPs,
and so on. Rank names are yours to choose; they do not have to match your group names.

How a player's limit is worked out:

1. A player with `xhomes.bypass` has no limit. Messages show `unlimited` in place of the number.
2. Otherwise the limit starts at `homes.default-limit`.
3. For each rank the player holds, the rank's number counts if it is higher. The highest number
   wins, so a player with both `vip` and `mvp` above gets 10.
4. A rank can never lower the limit below the default: a rank of `1` with a default of `3`
   changes nothing.

Limits are read from the player's permissions each time they set a home, so a new rank applies at
once, with no reload or rejoin. Changes to the numbers in `config.yml` apply on `/xh reload`.

:::note[Operators]
Operators do not get rank permissions or `xhomes.bypass` automatically. An operator without them
has the default limit, like any player. Grant them explicitly if you want staff to have more.
:::

### What the limit stops

The limit only stops new homes:

- At the limit, setting a new home is refused: `You have 3 of 3 homes. Delete one before setting
  another.`
- Moving an existing home always works, at or over the limit.
- A player with more homes than their limit (you lowered it, or they lost a rank) keeps every home,
  can teleport to all of them, and can move or delete them. They cannot add one until they are
  below the limit again. `/homes` shows it as `Your homes (4/3): ...`.

With `default-limit: 0` and no ranks, nobody can set a home, but homes that already exist keep
working.

### Limits on a shared database

When several servers use one MySQL or MariaDB database with the same table prefix, a player has
one limit across all of them. The database has the last word: if two servers add a home for the
same player at the same moment, only the homes that fit under the limit are kept, and the player on
the other server is told the limit is reached. See [Storage and networks](/xhomes/storage).

## Seeing homes and limits

- Players: `/homes` lists their home names and `(count/limit)`.
- Scoreboards, tab lists and holograms: the PlaceholderAPI placeholders `%xhomes_homes%`,
  `%xhomes_limit%` and `%xhomes_names%`. See [PlaceholderAPI](/xhomes/integrations#placeholderapi).
