// Synced from Evergreen (apps/docs/src/components/evergreen/kbd.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Kbd: a key or shortcut (reference `.in kbd`, `.menu kbd`).
 *
 *   <Kbd>/</Kbd>   <KbdGroup><ModKey /><Kbd>K</Kbd></KbdGroup>
 *
 * - JetBrains Mono 500, type 2xs (11px), text-muted; 1px border-strong, xs radius (4px), 1px 5px
 *   padding, 18px tall. Inside a field it sits at the end; in a menu item it is the shortcut.
 * - Write keys as the platform shows them (⌘ on Apple, Ctrl elsewhere) and one key per Kbd.
 *   Never wraps; it is not interactive and is hidden from touch-only layouts (no keyboard).
 * - ModKey is the platform's command modifier: ⌘ on Apple platforms, Ctrl elsewhere. The server
 *   and the first client render say Ctrl; it switches after hydration (no mismatch). Its name is
 *   "Command" or "Control" for screen readers. `useModKey()` gives the same answer for text.
 */
import { useSyncExternalStore } from 'react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import { useLabels } from './labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "kbd"). */
export const kbdLabels = {
  command: "Command",
  control: "Control",
  ctrl: "Ctrl",
}
export type KbdLabels = typeof kbdLabels

export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-xs border border-line-strong px-[5px] font-mono text-2xs leading-none font-medium whitespace-nowrap text-fg-muted',
        className,
      )}
      {...props}
    />
  )
}

export function KbdGroup({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="kbd-group" className={cn('inline-flex shrink-0 items-center gap-1', className)} {...props} />
}

function isApple(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent
  return /mac|iphone|ipad|ipod/i.test(platform)
}

const noSubscribe = () => () => {}

/** 'mac' on Apple platforms, else 'other'. 'other' on the server and while hydrating. */
export function useModKey(): 'mac' | 'other' {
  return useSyncExternalStore(
    noSubscribe,
    () => (isApple() ? 'mac' : 'other'),
    () => 'other',
  )
}

/** The command modifier as a key: ⌘ on Apple platforms, Ctrl elsewhere. */
export function ModKey({ className, ...props }: Omit<ComponentProps<'kbd'>, 'children'>) {
  const words = useLabels("kbd", kbdLabels)
  const mod = useModKey()
  return (
    <Kbd data-mod={mod} title={mod === 'mac' ? words.command : words.control} className={className} {...props}>
      {mod === 'mac' ? (
        <>
          <span aria-hidden="true">⌘</span>
          <span className="sr-only">{words.command}</span>
        </>
      ) : (
        <>
          <span aria-hidden="true">{words.ctrl}</span>
          <span className="sr-only">{words.control}</span>
        </>
      )}
    </Kbd>
  )
}
