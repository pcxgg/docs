---
title: Integrations
description: PlaceholderAPI placeholders, Discord webhooks, console command hooks, the PCX service and bStats.
order: 60
---

## PlaceholderAPI

With [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/) installed,
xLifesteal registers its placeholders by itself; no eCloud download is needed. They read data
xLifesteal keeps in memory, so a scoreboard that asks every tick costs nothing.

| Placeholder | Value | Example |
|-------------|-------|---------|
| `%xlifesteal_hearts%` | The player's hearts | `9` |
| `%xlifesteal_max%` | `hearts.maximum` | `20` |
| `%xlifesteal_min%` | `hearts.minimum` | `1` |
| `%xlifesteal_rank%` | The player's place in the top list (0 for a player not known yet) | `4` |
| `%xlifesteal_eliminated%` | Whether the player is eliminated | `false` |
| `%xlifesteal_time_left%` | How long the elimination still lasts; the `duration-permanent` word for a permanent one; empty while not eliminated | `2d 3h` |
| `%xlifesteal_in_combat%` | Whether the player is in combat | `true` |
| `%xlifesteal_combat_left%` | How long the fight lasts without another hit; empty out of combat | `12s` |
| `%xlifesteal_grace_left%` | What is left of the new-player protection; empty when none | `24m 10s` |
| `%xlifesteal_top_<n>_name%` | The name of the n-th player of the top list, from 1; empty past the end | `Steve` |
| `%xlifesteal_top_<n>_hearts%` | Their hearts | `18` |
| `%xlifesteal_version%` | The plugin version | `1.0.0` |

Players with the same hearts share a place, so two players can both be rank 3. The top list is
sorted at most once a second.

```text
/papi parse me %xlifesteal_hearts%/%xlifesteal_max%
```

## Discord webhooks

xLifesteal can post to a Discord channel when a player is eliminated and when one is revived. In
Discord: Server settings, Integrations, Webhooks, New webhook, Copy Webhook URL. Then:

```yaml title="config.yml"
webhooks:
  enabled: true
  url: "https://discord.com/api/webhooks/..."
  username: "xLifesteal"
  avatar-url: ""
  eliminated:
    enabled: true
    title: "{player} was eliminated"
    description: "**{player}** lost their last heart ({cause})."
    color: "#C0392B"
  revived:
    enabled: true
    title: "{player} was revived"
    description: "**{player}** is back with {hearts} hearts."
    color: "#27AE60"
```

| Event | Placeholders |
|-------|--------------|
| `eliminated` | `{player}`, `{uuid}`, `{cause}` (as the `cause-*` lines in `messages.yml` say it: killed by a player, died, changed by staff), `{killer}` (empty when nobody killed them) |
| `revived` | `{player}`, `{uuid}`, `{hearts}` (the hearts they came back with), `{by}` (who revived them; empty when their time ran out) |

Messages are sent in the background, so a slow or failing Discord never affects the game. Player
names are escaped, and the messages can never ping anyone. Each message is sent once, by the server
where it happened, when the database has the change.

## Command hooks

Console commands that run when something happens to a player's hearts, once the database has the
change, so each runs once, on the server where it happened:

```yaml title="config.yml"
command-hooks:
  # After a kill took hearts. {player} is the victim.
  on-kill:
    - "eco give {killer} 100"
  # After a player lost their last heart.
  on-eliminated:
    - "lp user {player} parent add eliminated"
    - "broadcast {player} is out!"
  # After an eliminated player was brought back.
  on-revived:
    - "lp user {player} parent remove eliminated"
```

| Placeholder | In | Value |
|-------------|----|-------|
| `{player}` | all | The player (the victim, for `on-kill`) |
| `{uuid}` | all | Their UUID |
| `{hearts}` | all | Their hearts afterwards |
| `{killer}` | `on-kill`, `on-eliminated` | The killer; empty when nobody killed them |
| `{by}` | `on-revived` | Who revived them; empty when their time ran out |

Values are cleaned: they can never add a second command or a target selector. A command the server
does not know is reported in the console.

## The PCX service

At start-up and every six hours, xLifesteal asks the PCX service at `api.pcx.sh` one question: what
is new for xLifesteal. Nothing about your server is sent. What it says is logged in the console, and
players with `xlifesteal.notify` are told when they join:

- a newer release, with a link to it (`service.updates`);
- a warning when your Minecraft version needs a newer xLifesteal, or when your version has a known
  problem (`service.compatibility`);
- announcements from the author, each one once, urgent ones on every start
  (`service.announcements`).

When the service cannot be reached, nothing changes and nothing is shown. `service.enabled: false`
switches it all off.

Three commands use the service, only when an admin runs them:

- `/ls changelog`: the recent releases and their notes.
- `/ls language download <code>`: a translation of the messages (see
  [Messages and languages](./messages.md)).
- `/ls report [notes]`: an error report for the author. It holds the last error xLifesteal logged,
  the plugin, server and Java versions, `config.yml` and your notes, with passwords, addresses,
  accounts and links stripped from the config and the error. You see a summary, and every line
  that would be sent is in `plugins/xLifesteal/report-preview.txt`. Nothing is sent until you run
  `/ls report confirm` within five minutes. The answer is a private link at `paste.pcx.sh` to pass
  on with a bug report; reports are deleted after 30 days.

## bStats

xLifesteal sends anonymous usage statistics to
[bStats](https://bstats.org/plugin/bukkit/xLifesteal/35963): how many servers run it, on which versions. No personal or
server-identifying data is collected. Opt out with
`metrics.enabled: false`, or for every plugin at once with `enabled: false` in
`plugins/bStats/config.yml`.

## Other plugins

- **Permissions plugins** such as LuckPerms: see [Permissions](./permissions.md), and the command
  hooks above for ranks on elimination.
- **Shops, crates and vote rewards** can hand out heart items and revive items with
  `/ls giveitem heart|revive <player> [amount]` from the console.
- **Plugins of your own** can listen to xLifesteal's events: see [For developers](./developers.md).
