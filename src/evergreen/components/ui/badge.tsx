// Synced from Evergreen (apps/docs/src/components/ui/badge.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Badge: shadcn's badge, restyled as Evergreen's pill (reference `.pl`). Status tones carry
 * status only; `commerce` is Kovari's Iris (sale, promoted, featured) and neutral in Kovu and
 * Honedly; `neutral` is for roles and labels. Static: a badge is never a button.
 *
 * - 21px tall (Honedly 18px), 8px horizontal padding, type 2xs (11px) 500, pill radius (Kovari 5px,
 *   Kovu and Honedly fully round), 1px border in the tone's edge color on its tint.
 * - Never a fixed width. The label does not wrap; it truncates with an ellipsis only when the badge
 *   is given room to shrink (max-w-full plus the inner truncate), and `title` then carries the label.
 * - `dot` draws a 6px dot in the text color before the label (live status: Active, Checked in).
 */
import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  [
    // 21px; 18px in Honedly (--eg-badge-height from the product theme).
    'inline-flex h-badge max-w-full min-w-0 shrink-0 items-center gap-[5px] rounded-pill border px-2 align-middle text-2xs leading-none font-medium whitespace-nowrap',
    '[&>svg]:pointer-events-none [&>svg]:size-[11px] [&>svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        neutral: 'border-line-strong bg-surface-3 text-fg-secondary',
        success: 'border-status-success-edge bg-status-success-tint text-status-success',
        warning: 'border-status-warning-edge bg-status-warning-tint text-status-warning',
        danger: 'border-status-danger-edge bg-status-danger-tint text-status-danger',
        info: 'border-status-info-edge bg-status-info-tint text-status-info',
        commerce: 'border-commerce-edge bg-commerce-tint text-commerce-text',
        // shadcn names, kept so stock code keeps working.
        default: 'border-line-strong bg-surface-3 text-fg-secondary',
        secondary: 'border-line-strong bg-surface-3 text-fg-secondary',
        destructive: 'border-status-danger-edge bg-status-danger-tint text-status-danger',
        outline: 'border-line-strong bg-transparent text-fg-secondary',
      },
      dot: {
        true: 'before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-[""]',
        false: '',
      },
    },
    defaultVariants: { variant: 'neutral', dot: false },
  },
)

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>

function Badge({
  className,
  variant = 'neutral',
  dot = false,
  asChild = false,
  children,
  title,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'
  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      title={title ?? (typeof children === 'string' ? children : undefined)}
      className={cn(badgeVariants({ variant, dot }), className)}
      {...props}
    >
      {asChild ? children : typeof children === 'string' ? <span className="min-w-0 truncate">{children}</span> : children}
    </Comp>
  )
}

export { Badge, badgeVariants }
