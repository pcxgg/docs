---
title: Hosting
description: Where the merged pack is served from - the built-in web server, an S3-compatible bucket or Polymath - and how PackMerger checks that players can download it.
order: 30
---

Minecraft clients download a server resource pack from a URL, so the merged pack has to be hosted
somewhere they can reach. PackMerger uploads it after every merge and only then offers the new URL
and SHA-1 to players, as one unit. If an upload fails, players keep getting the previous pack.

| Provider | Choose it when | Setup |
|---|---|---|
| `self-host` (default) | You can open one more port on the server | None, or a port and a public host name |
| `s3` | You have, or want, an AWS S3, Cloudflare R2 or Backblaze B2 bucket; or the server cannot open a port | A bucket and keys |
| `polymath` | You already run a Polymath server | Your Polymath server's URL and secret |

All settings are in [Upload settings](/packmerger/configuration/upload).

## Built-in web server (self-host)

PackMerger runs a small web server on every network interface and serves the pack at `/pack`. By
default it listens on the Minecraft port + 1 (`port: -1`).

**Opening the port.** The port must be reachable from the internet over TCP. On a VPS, open it in
the firewall; at home, forward it in the router too. On a hosting panel (Pterodactyl, Pelican and
others), add a second port allocation to the server and set `upload.self-host.port` to it, or make
the allocation the Minecraft port + 1 and keep `-1`.

**The URL players are sent.** `public-url`, if set, is used exactly as written, so a reverse proxy
or CDN URL such as `https://cdn.example.com/rp.zip` works. The proxy forwards to
`http://<server>:<port>/pack`; requests that arrive with the public URL's own path are served too.
Only a URL with no path, such as `http://play.example.com:25566`, gets `/pack` added.

Without `public-url`, the URL is `http://<host>:<port>/pack`, and the host is the first of these
that is reachable from the internet:

1. `public-host`;
2. this server's public IP, looked up through a third-party service, if `detect-public-ip` is on;
3. `server-ip` from `server.properties`;
4. the bind address, advertised as `localhost`.

Loopback, private, link-local, CGNAT, `0.0.0.0` and IPv6 unique-local addresses cannot be reached
from the internet. When nothing better is found, PackMerger still uses the best one (players on
your network can download), but warns on every merge, tells admins when they join, and
`/pm status` shows exactly what to set.

**The reachability check.** With `verify: true` (the default), after every upload PackMerger
downloads the first KiB of the pack twice, from `127.0.0.1:<port>` and from the advertised URL, and
compares the bytes. The second request goes out and back in through your public address, so it also
catches closed ports, routers without NAT hairpinning, and proxies pointing elsewhere. It runs off
the main thread. A failure is logged, sent to online admins, shown in `/pm status`, and switches to
`upload.fallback` when one is configured. When you set `public-url` yourself, a failing check of
the advertised URL only warns, because some NATs and CDNs cannot be reached from inside.

**How it serves.**

- Exact path matching (`/packfoo` is a 404); `GET` and `HEAD`.
- A strong `ETag` (the pack's SHA-1) with `If-None-Match` answered by `304`, single `Range`
  requests answered by `206`, and `Cache-Control: no-cache`, so CDNs and reverse proxies
  revalidate.
- At most `rate-limit` downloads at once (50). Further downloads wait up to 30 seconds for a slot,
  then get `429` with `Retry-After`. A client that stops reading for 30 seconds is disconnected, and
  so is one that has not finished sending its request within 10 seconds.
- Each published pack is served from its own snapshot (`output/.self-host/<sha1>.zip`), so a merge
  in progress never changes the bytes behind the advertised SHA-1, and a download that has started
  finishes with the file it started with.
- The server keeps running through `/pm reload` when its port does not change, so the advertised
  URL keeps answering.

## S3-compatible storage

Set `upload.provider: "s3"` to upload each merged pack to any S3-compatible bucket: AWS S3,
Cloudflare R2 or Backblaze B2. One configuration works for all three; only the endpoint changes.

```yaml title="config.yml"
upload:
  provider: "s3"
  s3:
    endpoint: "https://<account-id>.r2.cloudflarestorage.com"
    region: "auto"                                   # R2; AWS wants the region's name
    bucket: "my-packs"
    access-key: "${S3_ACCESS_KEY}"
    secret-key: "${S3_SECRET_KEY}"
    public-url-base: "https://packs.example.com"     # a CDN or custom domain in front
    key-strategy: "content-addressed"                # <sha1>.zip, caches cleanly
    retention:
      keep-latest: 5
```

- **Object names.** `content-addressed` (the default) uploads each pack as `<path-prefix><sha1>.zip`,
  so every new pack has a new URL and caches behave. `stable` overwrites `<path-prefix><server-name>.zip`
  each time. When another server already owns the same `<sha1>.zip` in a shared bucket, this server
  uploads under a name of its own beside it.
- **The URL.** `<public-url-base>/<key>` when `public-url-base` is set, otherwise
  `<endpoint>/<bucket>/<key>`, which works for public buckets on R2 and Backblaze.
- **Private buckets.** With `acl: "private"`, players are given a signed URL that lasts
  `presign-duration-hours`. PackMerger signs it again once half that time has passed, without
  uploading again, so it never expires while it is being offered.
- **Retention.** After each upload, this server's own uploads beyond the newest `keep-latest` are
  deleted. Only objects this server uploaded are ever deleted (they are recorded in
  `cache/s3-uploads.json`), never the one players are being offered, so several servers can share a
  bucket and prefix.
- **The library.** The S3 client is downloaded from Maven Central the first time S3 is used, into
  `plugins/PackMerger/libraries/`, and checked against its SHA-256. It runs in PackMerger's own
  isolated class loader, so it does not clash with other plugins that bundle OkHttp or Jackson.

## Polymath

[Polymath](https://github.com/oraxen/polymath) is a small Python web server for hosting resource
packs. Run your own instance (the public `atlas.oraxen.com` instance has been shut down) and point
PackMerger at it:

```yaml title="config.yml"
upload:
  provider: "polymath"
  polymath:
    server: "https://polymath.example.com"
    secret: "${POLYMATH_SECRET}"
    id: "survival"          # empty uses the server name
```

Each upload with the same `id` replaces the previous pack for that id. An authentication failure
(HTTP 401 or 403) means the secret does not match the one on the Polymath server.

## Fallback providers

`upload.fallback` lists providers to publish through, in order, when the main provider cannot be
used:

- its upload failed (S3 and Polymath uploads are tried three times first, 2 and then 4 seconds
  apart);
- for self-host, the reachability check failed, or the automatic host is not reachable from the
  internet.

```yaml title="config.yml"
upload:
  provider: "self-host"
  fallback: ["s3"]          # R2 when the server's own port can't be reached
```

Only providers that are configured are tried. If none works, a self-host URL that failed its check
is still used, rather than sending no pack. The route in use and the reason for any fallback are
shown in `/pm status` (`Hosting route`), logged, and sent to online admins. With
[Discord notifications](/packmerger/integrations#discord-notifications) on, a fallback, and the
recovery from it, are posted too.

## Hosting it yourself elsewhere

`merge.output-copy-to` copies every merged zip into other folders, for example a web server's
document root or another plugin's folder. The copy is written to a temporary file and moved into
place, so nothing ever reads a half-written zip. PackMerger's own hosting and sending carry on as
configured.

With `upload.auto-upload: false`, PackMerger only writes the merged zip to `output/`: it does not
upload, serve or send it.
