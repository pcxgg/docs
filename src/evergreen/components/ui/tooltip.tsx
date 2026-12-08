// Synced from Evergreen (apps/docs/src/components/ui/tooltip.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Tooltip: names an icon-only control, or adds its keyboard shortcut. Never the only place for
 * information someone needs to finish a task: tooltips do not exist on touch screens.
 *
 * - Opens after 500ms of hover, or at once on keyboard focus. Moving between tooltips in a row
 *   skips the delay (skipDelayDuration 300ms).
 * - Inverted: text-primary as the fill, text-inverse as the text. 12px / 500, 6px by 9px padding,
 *   chip radius, max 240px wide, an 8px arrow.
 * - Portaled to --eg-z-tooltip (above dialogs and toasts), flips and shifts to stay 8px inside
 *   the viewport.
 * - Fades in over duration-fast. No movement.
 */
import * as React from 'react'
import { Tooltip as TooltipPrimitive } from 'radix-ui'
import { cn } from '../../lib/utils'

function TooltipProvider({ delayDuration = 500, skipDelayDuration = 300, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
}

function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/** The tooltip's look, shared with the docs' static specimens. */
export const tooltipBubbleClass =
  'w-fit max-w-[240px] rounded-chip bg-fg-primary px-[9px] py-1.5 text-xs leading-4 font-medium text-balance text-fg-inverse [overflow-wrap:anywhere]'

function TooltipContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          'z-(--eg-z-tooltip)',
          tooltipBubbleClass,
          'tooltip-motion',
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow width={10} height={5} className="fill-fg-primary" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/** A keyboard shortcut inside a tooltip: mono, 75% strength, 8px from the label. */
function TooltipShortcut({ className, ...props }: React.ComponentProps<'kbd'>) {
  return <kbd data-slot="tooltip-shortcut" className={cn('ml-2 font-mono text-2xs opacity-75', className)} {...props} />
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, TooltipShortcut }
