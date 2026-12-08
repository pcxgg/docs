---
title: For developers
description: The Bukkit events xHomes fires, when and on which thread, with code examples, and how to compile against them.
order: 80
---

xHomes tells other plugins what happens to homes through three Bukkit events in the package
`sh.pcx.xhomes.bukkit.event`:

| Event | When | Cancellable |
|-------|------|-------------|
| `HomeTeleportEvent` | Before a player is teleported to one of their homes | Yes |
| `HomeSetEvent` | A new or moved home has been saved in the database | No |
| `HomeDeletedEvent` | A deleted home has been removed from the database | No |

All three are fired on the main thread, which on Folia is the global region thread. Home names in
the events are lower case.

## Depending on xHomes

xHomes is not published to a Maven repository. Compile against the plugin jar from <https://get.pcx.gg/xhomes>
or [GitHub Releases](https://github.com/pcxgg/xhomes/releases) as a `compileOnly` file, and do not
shade it:

```kotlin title="build.gradle.kts"
dependencies {
    compileOnly(files("libs/xHomes-1.0.0.jar"))
}
```

Declare the dependency in your `plugin.yml`, so xHomes loads first. Use `softdepend` if your
plugin also runs without it:

```yaml title="plugin.yml"
softdepend: [xHomes]
```

With `softdepend`, register your listener only when xHomes is enabled:

```java
if (getServer().getPluginManager().isPluginEnabled("xHomes")) {
    getServer().getPluginManager().registerEvents(new HomeListener(), this);
}
```

## HomeTeleportEvent

Fired before a player is teleported to one of their homes, after xHomes has found the home and its
world. Cancel it to keep the player where they are. xHomes tells the player nothing when the event
is cancelled, so the plugin that cancels should say why.

| Method | Returns |
|--------|---------|
| `getPlayer()` | The player |
| `getHomeName()` | The home's name, lower case |
| `getDestination()` | Where the player will be put; a copy, so changing it changes nothing |
| `isCancelled()`, `setCancelled(boolean)` | Whether the teleport is stopped |

```java
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.plugin.Plugin;
import sh.pcx.xhomes.bukkit.event.HomeTeleportEvent;

public final class CombatHomeBlock implements Listener {

    private final Plugin plugin;
    private final CombatTracker combat; // your own combat-tag tracker

    public CombatHomeBlock(Plugin plugin, CombatTracker combat) {
        this.plugin = plugin;
        this.combat = combat;
    }

    @EventHandler(ignoreCancelled = true)
    public void onHomeTeleport(HomeTeleportEvent event) {
        if (combat.isTagged(event.getPlayer().getUniqueId())) {
            event.setCancelled(true);
            // Paper and Folia: message the player on their own scheduler.
            event.getPlayer().getScheduler().run(plugin,
                    task -> event.getPlayer().sendMessage("You cannot go home during combat."), null);
        }
    }
}
```

:::caution[Folia]
On Folia the global region thread does not own the player. Read what the event carries; anything
that touches the player (a message, their inventory, their position) belongs on the player's own
scheduler, as above. On Paper and Spigot you may call `event.getPlayer().sendMessage(...)` directly.
:::

## HomeSetEvent

Fired once a home a player set is in the database: a new home, or one moved to a new place.

| Method | Returns |
|--------|---------|
| `getPlayerId()` | The UUID of the player the home belongs to |
| `getHomeName()` | The home's name, lower case |
| `getWorldName()` | The world's name; the world may not be loaded |
| `getX()`, `getY()`, `getZ()` | The position |
| `isCreated()` | True for a new home, false when an existing one was moved |
| `isLate()` | True when the database could not take the home at the time and saved it later |

```java
@EventHandler
public void onHomeSet(HomeSetEvent event) {
    if (event.isCreated()) {
        stats.increment(event.getPlayerId(), "homes_created");
    }
}
```

## HomeDeletedEvent

Fired once a deleted home has been removed from the database.

| Method | Returns |
|--------|---------|
| `getPlayerId()` | The UUID of the player the home belonged to |
| `getHomeName()` | The home's name, lower case |
| `isLate()` | True when the deletion was saved after a database outage |

## When the set and deleted events arrive

`HomeSetEvent` and `HomeDeletedEvent` describe what the database holds, and each change fires
exactly once:

- Normally, a moment after the player's command.
- After a database outage, when the change is finally saved. That can be minutes later, or after a
  restart (from `pending-writes.bin`). `isLate()` is true then, and the player may no longer be
  online, which is why the events carry a UUID rather than a `Player`.
- A home the database refuses (the player's limit was filled on another server in the meantime)
  fires no `HomeSetEvent`.

Do not cancel or modify anything in these two: they report what has already happened.
