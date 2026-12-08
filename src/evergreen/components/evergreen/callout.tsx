// Synced from Evergreen (apps/docs/src/components/evergreen/callout.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Callout: advice set inside a reading column (docs, help articles, a settings page's intro).
 * One style for advice, Info. Warning only for something that can break: lost data, a key that
 * stops working, a payout that fails. Never success or danger; those are states, use Alert.
 *
 * - The Alert box: status tint fill, status edge border, control radius, 12px by 14px padding,
 *   12px between the 16px icon and the text. Text stays text-primary.
 * - Column width; never a fixed width. Long words break rather than overflow.
 * - Static: no motion.
 * - A note, not a landmark (0.3.5): `<div role="note">` with no name of its own, so two callouts in
 *   a page's main landmark raise no landmark findings. A warning starts with a hidden "Warning:"
 *   (its icon is decoration). Pass aria-label or aria-labelledby to name one.
 */
import * as React from 'react'
import { InfoIcon, TriangleAlertIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { alertVariants } from '../ui/alert'
import { LabelScope, useLabels } from './labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "callout"). */
export const calloutLabels = {
  /** Read before a warning's text (visually hidden). */
  warning: "Warning:",
  /** Kept for compatibility; a note is no longer named. */
  note: "Note",
}
export type CalloutLabels = typeof calloutLabels

export interface CalloutProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  /** "info" for advice (default), "warning" only for what can break. */
  variant?: 'info' | 'warning'
  /** Optional bold first line. */
  title?: React.ReactNode
  /** Replace the default icon (Info or Warning). Pass null for none. */
  icon?: React.ReactNode
  /** Words (English defaults in `calloutLabels`). */
  labels?: Partial<CalloutLabels>
}

/** Callout with its words in one `labels` prop, handed to each of its parts. */
export function Callout({ labels, ...props }: CalloutProps) {
  return (
    <LabelScope id="callout" labels={labels}>
      <CalloutInner {...props} />
    </LabelScope>
  )
}

function CalloutInner({ variant = 'info', title, icon, className, children, ...props }: CalloutProps) {
  const copy_ = useLabels("callout", calloutLabels)
  const glyph = icon === undefined ? variant === 'warning' ? <TriangleAlertIcon aria-hidden /> : <InfoIcon aria-hidden /> : icon
  return (
    <div role="note" data-slot="callout" data-variant={variant} className={cn(alertVariants({ variant }), className)} {...props}>
      {glyph}
      {title ? (
        <div className="col-start-2 font-semibold [overflow-wrap:anywhere]">
          {variant === 'warning' ? <span className="sr-only">{copy_.warning} </span> : null}
          {title}
        </div>
      ) : null}
      <div className="col-start-2 grid gap-2 text-fg-primary [overflow-wrap:anywhere] [&_p]:m-0">
        {variant === 'warning' && !title ? <span className="sr-only">{copy_.warning} </span> : null}
        {children}
      </div>
    </div>
  )
}
