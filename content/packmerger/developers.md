---
title: For developers
description: PackMerger's plugin API and Bukkit events - add your plugin's pack to the merge, read the published pack and react to merges.
order: 70
---

Other plugins can add their own resource pack to the merge, read the pack that is offered to
players, start a merge, and react to PackMerger's events. Everything lives in the
`sh.pcx.packmerger.api` package.

## Setting up

PackMerger is not published to a Maven repository. Compile against the server jar from
<https://get.pcx.gg/packmerger> or [GitHub Releases](https://github.com/pcxgg/packmerger/releases),
without shading it:

```groovy title="build.gradle"
dependencies {
    compileOnly files('libs/packmerger-plugin-<version>.jar')   // the jar from the release
}
```

Then declare the dependency in your `plugin.yml`, as `depend` or `softdepend`:

```yaml title="plugin.yml"
softdepend: [PackMerger]
```

Only use the `sh.pcx.packmerger.api` package. The rest of the PackMerger jar is internal: it runs
in its own isolated class loader, and other plugins cannot see it. The API package is shared with
other plugins.

## Getting the API

```java
PackMergerApi api = PackMergerApi.get();
// or: Bukkit.getServicesManager().load(PackMergerApi.class)
```

`PackMergerApi.get()` throws `IllegalStateException` when PackMerger is not installed or not
enabled; with `softdepend`, check that the plugin is present first. Every method is thread-safe and
may be called from any thread.

## Adding your pack

```java
// A folder or a zip. Staged into packs/.api-packs/myplugin.zip before every merge.
api.registerPack(this, "myplugin", getDataFolder().toPath().resolve("resource_pack"));

// A folder holding several packs, combined into one:
api.registerPack(this, "myplugin-addons", getDataFolder().toPath().resolve("addons"),
        PackOptions.defaults().withCluster(true));

// A pack you publish online (https; downloaded on registration, on startup and on /pm reload):
api.registerPack(this, "myplugin-cdn", URI.create("https://cdn.example.com/pack.zip"));

api.unregisterPack("myplugin-cdn");
```

- **Alias.** Lower case, `[a-z0-9][a-z0-9._-]*`, at most 64 characters. Server owners put your pack
  in their order with this alias in `priority`; unlisted, it merges below their listed packs. Tell
  them the alias in your own documentation. `/pm status` lists API packs with their owners.
- **The same checks as plugin packs.** The pack must have `pack.mcmeta` or `assets/` at its root (a
  zip wrapped in one folder is unwrapped), a folder of several packs is combined, and a source that
  is still being written is only copied once it has stopped changing.
- **Lifetime.** A registration lasts until `unregisterPack`, or until your plugin is disabled.
  Registering the same alias again (as the same owner) replaces it. An alias another plugin owns
  throws `IllegalArgumentException`.
- **Merging.** Registering schedules a merge; registrations made while plugins enable are picked up
  by the startup merge, and bursts are combined into one merge. `PackOptions.withMergeNow(false)`
  skips it. After rebuilding your pack, call `triggerMerge()`.
- **Downloads.** URLs must be `https` unless `PackOptions.withAllowHttp(true)` is set. They are
  fetched with ETag and Last-Modified, and limited by `merge.limits.max-remote-download-mb`.

### PackOptions

| Method | Default | Effect |
|---|---|---|
| `PackOptions.defaults()` | | Cluster off, merge now on, plain HTTP refused |
| `withCluster(boolean)` | `false` | The source folder holds several packs to combine. A folder that is not a pack itself but contains packs is treated as a cluster anyway. |
| `withMergeNow(boolean)` | `true` | Schedules a merge after registering |
| `withAllowHttp(boolean)` | `false` | Allows a plain `http://` download URL |

## Reading the pack

| Method | Returns |
|---|---|
| `String getCurrentPackUrl()` | The URL of the pack offered to players, or `null` before the first publish |
| `String getCurrentPackSha1Hex()` | Its SHA-1 in hex, or `null`; always changes together with the URL |
| `LocalDateTime getLastMergeTime()` | When the last merge succeeded, or `null` |
| `MergeProvenance getLastMergeProvenance()` | Which pack won each file in the last merge, or `null` |
| `CompletableFuture<Void> triggerMerge()` | Starts a merge, validation and upload; completes when the whole run has finished. If a merge is already running, completes without starting another. |
| `boolean isMerging()` | Whether a merge is running |
| `List<RegisteredPack> getRegisteredPacks()` | The packs registered through the API, in registration order |
| `boolean unregisterPack(String alias)` | Removes a registration; `true` if it existed. The next merge is scheduled straight away. |

`RegisteredPack` is a record of `alias`, `owner` (the plugin's name), `source` (the path or URL as
registered) and `remote` (whether it is a URL).

`MergeProvenance` has `files()` (path to `FileRecord`: `winner`, `contributors`, `strategyName`,
`wasMerged`, `notes`), `packOrder()`, `mergedAt()`, `filesByWinner()`, `filesByContributor()`,
`collisionCount()`, `mergedCount()` and `notedCount()`.

## Events

All in `sh.pcx.packmerger.api.events`. They are fired asynchronously, except
`PackSentToPlayerEvent`, which fires on the player's region thread. None can be cancelled.

| Event | Fired | Gives you |
|---|---|---|
| `PackMergerCollectPacksEvent` | At the start of every merge, before packs are staged | `registerPack(...)` (same forms as the API, without scheduling another merge; included in this merge) and `getApi()` |
| `PackMergeStartedEvent` | When a merge has produced its output, before validation | `getPackOrder()`, highest priority first. Informational; the order cannot be changed. |
| `PackMergedEvent` | After the merge was validated and committed, before upload | `getOutputFile()`, `getSha1()` (20 bytes), `getProvenance()`, `getValidationResult()` |
| `PackValidationFailedEvent` | When a merge has validation errors | `getResult()`, and `wasRolledBack()`: `true` if the previous pack stays live, `false` if the broken pack was shipped (first merge, or rollback off) |
| `PackUploadedEvent` | After an upload succeeded and the new URL is live; also when the pack from the last run is published again on startup or `/pm reload` | `getUrl()`, `getSha1()` |
| `PackUploadFailedEvent` | When the upload failed on every provider | `getCause()` |
| `PackSentToPlayerEvent` | After PackMerger sent the pack to a player | `getPlayer()`, `getUrl()`, `getSha1Hex()`, and `bypassedCache()`: `true` for sends outside the normal join send (`/pm apply`, `on-new-pack: resend`, a retry, or the first publish reaching early joiners) |
| `PackBedrockConvertedEvent` | After a Bedrock conversion produced output | `getMcpackPath()`, `getGeyserMappingsPath()`, `getItemsConverted()` |

The validation result (`PackValidator.ValidationResult`) is a record of `warnings()`, `errors()` and
`messages()`, each message starting with `ERROR:` or `WARNING:`.

`PackSentToPlayerEvent` means the send was issued, not that the player accepted or loaded the pack.
For that, listen to Bukkit's `PlayerResourcePackStatusEvent`. It is not fired when the send is
skipped (delivery off, a Bedrock player, nothing published).

## A complete example

```java title="MyPlugin.java"
package com.example.myplugin;

import java.nio.file.Path;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.plugin.java.JavaPlugin;
import sh.pcx.packmerger.api.PackMergerApi;
import sh.pcx.packmerger.api.events.PackMergedEvent;
import sh.pcx.packmerger.api.events.PackUploadedEvent;
import sh.pcx.packmerger.api.events.PackValidationFailedEvent;

public class MyPlugin extends JavaPlugin implements Listener {

    private PackMergerApi packs;

    @Override
    public void onEnable() {
        if (getServer().getPluginManager().getPlugin("PackMerger") == null) {
            getLogger().warning("PackMerger not installed; integration disabled");
            return;
        }
        packs = PackMergerApi.get();
        getServer().getPluginManager().registerEvents(this, this);

        // Server owners place it with "myplugin" in priority:.
        Path pack = getDataFolder().toPath().resolve("resource_pack");
        packs.registerPack(this, "myplugin", pack);
    }

    // Call after rebuilding resource_pack/: it is re-read at the start of every merge.
    public void onPackRebuilt() {
        packs.triggerMerge().thenRun(() ->
                getLogger().info("Merged; pack URL is " + packs.getCurrentPackUrl()));
    }

    @EventHandler
    public void onPackMerged(PackMergedEvent e) {
        e.getProvenance().filesByWinner().forEach((pack, count) ->
                getLogger().info(pack + ": " + count + " files won"));
    }

    @EventHandler
    public void onPackUploaded(PackUploadedEvent e) {
        getLogger().info("Pack uploaded: " + e.getUrl());
    }

    @EventHandler
    public void onValidationFailed(PackValidationFailedEvent e) {
        getLogger().severe(e.wasRolledBack()
                ? "PackMerger kept the previous pack: " + e.getResult().errors() + " errors"
                : "PackMerger shipped a pack with validation errors");
    }
}
```

The same example, with comments, is in the repository as
[`docs/api-example.java`](https://github.com/pcxgg/packmerger/blob/master/docs/api-example.java).
