// Synced from Evergreen (apps/docs/src/components/evergreen/layouts/layout-primitives.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Pieces every Evergreen layout shares: the drawer that holds a rail or a menu below its
 * breakpoint, the square icon button that opens it, and the landmark switch.
 *
 * - The drawer is a Radix Dialog (the primitive under shadcn's Sheet): it renders in a portal,
 *   traps focus, closes on Escape and on the scrim, and returns focus to the button that opened it
 *   (it remembers the focused element when it opens, since the layouts open it without a
 *   Dialog.Trigger). It slides 16px and fades (transform and opacity only), and collapses under
 *   reduced motion.
 * - Inside a frame (a docs specimen, a full-page example) wrap the layout in <LayoutPortalHost>
 *   with the frame element: the drawer then portals into that frame and covers only it, and keeps
 *   the frame's data-product theme.
 * - Layouts render real landmarks (header, nav, main, aside, footer). Inside a page that already
 *   has them (a docs specimen, a preview), wrap the layout in <LayoutEmbedded> and the layout
 *   renders plain elements with the same structure instead, so landmarks never nest.
 */
import { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { useLabels } from '../labels'
import type { LabelArg } from '../labels'
import { useFirstPaint } from '../first-paint'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "layouts/layout-primitives"). */
export const layoutPrimitivesLabels = {
  close: (p0: LabelArg) => `Close ${p0}`,
}
export type LayoutPrimitivesLabels = typeof layoutPrimitivesLabels

// The landmark switch is in landmark.tsx (0.3.7), with no Radix dialog, for parts that only need it
// (the footer, focused flows); everything stays importable from here.
export { Landmark, LayoutEmbedded, useLayoutEmbedded } from './landmark'

const PortalHostContext = createContext<{ host: HTMLElement | null; position: 'absolute' | 'fixed' }>({ host: null, position: 'fixed' })

/**
 * Gives the layouts inside it a frame to portal their drawer into, so the drawer carries the
 * frame's data-product. `position` "absolute" (the default) lays the drawer over the frame instead
 * of the viewport: for a specimen inside another page; the frame needs `position: relative`.
 * "fixed" keeps it one viewport tall and scrolling inside: for a frame that is the whole page.
 */
export function LayoutPortalHost({ host, position = 'absolute', children }: { host: HTMLElement | null; position?: 'absolute' | 'fixed'; children: ReactNode }) {
  const value = useMemo(() => ({ host, position: host ? position : ('fixed' as const) }), [host, position])
  return <PortalHostContext.Provider value={value}>{children}</PortalHostContext.Provider>
}

/**
 * A square icon button at the control height (36px Kovari and Kovu, 32px Honedly), with a 44px
 * touch target on coarse pointers. Always pass `label`: it is the accessible name and the title.
 */
export function LayoutIconButton({ label, className, children, ...props }: { label: string } & ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'press relative inline-grid size-(--eg-control-md) shrink-0 place-items-center rounded-control border border-line-subtle bg-transparent text-fg-secondary',
        'state-hover:bg-surface-hover state-hover:text-fg-primary state-active:bg-surface-3',
        // 44px touch target without changing the drawn size.
        'after:absolute after:top-1/2 after:left-1/2 after:size-[max(100%,var(--eg-size-touch))] after:-translate-1/2 after:content-[""] pointer-fine:after:hidden',
        '[&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export interface LayoutDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The drawer's accessible title, e.g. "Navigation". Rendered visually hidden. */
  title: string
  side?: 'left' | 'right'
  /** Width in px. Default 300; never wider than 86% of the viewport. */
  width?: number
  /** The close button's name (0.3.2). Default "Close" and the title in lower case ("Close navigation"). */
  closeLabel?: string
  /**
   * Opens before the script (0.3.6): the drawer is in the server HTML as a native popover with this
   * id, and the menu button that opens it carries `popoverTarget={firstPaintId}` (see
   * `drawerOpenerProps`). After hydration it is the Radix drawer, open if the person opened it.
   */
  firstPaintId?: string
  children: ReactNode
  className?: string
}

/** Props for the button that opens a LayoutDrawer with `firstPaintId`, so it opens before the script. */
export function drawerOpenerProps(firstPaintId: string): { popoverTarget: string } {
  return { popoverTarget: firstPaintId }
}

/** An id for `firstPaintId` (useId without the characters an id reference dislikes). */
export function useDrawerId(): string {
  return `eg-drawer-${useId().replace(/[^\w-]/g, '')}`
}

/** The drawer a rail or menu moves into below its breakpoint. */
export function LayoutDrawer({ open, onOpenChange, title, side = 'left', width = 300, closeLabel, firstPaintId, children, className }: LayoutDrawerProps) {
  const words = useLabels("layouts/layout-primitives", layoutPrimitivesLabels)
  const { host, position: pos } = useContext(PortalHostContext)
  const firstPaint = useFirstPaint(() => {
    if (!firstPaintId) return
    let shown = false
    try {
      shown = !!document.getElementById(firstPaintId)?.matches(':popover-open')
    } catch {
      shown = false
    }
    if (shown && !open) onOpenChange(true)
  })
  // The element that had focus when the drawer opened (the menu button). Layout effects run before
  // Radix moves focus into the drawer, so this is still the opener.
  const opener = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (open && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) opener.current = document.activeElement
  }, [open])
  if (firstPaint && firstPaintId) {
    // Before the script: a native popover drawn as the drawer (light dismiss and Escape close it).
    return (
      <div
        popover="auto"
        id={firstPaintId}
        role="dialog"
        aria-label={title}
        data-slot="layout-drawer"
        data-first-paint=""
        style={{ width: `min(${width}px, 86vw)` }}
        className={cn(
          '[&:not(:popover-open)]:hidden! fixed inset-y-0 m-0 h-dvh max-h-none flex-col overflow-y-auto border-0 bg-surface-canvas p-0 text-fg-primary shadow-elevation-3 [&:popover-open]:flex',
          side === 'left' ? 'right-auto left-0 border-r border-line-subtle' : 'right-0 left-auto border-l border-line-subtle',
          className,
        )}
      >
        <div className="flex justify-end px-3 pt-3">
          <LayoutIconButton label={closeLabel ?? words.close(title.toLowerCase())} className="border-transparent" popoverTarget={firstPaintId} popoverTargetAction="hide">
            <X aria-hidden="true" />
          </LayoutIconButton>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    )
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={host ?? undefined}>
        <Dialog.Overlay className={cn(pos, 'inset-0 z-(--eg-z-overlay) bg-surface-scrim duration-(--eg-duration-base) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0')} />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            const el = opener.current
            if (el?.isConnected) {
              e.preventDefault()
              el.focus()
            }
          }}
          style={{ width: `min(${width}px, ${pos === 'absolute' ? '86%' : '86vw'})` }}
          className={cn(
            pos,
            'inset-y-0 z-(--eg-z-modal) flex flex-col overflow-y-auto bg-surface-canvas text-fg-primary shadow-elevation-3 outline-none',
            'duration-(--eg-duration-base) ease-(--eg-ease-enter) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
            side === 'left'
              ? 'left-0 border-r border-line-subtle data-[state=closed]:slide-out-to-left-4 data-[state=open]:slide-in-from-left-4'
              : 'right-0 border-l border-line-subtle data-[state=closed]:slide-out-to-right-4 data-[state=open]:slide-in-from-right-4',
            className,
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <div className="flex justify-end px-3 pt-3">
            <Dialog.Close asChild>
              <LayoutIconButton label={closeLabel ?? words.close(title.toLowerCase())} className="border-transparent">
                <X aria-hidden="true" />
              </LayoutIconButton>
            </Dialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
