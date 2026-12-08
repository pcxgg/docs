---
title: Safe switches and anti-dupe
description: How xInventories keeps items from being lost or duplicated during a switch, what happens to a record it cannot read, and how anti-dupe detection reports suspicious switches.
order: 50
---

An inventory switch saves what the player carries to the group they leave and gives them what is
stored for the group they enter. xInventories is built so that a switch never loses or duplicates
items, even under lag, quick back-and-forth trips or a database outage.

## The switch guard

While a player's inventory is being switched (a join load, a world, region or gamemode switch is
running or queued), everything that moves items in or out of their inventory is cancelled: item
drops, inventory clicks and drags, pickups, hand swaps, interactions with blocks and entities,
eating and drinking, block placing and bucket use. The window is normally a few ticks.

Each player's switches run one at a time, in order, so a quick there-and-back trip or a gamemode
change during a world change can never save one group's inventory as another's. A world change is
handled in the event itself, so no tick is left in which items could be moved before the switch
starts.

A player who dies while a switch is in flight keeps their inventory and experience and drops
nothing: the items exist once, either in the old group's saved record or on the player.

## A record that cannot be read

When a player's stored inventory cannot be read (a corrupt or truncated file, a database error, a
record in Paper's item format on a Spigot server), xInventories never treats it as empty:

- nothing is applied to the player and nothing is saved over the record;
- the player is told (`inventory-unreadable`) and admins are notified;
- on a switch, the player keeps what they carry, which was already saved to the group they left.

When only some items in a record cannot be read (an unknown material, broken item data), the rest
is loaded, the player and admins are told how many were left out (`inventory-items-unreadable`),
and the original record is copied to `plugins/xInventories/data/quarantine/` before the next save
can drop those items.

Bulk operations, JSON imports, merges, balance changes, conversions and backups skip and report a
record they cannot read instead of writing over it.

## Saves that storage has not taken yet

Saves are collected and written every `cache.write-behind-seconds`. While they wait they are kept
apart from the cache, so the cache's size limit and expiry never drop one. When storage refuses a
write (the database is down), the waiting saves are also written to
`plugins/xInventories/pending-writes.bin` and retried until storage takes them; saves made during
the outage are added to the file, every write is forced to disk, and the file is deleted once
storage has taken them all.

If the server stops or crashes first, the next start writes them from that file, each only where
storage does not hold a newer version of that record: a record another server saved meanwhile is
kept, and the older save skipped with a warning. A `pending-writes.bin` that cannot be read
completely is moved to `pending-writes.bin.unreadable-<time>`, never deleted, and reported in the
console; the saves that could be read from it are still written.

## Anti-dupe detection

On by default. Every group switch is checked for two things:

| Check | Reported when | Severity |
|-------|---------------|----------|
| Rapid switching (`RAPID_SWITCH`) | A switch the player's own movement caused (world change or region) comes sooner than `anti-dupe.min-switch-interval-ms` after the previous one. | `HIGH` under a quarter of the interval, `MEDIUM` under half, `LOW` otherwise |
| Item anomaly (`ITEM_ANOMALY`) | A group's stored inventory holds far more items on re-entry than the player left it with. The margin depends on `anti-dupe.sensitivity`. | By how far the margin is exceeded |

Switches made by commands, the API or other plugins are not checked for speed, and stored
inventories changed by staff (the editor, bulk operations, imports, merges) are not compared on
return.

A detection is logged (`anti-dupe.log-detections`), sent to online players with
`xinventories.admin` (`anti-dupe.notify-admins`), posted to Discord if
[webhooks](../integrations.md#discord-webhooks) are set up, and fired as `DupeDetectionEvent` for
other plugins. With `anti-dupe.freeze-on-detection: true`, a high-severity detection also blocks
the player's item drops, pickups, clicks and use until they log out. Detections never block
anything otherwise.

The keys are on [config.yml](../configuration.md#anti-dupe).

## Configuration files

config.yml, groups.yml and the message files are parsed strictly, and the last copy that loaded is
kept as `<name>.last-good.yml`. A typo never turns into the defaults (which could open a different
storage backend or put every world in one group). See
[Troubleshooting](../troubleshooting.md#xinventories-will-not-start-a-config-file-cannot-be-read).
