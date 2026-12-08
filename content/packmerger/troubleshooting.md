---
title: Troubleshooting and FAQ
description: Common PackMerger problems, the console messages that point to them, and how to fix each one.
order: 90
---

Start with `/pm status`: it shows the pack URL, how it is hosted, the last reachability check, the
last upload, the delivery path and the proxy link. For more detail, `/pm verbose on` logs every
pack send, every resource pack status and every file watcher event; `/pm verbose off` turns it off
again.

## config.yml is not valid YAML

A typo in `config.yml` (a missing quote, a tab, a list item at the wrong indent) makes the whole
file unreadable. PackMerger does not switch to the defaults then:

- **At start-up** it runs with `config.last-good.yml`, the copy of the last `config.yml` that
  loaded, and the console shows a highlighted line with the line and column of the problem. Your
  merge order, upload and distribution settings keep working.
- **On the first start**, when there is no copy yet, it runs on the defaults but merges, uploads and
  watches nothing on its own and does not contact the PCX service. The console says so.
- **On `/pm reload`** nothing changes; the reply is `Reload failed: config.yml is not valid YAML
  (... at line 12, column 3). The settings in use are unchanged; fix the file and run /pm reload.`

Fix the line the message names (a YAML checker helps) and run `/pm reload`; after a start on the
copy, the console then says `config.yml loads again and is in use`. Until then, `/pm verbose`, `/pm priority` and
`/pm profile switch` refuse to save, so your broken file is never overwritten. To start over, copy
`config.last-good.yml` over `config.yml`.

## Players do not get the pack

- `/pm status` shows `Pack URL: N/A`: nothing has been published yet. Look in the console for an
  upload error. Players who joined meanwhile get the pack as soon as one is published.
- `distribution.enabled` is `false`, or `Delivery: off (distribution.enabled: false)`: this server
  does not send the pack. That is right when a proxy plugin delivers it; otherwise set it to `true`.
- `upload.auto-upload` is `false`: the pack is merged but never uploaded or sent.
- The player is on Bedrock: Bedrock players are skipped on purpose
  (`distribution.skip-bedrock-players`).
- The console says `giving up for this session`, `INVALID_URL` or `FAILED_RELOAD`: these name the
  player and what to check; see the next sections.
- `No resource packs found in ...` or `Merge failed — no packs found`: `packs/` is empty and no
  plugin, remote or API pack was staged.

## Players can't download the self-hosted pack

Run `/pm status` and read the hosting lines.

| `/pm status` says | Cause | Fix |
|---|---|---|
| `Self-host: port <n>, NOT listening (port could not be bound)` | Another program uses the port, or the panel did not allocate it | See [Self-host port already in use](#self-host-port-already-in-use) |
| `Not reachable from the internet: ...` | The URL uses a private, loopback or `localhost` address | Set `upload.self-host.public-host` to your domain or public IP, or `public-url` to the full URL, or turn on `detect-public-ip` |
| `Verification: FAILED (advertised URL check failed ...)` | The port is not open or forwarded, the router does not support NAT hairpinning, or a reverse proxy points elsewhere | Open and forward the port, fix the proxy, or add `upload.fallback: ["s3"]` with an S3 or R2 bucket |
| `Verification: FAILED (local check failed: ...)` or `(HTTP server could not bind port ...)` | The built-in server is not running or does not serve the pack on this machine | Check the console for the self-host server's start-up error; see the next section |
| `Hosting route: ... fallback ...` | The main provider could not be used | The line says why; fix that and run `/pm reload` |

When players report `INVALID_URL`, the URL itself is unusable: `public-url` must be a complete
`http://` or `https://` URL the client can reach.

## Self-host port already in use

`Failed to start self-host HTTP server on port <n>: ...` in the console.

- Another program already uses the port. With `port: -1`, it is the Minecraft port + 1 (25566 for
  25565). Find it with `netstat -tlnp | grep <port>` on Linux, or `netstat -an | findstr <port>` on
  Windows.
- Set `upload.self-host.port` to a free port. On a hosting panel, use a port allocated to the server.
- PackMerger warns when the port is the Minecraft port, `rcon.port` (with RCON on) or `query.port`
  (with query on).
- While the port cannot be bound, uploads fail (players keep the previous pack), and
  `upload.fallback` is used if configured.

## Players see the old pack after a merge

Was there a rollback? Look for `Validation produced <n> error(s) ... Rolling back — the previous
merged pack remains live.`

- With `validation.rollback-on-errors: true` (the default), a merge with validation errors is thrown
  away and the previous pack stays live. `/pm validate` shows the errors of the live pack; fix the
  offending pack and run `/pm merge`.
- With `fail-on-warnings: true`, warnings roll back too.
- Did the merge change anything? A merge with the same content has the same SHA-1 and is not a new
  pack; nothing is sent.
- With `on-new-pack.action: notify` (the default), online players are only told; they get the new
  pack when they rejoin or press F3+T. Use `resend` to push it, or `/pm apply @a`.

## Validation warnings

- **`Invalid JSON: <path>`**: a JSON file has a syntax error. Open it in a JSON validator.
- **`Model ... references missing texture`**: a model points at a texture that is not in the merged
  pack. The texture may be in a pack that was excluded, left out, or never added.
- **`Blockstate ... references missing model`**: the same, for a blockstate and a model.
- **`minecraft:` references** are only checked with `validation.vanilla-assets.enabled: true`;
  without it they are assumed to be vanilla files. `/pm lint` runs the wider checks.
- Warnings do not stop the pack from being sent (unless `fail-on-warnings` is on). They point at
  things that may look wrong in game.

## Orphan warnings are too noisy

Orphan detection reports textures and sounds nothing refers to. It can report false positives for
packs whose atlases use `filter` sources (regular expressions), which PackMerger does not expand.

- Turn it off: `validation.detect-orphans: false`.
- List fewer: `validation.orphan-report-limit: 5`.

## pack_format mismatch on every merge

`pack format <n> in pack.mcmeta doesn't match server <version> (expected <m>)`

The merged `pack.mcmeta` comes from the packs' own `pack.mcmeta` files: the highest-priority file's
values win, and declared format ranges are combined.

- Update the pack that declares the old format, or
- give its `pack.mcmeta` a format range (`supported_formats`, or `min_format` and `max_format`) that
  includes your server's format, or
- put your own `pack.mcmeta` in `packs/` (it overrides the merged one), or
- set `validation.pack-format-check: "off"`.

On a Minecraft release newer than PackMerger knows, the check cannot run; the console says so once.

## "CustomModelData collision" in the console

Two packs define the same `custom_model_data` predicate (or item definition threshold or `select`
value) for the same item. The higher-priority pack's entry wins and the other is dropped. The
warning names the file, the value and both packs: give one of the items a different number in its
plugin. The pack still ships; `/pm inspect collisions` lists every case.

## A plugin's pack is not merged

- `/pm status` lists each detected plugin with its state.
  - `installed, no generated pack found`: the plugin has not built its pack yet, or writes it
    somewhere else. Build it (`/iazip`, `/oraxen reload` and so on), or set
    `plugin-packs.sources.<alias>.path`.
  - `not a resource pack`: the file has no `pack.mcmeta` or `assets/` at its root. For ItemsAdder,
    check zip protection and `compress-json-files` (`/pm fixup` lists them).
  - `waiting for its pack to finish writing`: it is still changing; it is picked up once it
    settles.
  - `disabled in config`: `plugin-packs.sources.<alias>.enabled` is `false`.
- `[plugin-packs] a plugin's pack kept changing; giving up until the next /pm merge`: the plugin
  rewrote its pack for longer than the stability check allows. Run `/pm merge` once it is done.
- `plugin-packs.enabled` is `false`: `/pm status` shows `discovery off`.

## Players get two packs, or the other plugin's pack replaces the merged one

An item plugin also hosts and sends its own pack. `/pm status` lists it as `Other pack host: ...`.
Run `/pm fixup` to see the settings, then `/pm fixup <plugin>` and the reload command it gives you.
See [Other plugins hosting their own pack](/packmerger/features/plugin-packs#other-plugins-hosting-their-own-pack).

## Hot reload does not notice changes

- Check `merge.hot-reload.enabled: true`.
- Folders inside `packs/` are watched, but names starting with a dot are ignored, and at the top of
  `packs/` only zips, folders and the `pack.mcmeta`/`pack.png` overrides count.
- `Hot reload is off: the operating system refused a file watcher` or `File watcher could not watch
  <n> folder(s)`: on Linux, raise `fs.inotify.max_user_instances` and `fs.inotify.max_user_watches`
  with `sysctl`, or use `/pm merge` after changing packs.
- `File watcher key invalidated, stopping watcher`: the `packs/` folder was deleted or moved while
  the server ran. Run `/pm reload`.

## Players download the pack again after every merge

Merged zips are byte-identical when their content is unchanged, so the SHA-1 only changes when a
pack really changed, and clients use their cached download otherwise.

- If the SHA-1 still changes on every merge, one of your packs changes every time (for example a
  plugin that regenerates its zip with new content). Compare two `/pm inspect export` reports, or
  run `/pm diff`.
- The old `distribution.cache` setting is gone. Remove the section and delete
  `plugins/PackMerger/cache/player-cache.json` if it is still there.

## Remote pack problems

| Console | Meaning |
|---|---|
| `[remote] <alias>: fetch failed — using cached copy (...)` | The download failed; the previous copy is merged |
| `[remote] <alias>: fetch failed and no cache available (...)` | The download failed and there is no copy; the pack is skipped |
| `refusing plain-HTTP URL (set allow-http: true to opt in)` | The URL is `http://`; use `https://` or set `allow-http` |
| `the cached copy does not match the pinned SHA-256` | The pin changed; the old copy is set aside as `<alias>.zip.unpinned` |
| `remote-pack '<alias>' has no url — skipping` | Add `url` |
| `invalid schedule (...)` | Fix `schedule`; the pack still follows `refresh` |
| `unknown auth type '<type>' — sending unauthenticated` | Use `none`, `bearer` or `basic` |

## A pack is left out of the merge

`Pack left out of the merge: <pack> — <reason>`, and `/pm merge` says `<n> pack(s) were left out of
the merge`. The pack could not be read (a broken zip), or it broke a
[`merge.limits`](/packmerger/configuration/merge#size-limits) cap. Fix the pack, or raise the cap
(and the server's memory with it).

## The pack is too large, or downloads time out

- `Merged pack is <size>, which exceeds the configured threshold`: see the size with `/pm status`.
- Raise `merge.optimization.compression-level` (up to 9), and try `minify-json` and
  `prune-orphans`.
- Remove packs or textures you do not need; `/pm inspect` shows what each pack contributes.
- For very large packs, host on S3 or R2 behind a CDN.

## S3 and Polymath errors

| Console | Fix |
|---|---|
| `S3 upload provider requires upload.s3.endpoint and upload.s3.bucket to be set` | Fill in both |
| `S3 upload provider requires upload.s3.access-key and upload.s3.secret-key to be set` | Fill in both, or set the environment variables they name |
| `S3 upload provider failed to initialize: ... Falling back to self-host.` | Read the reason; often the endpoint or credentials |
| `the S3 provider is unavailable: ...` | The S3 library could not be downloaded from Maven Central; the next upload tries again |
| `Polymath server URL is not configured` | Set `upload.polymath.server` |
| `Failed to connect to Polymath server at ... — is the server running?` | Start Polymath, or fix the URL |
| `Polymath upload rejected — authentication failed` | `upload.polymath.secret` does not match the Polymath server's |
| `Unknown upload provider: <name>, defaulting to self-host` | Use `self-host`, `s3` or `polymath` |

## Proxy networks

- **Players get two copies, or two prompts.** The backends still send their own pack. Set
  `distribution.enabled: false` on the backends when the proxy delivers it, or turn on
  `distribution.proxy-handshake`.
- **`rejected a pack message ... the other side runs an older PackMerger`.** The proxy plugin and
  the backends run different releases. Update them together.
- **With the handshake on, the backend still sends the pack** and logs `No acknowledgement from the
  proxy for <player>`. The proxy plugin is missing, from an older release, or has a different
  secret. `/pmproxy status` on the proxy shows whether a secret is set.
- **The proxy offers an old pack.** Look in the proxy log for `ignored a pack message from
  <server>: ...`. `bad signature` means the secrets differ; `not listed in accept-from` means that
  backend may not publish. On the backend, `/pm status` shows `Proxy link: ...`; `update pending
  until a player joins` means nobody was online yet, and a warning that a connection `does not
  listen on packmerger:pack` means the proxy plugin is not installed.
- **BungeeCord: nobody gets the pack.** Set the secret on both sides, install PackMerger on the
  backends, and set `ip_forward: true` in BungeeCord's `config.yml`. Without UUID forwarding the
  backend logs `rejected a pack offer ...: the offer is for another player`.

## Bedrock conversion

- `[bedrock] no convertible custom items found`: turn on `bedrock.debug` to see why each item was
  skipped. Item models of plugins such as Nexo need their Java items in
  `bedrock.item-model-base-items`.
- `[bedrock] Geyser folder not found ... skipping auto-deploy`: set `bedrock.geyser-folder`.
- Items do not appear for Bedrock players: restart or reload Geyser after a conversion, and use a
  Geyser build with custom item API v2.

## FAQ

**Does PackMerger need a database?** No. Everything is files in `plugins/PackMerger/`; see
[Networks and stored files](/packmerger/networks#storage).

**Does PackMerger send anything about my server?** The update check sends nothing about your
server; the request only carries the PackMerger version. An error report is sent only when an
admin runs `/pm report` and then `/pm report confirm`, with passwords, keys, addresses and links
stripped, and it is deleted after 30 days. Switch all of it off with `service.enabled: false`. See
[Updates and reports](/packmerger/features/updates-and-reports).

**I don't see update notices.** They go to the console and, on join, to players with
`packmerger.service`. Check that `service.enabled` and `service.updates` are `true`, and that the
server can reach `https://api.pcx.sh` (a firewall that blocks it only costs the notices). To test
it, run `/pm changelog`: after a failed check it asks the service right away and answers
`The PCX service could not be reached (no answer); try again later.` when it cannot; with
`log-level: debug` the console also says why. `/pm reload` only asks when it switches a check on.

**Can I keep using my item plugin's own hosting?** You can, but players then get two packs and
theirs may replace the merged one. Let PackMerger host the merged pack and turn the plugin's hosting
off with `/pm fixup`.

**Does a restart leave players without a pack?** No. The pack from the last run is published again
straight away on startup, before the delayed merge.

**Do players download the pack on every join?** It is offered on every join, because the client
drops server packs when it disconnects, but the client keeps downloads by SHA-1, so an unchanged
pack is not downloaded again.

**Can different servers on my network have different packs?** Yes: `server-packs` for different
pack sets from one config, and `mode=per-server` on the proxy. See
[Networks](/packmerger/networks#a-different-pack-per-server-velocity).
