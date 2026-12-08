// Synced from Evergreen (apps/docs/src/components/ui/breadcrumb.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Breadcrumb: shadcn's breadcrumb, restyled to Evergreen (reference `.crumbs2`).
 *
 *   <Breadcrumb>
 *     <BreadcrumbList>
 *       <BreadcrumbItem><BreadcrumbLink href="/servers/acme">Acme Gaming</BreadcrumbLink></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbPage>Moderation</BreadcrumbPage></BreadcrumbItem>
 *     </BreadcrumbList>
 *   </Breadcrumb>
 *
 * - Type sm (13px). Ancestors are text-muted links (text-primary on hover); the last item is the
 *   current page in text-primary 500 and is not a link. The separator is a "/" in text-muted with
 *   6px either side.
 * - The trail wraps onto a second line rather than scrolling. A single long item truncates at
 *   `max-w-[24ch]` with an ellipsis and the full name in the title; the current page truncates
 *   last. At phone width, collapse the middle into BreadcrumbEllipsis or show only the parent as a
 *   back link ("← Licenses", 44px tall on touch screens).
 * - On touch screens links take 13px of vertical padding, so each is a 44px target.
 */
import * as React from 'react'
import { MoreHorizontal } from 'lucide-react'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/utils'
import { useLabels } from '../evergreen/labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "ui/breadcrumb"). */
export const breadcrumbLabels = {
  breadcrumb: "Breadcrumb",
  more: "More",
}
export type BreadcrumbLabels = typeof breadcrumbLabels

function Breadcrumb({ ...props }: React.ComponentProps<'nav'>) {
  const words = useLabels("ui/breadcrumb", breadcrumbLabels)
  return <nav aria-label={words.breadcrumb} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<'ol'>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn('m-0 flex min-w-0 list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 text-sm text-fg-muted', className)}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<'li'>) {
  return <li data-slot="breadcrumb-item" className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5', className)} {...props} />
}

function crumbTitle(children: React.ReactNode): string | undefined {
  return typeof children === 'string' ? children : undefined
}

function BreadcrumbLink({ asChild, className, children, title, ...props }: React.ComponentProps<'a'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      data-slot="breadcrumb-link"
      title={title ?? crumbTitle(children)}
      className={cn(
        'max-w-[24ch] min-w-0 truncate rounded-xs text-fg-muted no-underline transition-colors duration-(--eg-duration-fast)',
        // 44 by 44px on touch screens. Padding and a min width, not a pseudo-element: truncate
        // clips its own ::after.
        '[@media(pointer:coarse)]:min-w-touch [@media(pointer:coarse)]:py-[13px] [@media(pointer:coarse)]:text-center',
        'state-hover:text-fg-primary state-active:text-fg-primary',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

function BreadcrumbPage({ className, children, title, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      title={title ?? crumbTitle(children)}
      className={cn('min-w-0 truncate font-medium text-fg-primary', className)}
      {...props}
    >
      {children}
    </span>
  )
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" className={cn('text-fg-muted select-none', className)} {...props}>
      {children ?? '/'}
    </li>
  )
}

function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
  const words = useLabels("ui/breadcrumb", breadcrumbLabels)
  return (
    <span data-slot="breadcrumb-ellipsis" role="presentation" aria-hidden="true" className={cn('flex size-5 items-center justify-center', className)} {...props}>
      <MoreHorizontal className="size-4" />
      <span className="sr-only">{words.more}</span>
    </span>
  )
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis }
