// Synced from Evergreen (apps/docs/src/components/ui/skeleton.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Skeleton: the shape of content that is loading. It matches what will arrive (a row is an avatar
 * and two lines, a paragraph is lines of uneven length) so nothing jumps when the data lands.
 *
 * - Surface 3 with a slow shimmer to Hover (1.6s, linear) in dark; Hover with a sweep to paper-3 in
 *   light; static under reduced motion.
 * - Text lines are 12px tall with --eg-radius-xs (4px); avatars are round.
 * - Skeletons are aria-hidden. Mark the region that is loading with aria-busy="true" and keep one
 *   visually hidden "Loading <thing>" for screen readers.
 * - Show it only when loading takes longer than about 300ms; under that, show nothing.
 */
import * as React from 'react'
import { cn } from '../../lib/utils'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('shimmer h-3 rounded-xs', className)} {...props} />
}

/** A list of record rows: a 32px circle and two lines, widths varied so it reads as text. */
function SkeletonRows({ rows = 3, className, ...props }: React.ComponentProps<'div'> & { rows?: number }) {
  const widths = [
    ['60%', '85%'],
    ['45%', '75%'],
    ['55%', '65%'],
  ] as const
  return (
    <div data-slot="skeleton-rows" aria-hidden="true" className={cn('grid gap-2.5', className)} {...props}>
      {Array.from({ length: rows }, (_, i) => {
        const [a, b] = widths[i % widths.length]!
        return (
          <div key={i} className="grid grid-cols-[32px_minmax(0,1fr)] items-center gap-2.5">
            <Skeleton className="size-8 rounded-round" />
            <div className="grid gap-1.5">
              <Skeleton style={{ width: a }} />
              <Skeleton style={{ width: b }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Lines of a paragraph; the last one is shorter. */
function SkeletonText({ lines = 3, className, ...props }: React.ComponentProps<'div'> & { lines?: number }) {
  return (
    <div data-slot="skeleton-text" aria-hidden="true" className={cn('grid gap-2', className)} {...props}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} style={{ width: i === lines - 1 ? '62%' : i % 2 ? '92%' : '100%' }} />
      ))}
    </div>
  )
}

export { Skeleton, SkeletonRows, SkeletonText }
