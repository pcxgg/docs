// Synced from Evergreen (apps/docs/src/components/evergreen/copy-button.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * CopyButton: copies a value (a license key, a command, an id). Spec: /components/icon-button#copy-button.
 *
 * - "Copy", then "Copied" for 2 seconds, with a check. The button keeps its width: both labels are
 *   laid out in the same grid cell and only one is visible, so nothing beside it moves.
 * - The change is announced politely (aria-live). If the clipboard refuses, the label says
 *   "Couldn't copy" for 2 seconds; never fail silently.
 * - `iconOnly` makes it a square IconButton with the label as its name and tooltip (key rows,
 *   code block bars that are tight). Its name changes to "Copied" while confirmed.
 * - Not printed (data-print="hide"): a copy button means nothing on paper.
 * - Icons: lucide by default so the registry item installs anywhere; pass your content icons.
 * - Before the script (0.3.6): copying to the clipboard needs a script, so until it runs the same
 *   button opens a small native popover with the value in a read-only field, selected when it
 *   takes focus, to copy by hand. After hydration the button copies as above.
 */
import * as React from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { Button } from '../ui/button'
import type { ButtonProps } from '../ui/button'
import { IconButton } from './icon-button'
import { useFirstPaint } from './first-paint'

/** The value to copy by hand, in a native popover under the button (before the script). */
function ManualCopy({ id, anchor, value, label }: { id: string; anchor: string; value: string; label: string }) {
  return (
    // A span: the button may sit inside a paragraph or a key row's text.
    <span
      popover="auto"
      id={id}
      data-slot="copy-button-first-paint"
      style={{ positionAnchor: anchor } as React.CSSProperties}
      className="[&:not(:popover-open)]:hidden! fixed inset-0 m-auto h-fit w-[min(20rem,calc(100vw-16px))] rounded-panel border border-line-strong bg-popover p-2 text-popover-foreground shadow-elevation-2 supports-[position-area:bottom]:[inset:auto] supports-[position-area:bottom]:m-0 supports-[position-area:bottom]:my-1 supports-[position-area:bottom]:[position-area:bottom] supports-[position-area:bottom]:[position-try-fallbacks:flip-block,flip-inline]"
    >
      {/* form-layer: exempt (a read-only value to copy by hand, before the script) */}
      <input readOnly value={value} aria-label={label} className="h-control-sm w-full min-w-0 rounded-control border border-line-subtle bg-surface-sunken px-2 font-mono text-sm text-fg-primary" />
    </span>
  )
}

export interface CopyButtonProps extends Omit<ButtonProps, 'children' | 'onClick' | 'icon' | 'value'> {
  /** The text to copy. */
  value: string
  /** Default "Copy". Name what is copied when it is not obvious: "Copy key". */
  label?: string
  copiedLabel?: string
  /** A square icon button instead of icon + label. */
  iconOnly?: boolean
  copyIcon?: React.ReactNode
  copiedIcon?: React.ReactNode
  /** Show a fixed state instead of the live one (specimens and screenshots only). */
  status?: 'idle' | 'copied' | 'failed'
  /** Icon-only: show the label as a tooltip (default true). */
  tooltip?: boolean
  /** Called after a successful copy (for a toast, if the page wants one). */
  onCopied?: () => void
}

type Status = 'idle' | 'copied' | 'failed'

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  iconOnly = false,
  copyIcon = <CopyIcon />,
  copiedIcon = <CheckIcon />,
  onCopied,
  tooltip = true,
  status: fixedStatus,
  variant = 'ghost',
  size = 'sm',
  ...props
}: CopyButtonProps) {
  const firstPaint = useFirstPaint()
  const uid = React.useId().replace(/[^\w-]/g, '')
  const fp = firstPaint ? { id: `eg-copy-${uid}`, anchor: `--eg-copy-${uid}` } : null
  // Before the script the press opens the value to copy by hand; the button is the same box.
  const fpProps = fp ? ({ popoverTarget: fp.id, style: { anchorName: fp.anchor } as React.CSSProperties } as const) : {}
  const [liveStatus, setStatus] = React.useState<Status>('idle')
  const status = fixedStatus ?? liveStatus
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = () => {
    const done = (s: Status) => {
      setStatus(s)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setStatus('idle'), 2000)
    }
    if (typeof navigator === 'undefined' || !('clipboard' in navigator)) return done('failed')
    navigator.clipboard.writeText(value).then(
      () => {
        done('copied')
        onCopied?.()
      },
      () => done('failed'),
    )
  }

  const shown = status === 'copied' ? copiedLabel : status === 'failed' ? "Couldn't copy" : label
  const icon = status === 'copied' ? copiedIcon : copyIcon

  if (iconOnly) {
    const iconSize = size === 'icon-sm' || size === 'sm' || size === 'xs' ? 'sm' : size === 'lg' || size === 'icon-lg' ? 'lg' : 'md'
    return (
      <>
      <IconButton
        {...fpProps}
        label={shown}
        tooltip={tooltip}
        size={iconSize}
        variant={variant === 'secondary' ? 'secondary' : 'ghost'}
        onClick={copy}
        data-copied={status === 'copied' || undefined}
        data-copy-button=""
        liveText={status === 'idle' ? '' : shown}
        data-print="hide"
        {...props}
      >
        {icon}
      </IconButton>
      {fp ? <ManualCopy id={fp.id} anchor={fp.anchor} value={value} label={label} /> : null}
      </>
    )
  }

  return (
    // title: the label truncates when the button is squeezed, so the full label stays available.
    <>
    <Button {...fpProps} variant={variant} size={size} onClick={copy} icon={icon} data-copied={status === 'copied' || undefined} data-copy-button="" title={shown} data-print="hide" {...props}>
      {/* Both labels in one grid cell: the wider sets the width, only the current one shows.
          A failed copy (rare) says so in the first slot and may widen the button. */}
      <span className="inline-grid min-w-0 text-left leading-(--eg-type-base-line)">
        <span aria-hidden={status === 'copied'} className={status === 'copied' ? 'invisible col-start-1 row-start-1 truncate' : 'col-start-1 row-start-1 truncate'}>
          {status === 'failed' ? shown : label}
        </span>
        <span aria-hidden={status !== 'copied'} className={status === 'copied' ? 'col-start-1 row-start-1 truncate' : 'invisible col-start-1 row-start-1 truncate'}>
          {copiedLabel}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {status === 'idle' ? '' : shown}
      </span>
    </Button>
    {fp ? <ManualCopy id={fp.id} anchor={fp.anchor} value={value} label={label} /> : null}
    </>
  )
}
