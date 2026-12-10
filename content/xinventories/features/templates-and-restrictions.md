---
title: Templates, restrictions and shared slots
description: Give a group a starting kit, keep items out of a group, confiscate them to a vault, and keep slots the same in every group.
order: 70
---

## Templates

A template is a saved inventory: items, armor, off hand, experience and effects. Use one as a
starter kit for a group, a fresh kit for an arena, or a reset point players can return to.

### Making a template

Set up an inventory on yourself (or an online player) and save it:

```text
/xinv template create arena_kit
/xinv template create starter Steve
```

Templates are stored as YAML files in `plugins/xInventories/templates/<name>.yml`. Change one with
`/xinv template edit <name>` (a menu) or edit the file and run `/xinv template reload`. The
template manager menu (`/xinv gui templates`) lists, previews and deletes them.

![The Template Manager menu with the arena_kit template hovered; its tooltip reads arena_kit, Items: 10, Created: a date and time with the time zone, By: Jonas, Left-click: View/Edit, Right-click: Quick actions.](/screenshots/xinventories/xinventories-template-manager.png "The template manager lists every template with its item count, creator and date.")
![The menu titled Template: starter, with stone tools, bread, torches, planks and a bed at the top, leather armor and a shield below, and an experience bottle, a golden apple and a potion in the bottom row.](/screenshots/xinventories/xinventories-template-editor.png "The template editor shows a template's items, armor, off hand, experience and effects.")

### Using a template in a group

Add a `template` section to the group in [groups.yml](../groups-yml.md#template):

```yaml title="groups.yml"
groups:
  arena:
    patterns: ["^arena_.*"]
    template:
      enabled: true
      template-name: arena_kit      # default: the group's own name
      apply-on: JOIN                # JOIN, FIRST_JOIN, MANUAL or NONE
      allow-reset: true             # players may /xinv reset
      clear-inventory-first: true
```

| `apply-on` | The template is applied |
|------------|-------------------------|
| `JOIN` | Every time a player enters the group, after their stored inventory is loaded. With `clear-inventory-first`, they always start with exactly the kit. |
| `FIRST_JOIN` | The first time each player enters the group. Who has had it is kept in `first-joins.yml`. |
| `MANUAL` | Never by itself: only by staff commands or `/xinv reset`. |
| `NONE` | Never by itself. |

Staff can apply any template to an online player with `/xinv template apply <name> <player>`
(this clears their inventory first), or to every stored inventory of a group with
`/xinv bulk apply-template <group> <template> --confirm`. A `TemplateApplyEvent` lets other
plugins cancel or adjust an application.

### Letting players reset

With `allow-reset: true`, players run `/xinv reset` (permission `xinventories.reset`, everyone by
default) to replace their inventory with the group's template. It only works for the group they
are in; resetting to another group's template would put that group's items into this one.

## Item restrictions

A group can keep items out: no elytras in the arena, no enchanted gear in a creative world, only
a whitelist of items in a minigame.

### Setting them up

In game:

```text
/xinv restrict arena mode blacklist
/xinv restrict arena add ELYTRA
/xinv restrict arena add *:SHARPNESS:5+
/xinv restrict arena list
```

or in [groups.yml](../groups-yml.md#restrictions):

```yaml title="groups.yml"
groups:
  arena:
    regions: ["world:pvp_arena"]
    restrictions:
      mode: BLACKLIST              # BLACKLIST, WHITELIST or NONE
      on-violation: MOVE_TO_VAULT  # REMOVE, DROP, MOVE_TO_VAULT or PREVENT
      notify-player: true
      notify-admins: true
      blacklist:
        - "ELYTRA"
        - "ENCHANTED_GOLDEN_APPLE"
        - "*:SHARPNESS:5+"
      strip-on-exit:
        - "SPAWN_EGG:*"
```

![The menu titled Item Restrictions: minigames with the elytra hovered; its tooltip reads Elytra, [Restricted], Pattern: ELYTRA, Left-click: Remove restriction, Right-click: Toggle strip-on-exit.](/screenshots/xinventories/xinventories-group-restrictions.png "The restrictions menu, opened from the group editor, lists a group's blocked items; click to remove one or toggle strip-on-exit.")

### Item patterns

| Pattern | Matches |
|---------|---------|
| `DIAMOND_SWORD` | That material |
| `DIAMOND_SWORD:*` | That material, any variant |
| `DIAMOND_SWORD:SHARPNESS:5` | That material with exactly that enchantment level |
| `DIAMOND_SWORD:SHARPNESS:5+` | That material with that enchantment at that level or higher |
| `*:SHARPNESS:5+` | Any item with that enchantment at that level or higher |
| `SPAWN_EGG:*` | Every spawn egg |

Materials and enchantments use their Minecraft names (`efficiency`, `mending`, `sharpness`); a few
short forms such as `BANE`, `SWEEPING` and `LUCK` also work. An invalid pattern is refused by the
command and marked `(invalid)` in `/xinv restrict <group> list`. Hold an item and run
`/xinv restrict <group> test` to see whether it is allowed.

### When they are checked

Restrictions are checked when a switch starts, against what the player is carrying from the group
they are leaving:

- **leaving a group**: its `strip-on-exit` patterns and its own list;
- **entering a group**: its list (`blacklist` in `BLACKLIST` mode; anything not in `whitelist` in
  `WHITELIST` mode).

Main inventory, armor and off hand are checked. What happens to an item that breaks the rules:

| `on-violation` | Effect |
|----------------|--------|
| `REMOVE` | The item is taken away. |
| `DROP` | The item is dropped at the player's feet. |
| `MOVE_TO_VAULT` | The item goes to the player's confiscation vault. |
| `PREVENT` | The inventory switch is cancelled; the player keeps the inventory they carry. |

:::caution
Because the check runs before the inventory is put away, `REMOVE` and `DROP` take items out of the
inventory of the group being left. Use `MOVE_TO_VAULT` if players should get them back.
:::

`ItemRestrictionEvent` lets other plugins allow or change the result for each item.

### The confiscation vault

Items taken with `MOVE_TO_VAULT` are kept in `data/confiscations.db`. Players open their vault
with `/xinv vault` and take items back, or claim everything with `/xinv vault claim` (permission
`xinventories.command.vault`, ops only by default, so grant it to players who should claim).
Staff with `xinventories.command.vault.others` open, count and claim other players' vaults:
`/xinv vault Steve`, `/xinv vault count Steve`, `/xinv vault claim Steve`.

![The menu titled Vault: Steve with three confiscated items; the ender pearl's tooltip reads Confiscation Info, Reason: Not allowed in this group, Group: minigames, World: world_arena_1, Date: a date and time with the time zone, Left-click to claim, Right-click to delete.](/screenshots/xinventories/xinventories-vault.png "The vault keeps confiscated items with the reason, group and date until they are claimed.")

## Shared slots

Shared slots keep the same contents in every group: a server-menu compass in the last hotbar slot,
or armor that follows the player everywhere. They are set in config.yml under `shared-slots`.

```yaml title="config.yml"
shared-slots:
  enabled: true
  slots:
    - slot: 8
      mode: LOCK
      item:
        type: COMPASS
        amount: 1
        display-name: "&6Server Menu"
        lore:
          - "&7Right-click to open"
    - slots: [36, 37, 38, 39]
      mode: PRESERVE
```

| Mode | Effect |
|------|--------|
| `PRESERVE` | Whatever is in the slot stays there across group switches. The player can change it. |
| `LOCK` | As `PRESERVE`, and the player cannot click, drag, drop or swap the item in the slot. |
| `SYNC` | The slot's contents are the same in every group. |

Slot numbers: `0`-`8` hotbar, `9`-`35` the rest of the inventory, `36` boots, `37` leggings, `38`
chestplate, `39` helmet, `40` off hand. An entry with an `item` puts that item in the slot when a
player joins or switches group; `display-name` and `lore` use `&` colour codes. Shared slots are
kept out of each group's stored inventory, so the item is never duplicated into it.

![The Shared Slots Editor menu with the last hotbar slot hovered; its tooltip reads Hotbar 9, Status: Shared (Locked), Left-click: Toggle shared, Right-click: Cycle mode.](/screenshots/xinventories/xinventories-shared-slots.png "The shared slots editor, in the admin menu, marks the slots that stay the same in every group, with their mode.")
