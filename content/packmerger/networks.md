---
title: Networks and stored files
description: What PackMerger stores on disk, and how to set it up on a Velocity or BungeeCord network step by step.
order: 60
---

## Storage

PackMerger keeps no database. Everything it stores is a file in `plugins/PackMerger/`, so there is
nothing to set up for MySQL, MariaDB or SQLite, and nothing to share between servers.

| Path | What it is |
|---|---|
| `config.yml`, `messages_en.yml` | Your settings and messages |
| `messages_<code>.yml` | A translation downloaded with `/pm language download` (and `.backup-<time>` copies of one you edited) |
| `announcements-shown.txt` | The ids of PCX service announcements already shown, so each is shown once; see [Updates and reports](/packmerger/features/updates-and-reports#announcements) |
| `report-preview.txt` | The last error report `/pm report` prepared, exactly as it would be sent |
| `config.v<version>-backup.yml` | Your `config.yml` as it was before PackMerger updated it from an older `config-version`, see [Upgrading](/packmerger/getting-started#upgrading) |
| `dismissed-warnings.yml` | Warnings hidden with `/pm fixup dismiss` |
| `packs/` | Your packs, plus `pack.mcmeta` and `pack.png` overrides |
| `packs/.plugin-packs/` | Other plugins' packs, staged before each merge |
| `packs/.remote-cache/` | Downloaded remote packs (and `<alias>.zip.unpinned` copies set aside by a `sha256` pin) |
| `packs/.api-packs/` | Packs other plugins registered through the API |
| `output/merged-pack.zip` | The merged pack (`<server-name>-merged-pack.zip` with `server-packs`) |
| `output/.merge-provenance.json` | Which pack won each file, for `/pm inspect` and the API |
| `output/.self-host/` | Snapshots the built-in web server serves, one per published SHA-1 |
| `output/.variants/` | [Per-client-version](/packmerger/features/client-versions) zips |
| `output/bedrock/` | The converted Bedrock pack and Geyser mappings |
| `output/preview/` | `/pm preview` candidates; deleted on startup |
| `output/lint-report.txt`, `output/last-diff-report.txt`, `output/last-merge-report.txt` | Reports from `/pm lint`, `/pm diff` and `/pm inspect export` |
| `cache/published-manifests/` | The file lists of the last 10 published packs, for `/pm diff` |
| `cache/vanilla-assets/` | The vanilla asset index, per Minecraft version |
| `cache/s3-uploads.json` | The objects this server uploaded to S3, for retention |
| `libraries/` | The S3 client library, downloaded the first time S3 is used; on Spigot, also the bundled Adventure library |

Back up `config.yml`, `messages_en.yml` (and any `messages_<code>.yml`) and `packs/` (without the dot-folders). Everything else is
rebuilt by the next merge.

:::danger
Do not point `merge.output-copy-to` inside `packs/`, and do not put the merged pack back into
`packs/` by hand: it would be merged into the next pack, over and over. PackMerger refuses an
`output-copy-to` folder inside `packs/`.
:::

## Networks

On a network, each backend that runs PackMerger merges and hosts its own pack. The proxy plugins
(see [Proxies](/packmerger/features/proxies)) make the proxy offer it once per session, so players
are not asked again on every server switch. There are three common setups.

### One pack for the whole network (Velocity)

One backend (here the lobby) merges the pack, and the proxy offers it everywhere.

1. **Pick a secret.** Generate a long random string and make it available as an environment
   variable, `PACKMERGER_SECRET`, on the proxy and on the lobby. Do not reuse Velocity's
   forwarding secret.
2. **Install the proxy plugin.** Put `packmerger-velocity-<version>.jar` in the proxy's `plugins/`
   folder and start the proxy once. It creates `plugins/packmerger/config.properties`.
3. **Configure the proxy.** In `config.properties`:

   ```properties title="config.properties"
   secret=${PACKMERGER_SECRET}
   mode=network
   accept-from=lobby
   resend-on-update=true
   ```

   `accept-from` is the lobby's name in Velocity's server list.
4. **Configure the lobby.** Install `packmerger-plugin-<version>.jar` (the same release), set up its
   packs and hosting as for a single server, then:

   ```yaml title="config.yml (lobby)"
   distribution:
     enabled: true
     proxy-notify: true
     proxy-secret: "${PACKMERGER_SECRET}"
     proxy-handshake:
       enabled: true
   ```

5. **Configure the other backends.** If they also run PackMerger, set
   `distribution.enabled: false` there, or give them the same `proxy-secret` and turn on
   `proxy-handshake` so they only send when the proxy does not. If they do not run PackMerger, there
   is nothing to do: the proxy offers the pack on every server.
6. **Restart, then check.** Run `/pm reload` on the lobby. With a player online, `/pm status` shows
   `Proxy link: notify on, signed; last relayed at ...`, and `/pmproxy status` on the proxy shows
   the network pack from `lobby`.

### A different pack per server (Velocity)

Each backend merges its own pack (for example from a shared `config.yml` with `server-packs`), and
the proxy offers each backend's pack when a player connects to it.

1. Do steps 1 and 2 above.
2. In the proxy's `config.properties`, set `mode=per-server` and the secret. Leave `accept-from`
   empty.
3. On every backend, give each a different name: `server-name` in `config.yml`, or `server-name` in `server.properties`,
   and set:

   ```yaml title="config.yml (each backend)"
   distribution:
     enabled: true
     proxy-notify: true
     proxy-secret: "${PACKMERGER_SECRET}"
     proxy-handshake:
       enabled: true
   ```

4. Each backend needs its own hosting: its own self-host port, or the same S3 bucket (each server's
   objects are kept apart, and retention never deletes another server's).

Because the pack id is the same network-wide, a player switching servers gets the new server's pack
in place of the old one, not on top of it.

### BungeeCord

BungeeCord cannot send resource packs itself, so the Bungee plugin asks PackMerger on the player's
backend to send the pack. Follow either setup above, with these changes:

- Use `packmerger-bungee-<version>.jar`; its folder is `plugins/PackMerger/`.
- A secret is required on both sides; without one nothing is sent.
- Install PackMerger on every backend players connect to, with `distribution.enabled: false`, or
  with the handshake on.
- Set `ip_forward: true` in BungeeCord's `config.yml`, and `bungeecord: true` in each backend's
  `spigot.yml` (or Paper's proxy settings), so the backends see the same player UUIDs as the proxy.

### Sharing one config between backends

`server-packs` lets every backend use the same `config.yml` and still merge a different pack. Each
backend finds its own entry by `server-name`:

```yaml title="config.yml (shared)"
priority:
  - "network-base.zip"
server-packs:
  lobby:
    additional: ["lobby-textures.zip"]
    exclude: ["survival-textures.zip"]
  survival:
    additional: ["survival-textures.zip"]
    exclude: ["lobby-textures.zip"]
```

Set `server-name` per server, either in each copy of `config.yml` or by leaving it empty and setting
`server-name` in each server's `server.properties`. A pack that is in a server's `packs/` folder but
in none of its lists is still merged there as an unlisted pack, so `exclude` it, or keep it out of
that server's `packs/` folder.
