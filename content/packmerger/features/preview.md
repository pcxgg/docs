---
title: Preview
description: Try a candidate pack on one player before publishing it to everyone.
order: 60
---

`/pm preview <player>` lets you check a change in game before anyone else sees it. PackMerger merges
a candidate pack from the current packs and config, validates it, uploads it next to the published
pack and sends it to that one player. The published pack, `/pm inspect` and every other player are
untouched until you confirm.

## Step by step

1. Prepare the change in `packs/`. The candidate is built from the packs as they are on disk and
   the config PackMerger has loaded. Hot reload publishes pack changes on its own after a few
   seconds, and `/pm reload` publishes too, so turn `merge.hot-reload.enabled` off while you prepare
   a change you want to preview first.
2. Run `/pm preview <player>`, usually yourself. The selector or name must match exactly one online
   player.

   ```text
   /pm preview Steve
   ```

   You see `Building a preview pack for Steve...`, then a line with the candidate's SHA-1, its
   validation result and the published pack's SHA-1. If the candidate is identical to the published
   pack, or failed validation, you are told.
3. The player gets the candidate under PackMerger's pack id, so it replaces their current pack. Their
   client's answers (accepted, downloaded, loaded, failed) are reported to you as
   `Preview: Steve reported ...`, instead of triggering retries or kicks.
4. Look around. Then either:

   | Command | Effect |
   |---|---|
   | `/pm preview confirm` | Publishes the candidate exactly as a merge would: it becomes the merged pack, is uploaded and sent according to `on-new-pack` |
   | `/pm preview cancel` | Drops the candidate and sends the player the published pack again |

`/pm preview` on its own shows what is pending: the player, the candidate's SHA-1, when it was
built, and its errors and warnings.

## When confirm is refused

`/pm preview confirm` answers `Not published: <reason>.` when:

- another pack was published after the preview was built (a merge ran meanwhile), so the candidate
  is out of date; build a new preview;
- the candidate failed validation and `validation.rollback-on-errors` is on.

## Things to know

- A new preview replaces the pending one.
- A preview does not survive a restart: leftover candidates in `output/preview/` are deleted on
  startup.
- The candidate is uploaded the way a per-client-version variant is, next to the published pack, so
  it never replaces the URL other players use.
- When the player leaves before the preview is ready, it is built but not sent, and you are told.
- If nothing has been published yet, `cancel` removes the preview pack from the player instead.
