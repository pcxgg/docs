// Synced from Evergreen (apps/docs/src/components/ui/sheet.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Sheet: a panel that slides in from an edge for a task that keeps the page in view (filters, a
 * record's details, an edit form). Side on desktop, bottom on phones: a "right" or "left" sheet
 * becomes a bottom sheet under 640px unless `responsive={false}`. `side="bottom"` is capped at 560px
 * and centered from 640px up, like the drawer.
 *
 * - Widths: "sm" 400px, "md" 560px, never wider than the screen minus 48px.
 * - Bottom sheets are rounded on top (--eg-radius-dialog), at most the viewport minus 24px tall.
 * - Header and footer stay; SheetBody scrolls with a 4px focus gutter.
 * - Elevation 4, scrim --eg-surface-scrim, layer --eg-z-modal. Focus is trapped and returns to the
 *   trigger. Escape and the scrim close it.
 * - Motion: slides 24px from its edge with ease-enter at base (200ms) and fades; leaves with a fast
 *   fade. Nothing travels the full width of the screen.
 */
import * as React from 'react'
import { XIcon } from 'lucide-react'
import { Dialog as SheetPrimitive } from 'radix-ui'
import { cn } from '../../lib/utils'
import { dialogCloseClass, dialogParts, isInsideToast, modalMotionClass, scrimClass } from './dialog'
import { useOverlayFocusFallback } from '../evergreen/use-return-focus'
import { useLabels } from '../evergreen/labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "ui/sheet"). */
export const sheetLabels = {
  close: "Close",
}
export type SheetLabels = typeof sheetLabels

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal(props: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return <SheetPrimitive.Overlay data-slot="sheet-overlay" className={cn(scrimClass, className)} {...props} />
}

const BOTTOM =
  'inset-x-0 bottom-0 max-h-[calc(100dvh-24px)] rounded-t-dialog border-t data-[state=open]:slide-in-from-bottom-6'
/** From 640px a bottom sheet is capped at 560px and centered, like the drawer: stacked buttons never span a desktop screen. */
const BOTTOM_CAP = 'sm:mx-auto sm:max-w-[560px] sm:border-x'
const SIDE = {
  right: 'sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:max-h-none sm:w-[calc(100%-48px)] sm:rounded-none sm:border-t-0 sm:border-l sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:slide-in-from-right-6',
  left: 'sm:inset-y-0 sm:left-0 sm:right-auto sm:h-full sm:max-h-none sm:w-[calc(100%-48px)] sm:rounded-none sm:border-t-0 sm:border-r sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:slide-in-from-left-6',
} as const
const SIDE_FIXED = {
  right: 'inset-y-0 right-0 h-full w-[calc(100%-48px)] border-l data-[state=open]:slide-in-from-right-6',
  left: 'inset-y-0 left-0 h-full w-[calc(100%-48px)] border-r data-[state=open]:slide-in-from-left-6',
} as const
const WIDTH = { sm: 'sm:max-w-[400px]', md: 'sm:max-w-[560px]' } as const
const WIDTH_FIXED = { sm: 'max-w-[400px]', md: 'max-w-[560px]' } as const

function SheetContent({
  className,
  children,
  side = 'right',
  size = 'sm',
  responsive = true,
  showCloseButton = true,
  onPointerDownOutside,
  onInteractOutside,
  onCloseAutoFocus,
  returnFocusTo,
  container,
  ref,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: 'right' | 'left' | 'bottom'
  /** Side sheets: "sm" 400px, "md" 560px. */
  size?: 'sm' | 'md'
  /** Side sheets become bottom sheets under 640px. Default true. */
  responsive?: boolean
  showCloseButton?: boolean
  /** Where focus goes on close when the trigger is not the place; see DialogContent. */
  returnFocusTo?: () => HTMLElement | null | undefined
  /**
   * Portal the sheet into this element instead of <body> (a docs specimen frame, a phone preview).
   * The element must contain fixed children (transform or contain: paint) and clip, so the scrim
   * and the sheet stay inside it.
   */
  container?: HTMLElement | null
}) {
  const words = useLabels("ui/sheet", sheetLabels)
  const focus = useOverlayFocusFallback({ ref, returnFocusTo, onCloseAutoFocus })
  const position = side === 'bottom' ? BOTTOM : responsive ? cn(BOTTOM, SIDE[side]) : SIDE_FIXED[side]
  return (
    <SheetPortal container={container}>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={focus.ref}
        onCloseAutoFocus={focus.onCloseAutoFocus}
        data-slot="sheet-content"
        data-side={side}
        data-close={showCloseButton || undefined}
        className={cn(
          'group/sheet @container/dialog fixed z-(--eg-z-modal) flex w-full flex-col border-line-strong bg-surface-2 text-fg-primary shadow-elevation-4 outline-none',
          modalMotionClass,
          position,
          side === 'bottom' ? BOTTOM_CAP : responsive ? WIDTH[size] : WIDTH_FIXED[size],
          className,
        )}
        onPointerDownOutside={(e) => {
          if (isInsideToast(e.target)) e.preventDefault()
          onPointerDownOutside?.(e)
        }}
        onInteractOutside={(e) => {
          if (isInsideToast(e.target)) e.preventDefault()
          onInteractOutside?.(e)
        }}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <SheetPrimitive.Close
            aria-label={words.close}
            className={cn(dialogCloseClass, 'absolute top-3 right-3')}
          >
            <XIcon className="size-icon-md" aria-hidden />
          </SheetPrimitive.Close>
        ) : null}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn('grid shrink-0 gap-2 border-b border-line-subtle px-5 pt-5 pb-4 group-data-[close=true]/sheet:pr-14', className)}
      {...props}
    />
  )
}

/** The scrolling part. 4px focus gutter inside the 20px side padding. */
function SheetBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-body"
      className={cn('grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain px-5 py-4 text-base text-fg-secondary', className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(dialogParts.footer, 'border-t border-line-subtle pt-4', className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(dialogParts.title, className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn(dialogParts.description, className)}
      {...props}
    />
  )
}

export { Sheet, SheetBody, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }
