// Synced from Evergreen (apps/docs/src/components/evergreen/first-paint.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * First paint (0.3.6): parts that work before the page's script has loaded and attached.
 *
 * A server-rendered page is on screen long before React hydrates it (seconds on a slow phone,
 * forever with JavaScript off). A part that only works once its script runs is a dead control
 * for that time. So a part renders a form that works from HTML and CSS alone (`<details>` and
 * `<summary>`, radio inputs, links, a plain `<textarea>`, a GET form) on the server and during
 * hydration, and switches to its scripted form right after hydration, before the browser paints
 * again, carrying over what the person did meanwhile (an open menu, a chosen tab, typed text).
 *
 *   const firstPaint = useFirstPaint(() => {
 *     // Runs once, just before the switch: read what the person did to the HTML form.
 *     if (detailsRef.current?.open) setOpen(true)
 *   })
 *   return firstPaint ? <details>…</details> : <DropdownMenu open={open}>…</DropdownMenu>
 *
 * - On the server and in the hydration render, `useFirstPaint()` is true; in a layout effect after
 *   hydration it calls `onEnhance` and turns false, so the scripted form is what the browser
 *   paints next (no flash). A part mounted later on the client (a client navigation, a dialog,
 *   a test's `render`) starts scripted: false from its first render.
 * - The two forms draw the same box (the same classes on the trigger), so nothing shifts.
 * - Keep the children that hold state (panels, fields) at the same place in the tree in both
 *   forms, so the switch does not remount them.
 * - `FirstPaintProvider value` forces the first-paint form below it (the docs' "before the
 *   script" specimens); `false` (or no provider) is the normal behavior.
 */
import * as React from 'react'

const subscribe = () => () => {}

/** True on the server and in the hydration render; false on the client after that. */
export function useHydrating(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  )
}

const ForcedContext = React.createContext(false)

/** Forces the first-paint form of every part below it (docs specimens, tests). */
export function FirstPaintProvider({ value = true, children }: { value?: boolean; children: React.ReactNode }) {
  return <ForcedContext.Provider value={value}>{children}</ForcedContext.Provider>
}

/**
 * True while the part should draw its no-script form (see the file's comment). `onEnhance` runs
 * once, in a layout effect, right before the part switches to its scripted form.
 */
export function useFirstPaint(onEnhance?: () => void): boolean {
  const forced = React.useContext(ForcedContext)
  const hydrating = useHydrating()
  const [firstPaint, setFirstPaint] = React.useState(hydrating)
  const enhance = React.useEffectEvent(() => onEnhance?.())
  React.useLayoutEffect(() => {
    if (!firstPaint || forced) return
    enhance()
    // The switch happens before the next paint: a layout effect's update renders synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the one switch after hydration
    setFirstPaint(false)
  }, [firstPaint, forced])
  return forced || firstPaint
}

/**
 * Hands focus over at the switch: call `take()` in `onEnhance` (it notes whether focus was inside
 * `root`), then `give(el)` once the scripted form is in place.
 */
export function focusWasIn(root: Element | null | undefined): boolean {
  if (!root || typeof document === 'undefined') return false
  const active = document.activeElement
  return !!active && active !== document.body && root.contains(active)
}

/**
 * The classes of a first-paint `<summary>` drawn as a button: no marker, a pointer, and the
 * focus ring of the global outline (summary already gets it). Add the trigger's own classes.
 */
export const summaryReset = 'cursor-pointer list-none [&::-webkit-details-marker]:hidden'

/**
 * A first-paint dropdown: `<details>` whose `<summary>` is drawn exactly as the live trigger and
 * whose panel opens below it, at the trigger's `align` edge. It works with no script; the live
 * part replaces it after hydration (opening its own menu when this one was open).
 */
export function FirstPaintMenu({
  summary,
  summaryClassName,
  summaryProps,
  children,
  align = 'end',
  className,
  panelClassName,
  detailsRef,
  label,
  ...props
}: Omit<React.ComponentProps<'details'>, 'children' | 'ref'> & {
  /** What the trigger shows (the same nodes as the live trigger). */
  summary: React.ReactNode
  /** The live trigger's classes, so the box is the same. */
  summaryClassName?: string
  summaryProps?: Omit<React.ComponentProps<'summary'>, 'children' | 'className'>
  children: React.ReactNode
  align?: 'start' | 'end'
  panelClassName?: string
  detailsRef?: React.Ref<HTMLDetailsElement>
  /** The panel's accessible name (the menu's). */
  label?: string
}) {
  return (
    <details suppressHydrationWarning ref={detailsRef} data-slot="first-paint-menu" className={['group/fp relative inline-block', className].filter(Boolean).join(' ')} {...props}>
      <summary className={[summaryReset, summaryClassName].filter(Boolean).join(' ')} {...summaryProps}>
        {summary}
      </summary>
      <div
        role="group"
        aria-label={label}
        data-slot="first-paint-menu-panel"
        className={[
          'absolute top-[calc(100%+4px)] z-50 grid max-h-[min(70vh,32rem)] w-max max-w-[min(20rem,calc(100vw-16px))] min-w-48 overflow-y-auto rounded-panel border border-line-subtle bg-surface-2 p-1 text-sm text-fg-primary shadow-elevation-2',
          align === 'end' ? 'right-0' : 'left-0',
          panelClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </div>
    </details>
  )
}

/** One row of a FirstPaintMenu: a link, or a submit button when the row posts. */
export const firstPaintItem =
  'flex min-h-8 w-full min-w-0 items-center gap-2 rounded-control px-2 text-left text-sm text-fg-primary no-underline pointer-coarse:min-h-11 state-hover:bg-surface-hover [&_svg]:size-icon-sm [&_svg]:shrink-0 [&_svg]:text-fg-muted'
