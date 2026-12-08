// Synced from Evergreen (apps/docs/src/components/evergreen/labels.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Labels: every word an Evergreen component prints, overridable from one place.
 *
 * Each component keeps its English defaults in one exported object (`accountPanelLabels`,
 * `carouselLabels`, ...) and reads its words through `useLabels(id, defaults, props.labels)`.
 * A product passes its own message catalog once, near the root:
 *
 *     <LabelsProvider labels={{ carousel: { pause: t('slides.pause') }, 'account-panel': {...} }}>
 *
 * Order of precedence: the defaults, then the nearest provider's entry for the component's id,
 * then the component's own `labels` prop (and the older single-word props such as `closeLabel`).
 * A word that needs a value (a count, a name) is a function: `slide: (n, total) => ...`.
 * Providers nest; an inner one merges over the outer one per component.
 *
 * The ids are the component file's path under components/evergreen (or `ui/<file>` for the
 * shadcn components), so `admin/member-admin`, `store/search-hero`, `ui/dropdown-menu`.
 * `labels.test.ts` fails a component that renders a string literal that is not one of these.
 */

import * as React from "react"

/** A value a word can take: interpolated into a sentence. */
export type LabelArg = string | number

/**
 * One word or sentence: a string, or a function that builds it from values. A function may return
 * markup (a sentence with a link in it) where the component renders it as content, never as a name.
 * A table of words by value (status reasons by code) is a record; a catalog replaces it whole, and
 * the component falls back to its default for a value the record leaves out.
 */
export type LabelValue = string | ((...args: never[]) => React.ReactNode) | Readonly<Record<string | number, string>>

/** A component's words, keyed by name. */
export type LabelSet = Record<string, LabelValue>

/** A product's catalog: component id to the words it overrides. */
export type LabelCatalog = Record<string, Partial<LabelSet> | undefined>

const LabelsContext = React.createContext<LabelCatalog>({})
const LocaleContext = React.createContext<string | undefined>(undefined)

/** The locale components format dates and numbers in when nothing says otherwise. */
export const DEFAULT_FORMAT_LOCALE = "en-US"

export interface LabelsProviderProps {
  /** Words per component id. Missing words fall back to the component's English default. */
  labels: LabelCatalog
  /**
   * The reader's format locale (a BCP 47 tag, "de-DE"), for the dates and numbers components write
   * (0.3.8). Left out, an outer provider's applies, then "en-US". A component's own `locale` prop wins.
   */
  locale?: string
  children?: React.ReactNode
}

/** Supplies a message catalog (and optionally the format locale) to every Evergreen component below it. */
export function LabelsProvider({ labels, locale, children }: LabelsProviderProps) {
  const parent = React.useContext(LabelsContext)
  const value = React.useMemo(() => mergeCatalogs(parent, labels), [parent, labels])
  const inner = <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
  return locale ? <LocaleContext.Provider value={locale}>{inner}</LocaleContext.Provider> : inner
}

/**
 * The locale to format dates and numbers in: the component's own `locale` prop, else the nearest
 * LabelsProvider's `locale`, else "en-US".
 */
export function useFormatLocale(own?: string): string {
  const fromProvider = React.useContext(LocaleContext)
  return own ?? fromProvider ?? DEFAULT_FORMAT_LOCALE
}

/** Merges two catalogs per component id; `over` wins word by word. */
export function mergeCatalogs(base: LabelCatalog, over: LabelCatalog): LabelCatalog {
  const out: LabelCatalog = { ...base }
  for (const id of Object.keys(over)) out[id] = { ...base[id], ...over[id] }
  return out
}

function defined<T extends object>(value: T | undefined): Partial<T> {
  if (!value) return {}
  const out: Partial<T> = {}
  for (const key of Object.keys(value) as (keyof T)[]) if (value[key] !== undefined) out[key] = value[key]
  return out
}

/**
 * Resolves a component's words without React: defaults, then the catalog's entry, then overrides.
 * For code that renders outside a component (static HTML, emails).
 */
export function resolveLabels<T extends object>(
  catalog: LabelCatalog | undefined,
  id: string,
  defaults: T,
  ...overrides: (Partial<T> | undefined)[]
): T {
  let out = { ...defaults, ...(defined(catalog?.[id]) as Partial<T>) }
  for (const o of overrides) out = { ...out, ...defined(o) }
  return out
}

/**
 * A component's words: its defaults, then the provider's entry for `id`, then `overrides`.
 * Without overrides the result keeps its identity from render to render (it changes only when the
 * catalog does), so it can sit in an effect's or a memo's dependencies.
 */
export function useLabels<T extends object>(id: string, defaults: T, ...overrides: (Partial<T> | undefined)[]): T {
  const entry = React.useContext(LabelsContext)[id]
  const base = React.useMemo(() => ({ ...defaults, ...(defined(entry) as Partial<T>) }), [defaults, entry])
  const given = overrides.filter((o): o is Partial<T> => !!o && Object.values(o).some((v) => v !== undefined))
  if (!given.length) return base
  return given.reduce<T>((out, o) => ({ ...out, ...defined(o) }), base)
}

/** The catalog in effect, for a component that passes words on to code outside React. */
export function useLabelCatalog(): LabelCatalog {
  return React.useContext(LabelsContext)
}

export interface LabelScopeProps {
  /** The component id the words belong to. */
  id: string
  /** The component's `labels` prop; nothing changes when it is undefined. */
  labels?: Partial<LabelSet>
  children?: React.ReactNode
}

/**
 * Hands a component's `labels` prop to every part below it that reads the same id, so a
 * component made of several parts takes its words in one prop.
 */
export function LabelScope({ id, labels, children }: LabelScopeProps) {
  if (!labels) return <>{children}</>
  return <LabelsProvider labels={{ [id]: labels }}>{children}</LabelsProvider>
}
