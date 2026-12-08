// Synced from Evergreen (apps/docs/src/components/ui/alert.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Alert: an inline message about the state of what is on this page ("This license is suspended",
 * "2 fields need attention"). It is the box Callout and Banner are built from.
 *
 * - Variants are status only: info, success, warning, danger, plus neutral. Each uses its status
 *   tint as the fill, its edge as the 1px border and its status color for the icon. Text stays
 *   text-primary and text-secondary, so contrast holds in every theme.
 * - 12px by 14px padding, control radius, 12px between the 16px icon and the text, type base.
 * - Danger alerts get role="alert" (announced at once); the rest are plain content unless you pass
 *   a role.
 */
import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const alertVariants = cva(
  'relative grid w-full min-w-0 grid-cols-[0_minmax(0,1fr)] items-start gap-y-0.5 rounded-control border px-3.5 py-3 text-base text-fg-primary has-[>svg]:grid-cols-[var(--eg-icon-md)_minmax(0,1fr)] has-[>svg]:gap-x-3 [&>svg]:mt-0.5 [&>svg]:size-icon-md',
  {
    variants: {
      variant: {
        info: 'border-status-info-edge bg-status-info-tint [&>svg]:text-status-info',
        success: 'border-status-success-edge bg-status-success-tint [&>svg]:text-status-success',
        warning: 'border-status-warning-edge bg-status-warning-tint [&>svg]:text-status-warning',
        danger: 'border-status-danger-edge bg-status-danger-tint [&>svg]:text-status-danger',
        neutral: 'border-line-strong bg-surface-2 [&>svg]:text-fg-secondary',
        /** shadcn's name for danger, kept so stock code keeps working. */
        destructive: 'border-status-danger-edge bg-status-danger-tint [&>svg]:text-status-danger',
      },
    },
    defaultVariants: { variant: 'info' },
  },
)

function Alert({ className, variant, role, ...props }: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  const danger = variant === 'danger' || variant === 'destructive'
  return (
    <div
      data-slot="alert"
      data-variant={variant ?? 'info'}
      role={role ?? (danger ? 'alert' : undefined)}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="alert-title" className={cn('col-start-2 font-semibold text-fg-primary [overflow-wrap:anywhere]', className)} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn('col-start-2 grid justify-items-start gap-2 text-fg-secondary [overflow-wrap:anywhere] [&_p]:m-0', className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, alertVariants }
