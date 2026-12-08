// Synced from Evergreen (apps/docs/src/components/ui/button.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Button: shadcn's Button, restyled to Evergreen. Spec: /components/button.
 *
 * Variants: primary, secondary, ghost, danger-outline, danger, discord, link.
 * Sizes: sm, md, lg (heights come from the product theme: --eg-control-sm/md/lg, so Honedly is
 * denser), and square icon sizes icon-sm, icon, icon-lg.
 *
 * Built-in rules (the anti-clipping contract):
 * - No fixed width. A min height, horizontal padding and a min width; never wider than its
 *   container (max-w-full). Labels never wrap. A text label that does not fit truncates with an
 *   ellipsis and the full label becomes the button's title.
 * - Focus is the global outline ring (2px at a 2px offset), never a box-shadow.
 * - Pressed (:active) deepens the color and moves 1px with `translate`. Nothing changes size,
 *   border width or font weight in any state, so nothing reflows.
 * - Loading keeps the width: the spinner takes the leading icon's place (both sit in the same
 *   icon-size slot), or covers the label when there is no icon. The button stays focusable, gets
 *   aria-busy (not aria-disabled: it is not unavailable, only working) and ignores clicks. A
 *   trailing icon stays where it is.
 * - Selected (aria-pressed=true or data-state=on) and current (aria-current) are styled on
 *   secondary and ghost only. Primary, danger and Discord buttons are never toggles.
 *
 * shadcn's names still work so stock components keep compiling: default = primary,
 * outline = secondary, destructive = danger, size default = md, xs = sm.
 */
import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/utils'
import { Spinner as SpinnerBase } from '../evergreen/spinner'

// Secondary and ghost pressed is one step further from rest than hover in every product and mode:
// --eg-surface-pressed (surface-hover mixed 10% toward text-primary). Solid in Kovari and Kovu
// (dark 44,49,55 hover to about 64,68,74 pressed; light 232 to about 210); a stronger wash in
// Honedly, whose hover is translucent (4% to about 14%).
const VARIANTS = {
  primary: [
    'border-action-primary bg-action-primary text-fg-on-action',
    'state-hover:border-action-primary-hover state-hover:bg-action-primary-hover',
    'state-active:border-action-primary-pressed state-active:bg-action-primary-pressed',
  ],
  // Secondary sits on an opaque surface-1, and Honedly's surface-hover is a translucent wash, so
  // hover and pressed are layered over the fill (an inset shadow that fills the padding box) rather
  // than replacing it. Hover uses surface-hover-raised: exactly surface-hover in Kovari and Kovu;
  // in Honedly 5% stronger, because its 4% wash is invisible over a fill.
  secondary: [
    'border-line-strong bg-surface-1 text-fg-primary',
    'state-hover:shadow-[inset_0_0_0_100vmax_var(--eg-surface-hover-raised)]',
    'state-active:shadow-[inset_0_0_0_100vmax_var(--eg-surface-pressed)]',
  ],
  // Ghost has no fill of its own: hover and pressed are the fill, over whatever is behind it.
  ghost: [
    'border-transparent bg-transparent text-fg-secondary',
    'state-hover:bg-surface-hover state-hover:text-fg-primary',
    'state-active:bg-surface-pressed state-active:text-fg-primary',
  ],
  'danger-outline': [
    'border-status-danger-edge bg-transparent text-status-danger',
    'state-hover:bg-status-danger-tint',
    'state-active:border-status-danger state-active:bg-status-danger-tint',
  ],
  danger: [
    'border-action-danger bg-action-danger text-fg-on-action',
    'state-hover:border-action-danger-hover state-hover:bg-action-danger-hover',
    'state-active:border-action-danger-pressed state-active:bg-action-danger-pressed',
  ],
  discord: [
    'border-action-discord bg-action-discord text-fg-on-action',
    'state-hover:border-action-discord-hover state-hover:bg-action-discord-hover',
    'state-active:border-action-discord-pressed state-active:bg-action-discord-pressed',
  ],
  link: ['border-transparent bg-transparent text-action-text underline-offset-4', 'state-hover:underline state-active:underline'],
}

const SIZES = {
  // sm is 44px tall on a coarse pointer: in a row with the gap token the neighbors' hit areas
  // overlap, so the drawn height is the touch minimum. Fine pointers keep control-sm.
  sm: 'min-h-control-sm pointer-coarse:min-h-touch min-w-[min(56px,100%)] px-[11px] text-sm [&_svg]:size-icon-sm',
  md: 'min-h-control-md min-w-[min(64px,100%)] px-3.5 text-base [&_svg]:size-icon-md',
  lg: 'min-h-control-lg min-w-[min(80px,100%)] px-[18px] text-base [&_svg]:size-icon-md',
  // icon-sm is 44px square on a coarse pointer, as sm is 44px tall (0.3.5): two of them side by
  // side with the gap token would otherwise share hit area.
  'icon-sm': 'size-control-sm min-w-control-sm pointer-coarse:size-touch pointer-coarse:min-w-touch p-0 [&_svg]:size-icon-sm',
  icon: 'size-control-md min-w-control-md p-0 [&_svg]:size-icon-md',
  'icon-lg': 'size-control-lg min-w-control-lg p-0 [&_svg]:size-icon-lg',
}

const buttonVariants = cva(
  [
    // Layout: content width, never a fixed width, never wider than the container.
    'relative inline-flex max-w-full shrink-0 items-center justify-center gap-2 align-middle',
    'rounded-control border font-sans font-medium leading-none whitespace-nowrap select-none',
    'cursor-pointer state-disabled:cursor-default',
    // Icons: content icons size themselves to the button; they never shrink.
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    // Motion: color changes in duration-fast; the 1px press uses translate. Nothing else moves.
    'transition-[background-color,border-color,color,box-shadow,translate] duration-(--eg-duration-fast) ease-standard',
    'state-active:translate-y-px motion-reduce:state-active:translate-y-0',
    // Disabled: half opacity, no pointer. Loading keeps full opacity and only blocks the click.
    'state-disabled:opacity-(--eg-opacity-disabled)',
    'disabled:pointer-events-none',
    'state-loading:cursor-progress',
    // Touch: on coarse pointers an invisible hit area grows the target to at least 44px without
    // changing the drawn size, so sm and md buttons stay dense and still meet the touch minimum.
    'pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:-translate-1/2 pointer-coarse:after:content-[""]',
    'pointer-coarse:after:h-[max(100%,var(--eg-size-touch))] pointer-coarse:after:w-[max(100%,var(--eg-size-touch))]',
  ],
  {
    variants: {
      variant: {
        ...VARIANTS,
        // shadcn names, kept so stock components compile. Prefer the Evergreen names.
        default: VARIANTS.primary,
        outline: VARIANTS.secondary,
        destructive: VARIANTS.danger,
      },
      size: { ...SIZES, default: SIZES.md, xs: SIZES.sm },
    },
    compoundVariants: [
      // Selected (a toggle that is on) and current (where you are) on the quiet variants only.
      {
        variant: ['secondary', 'outline', 'ghost'],
        className: [
          // Selected: the green tint with action-text (4.67:1 in light, 8.46:1 in dark). The fill
          // never deepens, because action-text on any darker light-mode tint drops under 4.5:1.
          // Hover: the edge turns action-text. Pressed: the tint deepens and the label turns
          // text-primary, so it keeps contrast.
          'aria-pressed:border-action-selected-edge aria-pressed:bg-action-selected aria-pressed:text-action-text',
          'data-[state=on]:border-action-selected-edge data-[state=on]:bg-action-selected data-[state=on]:text-action-text',
          'aria-pressed:state-hover:border-action-text aria-pressed:state-hover:bg-action-selected aria-pressed:state-hover:text-action-text',
          'data-[state=on]:state-hover:border-action-text data-[state=on]:state-hover:bg-action-selected data-[state=on]:state-hover:text-action-text',
          'aria-pressed:state-active:border-action-text aria-pressed:state-active:bg-[color-mix(in_oklab,var(--eg-action-selected)_70%,var(--eg-action-selected-edge))] aria-pressed:state-active:text-fg-primary',
          'data-[state=on]:state-active:border-action-text data-[state=on]:state-active:bg-[color-mix(in_oklab,var(--eg-action-selected)_70%,var(--eg-action-selected-edge))] data-[state=on]:state-active:text-fg-primary',
          // Selected and current replace the fill, so the hover and pressed layers are dropped.
          'aria-pressed:state-hover:shadow-none aria-pressed:state-active:shadow-none data-[state=on]:state-hover:shadow-none data-[state=on]:state-active:shadow-none',
          // Current: where you are. surface-3 with text-primary and a leading icon in action-text
          // (the reference's .nv.on), plus an edge (.pager2 .on), because surface-3 alone is one RGB
          // level off the light canvas. Hover adds nothing; pressed deepens surface-3.
          'state-current:bg-surface-3 state-current:text-fg-primary state-current:[&_svg]:text-action-text',
          'state-current:state-hover:bg-surface-3 state-current:state-hover:text-fg-primary state-current:state-hover:shadow-none',
          'state-current:state-active:bg-[color-mix(in_oklab,var(--eg-surface-3)_90%,var(--eg-text-primary))] state-current:state-active:text-fg-primary state-current:state-active:shadow-none',
        ],
      },
      // Current edge: ghost gains border-strong (the 1px border already exists, so nothing moves).
      // Secondary already has border-strong at rest, so its current edge is one step stronger.
      { variant: 'ghost', className: 'state-current:border-line-strong' },
      { variant: ['secondary', 'outline'], className: 'state-current:border-fg-muted' },
      // The link variant is text: no height, padding or minimum width. `!` because tailwind-merge
      // does not see min-h-control-* and min-h-0 as one group, so the size class would win. It sits
      // on the text baseline so it can live inside a sentence without stretching the line. It keeps
      // the coarse-pointer ::after, so a text link button still has a 44px hit area on touch.
      { variant: 'link', className: 'min-h-0! min-w-0! rounded-xs border-0 px-0! py-0! align-baseline' },
    ],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>

const VARIANT_ALIAS: Partial<Record<ButtonVariant, ButtonVariant>> = { default: 'primary', outline: 'secondary', destructive: 'danger' }
const SIZE_ALIAS: Partial<Record<ButtonSize, ButtonSize>> = { default: 'md', xs: 'sm' }

/** buttonVariants with shadcn's names resolved, for links and triggers styled as buttons. */
function buttonClasses({ variant = 'primary', size = 'md', className }: { variant?: ButtonVariant | null; size?: ButtonSize | null; className?: string } = {}) {
  const v = variant ?? 'primary'
  const s = size ?? 'md'
  return cn(buttonVariants({ variant: VARIANT_ALIAS[v] ?? v, size: SIZE_ALIAS[s] ?? s }), className)
}

/** The loading spinner inside a button: the Evergreen Spinner, hidden from assistive technology (the button's aria-busy says it). */
function Spinner({ className }: { className?: string }) {
  return <SpinnerBase decorative className={className} />
}

/** Text of a label made only of strings and numbers, for the title when it truncates. */
function textOf(node: React.ReactNode): string | undefined {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) {
    const parts = node.map(textOf)
    return parts.every((p) => p !== undefined) ? parts.join('') : undefined
  }
  return undefined
}

/** Watches a label and reports whether it is cut by an ellipsis. */
export function useTruncated<T extends HTMLElement>(text?: string) {
  const ref = React.useRef<T>(null)
  const [truncated, setTruncated] = React.useState(false)
  // Checked again when the text changes and once the fonts are in: a label that already overflows
  // at first layout in a box that never resizes would otherwise keep no title.
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let alive = true
    const check = () => alive && setTruncated(el.scrollWidth > el.clientWidth + 0.5)
    check()
    void document.fonts?.ready.then(check)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [text])
  return [ref, truncated] as const
}

export interface ButtonProps extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Render the child element (a link) with the button's styles. Icon, loading and label truncation are then the child's business. */
  asChild?: boolean
  /** Leading icon. While loading, the spinner takes its place. */
  icon?: React.ReactNode
  /** Trailing icon (a chevron for a menu, an arrow-out for an external link). It stays in place while loading; with no leading icon it is hidden under the spinner with the label. */
  iconEnd?: React.ReactNode
  /** Working: spinner, aria-busy, clicks ignored, width unchanged, focus kept. */
  loading?: boolean
}

function Button({ className, variant, size, asChild = false, icon, iconEnd, loading = false, children, title, onClick, disabled, type, ...props }: ButtonProps) {
  const labelText = textOf(children)
  const [labelRef, truncated] = useTruncated<HTMLSpanElement>(labelText)
  const v = variant ?? 'primary'
  const s = size ?? 'md'
  const resolvedVariant = VARIANT_ALIAS[v] ?? v
  const resolvedSize = SIZE_ALIAS[s] ?? s
  const classes = cn(buttonVariants({ variant: resolvedVariant, size: resolvedSize }), className)
  const data = { 'data-slot': 'button', 'data-variant': resolvedVariant, 'data-size': resolvedSize }

  if (asChild) {
    return (
      <Slot.Root {...data} className={classes} title={title} {...(props as React.ComponentProps<typeof Slot.Root>)}>
        {children}
      </Slot.Root>
    )
  }

  const isIconOnly = resolvedSize === 'icon' || resolvedSize === 'icon-sm' || resolvedSize === 'icon-lg'
  // Plain text gets its own span so it can truncate; anything else is rendered as given.
  const label =
    labelText !== undefined && !isIconOnly ? (
      <span ref={labelRef} data-slot="label" className="min-w-0 truncate leading-(--eg-type-base-line)">
        {children}
      </span>
    ) : (
      children
    )
  const spinnerOverLabel = loading && !icon
  const body = spinnerOverLabel ? (
    // No icon to swap: the content stays in place (so the width holds) at opacity 0, which keeps
    // it in the accessibility tree as the button's name whatever the children are, and the
    // spinner sits over it in the same grid cell.
    <span className="inline-grid max-w-full min-w-0 place-items-center">
      <span className="col-start-1 row-start-1 inline-flex max-w-full min-w-0 items-center gap-2 opacity-0">
        {label}
        {iconEnd}
      </span>
      <span className="col-start-1 row-start-1 inline-flex">
        <Spinner />
      </span>
    </span>
  ) : (
    <>
      {icon ? (
        <span data-slot="icon" className="inline-flex shrink-0 items-center justify-center">
          {loading ? <Spinner /> : icon}
        </span>
      ) : null}
      {label}
      {iconEnd}
    </>
  )

  return (
    <button
      {...data}
      type={type ?? 'button'}
      className={classes}
      disabled={disabled}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      title={title ?? (truncated ? labelText : undefined)}
      onClick={(e) => {
        if (loading) {
          e.preventDefault()
          return
        }
        onClick?.(e)
      }}
      {...props}
    >
      {body}
    </button>
  )
}

export { Button, buttonVariants, buttonClasses, Spinner }
export type { ButtonVariant, ButtonSize }
