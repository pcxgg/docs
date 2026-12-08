// Synced from Evergreen (apps/docs/src/components/evergreen/icon-provider.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * IconProvider: the icons Evergreen's own components draw (the mode switch's sun and moon, the
 * reader menu's sliders, the search lens, the bell, the account menu's items, menu arrows), taken
 * from the product's one icon module instead of lucide, so they play their icon motion.
 *
 *   <IconProvider icons={{ sun: <Icon name="sun" />, moon: <Icon name="moon" />, search: <Icon name="search" /> }}>
 *
 * - A name the provider leaves out falls back to the component's lucide icon, which carries
 *   `data-icon-motion="<name>"` so the whole-icon movement (a tilt, a swing, a hop) still plays;
 *   the two-layer movements need the product's duotone icons.
 * - Icons are decorative here (each control has its own name), so pass them aria-hidden.
 * - Names are the Evergreen icon-motion names (/foundations/icon-motion). Providers nest.
 */
import * as React from 'react'

/** The icons Evergreen's components ask for. */
export type EvergreenIconName =
  | 'sun'
  | 'moon'
  | 'contrast'
  | 'sliders'
  | 'search'
  | 'bell'
  | 'inbox'
  | 'menu'
  | 'x'
  | 'chev'
  | 'chev-right'
  | 'next'
  | 'back'
  | 'arrow-up'
  | 'user'
  | 'users'
  | 'user-plus'
  | 'sign-out'
  | 'store'
  | 'book'
  | 'msg'
  | 'megaphone'
  | 'cog'
  | 'history'

export type IconSet = Partial<Record<EvergreenIconName, React.ReactNode>>

const IconContext = React.createContext<IconSet>({})

export function IconProvider({ icons, children }: { icons: IconSet; children?: React.ReactNode }) {
  const parent = React.useContext(IconContext)
  const value = React.useMemo(() => ({ ...parent, ...icons }), [parent, icons])
  return <IconContext.Provider value={value}>{children}</IconContext.Provider>
}

/** Adds the motion name to a fallback icon element (lucide) so its whole-icon movement plays. */
function withMotion(name: EvergreenIconName, fallback: React.ReactNode): React.ReactNode {
  if (!React.isValidElement<{ 'data-icon-motion'?: string }>(fallback)) return fallback
  if (fallback.props['data-icon-motion']) return fallback
  return React.cloneElement(fallback, { 'data-icon-motion': name })
}

/** The product's icon for `name`, or the fallback with its motion name on it. */
export function useIcon(name: EvergreenIconName, fallback: React.ReactNode): React.ReactNode {
  const icons = React.useContext(IconContext)
  return icons[name] ?? withMotion(name, fallback)
}

/** Several icons at once: `const { sun, moon } = useIcons({ sun: <SunIcon />, moon: <MoonIcon /> })`. */
export function useIcons<K extends EvergreenIconName>(fallbacks: Record<K, React.ReactNode>): Record<K, React.ReactNode> {
  const icons = React.useContext(IconContext)
  const out = {} as Record<K, React.ReactNode>
  for (const name of Object.keys(fallbacks) as K[]) out[name] = icons[name] ?? withMotion(name, fallbacks[name])
  return out
}
