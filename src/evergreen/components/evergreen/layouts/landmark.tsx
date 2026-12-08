// Synced from Evergreen (apps/docs/src/components/evergreen/layouts/landmark.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * The landmark switch every Evergreen layout uses (0.3.7: apart from layout-primitives' drawer, so
 * a footer or a focused flow does not bring the Radix dialog). Layouts render real landmarks
 * (header, nav, main, aside, footer); inside a page that already has them, wrap the layout in
 * <LayoutEmbedded> and it renders plain elements with the same structure instead.
 * Re-exported from layout-primitives.tsx.
 */
import { createContext, useContext } from 'react'
import type { ComponentProps, ElementType, ReactNode } from 'react'

const EmbeddedContext = createContext(false)

/** Renders layouts inside it without landmark elements (for specimens inside another page). */
export function LayoutEmbedded({ children }: { children: ReactNode }) {
  return <EmbeddedContext.Provider value={true}>{children}</EmbeddedContext.Provider>
}

export function useLayoutEmbedded(): boolean {
  return useContext(EmbeddedContext)
}

type LandmarkTag = 'header' | 'main' | 'aside' | 'footer' | 'nav'

/** A landmark element, or a div with the same props when the layout is embedded. Nav stays nav. */
export function Landmark({ as, ...props }: { as: LandmarkTag } & ComponentProps<'div'>) {
  const embedded = useLayoutEmbedded()
  const Tag: ElementType = embedded && as !== 'nav' ? 'div' : as
  return <Tag {...props} />
}
