// Synced from Evergreen (apps/docs/src/components/evergreen/layouts/on-this-page.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * OnThisPage: the quiet list of a page's own headings, at the right edge of a reading page or a
 * settings form. The current heading takes the primary text color and a 2px Evergreen edge on
 * its left; the others stay muted with a hairline edge. Each entry is a link to the heading.
 *
 * Pass `current` yourself (a scroll spy, or the section being edited). It never animates.
 *
 * Touch (0.3.4): on a coarse pointer each entry is a 44px row and the rows sit edge to edge, so
 * neighboring links never share a hit area (a 24px link with an 8px gap would: the page-wide
 * 44px hit areas of two such links overlap by 12px, and the lower one takes the tap).
 */
import { cn } from '../../../lib/utils'

export interface OnThisPageItem {
  id: string
  title: string
}

export interface OnThisPageProps {
  items: OnThisPageItem[]
  /** The id of the current heading. */
  current?: string
  /** The list's heading and the nav's name. Default "On this page". */
  title?: string
  className?: string
}

export function OnThisPage({ items, current, title = 'On this page', className }: OnThisPageProps) {
  return (
    <nav aria-label={title} className={cn('grid content-start gap-2 text-sm', className)}>
      <p data-slot="on-this-page-title" className="m-0 mb-1 text-sm font-semibold text-fg-primary">
        {title}
      </p>
      <ul className="m-0 grid list-none gap-2 p-0 pointer-coarse:gap-0">
        {items.map((item) => {
          const on = item.id === current
          return (
            <li key={item.id} className="min-w-0">
              <a
                href={`#${item.id}`}
                aria-current={on ? 'location' : undefined}
                className={cn(
                  'block rounded-xs border-l-2 py-0.5 pl-3 leading-[1.5] no-underline pointer-coarse:flex pointer-coarse:min-h-touch pointer-coarse:items-center',
                  on ? 'border-action-accent text-fg-primary' : 'border-line-subtle text-fg-muted state-hover:text-fg-primary',
                )}
              >
                {item.title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
