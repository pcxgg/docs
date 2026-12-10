---
title: For developers
description: xLifesteal's Bukkit events, with code examples, and how to compile a plugin against them.
order: 80
---

xLifesteal fires five Bukkit events in the package `sh.pcx.xlifesteal.bukkit.event`. Their names,
getters and handler lists are part of the plugin's API and keep their names in every release.

## Compiling against xLifesteal

xLifesteal is not published to a Maven repository. Compile against the server jar from your
download, and add a soft dependency so your plugin loads after it:

```kotlin title="build.gradle.kts"
dependencies {
    compileOnly(files("libs/xLifesteal-1.0.0.jar"))
}
```

```yaml title="plugin.yml"
softdepend: [xLifesteal]
```

Use the events and `HeartReason` only. The rest of the jar is internal and can change in any
release.

## The events

| Event | When | Cancellable | Thread |
|-------|------|-------------|--------|
| `PlayerHeartGainEvent` | Before a player gains hearts; after an exchange gave them | yes, before | Whatever causes it: the dying player's thread for a kill; the main thread, or the player's region on Folia. After an exchange: the global (main) thread |
| `PlayerHeartLossEvent` | Before a player loses hearts; after an exchange took them | yes, before | As above |
| `PlayerHeartExchangeEvent` | Before a heart item, a withdrawal or a revive item is asked of the database | yes | The player's thread: the main thread, or their region on Folia |
| `PlayerEliminatedEvent` | After a player was eliminated, once the database has it | no | The global (main) thread |
| `PlayerRevivedEvent` | After an eliminated player was brought back, once the database has it | no | The global (main) thread |

### PlayerHeartGainEvent and PlayerHeartLossEvent

| Getter | Value |
|--------|-------|
| `getPlayerId()`, `getPlayerName()` | The player |
| `getAmount()` | Hearts about to be gained or lost, 1 or more |
| `getHeartsBefore()` | The player's hearts before the change, as xLifesteal knows them |
| `getReason()` | A `HeartReason` |
| `getOtherId()`, `getOtherName()` | The other player involved (the killer, the victim, the staff member), or null |

| `isApplied()` | True when the change was already made (an exchange, see below); false when the event comes before it |

Cancelling stops the change. For a kill, cancelling either the victim's `PlayerHeartLossEvent` or
the killer's `PlayerHeartGainEvent` stops the whole transfer, so hearts are never created or
destroyed by half a kill. The amount is what xLifesteal expects from the data it holds; the database
applies the change to the hearts it has, so the final number can differ when another server
changed the player at the same moment.

### Exchanges: PlayerHeartExchangeEvent

Withdrawing hearts as heart items (`WITHDRAW`), using a heart item (`ITEM`) and reviving a player
with a revive item (`REVIVE`) hand items over, so the database decides them before anything is
given or taken. They are told twice:

1. **Before:** `PlayerHeartExchangeEvent`, cancellable. Cancelling it stops the exchange: no item
   is taken, no heart moves.
2. **After the database made it:** a `PlayerHeartGainEvent` or `PlayerHeartLossEvent` with
   `isApplied()` true and the amount the database really made, which can be less than was asked
   (another server changed the player meanwhile). Cancelling it then changes nothing. When the
   database made nothing (the player was at the maximum, the revived player was back already, or
   the database could not be reached), no gain or loss event follows.

| Getter | Value |
|--------|-------|
| `getPlayerId()`, `getPlayerName()` | The player whose hearts change (the revived player for a revive item) |
| `getChange()` | Hearts about to be gained (positive) or lost (negative), as xLifesteal expects |
| `getHeartsBefore()` | The player's hearts before the change, as xLifesteal knows them |
| `getReason()` | `WITHDRAW`, `ITEM` or `REVIVE` |
| `getOtherId()`, `getOtherName()` | The user of a revive item, or null |

### PlayerEliminatedEvent

| Getter | Value |
|--------|-------|
| `getPlayerId()`, `getPlayerName()` | The eliminated player |
| `getReason()` | What took the last hearts: `KILL`, `DEATH`, `ADMIN`... |
| `getKillerId()`, `getKillerName()` | The killer (or the staff member) who took the last heart, or null |
| `getHeartsBefore()` | Hearts before the change that eliminated the player |
| `isLate()` | Whether the database could not take the change at the time and it was saved later |

Fired exactly once per elimination. A change made while the database was down is announced when it
is saved, which can be minutes later or after a restart; the player may have left by then.

### PlayerRevivedEvent

| Getter | Value |
|--------|-------|
| `getPlayerId()`, `getPlayerName()` | The revived player |
| `getReviverId()`, `getReviverName()` | Who revived them (staff, or the user of a revive item); both null when their time ran out. A revive from the console has the name `CONSOLE` and a null id |
| `getHearts()` | The hearts they came back with |
| `isLate()` | As for `PlayerEliminatedEvent` |

To stop a revival, cancel the `PlayerHeartGainEvent` with reason `REVIVE` that comes before a staff
revive, or the `PlayerHeartExchangeEvent` with reason `REVIVE` that comes before a revive item is
used.

### HeartReason

`sh.pcx.xlifesteal.common.model.HeartReason`, stored by name in the heart history:

| Constant | Meaning |
|----------|---------|
| `KILL` | A heart taken by a kill (the victim) or won by one (the killer) |
| `DEATH` | A death not caused by a player, with `other-deaths` on |
| `ADMIN` | A staff command: hearts added, removed or set, or `/ls eliminate` |
| `WITHDRAW` | Hearts turned into heart items |
| `ITEM` | A heart item used |
| `REVIVE` | A revival |
| `OTHER` | Anything else |

## Examples

Keep hearts from moving in an event arena:

```java
import org.bukkit.Bukkit;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.entity.Player;
import sh.pcx.xlifesteal.bukkit.event.PlayerHeartLossEvent;
import sh.pcx.xlifesteal.common.model.HeartReason;

public final class ArenaListener implements Listener {

    @EventHandler(ignoreCancelled = true)
    public void onHeartLoss(PlayerHeartLossEvent event) {
        Player player = Bukkit.getPlayer(event.getPlayerId());
        if (!event.isApplied() && event.getReason() == HeartReason.KILL && player != null
                && player.getWorld().getName().equals("arena")) {
            event.setCancelled(true); // the killer gains nothing either
        }
    }
}
```

Announce eliminations in your own way:

```java
import org.bukkit.Bukkit;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import sh.pcx.xlifesteal.bukkit.event.PlayerEliminatedEvent;

public final class EliminationAnnouncer implements Listener {

    @EventHandler
    public void onEliminated(PlayerEliminatedEvent event) {
        String by = event.getKillerName() == null ? "" : " by " + event.getKillerName();
        Bukkit.broadcastMessage(event.getPlayerName() + " was eliminated" + by + ".");
    }
}
```

On Folia, the gain and loss events fire on the player's region thread: touch only that player there,
and schedule anything else on the right scheduler. The eliminated and revived events fire on the
global thread, where the player may be in another region or offline.

For a world rule as simple as the arena above, `world-rules.no-transfer-worlds` in `config.yml`
does the same without code (see [Fair play](./features/fair-play.md)).
