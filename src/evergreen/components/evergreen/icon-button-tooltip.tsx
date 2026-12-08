// Synced from Evergreen (apps/docs/src/components/evergreen/icon-button-tooltip.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * IconButton's tooltip (0.3.7): in a chunk of its own, loaded on the first hover or keyboard focus
 * of an icon button, so the Radix tooltip, its popper and floating-ui are not in a page's first
 * script. Not for direct use: IconButton renders it into the button, around an invisible anchor
 * that covers the button, and decides when it is open (500ms of hover, at once on keyboard focus,
 * no delay when moving between buttons within 300ms). It brings its own provider.
 */
import { createPortal } from 'react-dom'
import { Tooltip as TooltipPrimitive } from 'radix-ui'
import { TooltipContent, TooltipShortcut } from '../ui/tooltip'

export interface IconButtonTooltipProps {
  /** The button: the anchor is drawn inside it. */
  host: HTMLElement
  open: boolean
  label: string
  shortcut?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export default function IconButtonTooltip({ host, open, label, shortcut, side = 'top' }: IconButtonTooltipProps) {
  return createPortal(
    <TooltipPrimitive.Provider delayDuration={0} skipDelayDuration={0}>
      <TooltipPrimitive.Root open={open}>
        <TooltipPrimitive.Trigger asChild>
          <span aria-hidden="true" data-slot="tooltip-anchor" className="pointer-events-none absolute inset-0" />
        </TooltipPrimitive.Trigger>
        <TooltipContent side={side}>
          {label}
          {shortcut ? <TooltipShortcut>{shortcut}</TooltipShortcut> : null}
        </TooltipContent>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>,
    host,
  )
}
