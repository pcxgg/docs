// Synced from Evergreen (apps/docs/src/components/ui/dropdown-menu.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
"use client"

/**
 * Dropdown menu, restyled to Evergreen. It also exports the shared menu styles (menuStyles) and
 * MenuText, which the context menu, menubar, select and command components reuse, so every list
 * of choices in Evergreen has the same item height, padding, highlight and motion.
 *
 * The rules built in here (spec: /components/dropdown-menu):
 * - Renders in a portal, so an overflow: hidden ancestor never clips it. 4px from its trigger,
 *   8px collision padding, flips to the other side and shifts along the edge to stay on screen.
 * - Min 200px wide, max 320px (or the space available, if less). Long labels truncate with an
 *   ellipsis and carry the full text as a title.
 * - Max height is the space available; the list scrolls inside with scroll shadows.
 * - Highlight (pointer or keyboard) is the hover surface. Selected (checkbox and radio items) is
 *   a check mark. Current (where you are) is the action text color plus the word "Current".
 * - Keyboard focus draws the 2px focus ring inset (offset -2px), so the list's own scroll box
 *   can never cut it.
 * - Enters with a fade and a 4% scale from the trigger over duration-base with ease-enter;
 *   leaves with a fade over duration-fast with ease-exit. Collapses under reduced motion.
 * - Before the script (0.3.6, `firstPaint` on DropdownMenu, opt in): the menu is a `<details>`
 *   whose `<summary>` is the trigger, drawn with the trigger's classes, and whose panel holds the
 *   items in the menu's look. It opens at first paint and with no script; links in it work, and
 *   a form button item posts (pass `asChild` with a `<button form=…>` or a link). An item, checkbox
 *   item or radio item with `firstPaintAction` (0.3.7) is a link (`href`) or a one-button form
 *   (`action`, `method`, `fields`) before the script: sign out, a reader choice, a color mode.
 *   Other actions that need the script do nothing until it runs. After hydration the Radix menu takes over, open if
 *   the person had opened it. Every part used inside must be this file's parts (not Radix's).
 */

import * as React from "react"
import { cn } from "../../lib/utils"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive, Slot } from "radix-ui"
import { useLabels } from "../evergreen/labels"
import { focusWasIn, summaryReset, useFirstPaint } from "../evergreen/first-paint"

/** While the menu draws its first-paint form: where the panel aligns. */
const FirstPaint = React.createContext<{ align: "start" | "end" } | null>(null)
/** The first-paint radio group's value, so its items draw the check. */
const FirstPaintRadio = React.createContext<string | undefined>(undefined)

/** The words the menu parts print, in English. Override them with `LabelsProvider` (id "ui/dropdown-menu") or `currentLabel`. */
export const dropdownMenuLabels = {
  /** Shown after the item you are on (with aria-current). */
  current: "Current",
}
export type DropdownMenuLabels = typeof dropdownMenuLabels

/* ---------- Shared menu styles ---------- */

// The menu's look, MenuText and setRef live in menu-parts.tsx (0.3.7), so Select and the date
// trigger take them without the dropdown menu; everything stays importable from here.
import { menuStyles, MenuText, setRef, wrapText } from "./menu-parts"

/**
 * Submenus on phones. Under 640px there is rarely room beside the parent menu on either side, and
 * Radix cannot place a submenu when neither side fits (it runs off the edge). So under 640px the
 * submenu overlaps its parent instead: it opens 24px in from the parent row's left edge (or its
 * right edge, after a flip), leaving the parent's row start visible, and shrinks to the space left.
 * Returns the side offset to pass to SubContent and a ref for the content element.
 */
const NARROW_QUERY = "(max-width: 639.98px)"


function useSubmenuOverlap(sideOffset: number, ref?: React.Ref<HTMLDivElement>) {
  const [offset, setOffset] = React.useState(sideOffset)
  const [overlap, setOverlap] = React.useState(false)
  const contentRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      setRef(ref, el)
      if (!el) return
      const narrow = window.matchMedia(NARROW_QUERY).matches
      const id = el.getAttribute("aria-labelledby")
      const trigger = id ? document.getElementById(id) : null
      if (!narrow || !trigger) {
        setOffset(sideOffset)
        setOverlap(false)
        return
      }
      setOffset(-(trigger.getBoundingClientRect().width - 24))
      setOverlap(true)
    },
    [ref, sideOffset]
  )
  return { sideOffset: offset, ref: contentRef, overlap }
}

/** Min width 200px, or the space available when less, so the cap always wins on phones. */
const subContentSize = (prefix: string) =>
  `min-w-[min(200px,var(--radix-${prefix}-content-available-width))] max-w-[min(320px,var(--radix-${prefix}-content-available-width))]`

/* ---------- Dropdown menu ---------- */

/** Lets the trigger close its menu once it has scrolled out of view (non-modal menus only). */
const MenuViewContext = React.createContext<{ open: boolean; modal: boolean; close: () => void } | null>(null)

/**
 * Not modal by default (0.3.3): a menu never locks page scrolling, so the scrollbar never goes and
 * the page never shifts. Focus handling, Escape, outside click and focus return are Radix's, as
 * before. While open, the menu closes when its trigger scrolls out of view. Pass modal to get
 * Radix's scroll lock and outside-pointer block back (only for something that covers the page).
 */
function DropdownMenu({
  modal = false,
  open: openProp,
  defaultOpen,
  onOpenChange,
  firstPaint: firstPaintWanted = false,
  firstPaintAlign = "start",
  firstPaintClassName,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root> & {
  /** Draw a `<details>` menu before the script, so it opens at first paint (0.3.6). Default false. */
  firstPaint?: boolean
  /** Which edge of the trigger the first-paint panel lines up with. Default start. */
  firstPaintAlign?: "start" | "end"
  /** Classes for the first-paint `<details>` (it takes the trigger's place in the layout). */
  firstPaintClassName?: string
}) {
  const [inner, setInner] = React.useState(defaultOpen ?? false)
  const open = openProp ?? inner
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )
  const details = React.useRef<HTMLDetailsElement | null>(null)
  const uid = React.useId()
  const [focusTrigger, setFocusTrigger] = React.useState(false)
  const fp = useFirstPaint(() => {
    if (!firstPaintWanted) return
    // Carry an early open, and focus on the trigger, over to the live menu.
    if (details.current?.open && !open) setOpen(true)
    if (focusWasIn(details.current?.querySelector("summary"))) setFocusTrigger(true)
  })
  React.useLayoutEffect(() => {
    if (fp || !focusTrigger) return
    document.querySelector<HTMLElement>(`[data-menu-uid="${uid}"]`)?.focus()
    setFocusTrigger(false)
  }, [fp, focusTrigger, uid])
  const view = React.useMemo(() => ({ open, modal, close: () => setOpen(false) }), [open, modal, setOpen])
  if (fp && firstPaintWanted) {
    return (
      <FirstPaint.Provider value={{ align: firstPaintAlign }}>
        <details suppressHydrationWarning ref={details} data-slot="dropdown-menu" data-first-paint="" open={defaultOpen || undefined} className={cn("group/fpm relative inline-flex shrink-0", firstPaintClassName)}>
          {props.children}
        </details>
      </FirstPaint.Provider>
    )
  }
  return (
    <MenuViewContext.Provider value={view}>
      <MenuUid.Provider value={uid}>
        <DropdownMenuPrimitive.Root data-slot="dropdown-menu" modal={modal} open={open} onOpenChange={setOpen} {...props} />
      </MenuUid.Provider>
    </MenuViewContext.Provider>
  )
}

/** The menu's id on its live trigger, so focus can come back to it after the switch. */
const MenuUid = React.createContext<string | undefined>(undefined)

/** Closes the open, non-modal menu when `el` leaves the viewport (scrolled away under the menu). */
function useCloseWhenOutOfView(ref: React.RefObject<HTMLElement | null>) {
  const view = React.useContext(MenuViewContext)
  const open = view?.open ?? false
  const modal = view?.modal ?? true
  const close = view?.close
  React.useEffect(() => {
    const el = ref.current
    if (!open || modal || !close || !el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1]
      if (last && !last.isIntersecting && last.boundingClientRect.width > 0) close()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [open, modal, close, ref])
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

/**
 * The trigger. With asChild it passes two classes to your button: the open state (the hover fill
 * stays while the menu is open) and a group name so a MenuChevron inside it turns while open.
 */
function DropdownMenuTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const fp = React.useContext(FirstPaint)
  if (fp) return <FirstPaintTrigger className={className} {...props} />
  return <LiveTrigger className={className} ref={ref} {...props} />
}

/**
 * The first-paint trigger: a `<summary>` with the trigger's classes. With asChild the child (a
 * Button) is drawn inside it, out of the tab order and the pointer's way, so the summary takes
 * the press and the focus; its box is the child's.
 */
function FirstPaintTrigger({ className, asChild, children, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const child = asChild ? React.Children.only(children) : null
  return (
    <summary
      data-slot="dropdown-menu-trigger"
      title={props.title}
      aria-label={props["aria-label"]}
      className={cn(summaryReset, asChild ? "inline-flex rounded-control" : cn(menuTriggerClass, className), "group-open/fpm:bg-surface-hover")}
    >
      {React.isValidElement<{ className?: string; tabIndex?: number }>(child)
        ? React.cloneElement(child, { tabIndex: -1, className: cn(child.props.className, className, "pointer-events-none") })
        : children}
    </summary>
  )
}

function LiveTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const local = React.useRef<HTMLButtonElement | null>(null)
  useCloseWhenOutOfView(local)
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      local.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  return (
    <DropdownMenuPrimitive.Trigger
      ref={setRef}
      data-menu-uid={React.useContext(MenuUid)}
      data-slot="dropdown-menu-trigger"
      className={cn(menuTriggerClass, className)}
      {...props}
    />
  )
}

/** Added to every menu trigger: keeps the hover fill while open; names the group for MenuChevron. */
const menuTriggerClass = "group/menu-trigger state-open:bg-surface-hover"

/**
 * The chevron rule: 14px, muted, after the label; turns 180 degrees while its menu is open. Put it
 * in a labeled trigger only (never on primary, danger, link or icon-only buttons). The turn uses the
 * motion-turn timing (motion-turn-duration, 320ms, on ease-spring-soft; 0.3.4) and jumps under reduced motion.
 */
function MenuChevron({ className, ...props }: React.ComponentProps<typeof ChevronDownIcon>) {
  return (
    <ChevronDownIcon
      aria-hidden="true"
      data-slot="menu-chevron"
      className={cn(
        "size-3.5 shrink-0 text-fg-muted transition-transform duration-(--eg-motion-turn-duration) ease-spring-soft group-data-[state=open]/menu-trigger:rotate-180 in-data-[force-state~=open]:rotate-180",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  align = "start",
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const fp = React.useContext(FirstPaint)
  if (fp) {
    return (
      <div
        data-slot="dropdown-menu-content"
        data-first-paint=""
        className={cn(
          menuStyles.container,
          "absolute top-[calc(100%+4px)] max-h-[min(70vh,32rem)] w-max max-w-[min(320px,calc(100vw-16px))]",
          (fp.align === "end" || align === "end") ? "right-0" : "left-0",
          className
        )}
      >
        {props.children}
      </div>
    )
  }
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        collisionPadding={collisionPadding}
        className={cn(
          menuStyles.content,
          "max-h-(--radix-dropdown-menu-content-available-height) min-w-[min(200px,var(--radix-dropdown-menu-content-available-width))] max-w-[min(320px,var(--radix-dropdown-menu-content-available-width))] origin-(--radix-dropdown-menu-content-transform-origin)",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  if (React.useContext(FirstPaint)) return <div role="group" data-slot="dropdown-menu-group" className={cn("grid gap-px", className)}>{props.children}</div>
  return (
    <DropdownMenuPrimitive.Group
      data-slot="dropdown-menu-group"
      className={cn("grid gap-px", className)}
      {...props}
    />
  )
}

/**
 * The item's content: plain text wrapped in MenuText, then the "Current" word. With asChild the
 * single child element (a link, usually) gets the same content inside it, so Radix's Slot has one
 * child to merge onto and a menu link looks and truncates like any other row.
 */
function itemContent(
  children: React.ReactNode,
  asChild: boolean | undefined,
  current: boolean,
  currentLabel: string = dropdownMenuLabels.current
): React.ReactNode {
  const marker = current ? (
    <span key="current" className={menuStyles.current}>
      {currentLabel}
    </span>
  ) : null
  if (asChild) {
    const child = React.Children.only(children)
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return child
    return React.cloneElement(child, undefined, wrapText(child.props.children), marker)
  }
  return (
    <>
      {wrapText(children)}
      {marker}
    </>
  )
}

/**
 * What an item does before the script (0.3.7), in a `firstPaint` menu: `href` draws it as a link,
 * `action` as the submit button of a form (POST by default) with `fields` as hidden inputs. After
 * hydration the item is the Radix item again and its `onSelect` runs instead.
 */
export interface FirstPaintItemAction {
  href?: string
  action?: string
  method?: "get" | "post"
  fields?: Record<string, string>
}

/** The first-paint form of an item with a `firstPaintAction`: a link, or a one-button form. */
function FirstPaintActionItem({ act, className, rowProps, children }: { act: FirstPaintItemAction; className: string; rowProps: Record<string, unknown>; children: React.ReactNode }) {
  if (act.href) {
    return (
      <a href={act.href} className={className} {...rowProps}>
        {children}
      </a>
    )
  }
  return (
    <form method={act.method ?? "post"} action={act.action} className="contents">
      {Object.entries(act.fields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={className} {...rowProps}>
        {children}
      </button>
    </form>
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  current = false,
  currentLabel,
  asChild,
  firstPaintAction,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  /** The word after a current item. Default "Current" (or the LabelsProvider's). */
  currentLabel?: string
  /** What the item does before the script, in a `firstPaint` menu (0.3.7): a link or a form post. */
  firstPaintAction?: FirstPaintItemAction
  /** Leave room for the check slot so the label lines up with checkable items. */
  inset?: boolean
  /** "danger" for destructive actions (suspend, delete, sign out of every device). */
  variant?: "default" | "danger"
  /** Where you are now (the current server, page or account). Adds aria-current and the word "Current". */
  current?: boolean
}) {
  const words = useLabels("ui/dropdown-menu", dropdownMenuLabels, { current: currentLabel })
  const fp = React.useContext(FirstPaint)
  if (fp) {
    const itemClass = cn(menuStyles.item, "state-hover:bg-surface-hover state-hover:text-fg-primary", inset && menuStyles.checkable, variant === "danger" && menuStyles.danger, className)
    if (firstPaintAction && !asChild && (firstPaintAction.href || firstPaintAction.action !== undefined)) {
      return (
        <FirstPaintActionItem act={firstPaintAction} className={itemClass} rowProps={{ "data-slot": "dropdown-menu-item", "data-inset": inset, "data-variant": variant, "data-current": current || undefined, "aria-current": current || undefined }}>
          {itemContent(children, false, current, words.current)}
        </FirstPaintActionItem>
      )
    }
    // A link (asChild) works before the script; a plain item is a button that waits for it.
    const Comp = asChild ? Slot.Root : "button"
    return (
      <Comp
        data-slot="dropdown-menu-item"
        data-inset={inset}
        data-variant={variant}
        data-current={current || undefined}
        aria-current={current || undefined}
        {...(asChild ? {} : { type: "button" as const, disabled: props.disabled })}
        className={cn(menuStyles.item, "state-hover:bg-surface-hover state-hover:text-fg-primary", inset && menuStyles.checkable, variant === "danger" && menuStyles.danger, className)}
      >
        {itemContent(children, asChild, current, words.current)}
      </Comp>
    )
  }
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      data-current={current || undefined}
      aria-current={current || undefined}
      className={cn(
        menuStyles.item,
        inset && menuStyles.checkable,
        variant === "danger" && menuStyles.danger,
        className
      )}
      asChild={asChild}
      {...props}
    >
      {itemContent(children, asChild, current, words.current)}
    </DropdownMenuPrimitive.Item>
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  firstPaintAction,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  /** What the item does before the script, in a `firstPaint` menu (0.3.7): a link or a form post. */
  firstPaintAction?: FirstPaintItemAction
}) {
  if (React.useContext(FirstPaint)) return <FirstPaintCheckRow checked={checked === true} className={className} act={firstPaintAction}>{children}</FirstPaintCheckRow>
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(menuStyles.item, menuStyles.checkable, className)}
      checked={checked}
      {...props}
    >
      <span className={menuStyles.indicator}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {wrapText(children)}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  if (React.useContext(FirstPaint)) {
    return (
      <FirstPaintRadio.Provider value={props.value}>
        <div role="group" data-slot="dropdown-menu-radio-group" className={cn("grid gap-px", className)}>{props.children}</div>
      </FirstPaintRadio.Provider>
    )
  }
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      className={cn("grid gap-px", className)}
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  firstPaintAction,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  /** What choosing it does before the script, in a `firstPaint` menu (0.3.7): a link or a form post. */
  firstPaintAction?: FirstPaintItemAction
}) {
  const radio = React.useContext(FirstPaintRadio)
  if (React.useContext(FirstPaint)) return <FirstPaintCheckRow checked={radio === props.value} className={className} act={firstPaintAction}>{children}</FirstPaintCheckRow>
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(menuStyles.item, menuStyles.checkable, className)}
      {...props}
    >
      <span className={menuStyles.indicator}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {wrapText(children)}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  if (React.useContext(FirstPaint)) return <div data-slot="dropdown-menu-label" data-inset={inset} className={cn(menuStyles.label, className)}>{props.children}</div>
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(menuStyles.label, className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  if (React.useContext(FirstPaint)) return <div role="separator" data-slot="dropdown-menu-separator" className={cn(menuStyles.separator, className)} />
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(menuStyles.separator, className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="dropdown-menu-shortcut"
      className={cn(menuStyles.shortcut, className)}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  // Before the script a submenu is a nested <details>: its items open under its row.
  if (React.useContext(FirstPaint)) return <details suppressHydrationWarning data-slot="dropdown-menu-sub" className="group/fps grid">{props.children}</details>
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  if (React.useContext(FirstPaint)) {
    return (
      <summary data-slot="dropdown-menu-sub-trigger" className={cn(summaryReset, menuStyles.item, "state-hover:bg-surface-hover group-open/fps:bg-surface-hover", inset && menuStyles.checkable, className)}>
        {wrapText(children)}
        <ChevronRightIcon className={cn(menuStyles.subChevron, "group-open/fps:rotate-90")} />
      </summary>
    )
  }
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        menuStyles.item,
        "data-[state=open]:bg-surface-hover data-[state=open]:text-fg-primary",
        inset && menuStyles.checkable,
        className
      )}
      {...props}
    >
      {wrapText(children)}
      <ChevronRightIcon className={menuStyles.subChevron} />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  collisionPadding = 8,
  sideOffset = 2,
  alignOffset = -5,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const sub = useSubmenuOverlap(sideOffset, ref)
  if (React.useContext(FirstPaint)) return <div data-slot="dropdown-menu-sub-content" className={cn("grid gap-px pl-3", className)}>{props.children}</div>
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={sub.ref}
        data-slot="dropdown-menu-sub-content"
        data-overlap={sub.overlap || undefined}
        collisionPadding={collisionPadding}
        sideOffset={sub.sideOffset}
        alignOffset={sub.overlap ? 28 : alignOffset}
        className={cn(
          menuStyles.content,
          "max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin) data-overlap:shadow-elevation-3",
          subContentSize("dropdown-menu"),
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

/** A checkbox or radio row before the script: the check drawn as it is; changing it waits for the script. */
function FirstPaintCheckRow({ checked, className, act, children }: { checked: boolean; className?: string; act?: FirstPaintItemAction; children?: React.ReactNode }) {
  const inner = (
    <>
      <span className={menuStyles.indicator}>{checked ? <CheckIcon className="size-4" /> : null}</span>
      {wrapText(children)}
    </>
  )
  if (act && (act.href || act.action !== undefined)) {
    // A choice that works before the script (0.3.7): a link or a form post, checked state shown.
    return (
      <FirstPaintActionItem act={act} className={cn(menuStyles.item, menuStyles.checkable, "state-hover:bg-surface-hover state-hover:text-fg-primary", className)} rowProps={{ "data-slot": "dropdown-menu-check-row", "data-state": checked ? "checked" : "unchecked", "aria-current": checked || undefined }}>
        {inner}
      </FirstPaintActionItem>
    )
  }
  return (
    <div data-slot="dropdown-menu-check-row" data-state={checked ? "checked" : "unchecked"} className={cn(menuStyles.item, menuStyles.checkable, className)}>
      {inner}
    </div>
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  MenuChevron,
  MenuText,
  menuStyles,
  menuTriggerClass,
  setRef,
  subContentSize,
  itemContent,
  useSubmenuOverlap,
  wrapText,
}
