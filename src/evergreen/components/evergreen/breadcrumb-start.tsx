// Synced from Evergreen (apps/docs/src/components/evergreen/breadcrumb-start.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * BreadcrumbStartProvider: the start of every breadcrumb trail below it, set once in the shell
 * (0.3.8). The site's root crumb (an option staff set, "Kovari Home") and the section's entry from
 * the shell's navigation ("Community") are known in one place, not on each page.
 *
 *   <BreadcrumbStartProvider crumbs={[{ label: 'Kovari Home', href: '/browse/' }, { label: 'Forums', href: '/forums/' }]}>
 *     <PageHeader title="Island reset" breadcrumb={[{ label: 'Forums', href: '/forums/' }, { label: 'SkyBlock Core', href: '/f/12/' }]} />
 *   </BreadcrumbStartProvider>
 *   // Kovari Home > Forums > SkyBlock Core: the page's own "Forums" repeats the start and is dropped.
 *
 * - The start goes before the page's own crumbs. Page crumbs at the front of its trail that repeat
 *   a start crumb (the same href, or the same label when either has no href) are dropped, so a page
 *   that still names its section never shows it twice.
 * - PageHeader and DiscoveryHeader read it when the page passes a trail (an array, empty included).
 *   A page with no breadcrumb at all (a home page) shows none. `breadcrumbStart={false}` on the
 *   header leaves the start out for one page; a nested provider replaces the start for a subtree.
 * - A hand-built trail (the Breadcrumb primitives) reads it with `useBreadcrumbTrail(own)`.
 * - Structured data (JSON-LD BreadcrumbList) should use the same `withBreadcrumbStart` result.
 */
import * as React from 'react'

export interface BreadcrumbStartCrumb {
  label: string
  /** Leave out for a grouping that is not a page. */
  href?: string
}

const StartContext = React.createContext<readonly BreadcrumbStartCrumb[]>([])

export interface BreadcrumbStartProviderProps {
  /** Outermost first: the site's root, then the section. Replaces an outer provider's start. */
  crumbs: readonly BreadcrumbStartCrumb[]
  children?: React.ReactNode
}

export function BreadcrumbStartProvider({ crumbs, children }: BreadcrumbStartProviderProps) {
  return <StartContext.Provider value={crumbs}>{children}</StartContext.Provider>
}

/** The start crumbs in effect (empty without a provider). */
export function useBreadcrumbStart(): readonly BreadcrumbStartCrumb[] {
  return React.useContext(StartContext)
}

function same(a: BreadcrumbStartCrumb, b: BreadcrumbStartCrumb): boolean {
  if (a.href && b.href) return normalize(a.href) === normalize(b.href)
  return a.label.trim().toLowerCase() === b.label.trim().toLowerCase()
}

function normalize(href: string): string {
  return href.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
}

/** The start, then the page's crumbs without the leading ones that repeat a start crumb. */
export function withBreadcrumbStart<T extends BreadcrumbStartCrumb>(start: readonly BreadcrumbStartCrumb[], trail: readonly T[]): Array<T | BreadcrumbStartCrumb> {
  if (!start.length) return [...trail]
  let from = 0
  while (from < trail.length && start.some((s) => same(s, trail[from]!))) from++
  return [...start, ...trail.slice(from)]
}

/** A hand-built trail with the provider's start in front (see `withBreadcrumbStart`). */
export function useBreadcrumbTrail<T extends BreadcrumbStartCrumb>(trail: readonly T[]): Array<T | BreadcrumbStartCrumb> {
  const start = useBreadcrumbStart()
  return React.useMemo(() => withBreadcrumbStart(start, trail), [start, trail])
}
