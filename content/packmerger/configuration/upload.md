---
title: Upload settings
description: The upload section of config.yml - the provider, fallbacks, the built-in web server, S3 and Polymath.
order: 30
---

The `upload` section decides where the merged pack is hosted. Which provider to choose, and how
each one behaves, is described in [Hosting](/packmerger/features/hosting).

## Provider

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `upload.auto-upload` | true/false | `true` | | Uploads and publishes after every merge. With `false` the merged pack is only written to `output/`; it is not uploaded, served or sent. |
| `upload.provider` | text | `"self-host"` | `self-host`, `s3`, `polymath` | Where the pack is hosted. An unknown value logs a warning and uses `self-host`; an S3 provider that cannot start falls back to `self-host` with an error. |
| `upload.fallback` | list of text | `[]` | `self-host`, `s3`, `polymath` | Providers to publish through, in order, when `upload.provider` cannot be used: its upload failed, or (self-host) its reachability check failed or its automatic host is not reachable from the internet. Only providers that are configured are tried. If none works, a self-host URL that failed its check is still used rather than sending no pack. |

Polymath and S3 uploads are tried three times (2 seconds, then 4 seconds apart) before the next
provider is used.

## self-host

The built-in web server. It serves the pack at `/pack` on every network interface.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `upload.self-host.port` | number | `-1` | `-1`, or `1` to `65535` | The TCP port. `-1` is the Minecraft port + 1 (25566 for 25565). An invalid port falls back to the Minecraft port + 1 with a warning. PackMerger also warns when it is the Minecraft port, `rcon.port` (with RCON on) or `query.port` (with query on). |
| `upload.self-host.public-url` | text | `""` | a complete URL | The URL players download from, used exactly as written. Only a URL with no path (`http://play.example.com:25566`) gets `/pack` added. Set it behind a reverse proxy, a CDN or NAT. |
| `upload.self-host.public-host` | text | `""` | a host name or IP, no scheme or port | The host for the automatic URL `http://<host>:<port>/pack`, when `public-url` is empty |
| `upload.self-host.detect-public-ip` | true/false | `false` | | Asks the services below for this server's public IP, once per start or reload, only when `public-url` and `public-host` are both empty. Those services learn your server's IP address. |
| `upload.self-host.public-ip-services` | list of text | `["https://checkip.amazonaws.com", "https://api.ipify.org"]` | | The services asked, in order. Each must answer with the IP as plain text. |
| `upload.self-host.verify` | true/false | `true` | | After every upload, downloads the first KiB of the pack from `127.0.0.1:<port>` and from the advertised URL and compares them byte for byte. A failure is logged, shown to admins and in `/pm status`, and switches to `upload.fallback`. If you set `public-url` yourself, a failing advertised-URL check only warns. |
| `upload.self-host.rate-limit` | number | `50` | `0` or more | The most downloads served at once. Further downloads wait up to 30 seconds for a free slot, then get `429 Too Many Requests`. `0` is unlimited (not recommended for large servers). |

When `public-url` is empty, the host in the URL is the first one that is reachable from the
internet out of: `public-host`, the looked-up public IP (with `detect-public-ip`), `server-ip` from
`server.properties`, and the bind address (advertised as `localhost`). Loopback, private
(`10.x`, `172.16-31.x`, `192.168.x`), link-local, CGNAT (`100.64-127.x`), `0.0.0.0` and IPv6
unique-local addresses are not reachable from the internet. If nothing better is found, PackMerger
still uses the best one (players on your LAN can download) but warns on every merge, tells admins
when they join, and shows what to set in `/pm status`.

```yaml title="config.yml"
upload:
  provider: "self-host"
  self-host:
    port: -1
    public-url: ""
    public-host: "play.example.com"
    detect-public-ip: false
    public-ip-services:
      - "https://checkip.amazonaws.com"
      - "https://api.ipify.org"
    verify: true
    rate-limit: 50
```

## s3

Any S3-compatible object store: AWS S3, Cloudflare R2 or Backblaze B2. Used when `provider` is
`s3`, or when `s3` is in `fallback`.

| Key | Type | Default | Allowed | What it does |
|---|---|---|---|---|
| `upload.s3.endpoint` | text | `""` | | The S3 API endpoint. AWS: `https://s3.us-east-1.amazonaws.com`; R2: `https://<account-id>.r2.cloudflarestorage.com`; Backblaze: `https://s3.us-west-004.backblazeb2.com`. Required. |
| `upload.s3.region` | text | `"us-east-1"` | | The signing region. R2 accepts `auto`; AWS wants the region's name; Backblaze uses the region in your endpoint. |
| `upload.s3.bucket` | text | `""` | | The bucket. It must exist and be writable with the keys below. Required. |
| `upload.s3.access-key` | text | `"${S3_ACCESS_KEY}"` | | The access key ID. `${NAME}` reads an environment variable. Required. |
| `upload.s3.secret-key` | text | `"${S3_SECRET_KEY}"` | | The secret key. `${NAME}` reads an environment variable. Required. |
| `upload.s3.path-prefix` | text | `""` | no leading slash | Put in front of every object key: `packs/` gives `packs/<sha1>.zip` |
| `upload.s3.public-url-base` | text | `""` | | The base URL of a CDN in front of the bucket; the pack URL is `<public-url-base>/<key>`. Empty gives `<endpoint>/<bucket>/<key>`, which works for public buckets on R2 and Backblaze. |
| `upload.s3.acl` | text | `"public-read"` | `public-read`, `private` | `public-read`: anyone with the URL can download. `private`: players are given a short-lived signed URL instead. |
| `upload.s3.cache-control` | text | `"public, max-age=3600"` | | The `Cache-Control` header stored with each upload. A long lifetime is fine with `content-addressed` keys, because each new pack gets a new URL. |
| `upload.s3.key-strategy` | text | `"content-addressed"` | `content-addressed`, `stable` | `content-addressed`: `<prefix><sha1>.zip`, a new object per pack, so clients and CDNs cache correctly. `stable`: `<prefix><server-name>.zip`, overwritten by each merge; simpler, but the URL never changes. |
| `upload.s3.presign-duration-hours` | number | `24` | up to `168` | With `acl: private`, how long a signed URL lasts. 168 hours (seven days) is the S3 limit; a larger value is lowered to 168 with a warning. PackMerger signs the URL again once half of this has passed, without uploading again. Ignored with `public-read`. |
| `upload.s3.retention.keep-latest` | number | `5` | `0` or more | After each upload, deletes this server's own uploads beyond the latest N. `0` keeps everything. |

Retention only ever deletes objects this server uploaded (recorded in
`plugins/PackMerger/cache/s3-uploads.json`), never the object behind the pack players are offered,
and never anything another server or person put in the bucket. Several servers can share one
bucket and prefix.

```yaml title="config.yml"
upload:
  provider: "s3"
  s3:
    endpoint: "https://<account-id>.r2.cloudflarestorage.com"
    region: "auto"
    bucket: "my-packs"
    access-key: "${S3_ACCESS_KEY}"
    secret-key: "${S3_SECRET_KEY}"
    path-prefix: ""
    public-url-base: "https://packs.example.com"
    acl: "public-read"
    cache-control: "public, max-age=3600"
    key-strategy: "content-addressed"
    presign-duration-hours: 24
    retention:
      keep-latest: 5
```

:::note
The S3 provider needs the MinIO client library, about 13 MB. PackMerger downloads it from Maven
Central into `plugins/PackMerger/libraries/` the first time S3 is used, in the background, and
checks every file against its SHA-256. A server that does not use S3 never downloads it. If the
download fails, only S3 uploads fail (with the reason), and the next upload tries again.
:::

## polymath

[Polymath](https://github.com/oraxen/polymath) is a small Python web server for hosting resource
packs. You run your own instance; the public Oraxen instance (`atlas.oraxen.com`) has been shut
down.

| Key | Type | Default | What it does |
|---|---|---|---|
| `upload.polymath.server` | text | `""` | Your Polymath server's URL, without a trailing slash, such as `http://localhost:5000`. Required. |
| `upload.polymath.secret` | text | `""` | The shared upload secret; must match the one on the Polymath server. `${NAME}` reads an environment variable. |
| `upload.polymath.id` | text | `""` | This server's pack id; each upload with the same id replaces the previous one. Empty uses the server name. |

```yaml title="config.yml"
upload:
  provider: "polymath"
  polymath:
    server: "https://polymath.example.com"
    secret: "${POLYMATH_SECRET}"
    id: "survival"
```
