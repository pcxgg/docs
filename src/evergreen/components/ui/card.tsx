// Synced from Evergreen (apps/docs/src/components/ui/card.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Card: shadcn's card, restyled as Evergreen's panel (reference `.pn.pad`). For a panel without
 * header and footer slots, use Panel from components/evergreen/panel.
 *
 * - surface-1 on the canvas, 1px border-subtle, panel radius (Kovari and Kovu 12px, Honedly 10px),
 *   elevation-panel (Kovari: shadow-1 plus the top highlight; Kovu: the highlight only; Honedly:
 *   none), 18px padding, 16px between parts.
 * - min-w-0 so a card in a grid or flex row can shrink; it never clips its content (no overflow
 *   hidden), so focus rings inside it are never cut.
 * - Box only what holds an action or one subject. Don't nest cards.
 */
import * as React from 'react'
import { cn } from '../../lib/utils'

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('flex min-w-0 flex-col gap-4 rounded-panel border border-line-subtle bg-surface-1 p-[18px] text-fg-primary shadow-elevation-panel', className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('grid min-w-0 auto-rows-min items-start gap-1 has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-action]:gap-x-3', className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('min-w-0 text-md font-semibold text-fg-primary', className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('min-w-0 text-sm text-fg-muted', className)} {...props} />
}

/** Top right of the header: one small button or a menu. Wraps under the title when there is no room. */
function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cn('col-start-2 row-span-2 row-start-1 flex flex-wrap gap-2 self-start justify-self-end', className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('min-w-0', className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex min-w-0 flex-wrap items-center gap-2', className)} {...props} />
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
