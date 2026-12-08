---
title: Integrations
description: PlaceholderAPI placeholders, Discord webhooks, console command hooks, Floodgate and bStats.
order: 60
---

## PlaceholderAPI

With [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/) installed,
HardcoreBan registers its placeholders itself; there is no expansion to download. The console says
`Registered the PlaceholderAPI placeholders %hardcoreban_...%`. Placeholders read the data
HardcoreBan keeps in memory, so they are cheap to use on scoreboards and in the tab list.

### For a player

| Placeholder | Value | Example |
|-------------|-------|---------|
| `%hardcoreban_lives%` | Lives now, with regeneration up to now; `-` while lives are off | `2` |
| `%hardcoreban_max_lives%` | Maximum lives; `-` while lives are off | `3` |
| `%hardcoreban_status%` | `alive`, `banned` or `spectator` (the `status-*` messages) | `alive` |
| `%hardcoreban_time_remaining%` | Time left on the active ban; empty if none | `18h 2m 10s` |
| `%hardcoreban_time_remaining_seconds%` | The same in seconds; `0` if none, `-1` if permanent | `64930` |
| `%hardcoreban_ban_level%` | Escalation ban level | `2` |
| `%hardcoreban_deaths%` | Counted deaths | `5` |
| `%hardcoreban_bans%` | Bans from deaths | `2` |
| `%hardcoreban_last_cause%` | Cause of the last counted death (the `cause-*` messages); empty if none | `lava` |
| `%hardcoreban_current_life%` | Length of the life in progress; empty while banned | `3d 4h 12m` |
| `%hardcoreban_longest_life%` | The longest life so far | `9d 1h 40m` |
| `%hardcoreban_lives_prefix%` | The `lives-prefix` message with its colours (`lives-prefix-spectator` while spectating); empty while lives are off | `3❤ ` |

Lives and the maximum use the player's [rank](./features/escalation-and-ranks.md#ranks) while
they are online. Durations use the language's units and show at most three units.

### Top lists

These work without a player, for example on holograms:

| Placeholder | Value | Example |
|-------------|-------|---------|
| `%hardcoreban_top_deaths_<n>_name%` | Name in place `<n>` of the deaths list | `Steve` |
| `%hardcoreban_top_deaths_<n>_value%` | Their counted deaths | `12` |
| `%hardcoreban_top_survival_<n>_name%` | Name in place `<n>` of the longest lives | `Alex` |
| `%hardcoreban_top_survival_<n>_value%` | Their longest life | `14d 6h 2m` |
| `%hardcoreban_top_bans_<n>_name%` | Name in place `<n>` of the bans list | `Steve` |
| `%hardcoreban_top_bans_<n>_value%` | Their bans | `4` |

`<n>` starts at 1. A place nobody holds yet is empty. The lists are worked out again at most
every five seconds.

## Discord webhooks

HardcoreBan posts an embed to a Discord channel on a ban, an unban, a revive and when a ban runs
out.

```yaml title="config.yml"
webhooks:
  enabled: true
  url: "https://discord.com/api/webhooks/..."   # Server settings > Integrations > Webhooks > Copy Webhook URL
  username: "HardcoreBan"
  avatar-url: ""
  ban:
    enabled: true
    title: "{player} was banned"
    description: "**{player}** is banned for {duration} ({source}).\nReason: {reason}"
    color: "#E74C3C"
```

The four events (`ban`, `unban`, `revive`, `expire`) and their defaults are listed in
[Configuration](./configuration.md#webhooks).

| Placeholder | Value |
|-------------|-------|
| `{player}` | Player name |
| `{uuid}` | Player UUID |
| `{duration}` | Ban length, for example `1d 2h`, or `permanent` |
| `{time}` | Time left |
| `{reason}` | Reason; `-` if none |
| `{by}` | Who issued, lifted or revived; `-` if nobody (a death, an expiry) |
| `{source}` | What started the ban: death, combat log, admin and so on (in the configured language) |
| `{level}` | Escalation ban level; `0` in constant mode |
| `{cause}` | Cause of death, death bans only (in the configured language); `-` otherwise |
| `{world}` | World of the death, death bans only; `-` otherwise |

- Messages are sent in the background. A slow or failing Discord never affects the game; a
  failure is logged once (`Discord answered the ban webhook with HTTP 404`) and repeats only go
  to the debug log.
- Player names and reasons are escaped, so they cannot add Discord formatting, and the messages
  cannot ping anyone.
- Messages queued just before a shutdown get up to two seconds to go out.

:::tip[Several servers on one database]
With several servers sharing a MySQL database, turn `webhooks.expire.enabled` off on all but one
of them, so an expiry is posted once.
:::

For running the Discord server itself, see [Kovu](/more/kovu), a Discord bot from the maker of
the PCX plugins.

## Command hooks

Console commands that run on ban events, for example to change a permission group or give a
reward. Each entry is one command, without a leading slash.

```yaml title="config.yml"
command-hooks:
  on-ban:
    - "lp user {player} parent add dead"
  on-return:
    - "lp user {player} parent remove dead"
    - "give {player} bread 8"
  on-revive:
    - "say {player} was revived by {by}"
  on-life-lost:
    - "say {player} lost a life, {lives} of {max} left"
  replace-ban:
    enabled: false
    commands:
      - "tempban {player} {duration_compact} Died in hardcore mode"
```

| Hook | Runs | Placeholders |
|------|------|--------------|
| `on-ban` | After any ban: a death or `/hcb ban` | `{player}`, `{uuid}`, `{duration}`, `{duration_compact}`, `{time}`, `{reason}`, `{by}`, `{source}`, `{level}`, `{cause}`, `{world}` |
| `on-return` | When a player is back in the game for the first time after a ban ended | `{player}`, `{uuid}` |
| `on-revive` | After a player was revived | as `on-ban` |
| `on-life-lost` | After a death cost a life, the last one too (`lives.enabled`) | `{player}`, `{uuid}`, `{lives}` (left), `{max}`, `{cause}`, `{world}` |
| `replace-ban` | Instead of a HardcoreBan ban, when a death would ban | as `on-ban` |

`{duration}` is written `1d 2h`, `{duration_compact}` `1d2h` (or `permanent`), which most ban
plugins accept.

:::caution[Values are cleaned]
Every value is cleaned before it is put in: only letters, digits, spaces and `_ . - , : ! ?`
remain, cut to 100 characters, so a player name or a reason can never add a command, a selector
or formatting. A placeholder HardcoreBan does not know stays as written. Put `{reason}` last in a
command, since it can contain spaces.
:::

Commands run as the console on the main thread (the global region on Folia), one after the other.
A command that fails or does not exist is logged and the others still run. With `debug: true`
every command is logged before it runs.

### Replacing the ban

`replace-ban` hands death bans to another plugin. When a death would ban:

- the `replace-ban.commands` run instead of a HardcoreBan ban;
- lives, ban levels and statistics are still counted, and `effects.lightning.on-ban` still
  strikes;
- HardcoreBan neither kicks the player nor keeps them out, and shows no ban in `/hcb list`.

Bans made with `/hcb ban` are not affected. With `enabled: true` and no commands, deaths ban as
usual and the problem is reported at load.

## Bedrock players (Floodgate)

With [Floodgate](https://geysermc.org/wiki/floodgate/) installed, Bedrock players can be named
with or without Floodgate's prefix (by default `.`) in every command and in tab completion:
`/hcb check Steve` finds `.Steve`. `/hcb info` shows the prefix. A name typed with the prefix that
HardcoreBan has never seen is looked up through Floodgate.

In command hooks, `{player}` keeps a `.`, `-` or `_` prefix; any other prefix character is removed
by the cleaning described above.

## Other plugins

- **Permission plugins** (for example LuckPerms) give the [permissions](./permissions.md),
  including `hardcoreban.rank.<name>` and `hardcoreban.bypass`.
- **Plugins that cancel deaths** (totems, revive plugins): HardcoreBan only acts on a death that
  was not cancelled.
- **Plugins that react to bans**: HardcoreBan fires its own events; see
  [For developers](./developers.md).

## Metrics

HardcoreBan sends anonymous usage statistics (server count, versions and so on) to
[bStats](https://bstats.org/plugin/bukkit/HardcoreBan/35905). No personal or server-identifying
data is collected. To opt out, set `enabled: false` in `plugins/bStats/config.yml`; that switches
bStats off for every plugin on the server.
