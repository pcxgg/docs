// Synced from Evergreen (apps/docs/src/components/ui/table.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Table: shadcn's table, restyled to Evergreen (reference `.tb` data table and Honedly's `.mtbl`).
 *
 *   <Table label="Sales by product">
 *     <TableHeader><TableRow><TableHead>Product</TableHead><TableHead numeric>Orders</TableHead></TableRow></TableHeader>
 *     <TableBody>
 *       <TableRow><TableCell>Lumen Holograms</TableCell><TableCell numeric>236</TableCell></TableRow>
 *     </TableBody>
 *     <TableFooter><TableRow><TableCell>Total</TableCell><TableCell numeric>452</TableCell></TableRow></TableFooter>
 *   </Table>
 *
 * Rules built in:
 * - Hairlines between rows (border-subtle), a stronger line under the header and above the footer.
 *   No zebra stripes, no vertical rules, no card around the table unless the page puts one there.
 * - Row hover tints the cells with surface-hover at 55%. A selected row (`selected`) is surface-3
 *   with a 3px Evergreen edge drawn inside its first cell; use `inset` on tables with selectable
 *   rows so the edge never touches the text. The row also gets aria-current="true", so assistive
 *   technology hears it; put aria-current on the row's link too when the link opens it.
 * - A row that opens something puts a `TableRowLink` in its first cell. The link stretches over
 *   the whole row (a pseudo-element; the row becomes the positioning box), so the row that tints
 *   on hover is also the hit area, and rows are at least 44px tall on touch screens. The link is
 *   still the only focusable thing, and its ring is drawn around its own text.
 * - Numbers: `numeric` right-aligns the column and turns on tabular figures, header included.
 * - Cells never wrap by default. A long text cell uses `truncate` (ellipsis at 260px or `maxWidth`,
 *   full text in the title); prose cells opt in to wrapping with `wrap`.
 * - The container scrolls sideways when the table is wider than its column. It keeps the 4px focus
 *   gutter (p-1) and pulls it back with a matching -m-1, so text still lines up with the page and a
 *   focus ring on a link in the first or last column is never cut. Give it a `label` and it becomes a
 *   focusable, named region so keyboard people can scroll it.
 * - `density="mini"` is Honedly's dense table in tiles: 13px cells, 8px rows, 11px headers.
 */
import * as React from 'react'
import { cn } from '../../lib/utils'

type TableDensity = 'default' | 'mini'

function Table({
  className,
  density = 'default',
  inset = false,
  label,
  containerClassName,
  ...props
}: React.ComponentProps<'table'> & {
  density?: TableDensity
  /** First and last columns get 10px of padding instead of 0. Use it for selectable rows and for a table flush in a panel (padding="none"): its corner cells round with the panel (0.3.8). */
  inset?: boolean
  /** Names the scroll region and makes it focusable (keyboard scrolling). */
  label?: string
  containerClassName?: string
}) {
  return (
    <div
      data-slot="table-container"
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={label ? 0 : undefined}
      className={cn('relative -m-1 w-[calc(100%+8px)] min-w-0 overflow-x-auto p-1 state-focus:outline-offset-[-2px]', containerClassName)}
    >
      <table
        data-slot="table"
        data-density={density}
        data-inset={inset ? '' : undefined}
        className={cn(
          'w-full caption-bottom border-collapse',
          density === 'mini' ? 'text-sm' : 'text-base',
          // An inset table sits flush in a panel that does not clip: its corner cells round with the
          // panel, so a hovered or selected edge row never paints square over the curve (0.3.8).
          inset && [
            '[&>tbody:last-child>tr:last-child>:first-child]:rounded-bl-[calc(var(--eg-radius-panel)-1px)] [&>tbody:last-child>tr:last-child>:last-child]:rounded-br-[calc(var(--eg-radius-panel)-1px)]',
            '[&>tbody:first-child>tr:first-child>:first-child]:rounded-tl-[calc(var(--eg-radius-panel)-1px)] [&>tbody:first-child>tr:first-child>:last-child]:rounded-tr-[calc(var(--eg-radius-panel)-1px)]',
          ],
          className,
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:bg-transparent', className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        '[&>tr>td]:border-t [&>tr>td]:border-b-0 [&>tr>td]:border-t-line-strong [&>tr>td]:font-semibold [&>tr>td]:text-fg-primary',
        '[&>tr>td]:bg-transparent!',
        className,
      )}
      {...props}
    />
  )
}

function TableRow({ className, selected, ...props }: React.ComponentProps<'tr'> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? 'true' : undefined}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        '[&>td]:transition-colors [&>td]:duration-(--eg-duration-fast)',
        'state-hover:[&>td]:bg-[color-mix(in_oklab,var(--eg-surface-hover)_55%,transparent)]',
        'state-selected:[&>td]:bg-surface-3 state-selected:[&>td:first-child]:shadow-[inset_3px_0_0_var(--eg-action-accent)]',
        // A row with a stretched link: the row is the link's positioning box and a 44px touch target.
        'has-data-[slot=table-row-link]:relative [@media(pointer:coarse)]:has-data-[slot=table-row-link]:[&>td]:py-3',
        className,
      )}
      {...props}
    />
  )
}

const edge = 'first:pl-0 last:pr-0 [[data-inset]_&]:first:pl-2.5 [[data-inset]_&]:last:pr-2.5'

function TableHead({ className, numeric, ...props }: React.ComponentProps<'th'> & { numeric?: boolean }) {
  return (
    <th
      data-slot="table-head"
      scope={props.scope ?? 'col'}
      className={cn(
        'border-b border-line-subtle px-3 pb-[9px] text-left align-bottom text-xs font-medium whitespace-nowrap text-fg-muted',
        '[[data-density=mini]_&]:px-2 [[data-density=mini]_&]:pb-1.5 [[data-density=mini]_&]:text-2xs',
        // Touch (0.3.5): a 44px header row with its controls centered, so a sort button's or the
        // select-all box's 44px hit area stays inside the scrolling container and off the first row.
        'pointer-coarse:h-11 pointer-coarse:py-0 pointer-coarse:align-middle',
        edge,
        numeric && 'text-right tabular-nums',
        className,
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  numeric,
  truncate,
  wrap,
  maxWidth,
  title,
  children,
  style,
  ...props
}: React.ComponentProps<'td'> & {
  numeric?: boolean
  /** Ellipsis at 260px (or maxWidth); the full text goes in the title. */
  truncate?: boolean
  /** Let a prose cell wrap. Cells never wrap by default. */
  wrap?: boolean
  maxWidth?: number
}) {
  return (
    <td
      data-slot="table-cell"
      title={title ?? (truncate && typeof children === 'string' ? children : undefined)}
      style={truncate ? { maxWidth: maxWidth ?? 260, ...style } : style}
      className={cn(
        // Compact reading (data-reader-density) takes --eg-density-step (4px) off the 11px.
        'border-b border-line-subtle px-3 py-[calc(11px-var(--eg-density-step,0px))] align-middle whitespace-nowrap text-fg-secondary',
        'first:font-medium first:text-fg-primary',
        '[[data-density=mini]_&]:px-2 [[data-density=mini]_&]:py-2 [[data-density=mini]_&]:align-top [[data-density=mini]_&]:whitespace-normal [[data-density=mini]_&]:first:font-normal',
        edge,
        numeric && 'text-right tabular-nums [[data-density=mini]_&]:whitespace-nowrap!',
        truncate && 'overflow-hidden text-ellipsis',
        wrap && 'whitespace-normal',
        className,
      )}
      {...props}
    >
      {children}
    </td>
  )
}

/**
 * The link that opens a row. Put it in the first cell; it stretches over the whole row with an
 * `after:` pseudo-element, so clicking anywhere on the row follows it. Never put a second link or
 * a button in a row that has one: the stretched area would cover it.
 */
function TableRowLink({ className, ...props }: React.ComponentProps<'a'>) {
  return (
    <a
      data-slot="table-row-link"
      className={cn(
        'rounded-xs text-fg-primary no-underline state-hover:text-action-text',
        'after:absolute after:inset-0 after:content-[""]',
        className,
      )}
      {...props}
    />
  )
}

/** A second, muted line inside a cell (Honedly: "Breakfast" under the meal). */
function TableMeta({ className, ...props }: React.ComponentProps<'small'>) {
  return <small data-slot="table-meta" className={cn('block text-2xs font-normal text-fg-muted', className)} {...props} />
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return <caption data-slot="table-caption" className={cn('mt-3 text-left text-sm text-fg-muted', className)} {...props} />
}

/**
 * The empty state inside a table: what will appear here and the one action that starts it.
 * Spans every column; no hover.
 */
function TableEmpty({
  colSpan,
  title,
  description,
  action,
  className,
}: {
  colSpan: number
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <tr data-slot="table-empty">
      <td colSpan={colSpan} className={cn('border-b border-line-subtle px-4 py-10 text-center whitespace-normal', className)}>
        <div className="mx-auto grid max-w-[40ch] justify-items-center gap-1.5">
          <span className="text-md font-semibold text-fg-primary">{title}</span>
          {description ? <span className="text-sm text-fg-secondary">{description}</span> : null}
          {action ? <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div> : null}
        </div>
      </td>
    </tr>
  )
}

/**
 * Loading rows: shimmer bars the height of real text, in every column, so the table does not jump
 * when data arrives. The shimmer is static under reduced motion. Put aria-busy on the TableBody.
 */
function TableLoading({ rows = 3, columns, numeric = [] }: { rows?: number; columns: number; numeric?: number[] }) {
  const widths = ['70%', '45%', '60%', '35%', '55%']
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} data-slot="table-loading" aria-hidden="true">
          {Array.from({ length: columns }, (_, c) => (
            <td key={c} className={cn('border-b border-line-subtle px-3 py-[11px]', edge)}>
              <span
                className={cn('shimmer block h-3 rounded-xs', numeric.includes(c) && 'ml-auto')}
                style={{ width: widths[(r + c) % widths.length], minWidth: 24 }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableRowLink, TableCell, TableCaption, TableMeta, TableEmpty, TableLoading }
