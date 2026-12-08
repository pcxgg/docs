// Synced from Evergreen (apps/docs/src/components/evergreen/mode-script.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * The mode's store and head script (0.3.7), apart from the switch: themeScript(), the storage
 * keys, the attribute store and useColorMode, with no menu or toggle group, so the script every
 * page renders in <head> does not bring the dropdown menu into its first script.
 * `mode-switch.tsx` re-exports all of it. Spec: /components/theme-switches.
 */
import * as React from 'react'

/* ---------- The store: one attribute on one element, remembered in localStorage ---------- */

export interface ThemeAttributeOptions<T extends string> {
  /** localStorage key. */
  storageKey: string
  /** The attribute on the target: data-theme, data-product. */
  attribute: string
  /** Every allowed value. Anything else in storage is ignored. */
  values: readonly T[]
  /** The value when nothing valid is stored or set. */
  fallback: T
  /** A value that removes the attribute instead of setting it (System for the mode). */
  unset?: T
  /** The element that carries the attribute. Default: document.documentElement. */
  target?: () => HTMLElement | null
  /**
   * What to write for a value: a string, or null to remove the attribute. Default: the value itself
   * (null for `unset`). When given, the attribute is output only and is never read back as the
   * value, so a resolved value (System written as "dark") cannot replace the stored choice.
   */
  resolve?: (value: T) => string | null
}

export interface ThemeAttributeStore<T extends string> {
  get: () => T
  set: (value: T) => void
  subscribe: (listener: () => void) => () => void
  /** The element the attribute is written to, or null on the server. */
  element: () => HTMLElement | null
  /** Write the current value to the element again (when what `resolve` returns has changed). */
  refresh: () => void
}

function readStorage(key: string): string | null {
  if (!key) return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string) {
  if (!key) return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* storage blocked: the choice lasts until reload */
  }
}

export function createThemeAttributeStore<T extends string>(options: ThemeAttributeOptions<T>): ThemeAttributeStore<T> {
  const { storageKey, attribute, values, fallback, unset, target, resolve } = options
  const listeners = new Set<() => void>()
  let value: T | null = null
  const element = () => (typeof document === 'undefined' ? null : (target?.() ?? document.documentElement))
  const valid = (v: string | null): v is T => v !== null && (values as readonly string[]).includes(v)
  const read = (): T => {
    const stored = readStorage(storageKey)
    if (valid(stored)) return stored
    if (!resolve) {
      // A server-rendered attribute counts as the value when nothing is stored.
      const attr = element()?.getAttribute(attribute) ?? null
      if (valid(attr)) return attr
    }
    return fallback
  }
  const apply = (v: T) => {
    const el = element()
    if (!el) return
    const out = resolve ? resolve(v) : v === unset ? null : v
    if (out === null) el.removeAttribute(attribute)
    else el.setAttribute(attribute, out)
  }
  const emit = () => {
    for (const l of listeners) l()
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key !== storageKey) return
    value = read()
    apply(value)
    emit()
  }
  return {
    element,
    refresh: () => {
      if (typeof window === 'undefined') return
      apply((value ??= read()))
    },
    get: () => (value ??= typeof window === 'undefined' ? fallback : read()),
    set: (v) => {
      value = v
      apply(v)
      writeStorage(storageKey, v)
      emit()
    },
    subscribe: (listener) => {
      if (listeners.size === 0) {
        window.addEventListener('storage', onStorage)
        // Without the head script the stored value is not on the element yet: put it there.
        value = read()
        apply(value)
      }
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) window.removeEventListener('storage', onStorage)
      }
    },
  }
}

const sharedStores = new Map<string, ThemeAttributeStore<string>>()

/** One store per key and attribute on the root, so every switch on the page agrees. */
export function useThemeAttributeStore<T extends string>(options: ThemeAttributeOptions<T>): ThemeAttributeStore<T> {
  // A scoped target gets its own store, made once; the root's is shared by every switch on the page.
  const [scoped] = React.useState(() => (options.target ? createThemeAttributeStore(options) : null))
  if (scoped) return scoped
  const id = `${options.storageKey}|${options.attribute}`
  let store = sharedStores.get(id) as ThemeAttributeStore<T> | undefined
  if (!store) {
    store = createThemeAttributeStore(options)
    sharedStores.set(id, store as unknown as ThemeAttributeStore<string>)
  }
  return store
}

/* ---------- The mode ---------- */

export type ColorMode = 'light' | 'dark' | 'system'
export type ResolvedMode = 'light' | 'dark'

export const MODE_STORAGE_KEY = 'eg-mode'
export const PRODUCT_STORAGE_KEY = 'eg-product'

const MODES = ['light', 'dark', 'system'] as const

export function subscribeScheme(listener: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  mq.addEventListener('change', listener)
  return () => mq.removeEventListener('change', listener)
}
export function systemMode(): ResolvedMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

const STATIC_MODE_STORE: ThemeAttributeStore<ColorMode> = { get: () => 'system', set: () => {}, subscribe: () => () => {}, element: () => null, refresh: () => {} }

/** System written out for a scoped element, which has no prefers-color-scheme fallback of its own. */
const resolveScoped = (v: ColorMode): string => (v === 'system' ? systemMode() : v)

/**
 * Where the mode lives. A scoped `target` must bring its own `storageKey`: sharing `eg-mode` with
 * the root would let a panel overwrite the page's choice.
 */
export type ModeTargetOptions = { target?: undefined; storageKey?: string } | { target: () => HTMLElement | null; storageKey: string }

export type UseColorModeOptions = ModeTargetOptions & {
  /** Read nothing and write nothing (a controlled switch). */
  disabled?: boolean
  attribute?: string
}

/** The stored mode, the mode in effect, and a setter. Every caller with the same key shares one value. */
export function useColorMode(options: UseColorModeOptions = {}) {
  const { disabled = false, attribute = 'data-theme', target } = options
  let storageKey = options.storageKey ?? MODE_STORAGE_KEY
  if (target && !options.storageKey) {
    // Untyped callers: never share the root's key; remember nothing instead.
    if (import.meta.env.DEV) console.warn('useColorMode: a scoped target needs its own storageKey; the choice is not remembered.')
    storageKey = ''
  }
  const live = useThemeAttributeStore<ColorMode>({
    storageKey,
    attribute,
    values: MODES,
    fallback: 'system',
    unset: 'system',
    target,
    // The root removes the attribute for System and lets the tokens' media query decide; a scoped
    // element always gets the mode in effect, and that attribute is never read back as the choice.
    resolve: target ? resolveScoped : undefined,
  })
  const store = disabled ? STATIC_MODE_STORE : live
  const mode = React.useSyncExternalStore(store.subscribe, store.get, () => 'system' as ColorMode)
  const system = React.useSyncExternalStore(subscribeScheme, systemMode, () => 'dark' as ResolvedMode)
  const resolved: ResolvedMode = mode === 'system' ? system : mode
  // A scoped element in System follows the device: write it again when the device changes. The
  // store writes its own current value, never this render's (which is 'system' during hydration).
  React.useEffect(() => {
    if (!disabled && target) store.refresh()
  }, [disabled, target, mode, system, store])
  return { mode, resolved, setMode: store.set }
}

/**
 * The script for <head> that applies the stored mode and product before the first paint.
 * Tiny and dependency-free; pass the same keys the switches use.
 */
export function themeScript({
  modeKey = MODE_STORAGE_KEY,
  productKey = PRODUCT_STORAGE_KEY,
  products = ['kovari', 'kovu', 'honedly'],
}: { modeKey?: string; productKey?: string | null; products?: readonly string[] } = {}): string {
  // JSON strings, with < escaped so a key can never close the script element.
  const k = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c')
  const productPart = productKey ? `var p=s(${k(productKey)});if(${k(products)}.indexOf(p)>-1)d.setAttribute('data-product',p);` : ''
  // System removes a server-rendered data-theme so the device preference decides.
  return `(function(){var d=document.documentElement;function s(n){try{return localStorage.getItem(n)}catch(e){return null}}var m=s(${k(modeKey)});if(m==='light'||m==='dark')d.setAttribute('data-theme',m);else if(m==='system')d.removeAttribute('data-theme');${productPart}})();`
}
