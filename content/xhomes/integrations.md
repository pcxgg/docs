---
title: Integrations
description: xHomes's PlaceholderAPI placeholders, the Discord webhook, the PCX service, bStats and the plugins it works with.
order: 60
---

Each integration is optional. One that is missing or fails costs only that integration: xHomes
itself keeps working.

## PlaceholderAPI

With [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/) installed, xHomes
registers its placeholders when it starts. No eCloud download is needed, and they stay registered
across `/papi reload`.

| Placeholder | Shows | Example |
|-------------|-------|---------|
| `%xhomes_homes%` | How many homes the player has | `2` |
| `%xhomes_limit%` | How many homes they may have | `3`, or `unlimited` with `xhomes.bypass` |
| `%xhomes_names%` | The names of their homes, in alphabetical order, separated by commas | `base, home` |
| `%xhomes_version%` | The xHomes version | `1.0.0` |

- `%xhomes_limit%` depends on permissions, which only an online player has: it is empty for an
  offline player.
- `%xhomes_homes%` and `%xhomes_names%` work for offline players too.
- A player with no homes shows `0` and an empty `%xhomes_names%`.
- The unlimited word is the `home-limit-unlimited` message in `messages.yml`.
- Placeholder names are not case-sensitive.

Test them in game:

```text
/papi parse me %xhomes_homes%/%xhomes_limit%: %xhomes_names%
```

The console says `Registered the PlaceholderAPI placeholders %xhomes_...%` on start. If it says
otherwise, see [Troubleshooting](/xhomes/troubleshooting#placeholders-show-as-written).

## Discord webhook

xHomes can post a message to a Discord channel when a player sets a home they did not have before.
Moving a home posts nothing.

1. In Discord: Server settings, Integrations, Webhooks, New Webhook. Pick the channel and copy the
   webhook URL.
2. In `config.yml`:

   ```yaml title="config.yml"
   webhooks:
     enabled: true
     url: "https://discord.com/api/webhooks/..."
     username: "xHomes"     # empty: the webhook's own name
     avatar-url: ""         # empty: the webhook's own avatar
     home-set:
       enabled: true
       title: "{player} set a home"
       description: "**{player}** set the home **{home}** in {world}."
       color: "#3498DB"
   ```

3. Run `/xh reload`.

Placeholders in `title` and `description` are written in braces:

| Placeholder | Value |
|-------------|-------|
| `{player}` | The player's name; their UUID if they are offline by the time the home is saved |
| `{uuid}` | The player's UUID |
| `{home}` | The home's name |
| `{world}` | The world the home is in |

The text is Discord Markdown (`**bold**`), not MiniMessage. Placeholder values are escaped, so a
name with `_` or `*` in it shows as typed, and the message can never ping anyone. Messages are sent
in the background; a slow or failing Discord never holds up the game. A message is sent once the
database has the new home, so a home set while the database was down is posted when it is saved.

Discord's own errors are logged, for example
`Discord answered the home-set webhook with HTTP 404; check webhooks.url in config.yml`.

For running the Discord server itself, see [Kovu](/more/kovu), a Discord bot from the maker of
the PCX plugins.

## PCX service

At start-up and every six hours xHomes asks the PCX service (`api.pcx.sh`) what is new for xHomes:
a newer release, a Minecraft version that needs a newer xHomes, a known problem with the version
you run, and announcements from the author. Nothing about your server is sent. What it says is
logged in the console and told to players with `xhomes.notify` when they join:

```text
[xHomes] xHomes 1.2.0 is available (this server runs 1.1.0): https://get.pcx.sh/xhomes
```

The same service answers `/xh changelog`, `/xh language download` and `/xh report`, an error
report that is only sent after an admin has seen it and confirmed it. When the service cannot be
reached, nothing changes. Each part can be switched off under `service` in `config.yml`; see
[Updates and reports](/xhomes/features/updates-and-reports).

## bStats

xHomes sends anonymous usage statistics to [bStats](https://bstats.org/plugin/bukkit/xHomes/35937):
how many servers run xHomes, on which versions, and so on. No personal or
server-identifying data is collected. Opt out with `metrics.enabled: false` in xHomes's
`config.yml`, or for every plugin at once with `enabled: false` in `plugins/bStats/config.yml`.

## Other plugins

- **Permissions plugins.** Any permissions plugin works, LuckPerms included. Rank limits are
  ordinary permissions (`xhomes.limit.<rank>`); xHomes registers them so they show up by name. See
  [Permissions](/xhomes/permissions).
- **Essentials and other homes plugins.** xHomes never takes a command name another plugin has.
  Both can run side by side; see [Short commands](/xhomes/features/short-commands).
- **Combat, region and jail plugins.** A plugin can stop a home teleport by cancelling
  `HomeTeleportEvent`. See [For developers](/xhomes/developers).
- **Multiverse and other world managers.** Homes keep their world's name. A home in a world that is
  not loaded is kept and tells the player why it cannot be used.
