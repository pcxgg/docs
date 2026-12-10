---
title: Importing from other plugins
description: Move inventories from Multiverse-Inventories, PerWorldInventory, MyWorlds, HuskSync or MySQLPlayerDataBridge into xInventories.
order: 90
---

xInventories reads the data of five other plugins and stores it as its own. The source data is
never changed or deleted, so you can import again or go back.

## Sources

| Source | ID | Versions | Read from | Groups |
|--------|----|----------|-----------|--------|
| PerWorldInventory | `pwi` | 1.x, 2.x (2.3.2) | `plugins/PerWorldInventory/data` | Its groups |
| Multiverse-Inventories | `mvi` | 5.x | Its API when it is running, otherwise its files in `plugins/Multiverse-Inventories` | Its groups |
| MyWorlds | `myworlds` | Current | Its world player files (needs Paper) | One per world inventory |
| HuskSync | `husksync` | 3.0 to 4.1 (snapshot formats 4 and 5), Bukkit data | Its MySQL, MariaDB or PostgreSQL database | One group, `husksync` |
| MySQLPlayerDataBridge | `mpdb` | Up to 4.9.2 | Its MySQL tables | One group, `mpdb` |

What is imported:

- **PerWorldInventory**: inventory, armor, off hand, ender chest, stats, potion effects and
  balance, per gamemode. PerWorldInventory cannot run on current servers, so the import always
  reads its files.
- **HuskSync**: the newest snapshot of each player: inventory, armor, off hand, ender chest, health
  and max health, hunger, experience, gamemode, flight and potion effects. Items are converted with
  Paper, so the import needs Paper. Snapshots from HuskSync 2.x (format 3 and older), from Fabric
  servers, or from a Minecraft version the importer has no data version for (newer than 1.21.8,
  unless it is this server's own version) are refused for that player. MongoDB is not supported.
- **MySQLPlayerDataBridge**: inventory, armor, off hand, ender chest and experience. Its item
  encoding is its own, so MySQLPlayerDataBridge must be installed on the server running the import.
  Without it, Bukkit's format is tried, which may not match; players whose items cannot be decoded
  are reported and skipped, never imported empty.
- **MyWorlds**: each world inventory's file from its shared world's player folder, with ender
  chest, stats and potion effects. Needs Paper.

On Spigot, Multiverse-Inventories items stored in Paper's byte format are skipped.

## Before you start

1. Make a backup: `/xinv backup create before-import`.
2. Set up your groups in groups.yml. By default each source group goes into the xInventories group
   of the same name, created if it does not exist.
3. For HuskSync and MySQLPlayerDataBridge, tell xInventories where their database is in the
   `import-sources` section of [config.yml](../configuration.md#import-sources). For HuskSync you
   can leave `host` empty to use HuskSync's own `plugins/HuskSync/config.yml`.

## Importing step by step

1. **Find what can be imported.**

   ```text
   /xinv import detect
   ```

   Lists each source that has data, with its player and group counts and any warnings.

   ![The menu titled Import 1/6: Detect Sources, with a tooltip reading No Sources Found, No compatible inventory plugins detected, and the supported plugins PerWorldInventory, Multiverse-Inventories, MyWorlds, HuskSync and MySQLPlayerDataBridge.](/screenshots/xinventories/xinventories-import-wizard.png "The import wizard in the admin menu looks for other plugins' data too; here it found none.")

2. **Map the groups** (optional). See how the source's groups map to yours, and write a mapping
   file you can edit:

   ```text
   /xinv import mapping pwi
   ```

   This shows each source group, its worlds and its target group, and writes
   `plugins/xInventories/import-mapping.yml` when there is none for that source. Edit `mappings` to
   send source groups into other groups:

   ```yaml title="import-mapping.yml"
   source: pwi
   mappings:
     default: survival
     survival_worlds: survival
     creative_worlds: creative
   options:
     overwriteExisting: false
     importBalances: true
     createMissingGroups: true
     batchSize: 100
     dryRun: false
   ```

   Every option is listed on [groups.yml](../groups-yml.md#import-mappingyml).

3. **Preview.**

   ```text
   /xinv import preview pwi
   ```

   Shows how many players will be imported and skipped, the groups and any warnings. Running
   `/xinv import pwi` without `--confirm` shows the same.

4. **Import.**

   ```text
   /xinv import pwi --confirm
   ```

   Reports players imported, skipped and failed, and the first errors and warnings.
   `/xinv import report` shows the full report of the last import.

Players who already have data in a target group are skipped unless `overwriteExisting: true`.
Each gamemode is imported where the source has one. Run the import while the source plugin's data
is not changing (for example before opening the server), then remove the old plugin.

:::caution
Remove or disable the old inventory plugin once the import is done. Two inventory plugins running
at once both swap inventories on world changes and can lose or duplicate items.
:::
