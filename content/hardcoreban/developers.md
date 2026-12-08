---
title: For developers
description: HardcoreBan's Bukkit events, with code examples, and how to compile against the plugin.
order: 80
---

HardcoreBan fires four Bukkit events that other plugins can listen to. Two of them can be
cancelled to stop a ban or a revive.

## Depending on HardcoreBan

HardcoreBan is not published to a Maven repository. Compile against the plugin jar from
<https://get.pcx.sh/hardcoreban> or [GitHub Releases](https://github.com/pcxgg/hardcoreban/releases),
and do not shade it:

```kotlin title="build.gradle.kts"
dependencies {
    compileOnly(files("libs/HardcoreBan-2.0.0.jar"))
}
```

Declare the dependency in your `plugin.yml` so HardcoreBan loads first:

```yaml title="plugin.yml"
softdepend: [HardcoreBan]   # or depend: [HardcoreBan]
```

The events are in `sh.pcx.hardcoreban.bukkit.event`; the ban they carry is
`sh.pcx.hardcoreban.common.model.Ban`.

## Events

| Event | Fired | Cancellable |
|-------|-------|-------------|
| `PlayerHardcoreBanEvent` | Before a ban is issued, by a death or `/hcb ban` | Yes; and the ban can be replaced |
| `PlayerHardcoreLifeLostEvent` | After a counted death cost a life (lives on) | No |
| `PlayerHardcoreReviveEvent` | Before a banned player is revived | Yes |
| `PlayerHardcoreUnbanEvent` | After a ban ended: expired, lifted, revived, or removed elsewhere | No |

:::caution[Threads]
The events fire on the thread that owns the player: the main thread on Spigot and Paper, the
player's region thread on Folia. `PlayerHardcoreUnbanEvent` fires on the global thread. Each event
is marked asynchronous when it is not fired on the main thread, so check `Event#isAsynchronous()`
before touching the world on Folia.
:::

### PlayerHardcoreBanEvent

Fired before a ban takes effect. Cancelling it prevents the ban: for a death, the death then costs
nothing (no life is lost and nothing is recorded). `setBan` replaces the ban that will be issued;
the new ban must be for the same player.

| Method | Returns |
|--------|---------|
| `getPlayerId()` | The banned player's UUID |
| `getPlayerName()` | Their name |
| `getPlayer()` | The online player, or `null` when banning someone who is offline |
| `getBan()` | The ban about to be issued |
| `getSource()` | `DEATH`, `COMBAT_LOG`, `ADMIN`, `LEGACY` or `OTHER` |
| `setBan(Ban)` | Replaces the ban |
| `isCancelled()`, `setCancelled(boolean)` | Cancellation |

```java
@EventHandler
public void onHardcoreBan(PlayerHardcoreBanEvent event) {
    Ban ban = event.getBan();
    // Halve death bans on weekends.
    if (event.getSource() == BanSource.DEATH && !ban.isPermanent() && isWeekend()) {
        long half = ban.durationMillis() / 2;
        event.setBan(ban.withExpiry(ban.createdAt() + half));
    }
}
```

### PlayerHardcoreLifeLostEvent

Fired after a counted death cost a life, while lives are on. When the life was the last one it
fires after `PlayerHardcoreBanEvent`, and only if that event was not cancelled.

| Method | Returns |
|--------|---------|
| `getPlayer()`, `getPlayerId()` | The player |
| `getLivesLeft()` | Lives after this death; `0` when it was the last one |
| `isLastLife()` | `true` when this death took the last life and leads to a ban |
| `isCombatLog()` | `true` when the player left while in combat rather than dying |

```java
@EventHandler
public void onLifeLost(PlayerHardcoreLifeLostEvent event) {
    if (event.getLivesLeft() == 1) {
        event.getPlayer().sendMessage("Careful: one life left.");
    }
}
```

### PlayerHardcoreReviveEvent

Fired before a banned player is revived, by `/hcb revive` or with the revive item. Cancelling it
keeps the ban, and the reviver keeps their item and experience. A successful revive is followed by
`PlayerHardcoreUnbanEvent` with type `REVIVED`.

| Method | Returns |
|--------|---------|
| `getBan()` | The ban the revive lifts |
| `getPlayerId()`, `getPlayerName()` | The player being revived |
| `getReviverName()` | Who revives: a player name or `CONSOLE` |
| `getReviver()` | The reviving player, or `null` for the console |
| `isItemUsed()` | `true` when a player revives with the revive item rather than staff permission |
| `getReason()` | The reason given, or `null` |
| `isCancelled()`, `setCancelled(boolean)` | Cancellation |

```java
@EventHandler
public void onRevive(PlayerHardcoreReviveEvent event) {
    // No item revives during the final event.
    if (event.isItemUsed() && finalEventRunning()) {
        event.setCancelled(true);
    }
}
```

### PlayerHardcoreUnbanEvent

Fired after a ban ended.

| Method | Returns |
|--------|---------|
| `getBan()` | The ban that ended |
| `getPlayerId()`, `getPlayerName()` | The player |
| `getType()` | `EXPIRED`, `PARDONED`, `REVIVED`, `REPLACED` or `OTHER` (a `LiftType`) |
| `getLiftedBy()` | Who lifted it; `null` for an expiry and for changes made elsewhere |
| `getReason()` | The reason given, or `null` |
| `isRemote()` | `true` when another server (or a database edit) ended the ban |

```java
@EventHandler
public void onUnban(PlayerHardcoreUnbanEvent event) {
    if (event.getType() == LiftType.EXPIRED && !event.isRemote()) {
        getLogger().info(event.getPlayerName() + " served their hardcore ban");
    }
}
```

## The Ban record

`Ban` is a Java record with `uuid()`, `name()`, `createdAt()` and `expiresAt()` (epoch
milliseconds; `Ban.PERMANENT` for no end), `source()`, `mode()` (`BAN` keeps the player out,
`SPECTATOR` is served online), `banLevel()`, `reason()`, `bannedBy()` and `death()` (a
`DeathInfo` with `cause()`, `world()`, `x()`, `y()` and `z()`, or `null`). Helpers:
`isPermanent()`, `keepsOut()`, `durationMillis()` (`-1` when permanent), `remainingMillis(now)`,
`isExpired(now)` and `withExpiry(newExpiresAt)`.

## Other ways to integrate

Without writing Java, [PlaceholderAPI placeholders](./integrations.md#placeholderapi) and
[command hooks](./integrations.md#command-hooks) cover most needs.
