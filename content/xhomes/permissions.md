---
title: Permissions
description: Every xHomes permission node, its default, what it grants, and suggested sets for players, staff and admins.
order: 30
---

## All permissions

| Permission | Default | Grants |
|------------|---------|--------|
| `xhomes.admin` | op | Every permission below except `xhomes.bypass` and the rank permissions |
| `xhomes.home` | everyone | `/xh home` and `/home` |
| `xhomes.set` | everyone | `/xh set` and `/sethome` |
| `xhomes.delete` | everyone | `/xh delete` and `/delhome` |
| `xhomes.list` | everyone | `/xh list` and `/homes` |
| `xhomes.info` | op | `/xh info` |
| `xhomes.reload` | op | `/xh reload` |
| `xhomes.changelog` | op | `/xh changelog` |
| `xhomes.language` | op | `/xh language download` |
| `xhomes.report` | op | `/xh report` |
| `xhomes.notify` | op | Told on join about a newer xHomes release, announcements and known problems |
| `xhomes.limit.<rank>` | nobody | The number of homes set for that rank under `homes.limits` |
| `xhomes.bypass` | nobody | No limit on the number of homes |

"op" means server operators have it unless a permissions plugin says otherwise; "everyone" means
every player; "nobody" means no one, operators included, until you grant it.

`xhomes.admin` has these children: `xhomes.reload`, `xhomes.info`, `xhomes.notify`,
`xhomes.changelog`, `xhomes.language`, `xhomes.report`, `xhomes.home`, `xhomes.set`,
`xhomes.delete` and `xhomes.list`.

The notices `xhomes.notify` shows, and the three service commands, are explained in
[Updates and reports](/xhomes/features/updates-and-reports). A service command switched off under
`service` in `config.yml` answers
`This needs the PCX service, which is switched off in config.yml (<setting>).`, naming the switch
that is off; a player without the permission still gets `You don't have permission to do that.`

`/xh help` needs no permission and lists only the subcommands the player may use. A short command
such as `/home` is not offered to a player who lacks its permission.

## Rank permissions

Every rank you name under [`homes.limits`](/xhomes/configuration#homes) becomes a permission
`xhomes.limit.<rank>`:

```yaml title="config.yml"
homes:
  limits:
    vip: 5     # xhomes.limit.vip
    mvp: 10    # xhomes.limit.mvp
```

xHomes registers these permissions when it starts and on `/xh reload`, with the default "nobody",
so permissions plugins can offer them by name and operators do not get them by accident. A rank
removed from `config.yml` loses its permission on the next reload. Rank names are lower case in
the permission: a rank written `VIP` is `xhomes.limit.vip`.

How several ranks combine is explained in [Homes and limits](/xhomes/features/homes-and-limits).

## xhomes.bypass

A player with `xhomes.bypass` may set as many homes as they like, and sees `unlimited` where the
limit is shown. It is not a child of `xhomes.admin` and operators do not have it, so an operator
testing limits sees the same limits as players. Grant it on purpose, for example to the owner's
own account.

## Suggested sets

The defaults already give every player the home commands and every operator the rest, so many
servers need no changes at all. With a permissions plugin, these sets are a good start:

| Group | Grant |
|-------|-------|
| Players | Nothing: `xhomes.home`, `xhomes.set`, `xhomes.delete` and `xhomes.list` are on by default |
| Ranks with more homes | `xhomes.limit.<rank>` for their rank |
| Staff | `xhomes.info`, so they can check the database state |
| Server admins who handle updates | `xhomes.notify` and `xhomes.changelog` (operators have both already) |
| Admins | `xhomes.admin`; add `xhomes.bypass` only if they should have unlimited homes |

To take homes away from a group (a jail group, say), set `xhomes.home` and `xhomes.set` to false for
it. With LuckPerms:

```bash
/lp group default permission set xhomes.home true
/lp group vip permission set xhomes.limit.vip true
/lp group mod permission set xhomes.info true
/lp group admin permission set xhomes.admin true
/lp group jailed permission set xhomes.home false
```
