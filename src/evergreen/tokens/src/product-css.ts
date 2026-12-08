// Synced from Evergreen (packages/tokens/src/product-css.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * One product's tokens as a plain stylesheet: custom properties only, no Tailwind layers, no other
 * product. For pages served with no build (a Worker's error, maintenance or legal page, an email
 * preview). Dark is the default; light applies under `data-theme="light"` or, with no
 * `data-theme` on the root, when the device prefers light (the same rule as roles.css).
 *
 * Every value is resolved (no primitive references), so the sheet stands alone. Hand-written: the
 * generator (scripts/generate.ts) and `productCss()` in src/index.ts both call it.
 */
export interface ProductCssValues {
  dark: Readonly<Record<string, string>>
  light: Readonly<Record<string, string>>
}

const decls = (values: Readonly<Record<string, string>>, indent: string) =>
  Object.entries(values)
    // Theme inputs (base-*) are only read by other roles, which are resolved already.
    .filter(([k]) => !k.startsWith('base-'))
    .map(([k, v]) => `${indent}--eg-${k}: ${v};`)
    .join('\n')

/** A product's name as people write it: Kovari, Kovu, Honedly, PCX. */
export function productName(product: string): string {
  return product === 'pcx' ? 'PCX' : `${product[0]!.toUpperCase()}${product.slice(1)}`
}

export function buildProductCss(product: string, values: ProductCssValues, scales: Readonly<Record<string, string>>): string {
  // Scales a product theme does not set (type, space, z, motion ...). Theme-set ones (radius-panel,
  // duration-fast) are in `values`, per mode, and win by coming later.
  const scaleDecls = Object.entries(scales)
    .map(([k, v]) => `  --eg-${k}: ${v};`)
    .join('\n')
  return `/* ${productName(product)} tokens as plain custom properties, for pages with no build (no Tailwind, no other product).
   Dark by default; light under [data-theme="light"], or when the device prefers light and the root has no data-theme. */
:root {
${scaleDecls}
}
:root,
[data-theme="dark"] {
  color-scheme: dark;
${decls(values.dark, '  ')}
}
[data-theme="light"] {
  color-scheme: light;
${decls(values.light, '  ')}
}
@media (prefers-color-scheme: light) {
  :root:not([data-theme]) {
    color-scheme: light;
${decls(values.light, '    ')}
  }
}
`
}
