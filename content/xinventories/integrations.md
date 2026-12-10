---
title: Integrations
description: PlaceholderAPI placeholders, per-group Vault economy, LuckPerms contexts, WorldGuard regions, Discord webhooks, the PCX service and bStats.
order: 70
---

Every integration is optional. xInventories finds the other plugin at startup and logs each hook
it registers; a plugin that is missing or of an incompatible version is skipped with a warning
and the rest keeps working.

## PlaceholderAPI

With [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/) installed,
xInventories registers the `xinventories` placeholders. No eCloud download is needed.

| Placeholder | Shows | Example |
|-------------|-------|---------|
| `%xinventories_group%` | The group whose inventory the player holds (`N/A` offline) | `survival` |
| `%xinventories_group_display%` | The same, with a capital first letter | `Survival` |
| `%xinventories_groups_count%` | Number of groups | `3` |
| `%xinventories_bypass%` | Whether the player bypasses switching | `false` |
| `%xinventories_locked%` | Whether the player's inventory is locked | `true` |
| `%xinventories_lock_reason%` | The lock's reason, empty when none | `checking a dupe report` |
| `%xinventories_item_count%` | Filled slots in the main inventory and off hand | `27` |
| `%xinventories_empty_slots%` | Empty main inventory slots (of 36) | `9` |
| `%xinventories_armor_count%` | Armor pieces worn | `4` |
| `%xinventories_version_count%` | Stored inventory versions | `6` |
| `%xinventories_death_count%` | Stored death records | `2` |
| `%xinventories_balance%` | Balance in the player's current group, two decimals | `1250.00` |
| `%xinventories_last_save%` | Time of the inventory the player holds (`N/A` when none) | `2026-12-07 14:03:12` |
| `%xinventories_storage_type%` | Storage backend | `sqlite` |
| `%xinventories_cache_size%` | Entries in the cache | `12` |
| `%xinventories_cache_max%` | Cache size limit | `1000` |
| `%xinventories_cache_hit_rate%` | Cache hit rate | `97.5%` |
| `%xinventories_version%` | Plugin version | `1.3.0` |

The player placeholders need the player online, except `locked`, `lock_reason`, `version_count`
and `death_count`. `version_count` and `death_count` are read from storage in the background and
show the last value read, refreshed at most every 30 seconds (`0` until the first read).

PlaceholderAPI also powers `placeholder` conditions in groups.yml; see
[Groups and patterns](./features/groups.md#conditions).

## Per-group economy (Vault)

With [Vault](https://www.spigotmc.org/resources/vault.34315/) installed and the defaults
(`economy.enabled: true`, `economy.separate-by-group: true`), xInventories registers itself as the
server's Vault economy, at high priority, and keeps a separate balance per group. Every plugin
that pays or charges through Vault (shops, jobs, `/pay` from an economy plugin using Vault) then
uses the balance of the group whose inventory the player holds, including conditional and region
groups.

- Balances are stored with the player's data, so they follow the storage backend and network
  sync. A group's balance starts at 0.
- `/xinv balance [player] [group]` shows balances; `/xinv balance set` and `transfer` change them.
- Importers bring balances over where the source has them (`importBalances` in
  import-mapping.yml).

![The Economy Overview menu with one icon per group; the survival group is hovered and its tooltip reads Total: $6,050.50, Click to view leaderboard.](/screenshots/xinventories/xinventories-economy.png "The economy overview, in the admin menu, shows the total balance in each group.")
![The menu titled Economy: survival with the first place hovered; its tooltip reads #1 Steve, $3,400.00.](/screenshots/xinventories/xinventories-economy-group.png "A group's leaderboard ranks players by their balance in that group.")

To keep one balance everywhere with your existing economy plugin, set either:

```yaml title="config.yml"
economy:
  enabled: false              # xInventories leaves the economy alone
  # or keep it on and pass balances through to your economy plugin:
  # separate-by-group: false
```

:::caution
With per-group balances on, players see xInventories' balances, which start at 0; what they had in
your economy plugin stays there, unused. Decide before opening, or set balances with
`/xinv balance set`.
:::

## LuckPerms

With [LuckPerms](https://luckperms.net) installed, xInventories adds the context
`xinventories:group` with the player's current group. Use it to give permissions only in one
group:

```bash
lp group default permission set essentials.fly true xinventories:group=creative
lp user Steve permission set worldedit.* true xinventories:group=creative
```

## WorldGuard

With [WorldGuard](https://enginehub.org/worldguard) installed, groups can be bound to regions. See
[Region groups](./features/region-groups.md).

## Discord webhooks

xInventories can post audit entries and anti-dupe detections to a Discord channel. Off by default.

1. In Discord: Server settings, Integrations, Webhooks, New Webhook; pick the channel and copy the
   webhook URL.
2. In config.yml:

   ```yaml title="config.yml"
   webhooks:
     enabled: true
     url: "https://discord.com/api/webhooks/..."
     username: "xInventories"
     server-name: "Survival"       # what {server} shows; empty: sync.server-id
     max-per-minute: 20
     audit:
       enabled: true
       actions: []                 # empty: the destructive actions
       title: "{action}: {target}"
       description: "**{actor}** {action_text} **{target}**{in_group}\n{details}"
       color: "#E67E22"
     dupe:
       enabled: true
       min-severity: MEDIUM
       title: "Possible dupe: {player}"
       description: "**{player}** triggered **{type}** ({severity}) on {server}.\n{details}"
       color: "#E74C3C"
   ```

3. Run `/xinv reload`.

Messages are sent on a thread of their own with a bounded queue, so a slow or failing Discord never
affects the game. At most `max-per-minute` messages are sent in any minute; more are dropped and
the next message sent says how many. When Discord rate limits, a message is retried once. Values
are escaped so a player name cannot format a message, and mentions are off, so nobody is pinged.

| Part | Needs | Sends | Placeholders |
|------|-------|-------|--------------|
| `webhooks.audit` | `audit.enabled` | The audit actions in `actions`; empty sends `INVENTORY_CLEAR`, `ITEM_REMOVE`, `BULK_OPERATION`, `BULK_CLEAR` and `BULK_RESET_STATS`. | `{action}`, `{action_text}`, `{actor}`, `{target}`, `{uuid}`, `{group}`, `{in_group}`, `{details}`, `{server}` |
| `webhooks.dupe` | `anti-dupe.enabled` | Detections of at least `min-severity` (`LOW`, `MEDIUM`, `HIGH`). | `{player}`, `{uuid}`, `{type}`, `{severity}`, `{details}`, `{server}` |

The audit action names are listed on [Staff tools](./features/staff-tools.md#audit-log). A colour
is `#RRGGBB`; an invalid one, action or severity is reported and replaced by the default.

For running the Discord server itself, see [Kovu](/more/kovu), a Discord bot from the maker of
the PCX plugins.

## Other plugins

- **Multiverse-Core, MyWorlds and other world managers** work alongside xInventories: it only
  needs the world names. Do not run a second inventory plugin (Multiverse-Inventories,
  PerWorldInventory, MyWorlds' world inventories) at the same time; import its data instead. See
  [Importing from other plugins](./features/importing.md).
- **Velocity**: the optional companion plugin hands players over between servers. See
  [Storage and networks](./storage-and-networks.md#velocity-companion).

## PCX service

xInventories asks the PCX service (`api.pcx.sh`) at startup and every six hours whether there is
a newer release, an announcement or a known problem, and tells admins in the console and on join.
`/xinv changelog`, `/xinv language download` and `/xinv report` use the same service when an admin
runs them. Nothing about the server is sent with the checks, an error report is only sent after you
have seen it and confirmed, and every part can be switched off under `service:` in config.yml. See
[Updates and reports](./features/updates-and-reports.md).

## bStats

xInventories sends anonymous usage statistics (server count, versions and so on) to
[bStats](https://bstats.org/plugin/bukkit/xInventories). No personal or server-identifying data is
sent. Turn it off with `metrics: false` in config.yml, or for every plugin with `enabled: false` in
`plugins/bStats/config.yml`.
