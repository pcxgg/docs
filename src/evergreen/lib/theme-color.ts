// Synced from Evergreen (apps/docs/src/lib/theme-color.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * theme-color and color-scheme meta tags per product and mode. Spec:
 * /foundations/base-surfaces-2#theme-color.
 *
 *   // TanStack Start root route, a chosen mode: one tag, safe in head.meta
 *   head: () => ({ meta: [...pageMeta, ...themeColorMeta({ product: 'kovari', mode: 'dark' })] })
 *
 *   // Mode 'system' gives two theme-color tags (one per scheme). TanStack's head keeps one meta per
 *   // name, so only one would survive: render these as raw <meta> elements in the root document's
 *   // <head> instead, e.g. themeColorMeta({ product, mode: 'system' }).map((m) => <meta key={`${m.name} ${m.media ?? ""}`} {...m} />)
 *
 *   // When the visitor switches mode in the app, keep the browser chrome in step
 *   syncThemeColor({ product: 'kovari', mode: 'light' })
 *
 * syncThemeColor removes and re-adds nodes, so never call it on tags React rendered: React would
 * lose track of them. For React-rendered tags, rewrite their `content` instead, as
 * lib/appearance.tsx does.
 *
 * The browser paints its own chrome (the address bar on phones, the title bar of an installed app,
 * the task switcher) in theme-color. Evergreen sets it to the canvas, the color the top of every
 * page is, so the chrome and the header read as one surface: never the brand green, which would
 * make the chrome look like a button. color-scheme tells the browser which of its own surfaces
 * (the first paint before CSS, form controls, scrollbars) to draw dark or light.
 *
 * mode 'system' (follow the device): one tag per scheme with a media query, and
 * color-scheme "dark light". A chosen mode: one tag, no media, and color-scheme that mode only.
 */
import { resolve } from '../tokens/src/index.ts'
import type { Mode, Product } from '../tokens/src/index.ts'

export type ThemeColorMode = Mode | 'system'

export interface MetaTag {
  name: string
  content: string
  media?: string
}

/** The theme-color value for one product and mode: the canvas. */
export function themeColor(product: Product, mode: Mode): string {
  return resolve('surface-canvas', product, mode)
}

/** The meta tags for a page's head (TanStack Start `meta`, or render them as <meta> yourself). */
export function themeColorMeta({ product, mode }: { product: Product; mode: ThemeColorMode }): MetaTag[] {
  if (mode === 'system') {
    return [
      { name: 'color-scheme', content: 'dark light' },
      { name: 'theme-color', content: themeColor(product, 'dark'), media: '(prefers-color-scheme: dark)' },
      { name: 'theme-color', content: themeColor(product, 'light'), media: '(prefers-color-scheme: light)' },
    ]
  }
  return [
    { name: 'color-scheme', content: mode },
    { name: 'theme-color', content: themeColor(product, mode) },
  ]
}

/**
 * Replaces the document's color-scheme and theme-color meta tags with the ones for this product
 * and mode. Call it when the visitor changes mode (or product, in a multi-product shell).
 */
export function syncThemeColor({ product, mode }: { product: Product; mode: ThemeColorMode }, doc: Document = document): void {
  for (const el of doc.head.querySelectorAll('meta[name="theme-color"], meta[name="color-scheme"]')) el.remove()
  for (const tag of themeColorMeta({ product, mode })) {
    const el = doc.createElement('meta')
    el.name = tag.name
    el.content = tag.content
    if (tag.media) el.media = tag.media
    doc.head.appendChild(el)
  }
}
