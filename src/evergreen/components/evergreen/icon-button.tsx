// Synced from Evergreen (apps/docs/src/components/evergreen/icon-button.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * IconButton: a square button that holds one icon. Spec: /components/icon-button.
 *
 * - Square at the control height (sm 32, md 36, lg 44; Honedly 28, 32, 44). Never smaller than
 *   the icon plus 8px on each side.
 * - `label` is required: it is the accessible name (aria-label) and, by default, the tooltip shown
 *   after 500ms of hover or at once on keyboard focus. Pass tooltip={false} only where the label
 *   is already visible next to the button.
 * - Secondary or ghost. A filled icon-only button would compete with the one primary action.
 * - Touch: only lg (44px) meets the 44px target by itself. md plus the 8px gap spans 44px in
 *   Kovari and Kovu (36 + 8); sm (32 + 8 = 40) and Honedly's sm and md (36, 40) do not, so on
 *   touch screens use lg, or a row that is itself 44px tall (a table row, a list item).
 * - With the tooltip (the default) the button's data-slot is "tooltip-trigger". data-variant and
 *   data-size survive: key selectors on those, never on [data-slot=button].
 * - The tooltip's script (Radix tooltip, popper, floating-ui) loads on the first hover or keyboard
 *   focus of any icon button (0.3.7), not with the page; the button itself is drawn at once and
 *   stays the same element. Its own provider sets the delays (500ms, at once on keyboard focus,
 *   none when moving between buttons within 300ms); no TooltipProvider is needed around it.
 */
import * as React from 'react'
import { Button } from '../ui/button'
import type { ButtonProps } from '../ui/button'

const IconButtonTooltip = React.lazy(() => import('./icon-button-tooltip'))

/** When a tooltip of any icon button last closed: moving to the next within 300ms skips the delay. */
let lastClosed = 0
const OPEN_DELAY = 500
const SKIP_DELAY = 300

export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'variant' | 'icon' | 'iconEnd' | 'children' | 'aria-label'> {
  /** The accessible name, and the tooltip text. Required. */
  label: string
  /** The icon. Decorative: the label names the button. */
  children: React.ReactNode
  variant?: 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  /** Show the label as a tooltip (default true). */
  tooltip?: boolean
  /** A keyboard shortcut shown in the tooltip, e.g. "C". */
  shortcut?: string
  /** Tooltip side. Default top; it flips when there is no room. */
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Text for a polite live region inside the button (a result such as "Copied"). */
  liveText?: string
}

/** Hands the button to the caller's ref of either kind. */
function assignRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as React.RefObject<T>).current = value
}

const SIZE = { sm: 'icon-sm', md: 'icon', lg: 'icon-lg' } as const

export function IconButton({ label, children, variant = 'ghost', size = 'md', tooltip = true, shortcut, side = 'top', loading, liveText, ...props }: IconButtonProps) {
  const [host, setHost] = React.useState<HTMLButtonElement | null>(null)
  // null until the first hover or focus: only then does the tooltip's script load.
  const [open, setOpen] = React.useState<boolean | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const show = (now: boolean) => {
    clearTimeout(timer.current)
    if (now || Date.now() - lastClosed < SKIP_DELAY) setOpen(true)
    else {
      setOpen((o) => o ?? false)
      timer.current = setTimeout(() => setOpen(true), OPEN_DELAY)
    }
  }
  const hide = () => {
    clearTimeout(timer.current)
    setOpen((o) => {
      if (o) lastClosed = Date.now()
      return o === null ? null : false
    })
  }
  const { onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, onKeyDown, ref, ...rest } = props
  const tipProps = tooltip
    ? {
        'data-slot': 'tooltip-trigger',
        'data-state': open ? 'delayed-open' : 'closed',
        onPointerEnter: (e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerEnter?.(e)
          if (e.pointerType === 'mouse') show(false)
        },
        onPointerLeave: (e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerLeave?.(e)
          hide()
        },
        onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerDown?.(e)
          hide()
        },
        onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
          onFocus?.(e)
          // Keyboard focus only (a click focuses too, and closes it).
          let keyboard = false
          try {
            keyboard = e.currentTarget.matches(':focus-visible')
          } catch {
            keyboard = false
          }
          if (keyboard) show(true)
        },
        onBlur: (e: React.FocusEvent<HTMLButtonElement>) => {
          onBlur?.(e)
          hide()
        },
        onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(e)
          if (e.key === 'Escape' && open) hide()
        },
      }
    : { onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, onKeyDown }
  const setRef = (el: HTMLButtonElement | null) => {
    setHost(el)
    assignRef(ref, el)
  }
  return (
    <>
      <Button variant={variant} size={SIZE[size]} aria-label={label} loading={loading} icon={children} {...rest} {...tipProps} ref={setRef}>
        {liveText !== undefined ? (
          // Inside the button (which is position: relative) so the visually hidden text can never
          // stick out of a scrolling parent.
          <span className="sr-only" aria-live="polite">
            {liveText}
          </span>
        ) : null}
      </Button>
      {/* Drawn into the button (a portal), so the anchor covers it exactly. */}
      {tooltip && host && open !== null ? (
        <React.Suspense fallback={null}>
          <IconButtonTooltip host={host} open={open} label={label} shortcut={shortcut} side={side} />
        </React.Suspense>
      ) : null}
    </>
  )
}
