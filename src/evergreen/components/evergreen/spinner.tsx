// Synced from Evergreen (apps/docs/src/components/evergreen/spinner.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Spinner: something is working and will finish soon, where the wait is too short or too unknown
 * for Progress. Inside a button it replaces the icon (the label stays, so the width never changes).
 *
 * - Sizes follow the icon scale: xs 12, sm 14, md 16 (default), lg 20, xl 24, 2xl 32.
 * - currentColor: a 30% track and a quarter arc that turns once a second (transform only).
 * - Under reduced motion it stops turning; the words beside it still say what is happening.
 * - role="status" with the label as its name. Pass `decorative` when the parent already says it
 *   is busy (a button with aria-busy), so it is not announced twice.
 */
import * as React from 'react'
import { cn } from '../../lib/utils'

const SIZES = { xs: 'size-icon-xs', sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg', xl: 'size-icon-xl', '2xl': 'size-icon-2xl' } as const

export interface SpinnerProps extends Omit<React.ComponentProps<'svg'>, 'children'> {
  size?: keyof typeof SIZES
  /** Accessible name. Default "Loading". */
  label?: string
  /** Hide it from assistive technology when the parent already announces the busy state. */
  decorative?: boolean
}

export function Spinner({ size = 'md', label = 'Loading', decorative = false, className, ...props }: SpinnerProps) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 16 16"
      fill="none"
      className={cn('spin shrink-0', SIZES[size], className)}
      {...(decorative ? { 'aria-hidden': true } : { role: 'status', 'aria-label': label })}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d="M8 1.75a6.25 6.25 0 0 1 6.25 6.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
