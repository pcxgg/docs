// Synced from Evergreen (apps/docs/src/components/ui/menu-parts.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * The menu look shared by the dropdown menu, the context menu, the menubar, Select and the date
 * trigger (0.3.7: apart from dropdown-menu.tsx, so a page with a select does not bring the Radix
 * menu): the list and row classes, MenuText (a label that truncates and shows its full text in a
 * title only when cut), wrapText and setRef. Re-exported from dropdown-menu.tsx.
 */
import * as React from "react"
import { cn } from "../../lib/utils"

/* ---------- Shared menu styles ---------- */

/** Pure-CSS scroll shadows: the cover layers scroll with the content, the shadows stay put. */
const scrollShadows =
  "[--menu-shadow:rgb(14_17_21/0.12)] dark:[--menu-shadow:rgb(4_5_7/0.7)] " +
  "[background:linear-gradient(var(--popover)_30%,transparent)_center_top/100%_20px_no-repeat_local,linear-gradient(transparent,var(--popover)_70%)_center_bottom/100%_20px_no-repeat_local,linear-gradient(var(--menu-shadow),transparent)_center_top/100%_8px_no-repeat_scroll,linear-gradient(transparent,var(--menu-shadow))_center_bottom/100%_8px_no-repeat_scroll,var(--popover)]"

/**
 * Motion comes from @evergreen/tokens (css/motion.css): `menu-motion` enters with a fade, 97% scale
 * and a 4px slide from the trigger side at duration-base, and leaves with a fast fade.
 * `menu-motion-no-exit` keeps the enter and drops the exit.
 */
const overlayEnter = "menu-motion menu-motion-no-exit"
const overlayMotion = "menu-motion"
const menuContainer = cn(
  "z-(--eg-z-popover) grid min-w-[200px] auto-rows-max gap-px overflow-x-hidden overflow-y-auto overscroll-contain rounded-control border border-line-strong bg-popover p-1 text-popover-foreground shadow-elevation-2 outline-none",
  scrollShadows
)

const itemBase =
  "relative flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-[calc(var(--eg-radius-control)-2px)] px-2 py-1.5 text-left text-base text-fg-secondary select-none pointer-coarse:min-h-11 " +
  // Keyboard focus: the ring sits inside the item so the list's scroll box can't cut it. Radix
  // moves DOM focus to the row under the pointer too, so the ring is dropped while hovered:
  // the pointer shows the highlight only, the keys show the highlight plus the ring.
  "-outline-offset-2 hover:outline-none " +
  // Highlight: pointer or keyboard. Instant; never animated, so it keeps up with the pointer.
  "data-highlighted:bg-surface-hover data-highlighted:text-fg-primary " +
  "state-disabled:pointer-events-none state-disabled:opacity-(--eg-opacity-disabled) " +
  // Current: where you are. Color plus the word "Current", never color alone.
  "data-current:text-action-text data-current:[&_svg]:text-action-text " +
  // Icons: muted, 16px unless the icon sets its own size; they follow the text on highlight.
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-fg-muted data-highlighted:[&_svg]:text-current"

export const menuStyles = {
  /** The floating list: surface 2, border strong, elevation 2, 4px padding, 1px gap. */
  content: cn(menuContainer, overlayMotion),
  /** The list without motion, for static specimens and for wrappers that add their own. */
  container: menuContainer,
  /**
   * Menubar menus enter but do not animate out: a closing menu that stays mounted for its exit
   * sees focus move into the next menu and closes the whole bar (stock shadcn does the same).
   */
  contentEnterOnly: cn(menuContainer, overlayEnter),
  scrollShadows,
  motion: overlayMotion,
  motionEnter: overlayEnter,
  /** One row. 32px tall (44px on touch screens), 8px padding, 8px icon gap. */
  item: itemBase,
  /** The danger item: status danger text, danger tint highlight. Destructive actions only. */
  danger:
    "text-status-danger [&_svg]:text-status-danger data-highlighted:bg-status-danger-tint data-highlighted:text-status-danger data-highlighted:[&_svg]:text-status-danger",
  /** Items with a check slot on the left (checkbox and radio items, or inset items). */
  checkable: "pl-8",
  /** The check slot: 16px, 8px from the left edge. */
  indicator:
    "pointer-events-none absolute left-2 flex size-4 items-center justify-center text-action-text [&_svg]:text-action-text!",
  label: "px-2 pt-1.5 pb-1 text-xs font-medium text-fg-muted data-inset:pl-8",
  separator: "mx-2 my-divider-gap-tight h-(--eg-divider-width) shrink-0 bg-divider-subtle",
  /** Keyboard shortcut: mono 11px, right-aligned, never truncates. */
  shortcut:
    "ml-auto shrink-0 pl-4 font-mono text-2xs tracking-normal text-fg-secondary",
  subChevron: "ml-auto size-3.5 shrink-0 text-fg-muted",
  /** Muted at rest; secondary on a highlighted row, where muted falls under 4.5:1. */
  current:
    "ml-auto shrink-0 pl-3 text-xs text-fg-muted in-data-highlighted:text-fg-secondary",
} as const

/**
 * A label that truncates with an ellipsis and, only when it is actually cut, puts the full text
 * in a title. Item components wrap plain-text children in it automatically.
 */
export function MenuText({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const cut = el.scrollWidth > el.clientWidth + 1
      const text = el.textContent
      if (cut && text) el.title = text
      else el.removeAttribute("title")
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [children])
  return (
    <span
      ref={ref}
      data-slot="menu-text"
      className={cn("min-w-0 flex-1 truncate", className)}
      {...props}
    >
      {children}
    </span>
  )
}

/** Wraps text children (strings and numbers) in MenuText so they truncate; leaves elements alone. */
export function wrapText(children: React.ReactNode): React.ReactNode {
  const out: React.ReactNode[] = []
  let run: Array<string | number> = []
  const flush = () => {
    if (run.length) {
      const text = run.join("")
      if (text.trim()) out.push(<MenuText key={`t${out.length}`}>{text}</MenuText>)
      run = []
    }
  }
  React.Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") run.push(child)
    else {
      flush()
      out.push(child)
    }
  })
  flush()
  return out
}

/** Hands an element to a ref of either kind (callback or object). */
export function setRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T>).current = value
}
