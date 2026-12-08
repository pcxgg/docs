---
title: For developers
description: Use xInventories from your own plugin, with its API and Bukkit events.
order: 90
---

xInventories has an API for other plugins: read and change stored inventories, groups, locks,
templates and balances, and listen to Bukkit events for every switch, load and save.

## Adding the dependency

The API is in the plugin jar; it is not published to a Maven repository. Put
`xInventories-<version>.jar` from <https://get.pcx.sh/xinventories> or
[GitHub Releases](https://github.com/pcxgg/xinventories/releases)
in your project (for example `libs/`) and compile against it:

```kotlin title="build.gradle.kts"
dependencies {
    compileOnly(files("libs/xInventories-1.3.0.jar"))
}
```

Then declare xInventories in your `plugin.yml`, so it loads first:

```yaml title="plugin.yml"
depend: [xInventories]
# or, if your plugin also works without it:
softdepend: [xInventories]
```

xInventories is written in Kotlin; its Kotlin runtime is downloaded at startup and kept inside the
plugin. From Java, the Bukkit events below are the simplest way in.

## Getting the API

```kotlin
import sh.pcx.xinventories.api.XInventoriesProvider

val api = XInventoriesProvider.get()          // throws if xInventories is not loaded
val maybe = XInventoriesProvider.getOrNull()  // null instead
```

```java
XInventoriesAPI api = XInventoriesProvider.get();
if (XInventoriesProvider.isAvailable()) { /* ... */ }
```

## Examples

### The group of a world, and of a player

```kotlin
val group = api.getGroupForWorld(player.world)
player.sendMessage("This world uses the ${group.name} inventory")
```

`getGroupForWorld` resolves by world name, pattern and the default group. The group a player is
actually in (which can also come from conditions or a region) is in `getActiveSnapshot(player)?.group`.

### Reading a stored inventory

```kotlin
api.getPlayerData(player.uniqueId, "creative", GameMode.CREATIVE).thenAccept { snapshot ->
    if (snapshot != null) println("${snapshot.playerName} has level ${snapshot.level} in creative")
}
```

Calls that touch storage return a `CompletableFuture`; never wait on them from the server thread.

### Saving and loading

```kotlin
api.savePlayerData(player).thenAccept { result ->
    result.onSuccess { println("Saved") }
    result.onFailure { println("Failed: ${it.message}") }
}

api.loadPlayerData(player, "creative").thenAccept { result ->
    result.onSuccess { println("Loaded") }
}
```

### Listening to switches

```kotlin
class SwitchListener : Listener {
    @EventHandler
    fun onSwitch(event: InventorySwitchEvent) {
        if (event.toGroup.name == "arena" && !event.player.hasPermission("arena.join")) {
            event.isCancelled = true
        }
    }
}
```

or with the API's own subscription:

```kotlin
val subscription = api.onInventorySwitch { context ->
    println("${context.player.name}: ${context.fromGroup.name} -> ${context.toGroup.name}")
}
subscription.unsubscribe()
```

## Events

All events are in `sh.pcx.xinventories.api.event` and fire on the thread that owns the player (the
main thread, or the player's region on Folia).

| Event | Cancellable | When | Notable fields |
|-------|-------------|------|----------------|
| `InventorySwitchEvent` | yes | Before a player's inventory switches group | `fromGroup`, `toGroup`, `fromWorld`, `toWorld`, `currentSnapshot`, `reason` (`WORLD_CHANGE`, `GAMEMODE_CHANGE`, `COMMAND`, `API`, `PLUGIN`, `REGION`, `CONDITION`), `overrideSnapshot` |
| `InventoryLoadEvent` | yes | Before a stored inventory is applied | `group`, `snapshot` (can be replaced), `reason` (`WORLD_CHANGE`, `GAMEMODE_CHANGE`, `JOIN`, `COMMAND`, `API`) |
| `InventorySaveEvent` | no | When an inventory is saved | `group`, `snapshot` |
| `GroupChangeEvent` | no | After a player's group changed | `oldGroup`, `newGroup`, `reason` (`WORLD_CHANGE`, `ASSIGNMENT_CHANGE`, `GROUP_DELETED`, `MANUAL`, `REGION`, `CONDITION`) |
| `PlayerDataModifyEvent` | yes | Before staff or a plugin changes a stored inventory | `group`, `oldSnapshot`, `newSnapshot` (can be replaced), `modifier` |
| `InventoryLockEvent` | yes | Before a player's inventory is locked | `lock` |
| `InventoryUnlockEvent` | no | When a lock is removed | `lock`, `reason` (`MANUAL`, `EXPIRED`) |
| `TemplateApplyEvent` | yes | Before a template is applied | `group`, `template`, `reason`, `clearInventoryFirst` |
| `ItemRestrictionEvent` | yes | For each item that breaks a group's restrictions | `group`, `item`, `pattern`, `action`, `result` (can be changed), `slotIndex` |
| `DupeDetectionEvent` | yes | On an anti-dupe detection | `detection` (type `RAPID_SWITCH`, `ITEM_ANOMALY` or `TIMING_ANOMALY`; severity `LOW`, `MEDIUM`, `HIGH`) |
| `TemporaryGroupAssignEvent` | yes | Before a temporary group is assigned | `player`, `assignment`, `temporaryGroup`, `originalGroup` |
| `TemporaryGroupExpireEvent` | yes | When a temporary group runs out | `player`, `assignment`, `temporaryGroup`, `originalGroup`, `assignedBy` |
| `TemporaryGroupRemoveEvent` | no | When a temporary group is removed | `playerUuid`, `assignment`, `reason` (`EXPIRED`, `MANUAL`, `PLUGIN_DISABLE`, `DATA_DELETED`) |

## The API

`XInventoriesAPI` covers:

| Area | Methods |
|------|---------|
| Player data | `getPlayerData`, `getAllPlayerData`, `savePlayerData`, `loadPlayerData`, `getActiveSnapshot`, `switchInventory`, `clearPlayerData` |
| Groups | `getGroup`, `getGroups`, `getGroupForWorld`, `getDefaultGroup`, `createGroup`, `deleteGroup`, `modifyGroup`, `assignWorldToGroup`, `unassignWorld`, `getWorldAssignments`, `resolveWorldGroup`, `addPattern`, `removePattern`, `getPatterns`, `testPattern` |
| Storage and backups | `getStorageType`, `migrateStorage`, `createBackup`, `restoreBackup`, `listBackups`, `deleteBackup` |
| Cache | `getCacheStats`, `invalidateCache`, `clearCache` |
| Bypass | `addBypass`, `removeBypass`, `hasBypass`, `getBypasses` (runtime bypasses, on top of the permission) |
| Subscriptions | `onInventorySwitch`, `onInventorySave`, `onInventoryLoad`, `onGroupChange` |

and these parts, as properties of the API:

| Property | For |
|----------|-----|
| `versioning` | Inventory history (null when `versioning.enabled` is false) |
| `deathRecovery` | Death records (null when `death-recovery.enabled` is false) |
| `templates` | Templates |
| `restrictions` | Item restrictions |
| `sharedSlots` | Shared slots |
| `conditions` | Conditional groups |
| `locking` | Inventory locks |
| `economy` | Per-group balances (null when `economy.enabled` is false) |
| `importing` | Importers |
| `sync` | Network sync (null when sync is off) |

Group changes made through the API are written to groups.yml, as commands do.

## Source

The source is on [GitHub](https://github.com/pcxgg/xinventories) under the MIT licence. Bug reports
and pull requests are welcome.
