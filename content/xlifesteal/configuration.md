---
title: Configuration
description: Every option in xLifesteal's config.yml and in the proxy's config.yml, grouped as in the files, with type, default, allowed values and what it changes.
order: 40
---

`plugins/xLifesteal/config.yml` is created on the first start, with a comment above every
setting. Change it, save it and run `/ls reload`. A value xLifesteal cannot use is replaced by its
default and named in the console and in the reply to `/ls reload`; a file that cannot be read at
all is replaced by the last one that worked (`config.last-good.yml`), with a warning in the console.

:::caution[Restart needed]
Everything takes effect with `/ls reload` except the `storage` section, which needs a server
restart.
:::

Durations are written as a number and a unit: `30s`, `15m`, `12h`, `3d`, `1w`, or combined such
as `1d12h`. A number with no unit is seconds.

For complete files for common kinds of server, see [Example setups](./examples.md).

## config-version and language

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `config-version` | number | `2` | The layout of the file. Do not change it: xLifesteal updates the file (and keeps a backup) when a new version moves settings. 1.0.2 writes version 2, adding `storage.mysql.ssl-verify` |
| `language` | text | `"en"` | The messages file: `messages.yml` for English, `messages_<code>.yml` otherwise. See [Messages and languages](./messages.md) |

## short-commands

Short commands for players, each running a `/ls` subcommand with the same permission.

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `short-commands.hearts.enabled` | true/false | `true` | Registers `/hearts` |
| `short-commands.hearts.name` | text | `"hearts"` | The command, without the slash |
| `short-commands.hearts.aliases` | list | `[]` | More names, for example `["heart", "lives"]` |
| `short-commands.withdraw.enabled` | true/false | `true` | Registers `/withdraw` |
| `short-commands.withdraw.name` | text | `"withdraw"` | The command, without the slash |
| `short-commands.withdraw.aliases` | list | `[]` | More names |

Names are letters, digits, `-` and `_`. A name another plugin or the server already uses is skipped
and reported in the console. A renamed short command takes effect with `/ls reload`, and the old
name goes away.

## hearts

| Key | Type | Default | Allowed | What it does |
|-----|------|---------|---------|--------------|
| `hearts.starting` | number | `10` | `minimum` to `maximum` | Hearts a new player starts with |
| `hearts.minimum` | number | `1` | 1 to `maximum` | The fewest hearts a player lives with. Fewer than this eliminates the player |
| `hearts.maximum` | number | `20` | 1 to 512 | The most hearts a player can have |

A player's hearts are their maximum health: one heart is two health points, so 10 hearts is the
usual 20. See [Hearts and kills](./features/hearts-and-kills.md).

## kills and other-deaths

| Key | Type | Default | Allowed | What it does |
|-----|------|---------|---------|--------------|
| `kills.enabled` | true/false | `true` | | Off: kills move no hearts |
| `kills.hearts` | number | `1` | 1 to 512 | Hearts a kill takes from the victim and gives to the killer |
| `kills.at-maximum` | text | `"item"` | `item`, `nothing` | What a killer already at `hearts.maximum` gets: a heart item per heart, or nothing (the victim still loses the hearts) |
| `other-deaths.enabled` | true/false | `false` | | Deaths not caused by a player (falls, mobs, lava, drowning) cost hearts too |
| `other-deaths.hearts` | number | `1` | 1 to 512 | Hearts such a death costs |

## anti-farm

Kills that move no hearts. A refused kill costs the victim nothing and gives the killer nothing;
both are told why. See [Fair play](./features/fair-play.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `anti-farm.enabled` | true/false | `true` | Switches the three checks below |
| `anti-farm.cooldown` | duration | `"30m"` | A killer gets nothing for killing the same player again within this time |
| `anti-farm.same-ip` | true/false | `false` | No heart moves between two players connecting from the same IP address. Off by default: a family or a school can share one address |
| `anti-farm.minimum-playtime` | duration | `"0s"` | A victim who has played less than this on this server in total gives nothing. `0s` is off |

## grace-period

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `grace-period.enabled` | true/false | `false` | New players are protected after their first join: kills and other deaths cost them nothing, and they cannot take hearts |
| `grace-period.duration` | duration | `"30m"` | How long the protection lasts |

## combat-tag

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `combat-tag.enabled` | true/false | `true` | A hit between two players puts both in combat, shown as a boss bar |
| `combat-tag.duration` | duration | `"15s"` | How long the fight lasts after the last hit |
| `combat-tag.combat-log` | true/false | `true` | Leaving the server in combat counts as a death: a kill by the last player who fought them. Being kicked and server shutdowns never count |
| `combat-tag.include-mobs` | true/false | `false` | A hit by a mob puts the player in combat too |

## world-rules

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `world-rules.worlds` | list | `[]` | The worlds where kills and deaths move hearts and the combat tag applies, by name (any case). Empty: every world |
| `world-rules.no-transfer-worlds` | list | `[]` | Worlds where kills and deaths move no hearts, an arena for example |
| `world-rules.keep-inventory` | true/false | `false` | A death that keeps the inventory (the keepInventory game rule, or another plugin) costs no hearts |

## displays

The texts are in `messages.yml` (`actionbar-*`, `bossbar-*`). Players switch either off for
themselves with `/ls display`. See [Displays](./features/displays.md).

| Key | Type | Default | Allowed | What it does |
|-----|------|---------|---------|--------------|
| `displays.update-ticks` | number | `20` | 5 to 1200 | Ticks between refreshes (20 ticks is one second) |
| `displays.action-bar.enabled` | true/false | `true` | | The hearts counter above the hotbar |
| `displays.boss-bar.enabled` | true/false | `true` | | Boss bars at all |
| `displays.boss-bar.combat.enabled` | true/false | `true` | | The boss bar during a fight |
| `displays.boss-bar.combat.color` | text | `"RED"` | `PINK`, `BLUE`, `RED`, `GREEN`, `YELLOW`, `PURPLE`, `WHITE` | Its colour |
| `displays.boss-bar.combat.style` | text | `"SEGMENTED_10"` | `SOLID`, `SEGMENTED_6`, `SEGMENTED_10`, `SEGMENTED_12`, `SEGMENTED_20` | Its style |
| `displays.boss-bar.grace.enabled` | true/false | `true` | | The boss bar during a new player's protection |
| `displays.boss-bar.grace.color` | text | `"GREEN"` | as above | Its colour |
| `displays.boss-bar.grace.style` | text | `"SOLID"` | as above | Its style |

## heart-item

Hearts in item form. Their name and lore are `heart-item-name` and `heart-item-lore` in
`messages.yml`. See [Heart items](./features/heart-items.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `heart-item.enabled` | true/false | `true` | Off: none are made or given, `/ls withdraw` is off, and existing ones do nothing |
| `heart-item.material` | text | `"NETHER_STAR"` | The item's [material](https://hub.spigotmc.org/javadocs/spigot/org/bukkit/Material.html) |
| `heart-item.custom-model-data` | number | `0` | Custom model data for a resource pack; 0 is none |
| `heart-item.item-model` | text | `""` | An item model key such as `minecraft:totem_of_undying` (Minecraft 1.21.4 and later); empty is none |
| `heart-item.recipe.enabled` | true/false | `false` | Registers a shaped crafting recipe |
| `heart-item.recipe.shape` | list | `["DGD", "GNG", "DGD"]` | Up to three rows of up to three characters; a space is an empty slot |
| `heart-item.recipe.ingredients` | map | `D: DIAMOND_BLOCK`, `G: GOLD_BLOCK`, `N: NETHER_STAR` | A material for each character of the shape |

A recipe with a problem (a character without a material, a material that does not exist) is
switched off and named in the console.

## elimination

What happens to a player whose hearts fall below `hearts.minimum`. See
[Elimination](./features/elimination.md).

| Key | Type | Default | Allowed | What it does |
|-----|------|---------|---------|--------------|
| `elimination.mode` | text | `"ban"` | `ban`, `spectator`, `minimum` | `ban`: kicked and refused at login until revived or the time is up. `spectator`: stays on the server as a spectator. `minimum`: nobody is eliminated; losses stop at `hearts.minimum` |
| `elimination.duration` | duration | `"permanent"` | `permanent` or a duration | How long a ban or spectator time lasts; when it is up the player comes back with `revive.hearts` |
| `elimination.return-game-mode` | text | `"survival"` | `survival`, `adventure`, `creative` | The game mode a spectator gets back when revived |

## revive

See [Revives](./features/revives.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `revive.hearts` | number | `3` | Hearts a revived player comes back with, from `hearts.minimum` to `hearts.maximum` |
| `revive.item.enabled` | true/false | `true` | Off: the revive item does nothing and cannot be given |
| `revive.item.material` | text | `"BEACON"` | The item's material |
| `revive.item.custom-model-data` | number | `0` | Custom model data; 0 is none |
| `revive.item.item-model` | text | `""` | An item model key; empty is none |
| `revive.item.recipe.enabled` | true/false | `false` | Registers a shaped crafting recipe |
| `revive.item.recipe.shape` | list | `["DTD", "TBT", "DTD"]` | As for the heart item |
| `revive.item.recipe.ingredients` | map | `D: DIAMOND_BLOCK`, `T: TOTEM_OF_UNDYING`, `B: BEACON` | As for the heart item |

The revive item's name and lore are `revive-item-name` and `revive-item-lore` in `messages.yml`.

## debug

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `debug` | true/false | `false` | Logs extra detail about what xLifesteal does, such as why a kill moved no hearts |

## service

The PCX service at `api.pcx.sh`. See [Integrations](./integrations.md#the-pcx-service).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `service.enabled` | true/false | `true` | Off: xLifesteal never contacts the service, and the commands below say so |
| `service.updates` | true/false | `true` | Tell admins about a newer release |
| `service.announcements` | true/false | `true` | Show the author's announcements, each once (urgent ones on every start) |
| `service.compatibility` | true/false | `true` | Warn when this Minecraft version needs a newer xLifesteal, or this version has a known problem |
| `service.changelog` | true/false | `true` | `/ls changelog` |
| `service.languages` | true/false | `true` | `/ls language download <code>` |
| `service.reports` | true/false | `true` | `/ls report` |

## metrics

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `metrics.enabled` | true/false | `true` | Anonymous usage statistics on bStats. Also switched off for every plugin in `plugins/bStats/config.yml` |

## webhooks

Discord messages. See [Integrations](./integrations.md#discord-webhooks).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `webhooks.enabled` | true/false | `false` | Sends the messages below |
| `webhooks.url` | text | `""` | The webhook URL (Server settings, Integrations, Webhooks, Copy Webhook URL) |
| `webhooks.username` | text | `"xLifesteal"` | The name messages are posted with; empty is the webhook's own |
| `webhooks.avatar-url` | text | `""` | The avatar; empty is the webhook's own |
| `webhooks.eliminated.enabled` | true/false | `true` | A message when a player is eliminated |
| `webhooks.eliminated.title` | text | `"{player} was eliminated"` | Its title |
| `webhooks.eliminated.description` | text | `"**{player}** lost their last heart ({cause})."` | Its text |
| `webhooks.eliminated.color` | text | `"#C0392B"` | Its colour, `#RRGGBB` |
| `webhooks.revived.enabled` | true/false | `true` | A message when a player is revived |
| `webhooks.revived.title` | text | `"{player} was revived"` | Its title |
| `webhooks.revived.description` | text | `"**{player}** is back with {hearts} hearts."` | Its text |
| `webhooks.revived.color` | text | `"#27AE60"` | Its colour |

`webhooks.enabled: true` with an empty or non-http(s) `url` keeps webhooks off and says so in the
console.

## command-hooks

Console commands run when something happens to a player's hearts. See
[Integrations](./integrations.md#command-hooks).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `command-hooks.on-kill` | list | `[]` | After a kill took hearts; `{player}` is the victim |
| `command-hooks.on-eliminated` | list | `[]` | After a player was eliminated |
| `command-hooks.on-revived` | list | `[]` | After an eliminated player was brought back |

## storage

See [Storage and networks](./storage.md). A change here needs a restart.

| Key | Type | Default | Allowed | What it does |
|-----|------|---------|---------|--------------|
| `storage.type` | text | `"sqlite"` | `sqlite`, `mysql` | `sqlite`: a file in the plugin folder. `mysql`: a MySQL or MariaDB server, to share data between servers |
| `storage.table-prefix` | text | `"xlifesteal_"` | letters, digits, `_` | Prefix of every table |
| `storage.refresh-interval-seconds` | number | `30` | 1 to 3600 | How often the data is re-read, to pick up changes made on other servers |
| `storage.retry-interval-seconds` | number | `10` | 1 to 3600 | Pause between attempts while the database is unreachable |
| `storage.sqlite.file` | text | `"data.db"` | | File name in the plugin folder, or an absolute path |
| `storage.mysql.host` | text | `"localhost"` | | The database server |
| `storage.mysql.port` | number | `3306` | 1 to 65535 | Its port |
| `storage.mysql.database` | text | `"minecraft"` | | The database |
| `storage.mysql.username` | text | `"root"` | | The user |
| `storage.mysql.password` | text | `""` | | The password |
| `storage.mysql.ssl` | true/false | `false` | | Encrypt the connection to the database server |
| `storage.mysql.ssl-verify` | true/false | `true` | | With `ssl`: check that the server's certificate is trusted and was issued for `host`. `false` encrypts without checking. A self-signed certificate is given under `properties` (see [Encrypted connections](./storage.md#encrypted-connections)). A config from 1.0.1 or earlier with `ssl: true` gets `false` written once, with a warning. 1.0.2 or later |
| `storage.mysql.properties` | map | `{}` | | Extra JDBC driver properties, such as `serverTimezone: "UTC"`, or the certificate for `ssl-verify`; MySQL 8 and later with `ssl: false` need `allowPublicKeyRetrieval: "true"` (see [Storage](./storage.md)) |
| `storage.pool.maximum-size` | number | `2` | 1 to 16 | Connections kept open to MySQL or MariaDB |
| `storage.pool.connection-timeout-ms` | number | `5000` | 250 to 60000 | Milliseconds to wait for a connection before a query fails |

## The proxy's config.yml

The Velocity and BungeeCord plugins share one layout, in `plugins/xlifesteal-velocity/config.yml`
on Velocity and `plugins/xLifesteal/config.yml` on BungeeCord. Reload with `/vls reload`; a
`storage` change needs a proxy restart. See [Velocity and BungeeCord](./features/proxy.md).

| Key | Type | Default | What it does |
|-----|------|---------|--------------|
| `config-version` | number | `2` | The layout of the file; do not change it. 1.0.2 writes version 2, adding `storage.mysql.ssl-verify` |
| `lifesteal-servers` | list | `["lifesteal"]` | The lifesteal servers, by their names in the proxy's config, that an eliminated player may not join. Empty: nobody is kept out |
| `redirect-server` | text | `""` | Send an eliminated player to this server (a lobby) instead of refusing the connection; a player a server kicks because they were eliminated while playing goes here too. Empty: refuse, and send a kicked player to the proxy's next server. Must not be one of the lifesteal servers |
| `fail-closed` | true/false | `false` | While the data cannot be read: `true` refuses connections to the lifesteal servers, `false` lets players through (the server still refuses eliminated players itself) |
| `elimination.minimum-hearts` | number | `1` | The servers' `hearts.minimum`. The proxy cannot read their config, so set the same value |
| `elimination.duration` | duration | `"permanent"` | The servers' `elimination.duration` |
| `debug` | true/false | `false` | Extra detail in the proxy console |
| `messages.*` | text | | The proxy's messages, in MiniMessage format (see [Messages and languages](./messages.md#proxy-messages)) |
| `storage.type` | text | `"none"` | `mysql`: the database of your servers. `none`: read nothing |
| `storage.*` | | | `table-prefix`, `refresh-interval-seconds`, `retry-interval-seconds`, `mysql` and `pool`, as on the servers; `table-prefix` and the database must match theirs |
| `storage.mysql.ssl-verify` | true/false | `true` | With `ssl`: check the database server's certificate, as on the servers. The proxy's driver takes your own certificate as `serverSslCert: "/path/to/ca.pem"` under `storage.mysql.properties`. 1.0.2 or later. See [Encrypted connections](./storage.md#encrypted-connections) |
