---
title: Per-client-version packs
description: Serve players on older or newer Minecraft clients, joining through ViaVersion, a pack built for their own pack format.
order: 70
---

Servers that let other client versions in through ViaVersion and ViaBackwards often have one
problem with resource packs: a pack made for the server's version is read differently, or not at
all, by an older client. `distribution.variants` lets PackMerger serve those clients a pack built
for their own pack format. It is off by default.

## How it decides

Each entry in `distribution.variants` is a band of client protocol numbers and the pack format of
those clients. After every publish, PackMerger decides per band:

- **The merged pack covers it.** If those clients read overlays (pack format 18, Minecraft 1.20.2,
  and newer) and the merged pack declares their format as supported, they get the merged pack and
  its overlays do the work. No extra zip is built.
- **Otherwise a zip of its own is built.** The overlays meant for that format are applied, and its
  `pack.mcmeta` declares exactly that format. From format 65 (1.21.9) on, it declares
  `min_format` and `max_format`, which covers every minor version of that format. It is stored in
  `output/.variants/` and uploaded next to the pack with its own SHA-1 and URL.

Players outside every band get the merged pack. A variant that fails to build or upload is left out,
and its clients get the merged pack.

## Setting it up

1. Install ViaVersion (and ViaBackwards for older clients). Without ViaVersion, PackMerger cannot
   tell the client's version and everyone gets the merged pack; `/pm status` says so on the
   `Delivery` line.
2. Add one band per pack format:

   ```yaml title="config.yml"
   distribution:
     variants:
       legacy:
         protocols: "763"       # 1.20 / 1.20.1
         pack-format: 15
       pre-overlay-fix:
         protocols: "765"       # 1.20.3 / 1.20.4
         pack-format: 22
   ```

3. Run `/pm reload`. `/pm status` shows the number of bands and how many needed a zip of their own.

A separate zip declares one pack format, so give each format its own band. Use a range (`"a-b"`,
inclusive) only when every protocol in it has the same pack format. Bands that overlap an earlier band are
ignored with a warning, and at most 32 are used.

## Protocol numbers and pack formats

From the Minecraft Wiki's protocol version data, as listed in the bundled `config.yml`:

| Minecraft | Protocol | Pack format |
|---|---|---|
| 1.20, 1.20.1 | 763 | 15 |
| 1.20.2 | 764 | 18 |
| 1.20.3, 1.20.4 | 765 | 22 |
| 1.20.5, 1.20.6 | 766 | 32 |
| 1.21, 1.21.1 | 767 | 34 |
| 1.21.2, 1.21.3 | 768 | 42 |
| 1.21.4 | 769 | 46 |
| 1.21.5 | 770 | 55 |
| 1.21.6 | 771 | 63 |
| 1.21.7, 1.21.8 | 772 | 64 |
| 1.21.9, 1.21.10 | 773 | 69 |
| 1.21.11 | 774 | 75 |
| 26.1 to 26.1.2 | 775 | 84 |
| 26.2 | 776 | 88 |
| 26.3 | 777 | 97 (97.1) |

`pack-format` takes the major number.

## Where each variant is served

| Provider | Variant URL |
|---|---|
| self-host | `<pack URL>?variant=<sha1>` |
| s3, `content-addressed` | Its own `<sha1>.zip` |
| s3, `stable` | `<server-name>-merged-pack-<band name>.zip` |
| polymath | The id `<id>-<band name>` |

S3 retention and the self-host snapshot cleanup keep every published variant, signed S3 URLs of
variants are renewed like the pack's own, and a rollback keeps the previous pack together with its
variants.

## On a network

With `distribution.proxy-notify`, the variants are pushed to the proxy plugin along with the pack,
and the proxy picks one by the protocol of each player's connection. See [Proxies](/packmerger/features/proxies).
