// Synced from Evergreen (apps/docs/src/components/evergreen/lazy-part.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * lazyPart (0.3.6; on its own since 0.3.7): wraps a part's dynamic import, drawing a stand-in until
 * its script is in. Re-exported from lazy.tsx, whose entry points use it. Spec:
 * /foundations/script-cost.
 */
import * as React from 'react'
import type { ComponentType, ReactNode } from 'react'

export interface LazyPartOptions {
  /**
   * Draw the real part on the server (0.3.7), not the stand-in: the server loads the part's module
   * as this module is evaluated, so its HTML holds the part itself. In the browser that HTML is
   * kept as it is until the part's script is in (React keeps a server-drawn Suspense boundary
   * while it waits), so the page reads the same with and without the script and nothing shifts.
   * The part's module must load on the server. A part mounted later in the browser still shows
   * the stand-in until its script is in.
   */
  serverDraws?: boolean
}

/**
 * Wraps a part's dynamic import: the part when its script is in, `fallback(props)` until then.
 * For a product's own heavy parts too. Once loaded, the part renders at once (no stand-in) in
 * every later mount.
 */
export function lazyPart<P extends object>(load: () => Promise<ComponentType<P>>, fallback: (props: P) => ReactNode, options: LazyPartOptions = {}) {
  let ready: ComponentType<P> | null = null
  let loading: Promise<ComponentType<P>> | null = null
  const ensure = () => (loading ??= load().then((C) => (ready = C)))
  // A module already in answers React.lazy at once: a thenable that resolves as it is asked, so
  // React renders the part in the same pass instead of suspending for a microtask.
  const Part = React.lazy(() => {
    if (ready) {
      const C = ready
      return { then: (resolve: (m: { default: ComponentType<P> }) => void) => resolve({ default: C }) } as unknown as Promise<{ default: ComponentType<P> }>
    }
    return ensure().then((C) => ({ default: C }))
  })
  if (options.serverDraws && typeof window === 'undefined') void ensure().catch(() => undefined)
  function LazyPart(props: P) {
    return (
      <React.Suspense fallback={fallback(props)}>
        <Part {...(props as P & React.JSX.IntrinsicAttributes)} />
      </React.Suspense>
    )
  }
  return LazyPart
}
