// Synced from Evergreen (apps/docs/src/components/evergreen/mode-switch.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Mode switch: Light, Dark or System, set as `data-theme` on <html> and remembered.
 * Spec: /components/theme-switches.
 *
 *   <ModeSwitch />                              // segmented: Light, Dark, System (with icons)
 *   <ModeSwitch variant="menu" />               // an icon button that opens a menu (headers)
 *   <ModeSwitch variant="toggle" />             // one icon button: Light <-> Dark (no System)
 *   <script dangerouslySetInnerHTML={{ __html: themeScript() }} />   // in <head>, before paint
 *
 * - The choice lives in localStorage (`eg-mode` by default) and on the root as `data-theme`.
 *   System removes the attribute, so the tokens' `prefers-color-scheme` fallback decides (dark when
 *   there is no preference). A blocked store only forgets the choice at reload; nothing throws.
 * - Every switch on the page (and in other tabs) shows the same value: they share one store.
 * - `themeScript()` applies the stored mode and product before the first paint, so there is no flash.
 *   Without it the switch still works; the page just paints in the system mode first.
 * - Segmented: the segmented control's track (sunken, 1px border-subtle, 2px padding), segments
 *   at the control height with a 16px icon and a 13px 500 label. Selected: surface-3, text-primary,
 *   a 1px inset edge of text-primary mixed 45% into the track (3:1 or more against it) and shadow-sm. `labels={false}` keeps the icons only; each segment keeps its name (aria-label) and a
 *   title. Labels never wrap; under 240px use `labels={false}` or the menu.
 * - Menu: a ghost icon button (square at the control height) showing the mode in effect, with a
 *   radio menu. Toggle: a ghost icon button; its name says what it will do ("Switch to light mode").
 * - Controlled with `value` and `onValueChange`: then nothing is stored or applied; you do it.
 */
import * as React from 'react'
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useLabels } from './labels'
import { useIcons } from './icon-provider'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '../ui/dropdown-menu'
import type { FirstPaintItemAction } from '../ui/dropdown-menu'
import type { LabelArg } from './labels'


/** The words this file prints, in English. */
export const modeSwitchLabels = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  /** The group's name (and the menu's heading). */
  colorMode: 'Color mode',
  /** The toggle's name: what pressing it does. */
  switchTo: (mode: ResolvedMode) => `Switch to ${mode} mode`,
  /** The menu trigger's name: the group and the mode in effect. */
  menuName: (group: LabelArg, mode: LabelArg) => `${group}: ${mode}`,
}
export type ModeSwitchLabels = typeof modeSwitchLabels

// The store, the keys and themeScript live in mode-script.ts (0.3.7); everything stays importable from here.
export * from './mode-script'
import { subscribeScheme, systemMode, useColorMode } from './mode-script'
import type { ColorMode, ModeTargetOptions, ResolvedMode } from './mode-script'

/* ---------- The switch ---------- */

/** The segmented track, shared with the product switch so the two sit side by side as one family. */
export const switchTrackClass = cn(
  'group/switch inline-flex w-fit max-w-full min-w-0 items-stretch gap-0.5 rounded-control border border-line-subtle bg-surface-sunken p-0.5',
  'data-[disabled]:opacity-(--eg-opacity-disabled)',
)
// sm is 44px tall on touch, as a small button is (0.3.5): two small tracks a gap apart would
// otherwise share their segments' 44px hit areas.
export const switchTrackSize = { sm: 'h-control-sm pointer-coarse:h-11', md: 'h-control-md' } as const

export const switchItemClass = cn(
  'press relative inline-flex min-w-0 shrink items-center justify-center gap-1.5 rounded-[calc(var(--eg-radius-control)-2px)] px-2.5 text-sm leading-none font-medium whitespace-nowrap text-fg-muted',
  'state-hover:text-fg-primary motion-safe:state-active:translate-y-px',
  'state-selected:bg-surface-3 state-selected:text-fg-primary state-selected:shadow-[inset_0_0_0_1px_var(--eg-segment-selected-edge),var(--eg-shadow-sm)]',
  'state-focus:outline-offset-0',
  'state-disabled:cursor-default state-disabled:opacity-(--eg-opacity-disabled)',
  '[&_svg]:pointer-events-none [&_svg]:size-icon-md [&_svg]:shrink-0',
  // 44px tall hit area on touch screens without changing the drawn size.
  'pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-[calc((100%-var(--eg-size-touch))/2)] pointer-coarse:after:bottom-[calc((100%-var(--eg-size-touch))/2)] pointer-coarse:after:content-[""]',
)

export type ModeSwitchProps = ModeTargetOptions & {
  variant?: 'segmented' | 'menu' | 'toggle'
  /** Offer System (default true). The toggle never offers it. */
  system?: boolean
  /** Segmented only: show the words beside the icons (default true). */
  labels?: boolean
  size?: 'sm' | 'md'
  /** Segmented only: share the full width equally (phones, settings rows on phones). */
  fullWidth?: boolean
  /** Controlled: the mode to show. Nothing is stored or applied; handle it in onValueChange. */
  value?: ColorMode
  onValueChange?: (mode: ColorMode) => void
  disabled?: boolean
  /** The group's name. Default "Color mode". */
  label?: string
  /**
   * The words for each mode (visible labels, segment names and titles, the menu's items and its
   * button name). Defaults: Light, Dark, System. For a product that words everything from its own
   * message catalog.
   */
  optionLabels?: Partial<Record<ColorMode, string>>
  /** Toggle only: the button's name for the mode it switches to. Default "Switch to {mode} mode". */
  toggleLabel?: (next: ResolvedMode) => string
  className?: string
  /** Docs only: force a state on one segment, e.g. { value: 'light', state: 'hover' }. */
  forceItem?: { value: string; state: string }
  /**
   * Menu only (0.3.7): what choosing a mode does before the script, as a link (`href`) or a form
   * post (`action`, `fields`) per mode, e.g. `(m) => ({ href: `/_shell/mode?set=${m}` })`. Without
   * it, choosing waits for the script.
   */
  firstPaintAction?: (mode: ColorMode) => FirstPaintItemAction
}

function useModeValue({ value, onValueChange, where }: Pick<ModeSwitchProps, 'value' | 'onValueChange'> & { where: ModeTargetOptions }) {
  const controlled = value !== undefined
  const stored = useColorMode({ ...where, disabled: controlled })
  const system = React.useSyncExternalStore(subscribeScheme, systemMode, () => 'dark' as ResolvedMode)
  const mode = controlled ? value : stored.mode
  const resolved: ResolvedMode = mode === 'system' ? (controlled ? system : stored.resolved) : mode
  const setMode = (m: ColorMode) => {
    if (!controlled) stored.setMode(m)
    onValueChange?.(m)
  }
  return { mode, resolved, setMode }
}

export function ModeSwitch({
  variant = 'segmented',
  system = true,
  labels = true,
  size = 'sm',
  fullWidth = false,
  value,
  onValueChange,
  storageKey,
  target,
  disabled,
  label: labelProp,
  optionLabels,
  toggleLabel,
  className,
  forceItem,
  firstPaintAction,
}: ModeSwitchProps) {
  const words = useLabels('mode-switch', modeSwitchLabels)
  const label = labelProp ?? words.colorMode
  const icon = useIcons({ sun: <SunIcon aria-hidden="true" />, moon: <MoonIcon aria-hidden="true" />, contrast: <MonitorIcon aria-hidden="true" /> })
  const ICON: Record<ColorMode, React.ReactNode> = { light: icon.sun, dark: icon.moon, system: icon.contrast }
  const word = (m: ColorMode) => optionLabels?.[m] ?? words[m]
  // Rebuilt from the destructured props; the union type has already checked the pair at the call site.
  const where = (target ? { target, storageKey } : { storageKey }) as ModeTargetOptions
  const { mode, resolved, setMode } = useModeValue({ value, onValueChange, where })
  const options: ColorMode[] = system ? ['light', 'dark', 'system'] : ['light', 'dark']
  // Without System on offer, show the mode in effect as the selected one.
  const shown: ColorMode = !system && mode === 'system' ? resolved : mode

  if (variant === 'toggle') {
    const nextMode: ResolvedMode = resolved === 'dark' ? 'light' : 'dark'
    // The icon and the name both say what pressing it does.
    const name = toggleLabel ? toggleLabel(nextMode) : words.switchTo(nextMode)
    return (
      <Button
        variant="ghost"
        size={size === 'sm' ? 'icon-sm' : 'icon'}
        aria-label={name}
        title={name}
        disabled={disabled}
        data-slot="mode-switch"
        className={className}
        onClick={() => setMode(nextMode)}
        icon={ICON[nextMode]}
      />
    )
  }

  if (variant === 'menu') {
    // Named from what the menu marks as checked, so the two never disagree (System hidden: the mode in effect).
    const name = words.menuName(label, word(shown))
    return (
      // A <details> menu before the script (0.3.6): it opens at first paint and shows the mode in
      // effect; choosing one needs the script that applies and remembers it, or `firstPaintAction`.
      <DropdownMenu firstPaint firstPaintAlign="end">
        <DropdownMenuTrigger asChild disabled={disabled}>
          <Button variant="ghost" size={size === 'sm' ? 'icon-sm' : 'icon'} aria-label={name} title={name} data-slot="mode-switch" className={className} icon={ICON[resolved]} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[min(180px,var(--radix-dropdown-menu-content-available-width))]">
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={shown} onValueChange={(v) => setMode(v as ColorMode)}>
            {options.map((m) => {
              const text = word(m)
              return (
                <DropdownMenuRadioItem key={m} value={m} firstPaintAction={firstPaintAction?.(m)}>
                  <span aria-hidden="true" className="inline-flex shrink-0 text-fg-muted [&_svg]:size-icon-md">{ICON[m]}</span>
                  {text}
                </DropdownMenuRadioItem>
              )
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <ToggleGroupPrimitive.Root
      type="single"
      data-slot="mode-switch"
      aria-label={label}
      value={shown}
      disabled={disabled}
      onValueChange={(v) => {
        if (v) setMode(v as ColorMode)
      }}
      className={cn(switchTrackClass, switchTrackSize[size], fullWidth && 'flex w-full', className)}
    >
      {options.map((m) => {
        const text = word(m)
        return (
          <ToggleGroupPrimitive.Item
            key={m}
            value={m}
            aria-label={labels ? undefined : text}
            title={text}
            data-force-state={forceItem?.value === m ? forceItem.state : undefined}
            className={cn(switchItemClass, !labels && 'aspect-square px-0 pointer-coarse:aspect-auto pointer-coarse:min-w-11', fullWidth && 'flex-1 basis-0')}
          >
            {ICON[m]}
            {labels ? <span className="min-w-0 truncate">{text}</span> : null}
          </ToggleGroupPrimitive.Item>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
