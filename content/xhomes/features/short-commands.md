---
title: Short commands
description: The /home, /sethome, /delhome and /homes commands, how to rename them, and how xHomes avoids taking another plugin's command.
order: 20
---

Players know homes by `/home`, `/sethome`, `/delhome` and `/homes`. xHomes offers those as short
commands next to its own `/xhomes` (`/xh`):

| Short command | Runs | Key in config.yml |
|---------------|------|-------------------|
| `/home [name]` | `/xh home [name]` | `short-commands.home` |
| `/sethome [name]` | `/xh set [name]` | `short-commands.set` |
| `/delhome <name>` | `/xh delete <name>` | `short-commands.delete` |
| `/homes` | `/xh list` | `short-commands.list` |

A short command is the same command under another name: the same permission, the same messages
and the same tab completion. A player who lacks the permission is not offered it.

## Rename, add aliases or switch off

Each short command has three settings:

```yaml title="config.yml"
short-commands:
  home:
    enabled: true        # false: do not register it; /xh home still works
    name: "home"         # the command, without the slash
    aliases: ["h"]       # more names for it
```

Run `/xh reload` to apply changes. The old names disappear and the new ones work at once, with no
restart; players' clients receive the new command list so tab completion follows.

Names and aliases are 1 to 32 letters, digits, `-` or `_`, in lower case. Each name may be used
once across the four short commands.

## When another plugin has the name

Many plugins (Essentials among them) have their own `/home`. xHomes never takes a command name that
already belongs to someone else. It registers its short commands one tick after the server has
started, when every other plugin has registered its commands, and checks each name and alias
first. A name that is taken is skipped and reported in the console once:

```text
[xHomes] config.yml: short-commands.home: /home is already a command of Essentials, so it is not registered; give it another name in config.yml
[xHomes] config.yml: short-commands.home.aliases: /h is already a command of SomePlugin, so that alias is not registered
```

The other plugin keeps its command. Your choices:

- Leave it. Players use `/xh home` for xHomes.
- Give xHomes's short command another name, for example `name: "xhome"`, and run `/xh reload`.
- Switch the other plugin's command off, if it has a setting for that, and restart.

The same check covers the server's own commands ("already a command of the server") and xHomes's
own `/xhomes` and `/xh`.

:::note
On Spigot, xHomes reaches the server's command list through its internals. On the rare server
where that fails, the console says `This server's command map cannot be reached ..., so the short
commands are not registered; the /<command> <subcommand> forms work as usual.` Players use `/xh`
then.
:::

## Messages that name a command

When a player with no homes types `/home`, xHomes tells them how to set one, naming the command
they can use: `/sethome` (or whatever you renamed it to) after a short command, `/xh set` after an
`/xh` command or when the set short command is off. The message is `home-none` in
[messages.yml](/xhomes/messages#homes).
