// Synced from Evergreen (apps/docs/src/components/ui/command.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
"use client"

/**
 * Command (cmdk), restyled to Evergreen. The search-and-pick list behind the command palette, the
 * combobox and the multi-select. Rows share menuStyles with every other menu.
 *
 * - The input row is 44px with a 16px search icon. The input has no ring of its own: focus never
 *   leaves it while the list is open, and the highlighted row (aria-activedescendant) is the focus
 *   indicator. Its text is 16px on phones so iOS does not zoom, 13px from 640px.
 * - The list is at most 360px tall (or what its container allows) and scrolls inside with scroll
 *   shadows. cmdk's data-selected means "highlighted" and gets the hover surface; a chosen value
 *   (combobox) is the `checked` prop: a check mark on the right.
 * - The palette (CommandDialog) is a 560px dialog anchored 12vh from the top, so the box does not
 *   jump while results change; on phones it takes the whole screen.
 */

import * as React from "react"
import { Command as CommandPrimitive, useCommandState } from "cmdk"
import { cn } from "../../lib/utils"
import { CheckIcon, SearchIcon } from "lucide-react"
import { menuStyles, wrapText } from "./dropdown-menu"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog"
import { useLabels } from "../evergreen/labels"
import type { LabelArg } from "../evergreen/labels"

/** The words this file prints, in English. Override them with `LabelsProvider` (id "ui/command"). */
export const commandLabels = {
  cancel: "Cancel",
  searchEverythingFor: (p0: LabelArg) => `Search everything for “${p0}”`,
  searchEverythingFor2: "Search everything for “",
}
export type CommandLabels = typeof commandLabels

/** True inside CommandDialog: the input row then carries a Cancel button on phones. */
const InPalette = React.createContext(false)

/**
 * cmdk scrolls its first selected row into view on mount. In a Command laid in a page below the
 * fold that scrolls the page itself on load. For the first frame a row scrolls only the nearest box
 * around it that scrolls (its list, or the popover or drawer), never the page; after that (arrow
 * keys, typing) cmdk's own scrolling is back.
 */
function useListOnlyScrollOnMount(root: React.RefObject<HTMLDivElement | null>) {
  React.useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[cmdk-item], [cmdk-group-heading]"))
    for (const row of rows) {
      row.scrollIntoView = function () {
        // The nearest box that scrolls (the list, or the popover or drawer around it), never the page.
        let box = this.parentElement
        while (box && box !== document.body && box !== document.documentElement) {
          const { overflowY } = getComputedStyle(box)
          if ((overflowY === "auto" || overflowY === "scroll") && box.scrollHeight > box.clientHeight) break
          box = box.parentElement
        }
        if (!box || box === document.body || box === document.documentElement) return
        const edge = box.getBoundingClientRect()
        const r = this.getBoundingClientRect()
        if (r.top < edge.top) box.scrollTop -= edge.top - r.top
        else if (r.bottom > edge.bottom) box.scrollTop += r.bottom - edge.bottom
      }
    }
    const restore = () => {
      for (const row of rows) delete (row as Partial<HTMLElement>).scrollIntoView
    }
    const frame = requestAnimationFrame(restore)
    return () => {
      cancelAnimationFrame(frame)
      restore()
    }
  }, [root])
}

function Command({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  const root = React.useRef<HTMLDivElement | null>(null)
  useListOnlyScrollOnMount(root)
  return (
    <CommandPrimitive
      ref={(node: HTMLDivElement | null) => {
        root.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      data-slot="command"
      className={cn(
        "flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[inherit] bg-popover text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command palette",
  description = "Search for a page or an action, then press Enter.",
  children,
  className,
  onCloseAutoFocus,
  returnFocusTo,
  commandProps,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  onCloseAutoFocus?: (event: Event) => void
  /**
   * Where focus goes on close. The palette usually opens from state (a button, Cmd+K) with no
   * trigger; without this, focus goes back to what had focus when it opened, or (when that has
   * unmounted) the last focused element still in the page, never <body>.
   */
  returnFocusTo?: () => HTMLElement | null | undefined
  /** Props for the inner cmdk Command: shouldFilter={false} for server-side search, filter, loop. */
  commandProps?: Omit<React.ComponentProps<typeof CommandPrimitive>, "children">
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        returnFocusTo={returnFocusTo}
        size="md"
        className={cn(
          "overflow-hidden p-0 sm:mt-[12vh] sm:mb-auto",
          className
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <InPalette.Provider value={true}>
        <Command {...commandProps} className={cn("[&_[data-slot=command-input-wrapper]]:h-12 [&_[data-slot=command-list]]:max-h-[min(400px,calc(100dvh-24vh-48px))] max-sm:[&_[data-slot=command-list]]:max-h-none max-sm:[&_[data-slot=command-list]]:flex-1", commandProps?.className)}>
          {children}
        </Command>
        </InPalette.Provider>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  wrapperClassName,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  /** Classes for the search row (icon + field). Draw an inline list's focus ring here. */
  wrapperClassName?: string
}) {
  const copy_ = useLabels("ui/command", commandLabels)
  const inPalette = React.useContext(InPalette)
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 border-b border-line-subtle px-3",
        wrapperClassName
      )}
    >
      <SearchIcon className="size-4 shrink-0 text-fg-muted" aria-hidden="true" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "h-full w-full min-w-0 truncate bg-transparent text-md text-fg-primary outline-none placeholder:text-fg-muted disabled:opacity-(--eg-opacity-disabled) sm:text-sm",
          className
        )}
        {...props}
      />
      {inPalette ? (
        // Full screen on phones has no scrim to tap and no Escape key: a plain way out.
        <DialogClose className="press inline-flex h-control-sm shrink-0 items-center rounded-control px-2.5 text-sm font-medium text-action-text state-hover:bg-surface-hover sm:hidden">
          {copy_.cancel}</DialogClose>
      ) : null}
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[360px] scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1",
        menuStyles.scrollShadows,
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("px-3 py-6 text-center text-sm text-fg-muted", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "text-fg-primary [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-muted [&_[cmdk-group-items]]:grid [&_[cmdk-group-items]]:gap-px",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn(menuStyles.separator, className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  checked,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item> & {
  /** The row is a chosen value (combobox, multi-select): a check mark on the right. */
  checked?: boolean
  variant?: "default" | "danger"
}) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-checked={checked || undefined}
      // A chosen value is aria-checked; cmdk keeps aria-selected for the highlighted row, so a
      // chosen row that is not highlighted never reads "selected, not selected".
      aria-checked={checked}
      className={cn(
        menuStyles.item,
        // cmdk marks the highlighted row data-selected="true".
        "data-[selected=true]:bg-surface-hover data-[selected=true]:text-fg-primary data-[selected=true]:[&_svg]:text-current",
        checked !== undefined && "pr-8",
        checked && "text-fg-primary",
        variant === "danger" && menuStyles.danger,
        variant === "danger" && "data-[selected=true]:bg-status-danger-tint data-[selected=true]:text-status-danger",
        className
      )}
      {...props}
    >
      {wrapText(children)}
      {checked ? (
        <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
          <CheckIcon className="size-4 text-action-text!" aria-hidden="true" />
        </span>
      ) : null}
    </CommandPrimitive.Item>
  )
}

/**
 * The standard hand-off row: the last group of a palette, "Search everything for “…”", shown while
 * there is a query. Every product's palette hands its words to the header search the same way.
 * Put it last inside CommandList.
 */
function CommandSearchEverything({
  onSearchEverything,
  heading = "Search",
  className,
}: {
  onSearchEverything: (query: string) => void
  heading?: string
  className?: string
}) {
  const copy_ = useLabels("ui/command", commandLabels)
  const search = useCommandState((state) => state.search)
  const query = search.trim()
  if (!query) return null
  return (
    <CommandGroup heading={heading} forceMount className={className}>
      <CommandItem
        value="__search-everything"
        forceMount
        onSelect={() => onSearchEverything(query)}
      >
        <SearchIcon aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate" title={copy_.searchEverythingFor(query)}>
          {copy_.searchEverythingFor2}{query}”
        </span>
      </CommandItem>
    </CommandGroup>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-shortcut"
      className={cn(menuStyles.shortcut, className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSearchEverything,
  CommandShortcut,
  CommandSeparator,
}
