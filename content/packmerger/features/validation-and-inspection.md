---
title: Validation and inspection
description: How PackMerger checks every merge, rolls back a broken one, and the validate, lint, diff and inspect commands.
order: 50
---

PackMerger checks every merged pack before players get it, and gives you four commands to look
inside the result. Settings are in [Validation settings](/packmerger/configuration/validation).

## Validation and rollback

After every merge, and with `/pm validate`, the merged pack is checked for:

| Check | Severity |
|---|---|
| `pack.mcmeta` is missing, is not a JSON object, or declares no format (`pack.pack_format`, or `pack.min_format` and `pack.max_format`) | Error |
| The merged pack cannot be opened | Error |
| A JSON file has a syntax error (`Invalid JSON: <path>`) | Warning |
| A model refers to a texture that is not in the pack (`references missing texture`) | Warning |
| A blockstate refers to a model that is not in the pack (`references missing model`) | Warning |
| A character is defined by more than one provider of a font | Warning |
| Textures and sounds that nothing refers to (orphans), with `validation.detect-orphans` | Warning |
| The pack format does not match the running Minecraft version | Warning, or error with `pack-format-check: error` |

Missing-texture and missing-model checks cover your own namespaces. A `minecraft:` reference that
the pack does not ship is assumed to be a vanilla file, unless the
[vanilla asset index](/packmerger/configuration/validation#vanilla-assets) is on: then it is
checked against the files the client really has, so a typo is caught too.

**Rollback.** New merges are written to a temporary file first. If validation finds errors (or
warnings, with `fail-on-warnings`) and `rollback-on-errors` is on, the new pack is thrown away, the
previous pack stays live, the console logs that it rolled back, and other plugins get a
`PackValidationFailedEvent`. Fix the pack and run `/pm reload` or `/pm merge`.

The very first merge has nothing to roll back to, so a broken first pack ships anyway, with an
error in the console, rather than leaving players with no pack.

## /pm lint

`/pm lint` looks deeper than validation. It runs only when you ask, off the main thread, and finds:

| Category | What it reports |
|---|---|
| `font-collision` | A font codepoint defined twice |
| `invalid-path` | A file under `assets/` the client ignores: namespaces may only use `a-z 0-9 _ . -`, paths `a-z 0-9 _ . - /` (so no upper-case letters or spaces) |
| `missing-model` | A model parent, blockstate or item definition that points at a model that does not exist |
| `missing-texture` | A model texture or bitmap font texture that does not exist |
| `missing-sound` | A sound file named in `sounds.json` that does not exist |
| `atlas-gap` | A model texture that no source of the block or item atlas covers |
| `oversized-texture` | A texture wider or taller than `validation.lint.max-texture-size` (1024 px); an animated texture is checked by width only |

The first line sums up the findings per category and says whether the vanilla asset index was
used. Chat shows 10 findings per page (`/pm lint 2` for the next), and the full list is written to
`plugins/PackMerger/output/lint-report.txt`. When `validation.vanilla-assets` is on and its index is
still being built for this Minecraft version, `/pm lint` waits for it first.

## /pm diff

`/pm diff` compares the merged pack with the previous published pack that had different content:
the files added, removed and changed (compared by checksum and size), and the change in zip size and
content size. It also says whether the merged pack is the live one or has not been published.

PackMerger keeps the file lists of the last 10 published packs in
`plugins/PackMerger/cache/published-manifests/`, so the comparison needs no old zip. Chat shows 10
lines per page, and the full report is written to `plugins/PackMerger/output/last-diff-report.txt`.
Until a second pack with other content has been published, there is nothing to compare with.

Use it after turning on `merge.optimization.prune-orphans`, to see what was removed, or after a
plugin rebuilt its pack, to see what changed.

## /pm inspect

Every merge records, for each file in the output, which pack won, which packs contributed, and the
notes the merge wrote (collisions resolved, automatic fixes). The record is saved next to the output
(`output/.merge-provenance.json`), so it survives a restart.

| Command | Shows |
|---|---|
| `/pm inspect` | When the merge ran, the pack order, how many files each pack won, the total number of files, collisions and JSON files merged |
| `/pm inspect <pack>` | The files that pack won, and the files it contributed to but lost to a higher pack |
| `/pm inspect collisions` | Every file two or more packs provided, with the winner and the notes |
| `/pm inspect export` | Writes the full report, every file with its contributors and notes, to `plugins/PackMerger/output/last-merge-report.txt` |

"Which pack is this texture from?" is answered by `/pm inspect export` and a text search for the
path.

## Problems the merge itself reports

These appear in the console during a merge:

- `CustomModelData collision` and item definition collisions: two packs claim the same value; the
  higher pack's entry wins. See [CustomModelData collisions](/packmerger/features/merging#custommodeldata-collisions).
- `Pack left out of the merge: <pack>`: the pack could not be read or broke a
  [size limit](/packmerger/configuration/merge#size-limits).
- `Merged pack is <size>, which exceeds the configured threshold`: see
  `merge.optimization.size-warning-mb`.
- `No resource packs found in ...`: `packs/` is empty and no plugin, remote or API pack was staged.
