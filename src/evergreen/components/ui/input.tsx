// Synced from Evergreen (apps/docs/src/components/ui/input.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Input: a single-line text field, restyled to Evergreen (reference `.in`).
 *
 * - One box for every variant: sunken surface, 1px border-strong, control radius, 11px side padding.
 *   Heights come from the product's control tokens (sm / md / lg), never a fixed width.
 * - With `leading`, `trailing` or `kbd`, the box is a wrapper (data-slot="input-group") and the
 *   real <input> sits inside it borderless; `className` and `data-force-state` always go to the box,
 *   every other prop (id, aria-*, value, placeholder ...) to the <input>.
 * - Focus: border turns focus-ring and a 2px outline at 35% sits 1px outside (the reference's field
 *   focus). An outline, not a box-shadow, so an overflow: hidden parent with the 4px gutter never cuts it.
 * - Hover: the border turns border-hover (one step stronger), except while focused, invalid or disabled.
 * - Error: aria-invalid="true" turns the border, and the focus outline, status-danger.
 * - 16px text below 640px so iOS Safari does not zoom the page when the field is focused.
 * - At least 44px tall on a coarse pointer (touch screens); desktop heights are unchanged.
 */
import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

/**
 * The field box, shared by Input, the input group, Textarea and anything else that looks like a
 * field (a select trigger can reuse it). `--fx` is the edge color while focused: focus-ring, or
 * status-danger when the field (or anything inside it) is invalid.
 */
export const fieldBox = cn(
  'min-w-0 w-full rounded-control border border-line-strong bg-surface-sunken text-fg-primary',
  '[--fx:var(--eg-focus-ring)] aria-[invalid=true]:[--fx:var(--eg-status-danger)] has-[[aria-invalid=true]]:[--fx:var(--eg-status-danger)]',
  'aria-[invalid=true]:border-status-danger has-[[aria-invalid=true]]:border-status-danger',
  // Hover: the edge one step stronger, `--fh` (border-hover; field-like triggers set text-muted).
  // Never on an invalid, focused, open or disabled box, whose edge already says something.
  '[--fh:var(--eg-border-hover)] state-hover:not-aria-[invalid=true]:not-has-[[aria-invalid=true]]:not-focus-within:not-has-[:disabled]:not-aria-expanded:border-(--fh)',
  'transition-[border-color,outline-color] duration-(--eg-duration-fast) ease-standard motion-reduce:transition-none',
  'focus-within:border-(--fx) focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-solid focus-within:outline-[color-mix(in_oklab,var(--fx)_35%,transparent)]',
  'state-focus:border-(--fx) state-focus:outline-2 state-focus:outline-offset-1 state-focus:outline-solid state-focus:outline-[color-mix(in_oklab,var(--fx)_35%,transparent)]',
  'state-disabled:opacity-(--eg-opacity-disabled) has-[:disabled]:opacity-(--eg-opacity-disabled)',
)

export const inputVariants = cva(
  // max-sm:text-md keeps 16px text on phones (no zoom on focus in iOS Safari). On a coarse pointer
  // the box is at least 44px tall (--eg-size-touch); fine pointers keep the control heights.
  'placeholder:text-fg-muted max-sm:text-md pointer-coarse:min-h-touch',
  {
    variants: {
      size: {
        sm: 'h-control-sm text-sm',
        md: 'h-control-md text-base',
        lg: 'h-control-lg text-base',
      },
      mono: {
        true: 'font-mono sm:text-mono [font-feature-settings:"zero"_1]',
        false: '',
      },
    },
    defaultVariants: { size: 'md', mono: false },
  },
)

export interface InputProps extends Omit<React.ComponentProps<'input'>, 'size'>, VariantProps<typeof inputVariants> {
  /** An icon (or anything short) before the text. Decorative: give the field its name with a label. */
  leading?: React.ReactNode
  /** An icon, unit or button after the text. */
  trailing?: React.ReactNode
  /** A keyboard hint ("/", "⌘K"). Hidden while the field has focus or a value. */
  kbd?: string
  /** Classes for the inner <input> when the box is a group. */
  inputClassName?: string
  'data-force-state'?: string
}

function Input({ className, inputClassName, type, size, mono, leading, trailing, kbd, 'data-force-state': force, ...props }: InputProps) {
  const grouped = leading != null || trailing != null || kbd != null

  if (!grouped) {
    return (
      <input
        type={type}
        data-slot="input"
        data-force-state={force}
        className={cn(fieldBox, inputVariants({ size, mono }), 'px-[11px] outline-none', className)}
        {...props}
      />
    )
  }

  return (
    <div
      data-slot="input-group"
      data-focus-host=""
      data-force-state={force}
      // Clicking the icon or the hint puts the caret in the field, as clicking the box would.
      onPointerDown={(e) => {
        if (e.target instanceof Element && !e.target.closest('input, button, a')) {
          e.preventDefault()
          // Found in the group, not through a ref: a Field (Radix Slot) passes its own ref in
          // props, which must reach the input untouched.
          e.currentTarget.querySelector<HTMLInputElement>('input[data-slot=input]')?.focus()
        }
      }}
      className={cn(
        fieldBox,
        inputVariants({ size, mono }),
        'group/input flex cursor-text items-center gap-2 px-[11px]',
        '[&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-icon-sm',
        className,
      )}
    >
      {leading != null ? (
        <span data-slot="input-leading" className="flex shrink-0 items-center text-fg-muted">
          {leading}
        </span>
      ) : null}
      <input
        type={type}
        data-slot="input"
        // A space keeps :placeholder-shown working, which hides the kbd hint once there is a value.
        placeholder={props.placeholder ?? (kbd != null ? ' ' : undefined)}
        className={cn(
          'peer h-full w-full min-w-0 flex-1 bg-transparent p-0 text-inherit outline-none placeholder:text-fg-muted focus-visible:outline-none',
          '[&::-webkit-search-cancel-button]:appearance-none',
          inputClassName,
        )}
        {...props}
      />
      {kbd != null ? (
        <kbd
          aria-hidden
          data-slot="input-kbd"
          className="ml-auto shrink-0 rounded-xs border border-line-strong px-[5px] py-px font-mono text-[10.5px] leading-[14px] font-medium text-fg-muted group-focus-within/input:hidden peer-[:not(:placeholder-shown)]:hidden"
        >
          {kbd}
        </kbd>
      ) : null}
      {trailing != null ? (
        <span data-slot="input-trailing" className="ml-auto flex shrink-0 items-center gap-1 text-fg-muted">
          {trailing}
        </span>
      ) : null}
    </div>
  )
}

export { Input }
