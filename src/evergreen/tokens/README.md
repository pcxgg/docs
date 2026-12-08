# @evergreen/tokens

Evergreen's tokens as CSS and as a typed TS export, generated from one source.

- `src/source.ts` is the only file to edit. `pnpm --filter @evergreen/tokens build` writes every
  file under `css/` and `src/index.ts` from it. `pnpm --filter @evergreen/tokens test` fails if any
  generated file differs from what the source produces, or if the CSS and TS values disagree.
- `src/motion-utilities.css`, `src/variants.css`, `src/base.css`, `src/base-rest.css`, `src/base-utilities.css` and `src/occasion.css` are hand-written and copied
  into `css/` by the build.
- Append-only: the scaffold and the integrator add tokens; lanes file requests.

## Files

| Import | What |
| --- | --- |
| `@evergreen/tokens/index.css` | Everything below, in order. Import after `tailwindcss`. |
| `primitives.css` | Every ramp as `--eg-color-{ramp}-{step}`. Components never use these. |
| `scales.css` | Type, space, radius, border, z, breakpoints, sizes, icons, focus, opacity. |
| `roles.css` | Role tokens `--eg-{role}-{name}` for dark and light. |
| `themes/kovari.css`, `kovu.css`, `honedly.css` | The role tokens each product sets. |
| `themes/pcx.css` | The PCX brand theme (proposed): its theme tokens and its color roles, dark and light. |
| `motion.css` | Durations, easings (with the `linear()` springs), the motion patterns and recipes (`motion-rise-in` ... `motion-turn`), and the reduced-motion block, emitted for `prefers-reduced-motion` and for `data-reduce-motion`. |
| `shadcn.css` | shadcn's variables (`--background`, `--primary`, `--ring`, `--chart-1..6`, `--sidebar-*`, `--radius`) mapped onto roles. |
| `theme.css` | Tailwind 4 `@theme inline`: tokens as utilities. |
| `variants.css` | `dark:` on `data-theme`, and the `state-*` forced-state variants. |
| `base.css` | The focus ring (2px outline, 2px offset), also for forced focus. |
| `base-rest.css` | The rest of the base layer: links, native elements, pointer, print, forced colors, more contrast, reduced transparency, the navigation bar's motion. |
| `base-utilities.css` | Page widths (`page-narrow`, `page-reading`, `page-standard`, `page-wide`, `page-full`, `px-gutter`) and the gutter per screen size; safe-area, hyphens-long, media-placeholder, print and `touch-target` utilities. |
| `occasion.css` | Occasion (seasonal and sale) themes: the slots a theme may change and the presets. Hand-written. |
| `@evergreen/tokens` (TS) | `primitives`, `roles`, `themes`, `scales`, `occasion`, `widths`, `gutters`, `motionRecipes`, `resolved[product][mode][name]` (roles, theme tokens and scales), `cssVar()`, `colorVar()`, `resolve()`. |

## Naming

```
--eg-color-{ramp}-{step}   primitive      --eg-color-green-500
--eg-{role}-{name}         role token     --eg-surface-1, --eg-text-muted, --eg-action-primary
--eg-{scale}-{step}        scale step     --eg-space-4, --eg-radius-panel, --eg-duration-base
```

`--eg-base-*` roles are theme inputs (solid or translucent hairline, Iris commerce colors). Do not
use them in components; use the role a theme sets from them (`--eg-border-subtle`,
`--eg-commerce-text`).

## Mode and product

`data-theme="dark|light"` and `data-product="kovari|kovu|honedly|pcx"`, on `<html>` or on any element.
With no `data-theme` on the root, `prefers-color-scheme` decides; dark is the default. Kovari is the
default product. One shape for all three (0.3.3): a product theme sets accent roles and the chart
order and nothing else (`commerce-*`, `chart-1..6`; `THEME_OVERRIDABLE` in `src/source.ts`, enforced
by `test/drift.test.ts`). Radii, control, badge and switch sizes, panel elevation, hover, hairlines,
the rail marker and every duration are shared roles and scales.

How they compose: a custom property that refers to another is resolved where it is declared, so
every derived token (the product's role picks, the shadcn mapping) is declared again on every
element that sets `data-theme` or `data-product`. A nested scope that sets both attributes on one
element is always right. A nested `data-theme` alone, inside a product scope, picks that product up
again through `[data-product="x"] :where([data-theme]:not([data-product]))`.

## Brand themes (proposed)

PCX (`data-product="pcx"`) is a brand that uses Evergreen with its own colors; it is not one of the
three products (`Product` and `products` stay three; `Brand`, `ThemeName`, `brands` and
`themeNames` include it). Besides the theme tokens, a brand theme sets the color roles in
`BRAND_ROLES` per mode: graphite surfaces from the PCX banner (#0F1115, #1F232B, #343B47), text and
lines, and the gold accent (#F6B93B) for what you can act on, with a deeper gold primary fill so
its white label keeps 5:1. It never sets a scale. Its blocks declare every role, so derived roles
(rail, pressed, scrollbars) follow it. Dark is the default; light comes from `data-theme="light"`
on the same element, a nested element or an ancestor, or from the device when the root has no
`data-theme`. `test/pcx-theme.test.ts` measures its contrast.

## Tailwind utilities

| Tokens | Utilities |
| --- | --- |
| `--eg-surface-*` | `bg-surface-canvas`, `bg-surface-1`, `bg-surface-hover` ... |
| `--eg-text-*` | `text-fg-primary`, `text-fg-secondary`, `text-fg-muted`, `text-fg-on-action` ... |
| `--eg-border-*` | `border-line-subtle`, `border-line-strong` |
| `--eg-divider-*` | `border-divider-subtle`, `border-divider-default`, `border-divider-strong`; spacing `my-divider-gap`, `my-divider-gap-tight`, `my-divider-gap-loose` |
| `--eg-action-*`, `--eg-focus-ring` | `bg-action-primary`, `text-action-text`, `outline-focus-ring` ... |
| `--eg-status-*`, `--eg-commerce-*`, `--eg-rating`, `--eg-data-*`, `--eg-dev-*`, `--eg-role-*`, `--eg-qr-*`, `--eg-code-*`, `--eg-mark-*` | same names: `text-status-danger`, `bg-commerce-tint`, `fill-data-2` ... |
| shadcn variables | `bg-background`, `text-muted-foreground`, `bg-sidebar`, `fill-chart-1` ... |
| type | `text-2xs xs sm base read md lg xl 2xl 3xl 4xl mono` (size and line height); `font-display`, `font-sans`, `font-mono` |
| radius | `rounded-xs chip control panel dialog media pill round`; shadcn's `rounded-sm/md/lg/xl/2xl` land on chip/control/panel/panel/dialog |
| elevation | `shadow-elevation-0..4`, `shadow-elevation-panel`, `shadow-elevation-glow` |
| easing | `ease-standard`, `ease-enter`, `ease-exit`, `ease-spring`, `ease-spring-soft`, `ease-spring-bouncy`, `ease-settle` |
| sizes | `h-control-sm/md/lg`, `size-icon-xs..3xl`, `min-h-touch`, `w-rail`, `h-header`; `max-w-narrow`, `max-w-reading`, `max-w-standard`, `max-w-wide`, `max-w-prose`, `max-w-task`; `px-gutter` |
| page widths | `page-narrow` (480), `page-reading` (900), `page-standard` (90% from 1024px, up to 1600), `page-wide` (1600), `page-full`: centered, with the gutter kept on each side |
| no namespace | `z-(--eg-z-popover)`, `duration-(--eg-duration-fast)`, `opacity-(--eg-opacity-disabled)` |

## Motion classes

`page-enter` (direct children rise in once, 60ms apart), `stagger` with `--i` on each child (40ms
apart, capped at 12), `anim-pop`, `anim-fade`, `anim-fade-out`, `anim-shake` (a rejected field,
with its message), `row-new` (a row that just arrived tints once), `bar-grow`, `shimmer`
(skeletons), `pulse-dot` (live status only), `lift` (Kovari storefront tiles only, 2px), `press`
(pressed controls move 1px). Transform and opacity only. All collapse under
`prefers-reduced-motion`.

## Additions to the reference

Ramps `accent`, `code`, `discord` and `alpha` hold values the reference uses off its ramps.
`text-on-action`, `text-on-accent`, `text-inverse`, `action-primary-hover`,
`action-selected-edge`, `status-*-tint/-edge`, `commerce-edge`, `commerce-on-fill`,
`surface-rail`, `surface-scrim`, `chart-1..6` (per-product series order: Kovari's second series
stays amber), `radius-round`, `size-touch`, `focus-gutter` (4px), the `shadow-xl` and
`elevation-glow` values (the reference names them without values) are marked "Added" in
`src/source.ts`.

## A page with no build (0.3.2)

`@evergreen/tokens/products/<product>.css` (kovari, kovu, honedly) is one product's tokens as plain
custom properties: every value resolved, no Tailwind layers, no other product. Dark is the default;
light applies under `data-theme="light"`, or when the device prefers light and the root has no
`data-theme`. `productCss(product)` returns the same text in TS, for a Worker that writes it into a
`<style>` element. Generated with the rest by `pnpm --filter @evergreen/tokens build`; the drift
test checks the files and the function agree.

