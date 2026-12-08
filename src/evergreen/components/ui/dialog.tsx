// Synced from Evergreen (apps/docs/src/components/ui/dialog.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Dialog, restyled to Evergreen.
 *
 * - Sizes: "sm" 400px (confirm, destructive confirm) and "md" 560px (forms). Never a fixed height:
 *   the dialog grows with its content up to the viewport minus 32px, then DialogBody scrolls inside
 *   while the header and footer stay put.
 * - Centered without transforms (fixed, inset 0, margin auto, fit-content height), so the enter and
 *   exit animations are free to use transform.
 * - Under 640px it becomes a sheet: "sm" sits on the bottom edge, full width, rounded on top only;
 *   "md" takes the whole screen.
 * - Scrim: --eg-surface-scrim at --eg-z-overlay; the dialog sits at --eg-z-modal. Menus and selects
 *   opened inside it portal to --eg-z-popover, toasts stay above at --eg-z-toast.
 * - Focus is trapped by Radix and returns to the trigger on close. Escape and a click on the scrim
 *   close it. A pointer-down inside a toast does not count as "outside" (the Toaster opts back into
 *   pointer events, which Radix turns off on body while a modal is open).
 * - Touch: footer buttons are at least 44px tall on coarse pointers; Close has a 44px hit area.
 */
import * as React from 'react'
import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive, Slot } from 'radix-ui'
import { cn } from '../../lib/utils'
import { focusWasIn, useFirstPaint } from '../evergreen/first-paint'
import { Button } from './button'
import { useOverlayFocusFallback } from '../evergreen/use-return-focus'
import { useLabels } from '../evergreen/labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "ui/dialog"). */
export const dialogLabels = {
  close: "Close",
}
export type DialogLabels = typeof dialogLabels

/** Shared overlay look for every modal surface (dialog, alert dialog, sheet, drawer). */
export const scrimClass =
  'scrim-motion fixed inset-0 z-(--eg-z-overlay) bg-surface-scrim'

/** The panel itself, without position or motion: used by the docs to show a dialog in place. */
export const dialogPanelClass =
  '@container/dialog flex flex-col border border-line-strong bg-surface-2 text-fg-primary shadow-elevation-3 rounded-dialog'

/**
 * The parts' classes, shared by Dialog, AlertDialog, Sheet and the docs' in-place specimens.
 * The footer reads the panel's width (container query), not the screen's: under 384px its buttons
 * stack full width with the primary on top; from 384px they sit in a row, primary on the right.
 */
export const dialogParts = {
  header: 'grid shrink-0 gap-2 px-5 pt-5',
  title: 'm-0 text-md font-semibold text-fg-primary [overflow-wrap:anywhere]',
  description: 'm-0 text-[13.5px] leading-5 text-fg-secondary [overflow-wrap:anywhere]',
  body: 'mt-4 grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain border-y border-transparent px-5 py-1 text-base text-fg-secondary data-[overflow=true]:border-line-subtle data-[overflow=true]:py-4',
  footer:
    'mt-auto flex shrink-0 flex-col-reverse gap-2 px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] *:w-full pointer-coarse:*:min-h-touch @sm/dialog:flex-row @sm/dialog:flex-wrap @sm/dialog:justify-end @sm/dialog:*:w-auto',
} as const

/**
 * A 44px hit area around a smaller control on touch screens, drawn by a transparent ::after so the
 * control keeps its visual size. The control must be positioned (relative or absolute).
 */
export const touchHitClass =
  "pointer-coarse:after:absolute pointer-coarse:after:inset-[calc((100%-var(--spacing-touch))/2)] pointer-coarse:after:content-['']"

/**
 * Pressed fill for quiet controls: surface-3 in dark; in light surface-3 sits one step off the
 * canvas (lighter than hover), so pressed keeps the hover fill there and the 1px press shift.
 */
export const quietPressedClass = 'state-active:bg-surface-hover dark:state-active:bg-surface-3'

/** The icon-only Close in the top right corner: square at the small control height, 44px hit area on touch. */
export const dialogCloseClass = `press inline-flex size-control-sm shrink-0 cursor-pointer state-disabled:cursor-default items-center justify-center rounded-control text-fg-secondary state-hover:bg-surface-hover state-hover:text-fg-primary ${quietPressedClass} ${touchHitClass}`

/** Toasts render outside the dialog; touching one must not close it. */
export function isInsideToast(target: EventTarget | null) {
  return target instanceof Element && target.closest('[data-sonner-toaster]') !== null
}

/** While a Dialog with `firstPaint` draws its no-script form: the native popover's id. */
const DialogFirstPaint = React.createContext<string | null>(null)
const DialogUid = React.createContext<string | null>(null)

/**
 * Dialog. `firstPaint` (0.3.6, opt in, for a dialog opened by its own DialogTrigger): until the
 * script runs the panel is in the server HTML as a native popover (centered, over a scrim, closed
 * by Escape, a press outside or a Close), opened by the trigger's `popovertarget`, so a dialog of
 * text (license terms, an embed snippet) reads at first paint and with no script. After hydration
 * it is Radix's dialog, open if the person had opened it.
 */
function Dialog({ firstPaint: firstPaintWanted = false, open: openProp, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof DialogPrimitive.Root> & { firstPaint?: boolean }) {
  const [inner, setInner] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : inner
  const setOpen = (next: boolean) => {
    if (!controlled) setInner(next)
    onOpenChange?.(next)
  }
  const id = `eg-dialog-${React.useId().replace(/[^\w-]/g, '')}`
  const [focusTrigger, setFocusTrigger] = React.useState(false)
  const fp = useFirstPaint(() => {
    if (!firstPaintWanted) return
    let shown = false
    try {
      shown = !!document.getElementById(id)?.matches(':popover-open')
    } catch {
      shown = false
    }
    if (shown && !open) setOpen(true)
    else if (focusWasIn(document.querySelector(`[popovertarget="${id}"]`))) setFocusTrigger(true)
  })
  React.useLayoutEffect(() => {
    if (fp || !focusTrigger) return
    document.querySelector<HTMLElement>(`[data-dialog-uid="${id}"]`)?.focus()
    setFocusTrigger(false)
  }, [fp, focusTrigger, id])
  return (
    <DialogUid.Provider value={id}>
      <DialogFirstPaint.Provider value={fp && firstPaintWanted ? id : null}>
        {fp && firstPaintWanted ? props.children : <DialogPrimitive.Root data-slot="dialog" open={open} onOpenChange={setOpen} {...props} />}
      </DialogFirstPaint.Provider>
    </DialogUid.Provider>
  )
}

function DialogTrigger({ asChild, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  const fp = React.useContext(DialogFirstPaint)
  const uid = React.useContext(DialogUid)
  if (fp) {
    const Comp = asChild ? Slot.Root : 'button'
    return (
      <Comp data-slot="dialog-trigger" {...(asChild ? {} : { type: 'button' as const })} popoverTarget={fp} aria-haspopup="dialog" className={props.className} aria-label={props['aria-label']} title={props.title}>
        {children}
      </Comp>
    )
  }
  return (
    <DialogPrimitive.Trigger data-slot="dialog-trigger" data-dialog-uid={uid ?? undefined} asChild={asChild} {...props}>
      {children}
    </DialogPrimitive.Trigger>
  )
}

function DialogPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ asChild, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  const fp = React.useContext(DialogFirstPaint)
  if (fp) {
    const Comp = asChild ? Slot.Root : 'button'
    return (
      <Comp data-slot="dialog-close" {...(asChild ? {} : { type: 'button' as const })} popoverTarget={fp} popoverTargetAction="hide" className={props.className} aria-label={props['aria-label']}>
        {children}
      </Comp>
    )
  }
  return (
    <DialogPrimitive.Close data-slot="dialog-close" asChild={asChild} {...props}>
      {children}
    </DialogPrimitive.Close>
  )
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn(scrimClass, className)} {...props} />
}

/** Position, size and motion per size. Phone behavior first, then from sm (640px) up. */
const SIZE = {
  sm: 'inset-x-0 bottom-0 max-h-[calc(100dvh-24px)] rounded-b-none data-[state=open]:slide-in-from-bottom-6 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-32px)] sm:w-[calc(100%-32px)] sm:max-w-[400px] sm:rounded-b-dialog sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:zoom-in-[0.96]',
  md: 'inset-0 rounded-none border-0 data-[state=open]:slide-in-from-bottom-6 sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-32px)] sm:w-[calc(100%-32px)] sm:max-w-[560px] sm:rounded-dialog sm:border sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:zoom-in-[0.96]',
} as const

export type DialogSize = keyof typeof SIZE

/** Shared motion for modal panels: arrive with ease-enter at base, leave with a fast fade (tw-animate, so sheets can add their slide). */
export const modalMotionClass =
  'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-(--eg-duration-base) data-[state=open]:ease-enter data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-(--eg-duration-fast) data-[state=closed]:ease-exit'

function DialogContent({
  className,
  children,
  size = 'sm',
  showCloseButton = false,
  onPointerDownOutside,
  onInteractOutside,
  onCloseAutoFocus,
  returnFocusTo,
  ref,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** "sm" 400px for confirmations, "md" 560px for forms. */
  size?: DialogSize
  /** An icon-only Close in the top right. Forms use it; confirmations rely on Cancel. */
  showCloseButton?: boolean
  /**
   * Where focus goes on close, when the trigger is not the place (an overlay opened from state, or
   * from a control that unmounted). Without it, focus goes to the trigger; if there is none it goes
   * to what had focus on open, then the last focused element still in the page; never <body>.
   */
  returnFocusTo?: () => HTMLElement | null | undefined
}) {
  const words = useLabels("ui/dialog", dialogLabels)
  const focus = useOverlayFocusFallback({ ref, returnFocusTo, onCloseAutoFocus })
  const fp = React.useContext(DialogFirstPaint)
  if (fp) {
    // Before the script: a native popover in the top layer, centered by the browser, over a scrim.
    return (
      <div
        popover="auto"
        id={fp}
        role="dialog"
        aria-modal="true"
        data-slot="dialog-content"
        data-size={size}
        data-first-paint=""
        data-close={showCloseButton || undefined}
        className={cn(
          '[&:not(:popover-open)]:hidden! group/dialog m-auto h-fit max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] p-0 outline-none backdrop:bg-surface-scrim',
          size === 'sm' ? 'max-w-[400px]' : 'max-w-[560px]',
          dialogPanelClass,
          '[&:popover-open]:flex',
          className,
        )}
      >
        {children}
        {showCloseButton ? (
          <button type="button" data-slot="dialog-close" aria-label={words.close} popoverTarget={fp} popoverTargetAction="hide" className={cn(dialogCloseClass, 'absolute top-3 right-3')}>
            <XIcon className="size-icon-md" aria-hidden />
          </button>
        ) : null}
      </div>
    )
  }
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={focus.ref}
        onCloseAutoFocus={focus.onCloseAutoFocus}
        data-slot="dialog-content"
        data-size={size}
        data-close={showCloseButton || undefined}
        className={cn(
          'group/dialog fixed z-(--eg-z-modal) w-full outline-none',
          dialogPanelClass,
          'dialog-motion',
          SIZE[size],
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
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label={words.close}
            // A mouse press keeps focus where it is: moving it here would blur the field, and a field
            // that validates on blur can grow the sheet and move Close from under the pointer before
            // the click lands. Keyboard and touch are unchanged.
            onMouseDown={(e) => e.preventDefault()}
            className={cn(dialogCloseClass, 'absolute top-3 right-3')}
          >
            <XIcon className="size-icon-md" aria-hidden />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(dialogParts.header, 'group-data-[close=true]/dialog:pr-14', className)}
      {...props}
    />
  )
}

/**
 * The part that scrolls when the dialog is taller than the screen. It keeps 4px of inner gutter
 * (the focus ring never gets cut) and draws hairlines above and below only while it overflows.
 */
function DialogBody({ className, 'aria-label': ariaLabel = 'Dialog content', ...props }: React.ComponentProps<'div'>) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      data-slot="dialog-body"
      data-overflow={overflows || undefined}
      tabIndex={overflows ? 0 : undefined}
      // A scrolling body takes focus so the keyboard can scroll it; name it so it is not an
      // unnamed focusable div. Pass aria-label to override the default.
      role={overflows ? 'region' : undefined}
      aria-label={overflows ? ariaLabel : undefined}
      className={cn(dialogParts.body, className)}
      {...props}
    />
  )
}

/**
 * Actions. Primary last: on the right in a row, on top when stacked. The row wraps rather than
 * clips; under 384px of panel width every button is full width.
 */
function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<'div'> & { showCloseButton?: boolean }) {
  const words = useLabels("ui/dialog", dialogLabels)
  return (
    <div
      data-slot="dialog-footer"
      className={cn(dialogParts.footer, className)}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DialogClose asChild>
          <Button variant="outline">{words.close}</Button>
        </DialogClose>
      ) : null}
    </div>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  if (React.useContext(DialogFirstPaint)) return <h2 data-slot="dialog-title" className={cn(dialogParts.title, className)}>{props.children}</h2>
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(dialogParts.title, className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  if (React.useContext(DialogFirstPaint)) return <p data-slot="dialog-description" className={cn(dialogParts.description, className)}>{props.children}</p>
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(dialogParts.description, className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
