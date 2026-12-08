// Synced from Evergreen (packages/tokens/src/native/honedly.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Honedly native export: Evergreen's resolved Honedly values written in the DTCG shape that
 * Honedly's Style Dictionary build reads (packages/design/tokens/*.json in the Honedly repo:
 * `$value` is the light value, `$extensions["com.honedly"].dark` the dark one, and the same
 * `name`, `native`, `section`, `group`, `kotlin` and `nativePrefix` fields). Dropped over that
 * folder, the unchanged build writes HonedColor, HonedPalette, HonedType, HonedSpacing and
 * HonedRadius with Evergreen's values and the same member names.
 *
 * Every value comes from `resolved.honedly` (or the primitives, for the two ramps), so it moves
 * when Evergreen moves; `scripts/export-honedly.ts` writes the files and
 * `test/honedly-native.test.ts` fails when they drift. Each token also carries
 * `$extensions["com.evergreen"]`: the Evergreen token it comes from, and for motion the SwiftUI
 * and Compose values.
 *
 * Nothing here reads or changes the Honedly repository.
 */
import { primitives, resolved, scales } from '../index.ts'
import type { Mode, RoleName, ThemeTokenName } from '../index.ts'
import { authored, parseColor, withAlpha } from './color.ts'
import type { Rgba } from './color.ts'

type Token = RoleName | ThemeTokenName
const H = 'com.honedly'
const E = 'com.evergreen'

/** A token's final value in the Honedly theme. */
export function honedly(name: Token, mode: Mode): string {
  const v = (resolved.honedly[mode] as Record<string, string>)[name]
  if (v === undefined) throw new Error(`resolved.honedly.${mode} has no ${name}`)
  return v
}

/* ------------------------------------------------------------------ colors */

/** Where a color comes from: an Evergreen role, a fixed alias kept from Honedly, or a computation. */
type ColorSource =
  | { role: Token; alpha?: number; mix?: never; alias?: never }
  | { mix: [Token, number, Token]; alpha?: number; role?: never; alias?: never }
  | { alias: string; role?: never; mix?: never; alpha?: never }

export interface NativeColor {
  /** Key inside its group, as in Honedly's palette.json. */
  key: string
  /** CSS variable Honedly's web build writes; absent for native-only tokens. */
  name?: string
  /** Swift and Kotlin member; absent for web-only tokens. */
  native?: string
  section: 'root' | 'native'
  source: ColorSource
  description?: string
  /** Why the mapping is what it is, for the docs page and the adoption plan. */
  note?: string
  /** Added by Evergreen (not in Honedly's palette today). */
  added?: boolean
}

export interface NativeColorGroup {
  key: string
  label: string
  tokens: NativeColor[]
}

const c = (key: string, name: string | undefined, native: string | undefined, source: ColorSource, extra: Partial<NativeColor> = {}): NativeColor => ({
  key,
  ...(name ? { name } : {}),
  ...(native ? { native } : {}),
  section: 'root',
  source,
  ...extra,
})

/** Honedly's palette.json, group by group, in its order, with the Evergreen source of each value. */
export const PALETTE: NativeColorGroup[] = [
  {
    key: 'macros-domain-cc',
    label: 'Macros / domain (--cc-*)',
    tokens: [
      c('cc-protein', '--cc-protein', 'protein', { role: 'data-macro-protein' }),
      c('cc-carbs', '--cc-carbs', 'carbs', { role: 'data-macro-carbs' }),
      c('cc-fat', '--cc-fat', 'fat', { role: 'data-macro-fat' }),
      c('cc-calories', '--cc-calories', 'calories', { role: 'data-macro-calories' }),
      c('cc-weight', '--cc-weight', 'weight', { role: 'data-2' }, { note: 'Weight is data 2 (blue), as on the web.' }),
      c('cc-bodyFat', '--cc-bodyFat', 'bodyFat', { role: 'data-macro-fat' }, { note: 'Proposed: shares fat\'s violet, as today.' }),
      c('cc-waist', '--cc-waist', 'waist', { role: 'data-5' }),
      c('cc-hydration', '--cc-hydration', 'water', { role: 'data-6' }),
      c('cc-climbing', '--cc-climbing', 'climbing', { role: 'data-3' }, { note: 'Proposed: orange has no Evergreen ramp, so climbing takes data 3 (amber). Owner decision.' }),
      c('cc-cardio', '--cc-cardio', 'cardio', { role: 'data-macro-calories' }, { note: 'Proposed: shares calories\' sky, as today.' }),
      c('cc-strength', '--cc-strength', 'strength', { role: 'data-macro-fat' }, { note: 'Proposed: shares fat\'s violet, as today.' }),
      c('cc-achievement', '--cc-achievement', 'achievement', { role: 'data-5' }, { note: 'Proposed: data 5 (pink), as today.' }),
      c('cc-sleep', '--cc-sleep', 'sleep', { role: 'data-2' }, { note: 'Proposed: indigo has no Evergreen ramp, so sleep takes data 2 (blue). Owner decision.' }),
    ],
  },
  {
    key: 'chart-structural-cc-grid-tick-goalline-muted-empty',
    label: 'Chart structural (--cc-grid/tick/goalLine/muted/empty)',
    tokens: [
      c('cc-muted', '--cc-muted', 'ccMuted', { role: 'data-muted' }),
      c('cc-grid', '--cc-grid', 'ccGrid', { role: 'data-grid' }),
      c('cc-tick', '--cc-tick', 'ccTick', { role: 'data-axis' }),
      c('cc-goalLine', '--cc-goalLine', 'ccGoalLine', { role: 'data-muted' }, { note: 'Drawn dashed 4 4.' }),
      c('cc-empty', '--cc-empty', 'ccEmpty', { role: 'data-grid' }),
    ],
  },
  {
    key: 'streak-heatmap',
    label: 'Streak heatmap',
    tokens: [
      c('cc-heat-0', '--cc-heat-0', undefined, { role: 'data-heat-0' }, { description: 'empty-cell backstop — iOS intentionally renders .clear + hairline border instead' }),
      c('cc-heat-1', '--cc-heat-1', 'heat1', { role: 'data-heat-1' }),
      c('cc-heat-2', '--cc-heat-2', 'heat2', { role: 'data-heat-2' }),
      c('cc-heat-3', '--cc-heat-3', 'heat3', { role: 'data-heat-3' }),
      c('cc-heat-4', '--cc-heat-4', 'heat4', { role: 'data-heat-4' }),
    ],
  },
  {
    key: 'surfaces-honed-bg-card',
    label: 'Surfaces (--honed-bg/card/…)',
    tokens: [
      c('honed-bg', '--honed-bg', 'bg', { role: 'surface-canvas' }),
      c('honed-bg-sunk', '--honed-bg-sunk', 'bgSunk', { role: 'surface-sunken' }, { note: 'Light changes from white to paper 2.' }),
      c('honed-card', '--honed-card', 'card', { role: 'surface-1' }),
      c('honed-card-2', '--honed-card-2', 'card2', { role: 'surface-2' }, { note: 'Dark changes from white at 2% to solid graphite 1.' }),
      c('honed-card-tint', '--honed-card-tint', 'cardTint', { role: 'action-selected' }),
      c('honed-card-tint-border', '--honed-card-tint-border', 'cardTintBorder', { role: 'action-selected-edge' }, { note: 'Translucent green becomes the solid selected edge.' }),
    ],
  },
  {
    key: 'lines',
    label: 'Lines',
    tokens: [
      c('honed-border', '--honed-border', 'border', { role: 'border-subtle' }, { note: 'Translucent hairline becomes the shared solid one.' }),
      c('honed-border-soft', '--honed-border-soft', 'borderSoft', { role: 'border-subtle' }, { note: 'Folds into the one hairline.' }),
      c('honed-divider', '--honed-divider', 'divider', { role: 'divider-subtle' }),
      c('honed-scrollbar', '--honed-scrollbar', undefined, { role: 'scrollbar-thumb' }),
      c('honed-scrollbar-hover', '--honed-scrollbar-hover', undefined, { role: 'scrollbar-thumb-hover' }),
    ],
  },
  {
    key: 'text',
    label: 'Text',
    tokens: [
      c('honed-text', '--honed-text', 'text', { role: 'text-primary' }),
      c('honed-text-2', '--honed-text-2', 'text2', { role: 'text-secondary' }),
      c('honed-text-muted', '--honed-text-muted', 'textMuted', { role: 'text-muted' }, { note: 'Dark rises from ink 400 (4.34:1) to ink 325, which keeps 4.5:1.' }),
      c('honed-text-dim', '--honed-text-dim', 'textDim', { role: 'text-muted' }, { note: 'Content never goes fainter than muted.' }),
    ],
  },
  {
    key: 'interactive-states-chrome',
    label: 'Interactive states / chrome',
    tokens: [
      c('honed-hover', '--honed-hover', 'hover', { role: 'surface-hover' }),
      c('honed-active', '--honed-active', 'active', { role: 'action-selected' }),
      c('honed-island-overlay', '--honed-island-overlay', 'islandOverlay', { role: 'surface-scrim' }, { note: 'Light changes from a white wash to the ink scrim.' }),
      c('honed-tabbar', '--honed-tabbar', 'tabbar', { mix: ['surface-1', 0.7, 'surface-canvas'], alpha: 0.95 }, { note: 'The web bar\'s color (surface 1 at 70% over the canvas) at 95%, so iOS\'s material still shows through.' }),
    ],
  },
  {
    key: 'brand',
    label: 'Brand',
    tokens: [
      {
        key: 'brand-fill',
        native: 'brand',
        section: 'native',
        source: { role: 'action-primary' },
        description: 'constant fill (buttons/rings/progress) — identical in both themes',
        note: 'Buttons take action primary (green 575), so the white label passes 4.5:1. Rings and progress take accent.',
      },
      c('honed-brand-accent', '--honed-brand-accent', 'brandAccent', { role: 'action-text' }, {
        description: 'on-surface brand accent for text/icons — darker in light for contrast, lighter in dark',
        note: 'Also the current tab (replaces brand 300, 1.9:1 in light).',
      }),
    ],
  },
  {
    key: 'macro-aliases-web-only-spec-quoted-var-names-for-tile-kpicell',
    label: 'Macro aliases (web-only — spec-quoted var names for Tile/KpiCell)',
    tokens: [
      c('honed-macro-protein', '--honed-macro-protein', undefined, { alias: 'var(--cc-protein)' }),
      c('honed-macro-carbs', '--honed-macro-carbs', undefined, { alias: 'var(--cc-carbs)' }),
      c('honed-macro-fat', '--honed-macro-fat', undefined, { alias: 'var(--cc-fat)' }),
      c('honed-macro-calories', '--honed-macro-calories', undefined, { alias: 'var(--cc-calories)' }),
      c('honed-macro-water', '--honed-macro-water', undefined, { alias: 'var(--cc-hydration)' }),
    ],
  },
  {
    key: 'status',
    label: 'Status',
    tokens: [c('honed-error', '--honed-error', 'error', { role: 'status-danger' }, { note: 'Light moves from red 500 to red 700 for 4.5:1.' })],
  },
  {
    key: 'evergreen',
    label: 'Evergreen roles',
    tokens: [
      c('honed-accent', '--honed-accent', 'accent', { role: 'action-accent' }, { added: true, description: 'rings, progress, checks, the radio dot', note: 'New member: the green that is not a button.' }),
      c('honed-brand-pressed', '--honed-brand-pressed', 'brandPressed', { role: 'action-primary-pressed' }, { added: true, description: 'a primary button while pressed', note: 'New member: pressed changes color, never size.' }),
      c('honed-focus-ring', '--honed-focus-ring', 'focusRing', { role: 'focus-ring' }, { added: true, description: 'keyboard focus outline (iPad, ChromeOS, Switch Control)', note: 'New member.' }),
      c('honed-border-strong', '--honed-border-strong', 'borderStrong', { role: 'border-strong' }, { added: true, description: 'secondary button and field edge', note: 'New member: the edge of secondary buttons and fields.' }),
      c('honed-pressed', '--honed-pressed', 'pressed', { role: 'surface-pressed' }, { added: true, description: 'secondary and ghost buttons, rows and tiles while pressed', note: 'New member: one step past hover.' }),
      c('honed-track', '--honed-track', 'track', { role: 'surface-track' }, { added: true, description: 'ring and meter track', note: 'New member: rings draw on it instead of the border color.' }),
      c('honed-action-primary', '--honed-action-primary', undefined, { role: 'action-primary' }, { added: true, description: 'web alias of the button fill, for the semantic primary role' }),
      c('honed-danger', '--honed-danger', 'danger', { role: 'action-danger' }, { added: true, description: 'destructive button fill', note: 'New member: replaces the hard-coded #EF4444.' }),
      c('honed-danger-tint', '--honed-danger-tint', 'dangerTint', { role: 'status-danger-tint' }, { added: true, description: 'destructive badge and invalid field wash' }),
      c('honed-success', '--honed-success', 'success', { role: 'status-success' }, { added: true, description: 'success status text and icons' }),
      c('honed-warning', '--honed-warning', 'warning', { role: 'status-warning' }, { added: true, description: 'warning status text and icons' }),
    ],
  },
]

/** A color source's value in one mode, as an Evergreen CSS value. */
export function sourceValue(source: ColorSource, mode: Mode): string {
  if (source.alias) return source.alias
  if (source.mix) {
    const [a, p, b] = source.mix
    return `color-mix(in oklab, ${honedly(a, mode)} ${Math.round(p * 100)}%, ${honedly(b, mode)})`
  }
  return honedly(source.role!, mode)
}

/** A color source's sRGB value in one mode; null for a kept var() alias. */
export function sourceColor(source: ColorSource, mode: Mode): Rgba | null {
  if (source.alias) return null
  const rgba = parseColor(sourceValue(source, mode))
  return source.alpha === undefined ? rgba : withAlpha(rgba, source.alpha)
}

/** What the docs show as the Evergreen side of a mapping. */
export function sourceLabel(source: ColorSource): string {
  if (source.alias) return source.alias
  if (source.mix) return `--eg-${source.mix[0]} ${Math.round(source.mix[1] * 100)}% over --eg-${source.mix[2]}${source.alpha === undefined ? '' : `, at ${Math.round(source.alpha * 100)}%`}`
  return `--eg-${source.role}${source.alpha === undefined ? '' : ` at ${Math.round(source.alpha * 100)}%`}`
}

/* ------------------------------------------------------------------- ramps */

/** Honedly's two ramps are Evergreen's green and ink primitives, step for step. */
const RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] as const

/* ----------------------------------------------------------------- metrics */

interface Metric {
  key: string
  group: 'Radius scale' | 'Spacing scale' | 'Sizes'
  /** Evergreen scale token, or a literal px value with the reason. */
  scale?: keyof typeof scales
  px?: number
  comment?: string
  note?: string
  added?: boolean
}

export const METRICS: { radius: Metric[]; space: Metric[]; size: Metric[] } = {
  radius: [
    { key: 'sm', group: 'Radius scale', scale: 'radius-chip' },
    { key: 'md', group: 'Radius scale', scale: 'radius-control' },
    { key: 'lg', group: 'Radius scale', scale: 'radius-panel', note: '10 becomes the shared panel radius, 12.' },
    { key: 'xl', group: 'Radius scale', scale: 'radius-panel', note: '14 has no Evergreen step; it takes panel (12).' },
    { key: 'xxl', group: 'Radius scale', scale: 'radius-dialog', note: '18 becomes the shared dialog radius, 16.' },
    { key: 'pill', group: 'Radius scale', scale: 'radius-pill' },
    { key: 'tile', group: 'Radius scale', scale: 'radius-tile', comment: 'Evergreen --eg-radius-tile', note: '10 becomes 12.' },
    { key: 'button', group: 'Radius scale', scale: 'radius-control', comment: 'Evergreen --eg-radius-control' },
    { key: 'button-sm', group: 'Radius scale', scale: 'radius-control', note: 'One control radius: 7 becomes 8.' },
    { key: 'button-xs', group: 'Radius scale', scale: 'radius-control', note: 'One control radius: 6 becomes 8.' },
    { key: 'input', group: 'Radius scale', scale: 'radius-control' },
    { key: 'badge', group: 'Radius scale', scale: 'radius-pill' },
    { key: 'sheet', group: 'Radius scale', scale: 'radius-dialog', note: '18 becomes 16.' },
  ],
  space: [
    { key: 'xs', group: 'Spacing scale', scale: 'space-1' },
    { key: 'sm', group: 'Spacing scale', scale: 'space-2' },
    { key: 'md', group: 'Spacing scale', scale: 'space-3' },
    { key: 'lg', group: 'Spacing scale', scale: 'space-4' },
    { key: 'xl', group: 'Spacing scale', scale: 'space-5' },
    { key: 'xxl', group: 'Spacing scale', scale: 'space-6' },
    { key: 'card-padding', group: 'Spacing scale', scale: 'space-4', comment: 'Evergreen tile padding (space-4)', note: '14 becomes 16, the web tile\'s padding.' },
    { key: 'screen-padding', group: 'Spacing scale', scale: 'gutter-sm', comment: 'horizontal screen gutter' },
    { key: 'card-gap', group: 'Spacing scale', scale: 'space-3', comment: 'gap between cards' },
    { key: 'section-gap', group: 'Spacing scale', scale: 'space-6', comment: 'gap between sections' },
  ],
  size: [
    { key: 'control-sm', group: 'Sizes', scale: 'control-sm', added: true },
    { key: 'control-md', group: 'Sizes', scale: 'control-md', added: true },
    { key: 'control-lg', group: 'Sizes', scale: 'control-lg', added: true },
    { key: 'touch-ios', group: 'Sizes', scale: 'size-touch', comment: 'minimum touch target on iOS (pt)', added: true },
    { key: 'touch-android', group: 'Sizes', px: 48, comment: 'minimum touch target on Android (dp), Material', added: true },
    { key: 'icon', group: 'Sizes', scale: 'icon-md', added: true },
    { key: 'icon-tab', group: 'Sizes', px: 22, comment: 'tab bar icon', added: true },
    { key: 'focus-width', group: 'Sizes', scale: 'focus-width', added: true },
    { key: 'focus-offset', group: 'Sizes', scale: 'focus-offset', added: true },
  ],
}

const px = (v: string) => {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(v)
  if (!m) throw new Error(`not a px value: ${v}`)
  return Number(m[1])
}

export function metricValue(m: Metric): number {
  return m.px ?? px(scales[m.scale!])
}

/* -------------------------------------------------------------- typography */

export type Face = 'sans' | 'display' | 'mono'
export type Weight = 'regular' | 'medium' | 'semibold'

export interface TypeStyle {
  name: string
  description: string
  /** Evergreen type step. */
  step: '2xs' | 'xs' | 'sm' | 'base' | 'md' | 'lg' | 'xl' | 'mono'
  weight: Weight
  face: Face
  tracking?: number
  tabular?: boolean
  kotlin?: string
  /** SwiftUI text style that Dynamic Type scales it with. */
  textStyle: 'caption2' | 'caption' | 'footnote' | 'subheadline' | 'callout' | 'body' | 'headline' | 'title3' | 'title2'
  /** Largest Dynamic Type / font scale it grows to (1 = never). */
  maxScale: number
  note?: string
  added?: boolean
}

/** Faces by Evergreen font role: the PostScript family prefix used in Font.custom on iOS. */
export const FAMILIES: Record<Face, { family: string; postscript: string; android: string; weights: Weight[] }> = {
  sans: { family: 'Instrument Sans', postscript: 'InstrumentSans', android: 'instrument_sans', weights: ['regular', 'medium', 'semibold'] },
  display: { family: 'Unbounded', postscript: 'Unbounded', android: 'unbounded', weights: ['semibold'] },
  mono: { family: 'JetBrains Mono', postscript: 'JetBrainsMono', android: 'jetbrains_mono', weights: ['regular', 'medium'] },
}

export const TYPE: TypeStyle[] = [
  { name: 'pageTitle', description: 'page title', step: 'xl', weight: 'semibold', face: 'display', tracking: -0.02, textStyle: 'title2', maxScale: 1.6, note: 'Unbounded 600, 22: the one display step on a phone screen.' },
  { name: 'headerTitle', description: 'sticky header title', step: 'lg', weight: 'semibold', face: 'sans', textStyle: 'headline', maxScale: 1.6, note: '20 bold becomes Instrument Sans 600, 18: Unbounded is never below 22.' },
  { name: 'headerSubtitle', description: 'sticky header line above the title', step: 'xs', weight: 'medium', face: 'sans', textStyle: 'caption', maxScale: 2, note: 'Sentence case: Evergreen has no all-caps labels.' },
  { name: 'cardTitle', description: 'card / tile title', step: 'md', weight: 'semibold', face: 'sans', textStyle: 'callout', maxScale: 2 },
  { name: 'cellTitle', description: 'list row / cell title', step: 'xs', weight: 'medium', face: 'sans', textStyle: 'caption', maxScale: 2 },
  { name: 'body', description: 'body copy', step: 'base', weight: 'regular', face: 'sans', textStyle: 'subheadline', maxScale: 2.4 },
  { name: 'bodySm', description: 'secondary body', step: 'sm', weight: 'regular', face: 'sans', kotlin: 'BodySmall', textStyle: 'footnote', maxScale: 2.4 },
  { name: 'caption', description: 'caption', step: 'xs', weight: 'regular', face: 'sans', textStyle: 'caption', maxScale: 2.4 },
  { name: 'unit', description: 'unit suffix next to a stat', step: '2xs', weight: 'regular', face: 'sans', textStyle: 'caption2', maxScale: 2 },
  { name: 'smallCaps', description: 'small label (sentence case)', step: '2xs', weight: 'medium', face: 'sans', kotlin: 'LabelLarge', textStyle: 'caption2', maxScale: 2, note: '11 uppercase with tracking becomes 11, 500, sentence case.' },
  { name: 'smallCapsXs', description: 'smallest label (sentence case)', step: '2xs', weight: 'medium', face: 'sans', kotlin: 'Label', textStyle: 'caption2', maxScale: 2, note: '10 is below Evergreen\'s smallest step; it becomes 11.' },
  { name: 'numberLg', description: 'big KPI number', step: 'xl', weight: 'semibold', face: 'display', tabular: true, kotlin: 'StatBig', textStyle: 'title2', maxScale: 1.6, note: 'Unbounded 600, 22, tabular.' },
  { name: 'numberMd', description: 'medium number', step: 'md', weight: 'semibold', face: 'sans', tabular: true, kotlin: 'StatMedium', textStyle: 'callout', maxScale: 2 },
  { name: 'numberSm', description: 'small number (row trailing)', step: 'sm', weight: 'medium', face: 'sans', tabular: true, kotlin: 'StatSmall', textStyle: 'footnote', maxScale: 2 },
  { name: 'button', description: 'button label (md and lg)', step: 'base', weight: 'medium', face: 'sans', kotlin: 'Button', textStyle: 'subheadline', maxScale: 1.6, added: true, note: 'New style: buttons were Geist 600 14; Evergreen labels are 500.' },
  { name: 'buttonSm', description: 'small button label', step: 'sm', weight: 'medium', face: 'sans', kotlin: 'ButtonSmall', textStyle: 'footnote', maxScale: 1.6, added: true },
  { name: 'mono', description: 'codes, ids, versions', step: 'mono', weight: 'regular', face: 'mono', kotlin: 'Mono', textStyle: 'caption', maxScale: 2, added: true, note: 'New style: JetBrains Mono 400, 12.5.' },
]

export function typeSize(t: TypeStyle): { size: number; line: number } {
  return { size: px(scales[`type-${t.step}` as keyof typeof scales]), line: px(scales[`type-${t.step}-line` as keyof typeof scales]) }
}

/* ------------------------------------------------------------------ motion */

const ms = (v: string) => {
  const m = /^(\d+)ms$/.exec(v)
  if (!m) throw new Error(`not a ms value: ${v}`)
  return Number(m[1])
}

const bezier = (v: string): [number, number, number, number] => {
  const m = /^cubic-bezier\(([^)]+)\)$/.exec(v)
  if (!m) throw new Error(`not a cubic-bezier: ${v}`)
  const n = m[1]!.split(',').map((x) => Number(x.trim()))
  if (n.length !== 4 || n.some((x) => Number.isNaN(x))) throw new Error(`bad cubic-bezier: ${v}`)
  return n as [number, number, number, number]
}

const f = (n: number) => `${n}f`
const swiftCurve = (b: number[], s: number) => `.timingCurve(${b.join(', ')}, duration: ${s})`
const composeEasing = (b: number[]) => `CubicBezierEasing(${b.map(f).join(', ')})`

export interface Spring {
  /** Peak overshoot above 1 (0.046 = 4.6%). */
  overshoot: number
  /** Time of the peak, in seconds. */
  peak: number
  dampingRatio: number
  /** Stiffness for a mass of 1 (Compose spring()). */
  stiffness: number
  /** SwiftUI response (the undamped period), in seconds. */
  response: number
  /** SwiftUI 17 bounce (1 - damping ratio). */
  bounce: number
}

/**
 * The damped spring that a CSS linear() curve draws, from its peak: overshoot gives the damping
 * ratio (zeta = -ln(os) / sqrt(pi^2 + ln(os)^2)) and the peak time the natural frequency
 * (omega = pi / (tp * sqrt(1 - zeta^2))). Stiffness is omega^2 for a mass of 1, response 2 pi / omega.
 */
export function springFromLinear(curve: string, durationMs: number): Spring {
  const m = /^linear\(([^)]+)\)$/.exec(curve)
  if (!m) throw new Error(`not a linear() curve: ${curve}`)
  const pts = m[1]!.split(',').map((x) => Number(x.trim()))
  let max = 0
  let at = 0
  pts.forEach((v, i) => {
    if (v > max) {
      max = v
      at = i
    }
  })
  const overshoot = max - 1
  if (overshoot <= 0) throw new Error(`no overshoot in ${curve}`)
  const tp = (at / (pts.length - 1)) * (durationMs / 1000)
  const ln = Math.log(overshoot)
  const zeta = -ln / Math.sqrt(Math.PI ** 2 + ln ** 2)
  const omega = Math.PI / (tp * Math.sqrt(1 - zeta ** 2))
  const r2 = (n: number) => Math.round(n * 100) / 100
  return {
    overshoot: Math.round(overshoot * 1000) / 1000,
    peak: r2(tp),
    dampingRatio: r2(zeta),
    stiffness: Math.round(omega ** 2),
    response: r2((2 * Math.PI) / omega),
    bounce: r2(1 - zeta),
  }
}

export interface MotionToken {
  key: string
  group: 'Duration' | 'Easing' | 'Spring'
  /** Evergreen scale token. */
  scale: keyof typeof scales
  value: string
  description: string
  swiftui: string
  compose: string
  /** Honedly's value today, when it changes. */
  was?: string
  added?: boolean
}

export function motionTokens(): MotionToken[] {
  const std = bezier(scales['ease-standard'])
  const dur = (key: string, scale: keyof typeof scales, description: string, extra: Partial<MotionToken> = {}): MotionToken => {
    const v = ms(scales[scale])
    return { key, group: 'Duration', scale, value: scales[scale], description, swiftui: swiftCurve(std, v / 1000), compose: `tween(durationMillis = ${v}, easing = ${composeEasing(std)})`, ...extra }
  }
  const ease = (key: string, scale: keyof typeof scales, description: string, extra: Partial<MotionToken> = {}): MotionToken => {
    const b = bezier(scales[scale])
    return { key, group: 'Easing', scale, value: scales[scale], description, swiftui: swiftCurve(b, 0.2).replace(', duration: 0.2', ', duration: …'), compose: composeEasing(b), ...extra }
  }
  const springMs = ms(scales['duration-spring'])
  const spring = (key: string, scale: keyof typeof scales, description: string): MotionToken => {
    const s = springFromLinear(scales[scale], springMs)
    return {
      key,
      group: 'Spring',
      scale,
      value: scales[scale],
      description,
      swiftui: `.spring(response: ${s.response}, dampingFraction: ${s.dampingRatio})`,
      compose: `spring(dampingRatio = ${f(s.dampingRatio)}, stiffness = ${f(s.stiffness)})`,
      added: true,
    }
  }
  return [
    dur('instant', 'duration-instant', 'micro-feedback — press/toggle'),
    dur('fast', 'duration-fast', 'hover / small state changes', { was: '120ms' }),
    dur('base', 'duration-base', 'default UI transition'),
    dur('slow', 'duration-slow', 'enter/exit — sheets, dialogs'),
    dur('slower', 'duration-slower', 'a larger panel or a screen\'s content arriving', { added: true }),
    dur('spring', 'duration-spring', 'anything on a spring (web); native springs set their own time', { added: true }),
    dur('count', 'duration-count', 'a whole number counting up as it arrives', { added: true }),
    ease('standard', 'ease-standard', 'general-purpose ease', { was: 'cubic-bezier(0.4, 0, 0.2, 1)' }),
    ease('out', 'ease-enter', 'decelerate — entering elements', { was: 'cubic-bezier(0, 0, 0.2, 1)' }),
    ease('in', 'ease-exit', 'accelerate — exiting elements', { was: 'cubic-bezier(0.4, 0, 1, 1)' }),
    ease('emphasized', 'ease-standard', 'expressive — Evergreen\'s standard curve'),
    ease('spring-quick', 'ease-spring', 'quick overshoot for small things arriving', { added: true }),
    spring('spring-soft', 'ease-spring-soft', 'rise in, slide marker: about 5% overshoot'),
    spring('settle', 'ease-settle', 'cards, panels, sheets content: no visible bounce'),
    spring('spring-bouncy', 'ease-spring-bouncy', 'pop: small confirmations only'),
  ]
}

/* ----------------------------------------------------------------- semantic */

/** Honedly's semantic role layer: references into the palette, re-pointed where Evergreen differs. */
export const SEMANTIC: Array<{ key: string; group: string; ref?: string; literal?: Token; description?: string; was?: string; added?: boolean }> = [
  { key: 'surface', group: 'Surfaces', ref: 'palette.surfaces-honed-bg-card.honed-bg' },
  { key: 'surface-sunk', group: 'Surfaces', ref: 'palette.surfaces-honed-bg-card.honed-bg-sunk' },
  { key: 'surface-raised', group: 'Surfaces', ref: 'palette.surfaces-honed-bg-card.honed-card' },
  { key: 'surface-muted', group: 'Surfaces', ref: 'palette.surfaces-honed-bg-card.honed-card-2' },
  { key: 'surface-accent', group: 'Surfaces', ref: 'palette.surfaces-honed-bg-card.honed-card-tint' },
  { key: 'on-surface', group: 'Surfaces', ref: 'palette.text.honed-text' },
  { key: 'on-surface-muted', group: 'Surfaces', ref: 'palette.text.honed-text-muted' },
  { key: 'on-surface-faint', group: 'Surfaces', ref: 'palette.text.honed-text-dim' },
  { key: 'primary', group: 'Primary / brand', ref: 'palette.evergreen.honed-action-primary', description: 'brand fill — buttons (Button default bg)', was: '{ramp.brand.500}' },
  { key: 'primary-hover', group: 'Primary / brand', ref: 'ramp.brand.600', was: '{ramp.brand.400}' },
  { key: 'primary-pressed', group: 'Primary / brand', ref: 'palette.evergreen.honed-brand-pressed', description: 'brand fill while pressed', added: true },
  { key: 'primary-accent', group: 'Primary / brand', ref: 'palette.brand.honed-brand-accent', description: 'on-surface brand accent for text/icons' },
  { key: 'on-primary', group: 'Primary / brand', literal: 'text-on-action', description: 'text/icon on a brand fill' },
  { key: 'focus-ring', group: 'Primary / brand', ref: 'palette.evergreen.honed-focus-ring', description: 'focus-visible outline', was: '{ramp.brand.400}' },
  { key: 'link', group: 'Primary / brand', ref: 'palette.brand.honed-brand-accent', was: '{palette.macros-domain-cc.cc-protein}' },
  { key: 'secondary', group: 'Secondary', ref: 'palette.interactive-states-chrome.honed-hover', description: 'neutral fill — secondary buttons, hover wash' },
  { key: 'secondary-hover', group: 'Secondary', ref: 'palette.interactive-states-chrome.honed-active' },
  { key: 'on-secondary', group: 'Secondary', ref: 'palette.text.honed-text' },
  { key: 'danger', group: 'Status', ref: 'palette.evergreen.honed-danger', description: 'destructive fill', was: '#ef4444' },
  { key: 'danger-subtle', group: 'Status', ref: 'palette.evergreen.honed-danger-tint', description: 'destructive button / invalid field wash', was: 'rgba(239, 68, 68, 0.12)' },
  { key: 'on-danger', group: 'Status', literal: 'text-on-action' },
  { key: 'success', group: 'Status', ref: 'palette.evergreen.honed-success', description: 'positive state', was: '{palette.macros-domain-cc.cc-protein}' },
  { key: 'on-success', group: 'Status', literal: 'text-on-action' },
  { key: 'warning', group: 'Status', ref: 'palette.evergreen.honed-warning', description: 'caution state', was: '{palette.macros-domain-cc.cc-carbs}' },
  { key: 'on-warning', group: 'Status', literal: 'text-on-accent', description: 'dark ink on amber (theme-independent)' },
  { key: 'border', group: 'Lines', ref: 'palette.lines.honed-border' },
  { key: 'border-soft', group: 'Lines', ref: 'palette.lines.honed-border-soft' },
  { key: 'border-strong', group: 'Lines', ref: 'palette.text.honed-text-dim', description: 'emphasis hairline, flips with theme' },
  { key: 'border-accent', group: 'Lines', ref: 'palette.surfaces-honed-bg-card.honed-card-tint-border' },
  { key: 'divider', group: 'Lines', ref: 'palette.lines.honed-divider' },
  { key: 'text', group: 'Text', ref: 'palette.text.honed-text' },
  { key: 'text-secondary', group: 'Text', ref: 'palette.text.honed-text-2' },
  { key: 'text-muted', group: 'Text', ref: 'palette.text.honed-text-muted' },
  { key: 'text-dim', group: 'Text', ref: 'palette.text.honed-text-dim' },
]

/* ------------------------------------------------------------------ writer */

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }

function colorNode(t: NativeColor, groupLabel: string): Json {
  const light = sourceColor(t.source, 'light')
  const dark = sourceColor(t.source, 'dark')
  const lightValue = light ? authored(light) : t.source.alias!
  const darkValue = dark ? authored(dark) : undefined
  const honed: Record<string, Json> = {}
  if (t.name) honed.name = t.name
  if (t.native) honed.native = t.native
  honed.section = t.section
  honed.group = groupLabel
  // The brand fill is one value in both modes (no dark), as in Honedly's file.
  if (darkValue !== undefined && t.section !== 'native') honed.dark = darkValue
  const node: Record<string, Json> = { $type: 'color', $value: lightValue }
  if (t.description) node.$description = t.description
  node.$extensions = { [H]: honed, [E]: { from: t.source.alias ? 'kept' : sourceLabel(t.source), ...(t.added ? { added: true } : {}) } }
  return node
}

function palette(): Json {
  const out: Record<string, Json> = {}
  for (const g of PALETTE) {
    const group: Record<string, Json> = { $description: g.label }
    for (const t of g.tokens) group[t.key] = colorNode(t, g.label)
    out[g.key] = group
  }
  return { palette: out }
}

function ramps(): Json {
  const ramp = (name: 'brand' | 'ink', from: 'green' | 'ink', nativePrefix?: string) =>
    Object.fromEntries(
      RAMP_STEPS.map((s) => {
        const v = (primitives as Record<string, string>)[`${from}-${s}`]
        if (!v) throw new Error(`no primitive ${from}-${s}`)
        const honed: Record<string, Json> = { name: `--color-${name}-${s}`, section: 'theme', group: name }
        if (nativePrefix) honed.nativePrefix = nativePrefix
        return [s, { $type: 'color', $value: v.toLowerCase(), $extensions: { [H]: honed, [E]: { from: `--eg-color-${from}-${s}` } } }]
      }),
    )
  return { ramp: { brand: ramp('brand', 'green', 'brand'), ink: ramp('ink', 'ink') } }
}

function metrics(): Json {
  const node = (m: Metric, prefix: 'radius' | 'space' | 'size') => {
    const v = metricValue(m)
    const honed: Record<string, Json> = { name: `--honed-${prefix}-${m.key}`, section: 'metric', group: m.group }
    if (m.scale === 'radius-pill') honed.value = 999
    if (m.comment) honed.comment = m.comment
    return { $type: 'dimension', $value: m.scale === 'radius-pill' ? '9999px' : `${v}px`, $extensions: { [H]: honed, [E]: { from: m.scale ? `--eg-${m.scale}` : `${v} (${m.comment ?? 'platform minimum'})`, ...(m.added ? { added: true } : {}) } } }
  }
  const group = (list: Metric[], prefix: 'radius' | 'space' | 'size', label: string) => ({ $description: label, ...Object.fromEntries(list.map((m) => [m.key, node(m, prefix)])) })
  return { metric: { radius: group(METRICS.radius, 'radius', 'Radius scale'), space: group(METRICS.space, 'space', 'Spacing scale'), size: group(METRICS.size, 'size', 'Sizes') } }
}

function typography(): Json {
  const out: Record<string, Json> = {
    $description: 'Type scale',
    $extensions: { [H]: { fontFamily: FAMILIES.sans.postscript }, [E]: { families: Object.fromEntries(Object.entries(FAMILIES).map(([k, v]) => [k, { family: v.family, postscript: v.postscript, android: v.android, weights: v.weights }])) } },
  }
  for (const t of TYPE) {
    const { size, line } = typeSize(t)
    const honed: Record<string, Json> = { section: 'type', name: t.name, size, weight: t.weight }
    if (t.tracking) honed.tracking = t.tracking
    if (t.tabular) honed.tabular = true
    if (t.kotlin) honed.kotlin = t.kotlin
    // Read by a one-line change to Honedly's type formats (see the adoption plan); ignored today.
    honed.fontFamily = FAMILIES[t.face].postscript
    honed.lineHeight = line
    out[t.name] = {
      $type: 'number',
      $value: size,
      $description: t.description,
      $extensions: { [H]: honed, [E]: { from: `--eg-type-${t.step}`, face: t.face, textStyle: t.textStyle, maxScale: t.maxScale, ...(t.added ? { added: true } : {}) } },
    }
  }
  return { type: out }
}

function semanticColor(): Json {
  const out: Record<string, Json> = {}
  for (const s of SEMANTIC) {
    const value = s.ref ? `{${s.ref}}` : authored(parseColor(honedly(s.literal!, 'light')))
    const node: Record<string, Json> = { $type: 'color', $value: value }
    if (s.description) node.$description = s.description
    node.$extensions = { [H]: { name: `--honed-role-${s.key}`, section: 'role', group: s.group }, [E]: { from: s.ref ? 'palette' : `--eg-${s.literal}`, ...(s.was ? { was: s.was } : {}), ...(s.added ? { added: true } : {}) } }
    out[s.key] = node
  }
  return { role: out }
}

function elevation(): Json {
  const desc = ['flat — tiles inside a screen', 'raised — panels, inputs', 'overlay — popovers, menus', 'floating — dialogs, sheets']
  return {
    elevation: Object.fromEntries(
      [0, 1, 2, 3].map((n) => [
        String(n),
        {
          $type: 'shadow',
          $value: honedly(`elevation-${n}` as Token, 'light'),
          $description: desc[n]!,
          $extensions: { [H]: { name: `--honed-elevation-${n}`, section: 'elevation', group: 'Elevation', dark: honedly(`elevation-${n}` as Token, 'dark') }, [E]: { from: `--eg-elevation-${n}` } },
        },
      ]),
    ),
  }
}

function motion(): Json {
  const out: Record<string, Json> = {}
  for (const m of motionTokens()) {
    const prefix = m.group === 'Duration' ? 'duration' : m.group === 'Easing' ? 'ease' : 'spring'
    out[m.key] = {
      $type: m.group === 'Duration' ? 'duration' : m.group === 'Easing' ? 'cubicBezier' : 'transition',
      $value: m.value,
      $description: m.description,
      $extensions: {
        [H]: { name: `--honed-${prefix}-${m.key}`, section: 'motion', group: m.group },
        [E]: { from: `--eg-${m.scale}`, swiftui: m.swiftui, compose: m.compose, ...(m.was ? { was: m.was } : {}), ...(m.added ? { added: true } : {}) },
      },
    }
  }
  return { motion: out }
}

const text = (j: Json) => `${JSON.stringify(j, null, 2)}\n`

/** Every file of the export, path (relative to the package root) to content. */
export function generateHonedlyDtcg(): Record<string, string> {
  const dir = 'native/honedly/tokens'
  return {
    [`${dir}/palette.json`]: text(palette()),
    [`${dir}/ramps.json`]: text(ramps()),
    [`${dir}/metrics.json`]: text(metrics()),
    [`${dir}/typography.json`]: text(typography()),
    [`${dir}/semantic/color.json`]: text(semanticColor()),
    [`${dir}/semantic/elevation.json`]: text(elevation()),
    [`${dir}/semantic/motion.json`]: text(motion()),
  }
}
