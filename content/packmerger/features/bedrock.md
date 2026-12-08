---
title: Bedrock and Geyser
description: Convert the merged pack's custom items into a Bedrock pack and Geyser mappings, and keep the Java pack away from Bedrock players.
order: 90
---

PackMerger does two things for servers that let Bedrock players in through
[Geyser](https://geysermc.org/):

- It does not send the Java pack to Bedrock players (`distribution.skip-bedrock-players`, on by
  default), which they could not use anyway. They are recognised through the Floodgate API, the
  Geyser API, or both.
- It can convert the merged pack's custom items into a Bedrock resource pack and a Geyser custom
  item mappings file, so Bedrock players see the same custom items as Java players. This
  conversion is off by default. It converts item definitions, item models and 3D models that
  Bedrock can show the same way; anything else is skipped (see
  [What is converted](#what-is-converted)).

## Turning conversion on

```yaml title="config.yml"
bedrock:
  enabled: true
  auto-deploy-to-geyser: true
  item-model-base-items:
    - minecraft:paper
```

After every merge, PackMerger writes a `.mcpack` and a `<name>.geyser.json` mappings file to
`plugins/PackMerger/output/bedrock/`. With `auto-deploy-to-geyser`, it copies them into Geyser's
`packs/` and `custom_mappings/` folders. Restart or reload Geyser to apply them.

The mappings use Geyser's custom item mappings format version 2, which needs a Geyser build with
custom item API v2. The `.mcpack`'s manifest version is derived from its content, so Bedrock
clients download the pack again whenever the converted items change, instead of keeping a cached
copy.

Geyser's folder is found on its own: the data folder of an installed `Geyser-*` plugin, otherwise
`plugins/Geyser-Spigot`, otherwise `plugins/Geyser-Paper`. Set `bedrock.geyser-folder` to override
it.

:::tip
Run with `bedrock.debug: true` once to see which items and models were skipped and why.
:::

## What is converted

- **Item definitions** (`assets/<ns>/items/<id>.json`): `range_dispatch` on `custom_model_data`,
  `damage` and `count`; `select` on `custom_model_data`, `charge_type`, `trim_material` and
  `context_dimension`; and `condition` on `custom_model_data`, `broken`, `damaged` and
  `has_component` become Geyser predicates. A `composite` model uses its first part.
- **Item models of other namespaces** (such as `assets/nexo/items/ruby.json`, put on an item with
  the `item_model` component). The pack does not say which Java item carries them, so each one is
  mapped under every item in `bedrock.item-model-base-items` (by default `minecraft:paper`). List
  every material your item plugins use for custom items, or set
  `bedrock.item-model-base-item-overrides` per model.
- **Legacy CustomModelData overrides** in `models/item/<id>.json`, when the pack has no item
  definition for that item.
- **Models with parents** are resolved through their parents, including `#texture` variables. The
  icon is the `layer0` texture, and `item/handheld` models are shown as handheld.
- **3D models**, with `bedrock.convert-3d` (on by default), become Bedrock geometry and an
  attachable, but only when that keeps their look: one texture, no face UV rotation, element
  rotation about one axis without `rescale`, and a texture that is not animated. Java display
  transforms are not converted, so the position in hand follows Bedrock's defaults; the inventory
  icon is the model's `particle` texture.

Everything else (`special` models, other properties, 3D models with several textures) is skipped,
and listed with `bedrock.debug`.

`/pm status` shows the last conversion (items converted, manifest version, when), Geyser's folder,
whether Floodgate is installed, whether the Java pack is sent to Bedrock players, and how Bedrock
players are recognised. Other plugins can react to a finished conversion with
`PackBedrockConvertedEvent`.

## Configuration

| Key | Type | Default | What it does |
|---|---|---|---|
| `bedrock.enabled` | true/false | `false` | Converts the merged pack after every merge |
| `bedrock.auto-deploy-to-geyser` | true/false | `true` | Copies the `.mcpack` and mappings into Geyser's `packs/` and `custom_mappings/` |
| `bedrock.geyser-folder` | text | `""` | Geyser's data folder, absolute or relative to the server folder. Empty finds it automatically. |
| `bedrock.item-model-base-items` | list of text | `[minecraft:paper]` | The Java items every custom item model is mapped under |
| `bedrock.item-model-base-item-overrides` | section | `{}` | Per item model, the Java items to map it under instead |
| `bedrock.convert-3d` | true/false | `true` | Converts 3D models to Bedrock geometry where the result keeps the model's look |
| `bedrock.debug` | true/false | `false` | Logs every item and model that was skipped |
| `distribution.skip-bedrock-players` | true/false | `true` | Does not send the Java pack to Bedrock players |

```yaml title="config.yml"
bedrock:
  enabled: true
  auto-deploy-to-geyser: true
  geyser-folder: ""
  item-model-base-items:
    - minecraft:paper
    - minecraft:diamond_sword
  item-model-base-item-overrides:
    "nexo:ruby_sword": [minecraft:diamond_sword]
  convert-3d: true
  debug: false
```
