// Synced from Evergreen (apps/docs/src/components/evergreen/use-return-focus.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Focus return for overlays opened from state (no DialogTrigger, AlertDialogTrigger or
 * PopoverTrigger). Radix returns focus to its own trigger on close; without one, focus falls to
 * <body> and a keyboard user starts again from the top of the page. This hook remembers what had
 * focus when `open` turned true and puts it back on close.
 *
 *   const returnFocus = useReturnFocus(open)
 *   <DialogContent onCloseAutoFocus={returnFocus}>
 *
 *   // Or choose where focus goes on this close (a neighbor after a removal):
 *   const returnFocus = useReturnFocus(open, () => nextRowInput.current)
 *
 * Order: the `target` callback (when it returns a connected element), then the element that had
 * focus on open (when it is still in the page), then `fallback` (an element, or the main landmark).
 * Not for overlays with their own Trigger: Radix already does this for them.
 */
import * as React from 'react'

type Target = () => HTMLElement | null | undefined

/* ---------- Focus history ----------
   Every overlay primitive (Dialog, AlertDialog, Sheet, Drawer, Popover, CommandDialog) installs one
   capture listener that remembers the last elements that took focus. When an overlay closes and
   the element it would return to has unmounted, focus goes to the most recent one still in the
   page, never to <body>. */
const history: HTMLElement[] = []
let historyInstalled = false


function installFocusHistory() {
  if (historyInstalled || typeof document === 'undefined') return
  historyInstalled = true
  document.addEventListener(
    'focusin',
    (e) => {
      const t = e.target
      if (!(t instanceof HTMLElement) || t === document.body) return
      const i = history.indexOf(t)
      if (i >= 0) history.splice(i, 1)
      history.push(t)
      if (history.length > 32) history.shift()
    },
    true,
  )
}

// Installed when this module loads in a browser, so the history covers focus before any overlay opened.
if (typeof document !== 'undefined') installFocusHistory()

/** Rendered and not display: none or visibility: hidden (where the browser can tell). */
function visible(el: HTMLElement) {
  return typeof el.checkVisibility === 'function' ? el.checkVisibility({ visibilityProperty: true }) : true
}

/** The most recently focused element that is still in the page, outside `exclude`. */
export function lastFocused(exclude?: Element | null): HTMLElement | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const el = history[i]
    if (focusable(el) && !(exclude && exclude.contains(el)) && visible(el)) return el
  }
  return null
}

/* ---------- Announcements ----------
   One polite live line per page for the result of an action whose control went away (a removed
   chip, a form replaced by its result). Screen readers read it once; it is visually hidden. */
let liveLine: HTMLElement | null = null

/** Say `message` politely (an empty string clears the line). */
export function announce(message: string) {
  if (typeof document === 'undefined') return
  if (!liveLine || !liveLine.isConnected) {
    liveLine = document.createElement('div')
    liveLine.setAttribute('aria-live', 'polite')
    liveLine.setAttribute('aria-atomic', 'true')
    liveLine.setAttribute('data-slot', 'live-line')
    liveLine.className = 'sr-only'
    document.body.appendChild(liveLine)
  }
  const line = liveLine
  // Clear first so the same message twice is read twice.
  line.textContent = ''
  window.setTimeout(() => {
    line.textContent = message
  }, 50)
}

/**
 * After a control removes itself: focus `target` (a neighbor, the list's add button), else the
 * most recent focused element still in the page, else the main landmark; and announce `message`.
 */
export function focusAfterChange(target?: Target, message?: string) {
  requestAnimationFrame(() => {
    const chosen = target?.()
    focusOrMain(chosen)
    if (message) announce(message)
  })
}

function assignRef<T>(ref: React.Ref<T> | undefined, el: T | null) {
  if (typeof ref === 'function') ref(el)
  else if (ref) (ref as React.RefObject<T | null>).current = el
}

/**
 * The fallback every overlay primitive in components/ui uses. Pass the returned `ref` and
 * `onCloseAutoFocus` to the Radix Content. On close:
 * - `returnFocusTo()`, when given and connected, wins;
 * - otherwise Radix does what it does (focus its trigger);
 * - and if focus then sits on <body> (no trigger, or the trigger unmounted), it goes to the element
 *   that had focus on open, else the most recent focused element still in the page, else main.
 */
export function useOverlayFocusFallback<T extends HTMLElement>({
  ref,
  returnFocusTo,
  onCloseAutoFocus,
}: {
  ref?: React.Ref<T>
  returnFocusTo?: Target
  onCloseAutoFocus?: (event: Event) => void
}) {
  const content = React.useRef<T | null>(null)
  const opener = React.useRef<HTMLElement | null>(null)
  const latest = React.useRef({ returnFocusTo, onCloseAutoFocus })
  React.useEffect(() => {
    latest.current = { returnFocusTo, onCloseAutoFocus }
  })
  React.useEffect(installFocusHistory, [])
  const composed = React.useCallback((el: T | null) => {
    assignRef(ref, el)
    if (el && el !== content.current) {
      // Runs at commit, before Radix's FocusScope moves focus inside.
      const active = document.activeElement
      opener.current = active instanceof HTMLElement && active !== document.body && !el.contains(active) ? active : null
    }
    if (el) content.current = el
  }, [ref])
  const handleClose = React.useCallback((event: Event) => {
    latest.current.onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    const chosen = latest.current.returnFocusTo?.()
    if (focusable(chosen) && visible(chosen)) {
      event.preventDefault()
      if (tryFocus(chosen, { preventScroll: true })) return
    }
    const panel = content.current
    const doc = panel?.ownerDocument ?? document
    const win = doc.defaultView
    if (!win) return
    win.setTimeout(() => {
      // The page (or a test's document) may be gone by now.
      if (typeof document === 'undefined' || !doc.defaultView) return
      const active = doc.activeElement
      if (active && active !== doc.body && active.isConnected) return
      const back = focusable(opener.current) && !(panel && panel.isConnected && panel.contains(opener.current)) ? opener.current : lastFocused(panel)
      focusOrMain(back, doc, panel)
    }, 0)
  }, [])
  return { ref: composed, onCloseAutoFocus: handleClose }
}

function focusable(el: HTMLElement | null | undefined): el is HTMLElement {
  return !!el && el.isConnected && !el.closest('[inert]') && !(el as HTMLButtonElement).disabled
}

/**
 * Focus `el` and report whether focus really moved there. A connected element can still refuse
 * focus: display: none, the `hidden` attribute, a parent with visibility: hidden (a collapsed
 * panel, a `hidden md:flex` control at phone width). Then the caller tries the next candidate.
 */
function tryFocus(el: HTMLElement | null | undefined, options?: FocusOptions): boolean {
  if (!focusable(el) || !visible(el)) return false
  el.focus(options)
  return el.ownerDocument.activeElement === el
}

/**
 * Focus `el`; if it cannot take focus, the most recent focused element still in the page (outside
 * `exclude`, the closing overlay); else the page's main landmark (made focusable for this one call).
 */
export function focusOrMain(
  el: HTMLElement | null | undefined,
  doc: Document | undefined = typeof document === 'undefined' ? undefined : document,
  exclude?: Element | null,
) {
  if (tryFocus(el)) return
  // Walk back through the focus history, skipping anything that refuses focus.
  for (let i = history.length - 1; i >= 0; i--) {
    const recent = history[i]
    if (!recent || recent === el || (exclude && exclude.contains(recent))) continue
    if (tryFocus(recent)) return
  }
  if (!doc) return
  const main = doc.querySelector<HTMLElement>('main, [role="main"]')
  if (!main) return
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
  main.focus({ preventScroll: true })
}

export function useReturnFocus(open: boolean, target?: Target, fallback?: Target) {
  const opener = React.useRef<HTMLElement | null>(null)
  const targetRef = React.useRef(target)
  const fallbackRef = React.useRef(fallback)
  React.useEffect(() => {
    targetRef.current = target
    fallbackRef.current = fallback
  })
  // A layout effect runs before Radix's FocusScope moves focus into the overlay (a passive effect).
  React.useLayoutEffect(() => {
    if (!open) return
    const active = document.activeElement
    opener.current = active instanceof HTMLElement && active !== document.body ? active : null
  }, [open])
  return React.useCallback((event: Event) => {
    event.preventDefault()
    const chosen = targetRef.current?.()
    if (tryFocus(chosen)) return
    if (tryFocus(opener.current)) return
    const overlay = event.target instanceof Element ? event.target : null
    focusOrMain(fallbackRef.current?.(), undefined, overlay)
  }, [])
}

/**
 * After a submit with errors, move focus to the first invalid field (in page order) instead of
 * leaving it on the submit button. A field that is not itself focusable (a radio group's root) passes
 * focus to its checked radio, or its first enabled one; a field box wrapping its own invalid input
 * passes focus to that input. Pass the form's own error ids for errors
 * that sit on a group with no aria-invalid control (a list-level "add at least two"): `extra` is
 * tried when nothing is marked invalid.
 *
 *   form.handleSubmit(onValid, () => focusFirstInvalid(formRef.current))
 */
export function focusFirstInvalid(root: HTMLElement | null, extra?: () => HTMLElement | null | undefined) {
  if (!root) return
  // Wait a frame so react-hook-form has rendered aria-invalid on the fields.
  requestAnimationFrame(() => {
    const invalid = root.querySelector<HTMLElement>('[aria-invalid="true"]')
    let target: HTMLElement | null | undefined = invalid
    if (invalid && !invalid.matches('input, select, textarea, button')) {
      target =
        invalid.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]:not([disabled])') ??
        // A field box that wraps its own invalid input (a recipient picker: chips, then the input).
        invalid.querySelector<HTMLElement>('input[aria-invalid="true"]:not([disabled]), textarea[aria-invalid="true"]:not([disabled])') ??
        invalid.querySelector<HTMLElement>('[role="radio"]:not([disabled]), input:not([disabled]), button:not([disabled]), textarea:not([disabled])')
    }
    if (!target) target = extra?.()
    if (target && target.isConnected) target.focus()
  })
}
