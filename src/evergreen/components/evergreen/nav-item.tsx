// Synced from Evergreen (apps/docs/src/components/evergreen/nav-item.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * NavItem: one row in a labeled rail or a module list (reference `.nv`).
 *
 *   <NavItem href="/earnings" icon={<Icon name="wallet" />} current>Earnings</NavItem>
 *   <NavItem href="/products" icon={<Icon name="box" />} count={5}>Products</NavItem>
 *   <NavItem asChild icon={…}><Link to="/orders">Orders</Link></NavItem>   // router links
 *
 * - md 34px tall (labeled rail), sm 32px (Kovu's module list), both 44px on touch screens. 10px horizontal padding, 10px
 *   between the 16px icon and the label, control radius, type base (14px) 500 in text-muted.
 * - Hover: surface-hover fill, text-primary. Pressed: surface-3, 1px down (press).
 * - Current (aria-current="page"): surface-3 fill, text-primary, the icon in action-text, and the
 *   3px marker on the rail's inner edge (12px to the left of the item, 9px in from top and
 *   bottom). The marker is the Evergreen gradient (green-300, 500, 700) with a 2px rounded end;
 *   Kovu's theme cuts it at 45° instead (solid action-accent, the scar).
 * - The label never wraps. It truncates with an ellipsis; the full label is the title. A count
 *   sits at the end in mono 11px text-muted (text-secondary on a hovered, pressed or current item,
 *   for 4.5:1 on surface-3) and never shrinks.
 * - The focus ring is the global outline. The rail keeps 12px of padding, so the ring (4px) and
 *   the marker (12px) are never cut by the rail's scroll edge.
 */
import type { ComponentProps, ReactNode } from 'react'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/utils'

/**
 * The current-item marker, as classes for an element with `position: relative`. Shared with
 * IconRailItem and Sidebar. Offset with --nav-marker-x (default -12px, the rail's padding) and
 * --nav-marker-y (default 9px). Fill and corner are shared tokens (--eg-nav-marker,
 * --eg-nav-marker-radius): the same green gradient in every product (0.3.3).
 */
export const navMarker = cn(
  'before:pointer-events-none before:absolute before:top-[var(--nav-marker-y,9px)] before:bottom-[var(--nav-marker-y,9px)] before:left-[var(--nav-marker-x,-12px)] before:hidden before:w-[3px] before:content-[""]',
  'before:[background:var(--eg-nav-marker)] before:[border-radius:var(--eg-nav-marker-radius)]',
  'state-current:before:block',
)

export interface NavItemProps extends Omit<ComponentProps<'a'>, 'children'> {
  icon?: ReactNode
  children: ReactNode
  /** The page you are on. Sets aria-current="page". */
  current?: boolean
  /** A count at the end (open tickets, products). */
  count?: ReactNode
  size?: 'sm' | 'md'
  /** Render the child (a router Link) as the item. */
  asChild?: boolean
}

export function NavItem({ icon, children, current = false, count, size = 'md', asChild = false, className, title, ...props }: NavItemProps) {
  const Comp = asChild ? Slot.Root : 'a'
  const text = typeof children === 'string' ? children : undefined
  return (
    <Comp
      data-slot="nav-item"
      aria-current={current ? 'page' : undefined}
      title={title ?? text}
      className={cn(
        'press relative flex min-w-0 shrink-0 items-center gap-2.5 rounded-control px-2.5 text-base font-medium whitespace-nowrap text-fg-muted no-underline',
        size === 'md' ? 'h-[34px]' : 'h-8',
        // In a collapsed Rail: a 48px square with the icon centered; the label stays as the name.
        'group-data-[collapsed]/rail:h-12 group-data-[collapsed]/rail:justify-center group-data-[collapsed]/rail:px-0',
        // 44px tall on touch screens (the rail in the phone Sheet).
        '[@media(pointer:coarse)]:h-11',
        'state-hover:bg-surface-hover state-hover:text-fg-primary state-active:bg-surface-3',
        'state-current:bg-surface-3 state-current:text-fg-primary state-current:[&_[data-slot=nav-icon]]:text-action-text',
        // The count goes to text-secondary on a filled item so it keeps 4.5:1 on surface-3.
        'state-hover:[&_[data-slot=nav-count]]:text-fg-secondary state-active:[&_[data-slot=nav-count]]:text-fg-secondary state-current:[&_[data-slot=nav-count]]:text-fg-secondary',
        'state-disabled:pointer-events-none state-disabled:opacity-(--eg-opacity-disabled)',
        navMarker,
        className,
      )}
      {...props}
    >
      {icon ? (
        <span data-slot="nav-icon" aria-hidden="true" className="inline-flex size-icon-md shrink-0 items-center justify-center [&_svg]:size-icon-md">
          {icon}
        </span>
      ) : null}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : <span className="min-w-0 flex-1 truncate group-data-[collapsed]/rail:sr-only">{children}</span>}
      {count !== undefined ? <span data-slot="nav-count" className="ml-auto shrink-0 group-data-[collapsed]/rail:sr-only font-mono text-2xs font-medium text-fg-muted tabular-nums">{count}</span> : null}
    </Comp>
  )
}

/**
 * The label for a NavItem rendered `asChild` (a router Link), so a collapsed Rail can hide it:
 * <NavItem asChild icon={…}><Link to="/orders"><NavItemLabel>Orders</NavItemLabel></Link></NavItem>.
 */
export function NavItemLabel({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="nav-item-label" className={cn('min-w-0 flex-1 truncate group-data-[collapsed]/rail:sr-only', className)} {...props} />
}

export interface NavItemLinksProps extends Omit<ComponentProps<'ul'>, 'children'> {
  /** The item's first children: at most `max` are shown, on one line. */
  links: Array<{ label: string; href: string; current?: boolean }>
  /** The list's name ("Plugins: latest"). */
  label: string
  /** Default 3. */
  max?: number
  /** Render each link (a router Link). Default an <a>. */
  renderLink?: (link: { label: string; href: string; current?: boolean }, className: string) => ReactNode
}

/**
 * NavItemLinks (0.3.2): a rail item's first children on one line under it ("Paper · Velocity ·
 * Fabric"), as XenForo's node list shows sub-forums. Type xs (12px) text-muted, indented to the
 * item's label (36px: 10px padding, the 16px icon and a 10px gap), separated by a middle dot,
 * each link truncating with its full label as the title; the line never wraps. Links are
 * text-muted, text-primary and underlined on hover, action-text when current. Hidden in a
 * collapsed Rail. Place it right after its NavItem.
 */
export function NavItemLinks({ links, label, max = 3, renderLink, className, ...props }: NavItemLinksProps) {
  const shown = links.slice(0, max)
  if (!shown.length) return null
  const linkClass = 'block min-w-0 truncate rounded-xs text-fg-muted no-underline underline-offset-2 state-hover:text-fg-primary state-hover:underline state-current:text-action-text [@media(pointer:coarse)]:min-w-touch [@media(pointer:coarse)]:py-[calc((var(--eg-size-touch)-1lh)/2)] [@media(pointer:coarse)]:text-center'
  return (
    <ul
      data-slot="nav-item-links"
      aria-label={label}
      className={cn('m-0 -mt-0.5 flex min-w-0 list-none items-baseline gap-1.5 p-0 pr-2.5 pb-1 pl-9 text-xs group-data-[collapsed]/rail:hidden', className)}
      {...props}
    >
      {shown.map((l, i) => (
        <li key={l.href} className="flex min-w-0 shrink items-baseline gap-1.5">
          {i > 0 ? <span aria-hidden="true" className="shrink-0 text-fg-muted">·</span> : null}
          {renderLink ? (
            renderLink(l, linkClass)
          ) : (
            <a href={l.href} title={l.label} aria-current={l.current ? 'page' : undefined} className={linkClass}>
              {l.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
