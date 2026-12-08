// Synced from Evergreen (packages/tokens/src/source.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * The one source of truth for Evergreen's tokens.
 *
 * `pnpm --filter @evergreen/tokens build` turns this file into the CSS under `css/` and the typed
 * export in `src/index.ts`. Never edit those by hand: `pnpm --filter @evergreen/tokens test` fails
 * when they differ from what this file generates.
 *
 * Values come from harness/reference/evergreen-layouts.html (RAMPS, ROLES, TYPE, SPACE and the
 * scale tables). Additions the reference does not name are marked "Added" in their comment.
 */

export type Mode = 'dark' | 'light'
export type Product = 'kovari' | 'kovu' | 'honedly'
/**
 * A brand that uses Evergreen with its own colors but is not one of the three products (proposed,
 * for review): it has a theme and resolved values, never registry items, parity lists or UsedBy.
 */
export type Brand = 'pcx'
/** Every data-product value a theme exists for: the three products and the brands. */
export type ThemeName = Product | Brand

/** A role value: a primitive reference like `ink-900`, or a raw CSS value starting with `raw:`. */
export type RoleValue = string

export interface Ramp {
  key: string
  name: string
  use: string
  steps: Array<[step: string, hex: string]>
}

export const RAMPS: Ramp[] = [
  { key: 'ink', name: 'Ink', use: 'Cool neutral. Text, dark surfaces, chart structure. 325 is Added: dark muted text that keeps 4.5:1 on the hover surface.', steps: [['50', '#f7f8f8'], ['100', '#ebedee'], ['200', '#d1d5d8'], ['300', '#aab0b6'], ['325', '#949ba2'], ['350', '#8d949c'], ['400', '#7a818a'], ['500', '#545b65'], ['600', '#3b424b'], ['700', '#272c33'], ['800', '#181c22'], ['900', '#0e1115'], ['950', '#0a0c0f']] },
  { key: 'graphite', name: 'Graphite', use: 'Dark raised surfaces and lines between ink-800 and ink-700.', steps: [['0', '#1a1d22'], ['1', '#20242a'], ['2', '#272b30'], ['3', '#282c31'], ['4', '#2c3137'], ['5', '#383c41']] },
  { key: 'paper', name: 'Paper', use: 'Warm neutral. Light surfaces and lines.', steps: [['0', '#ffffff'], ['1', '#fbfaf6'], ['2', '#f6f5f0'], ['3', '#f5f4ef'], ['4', '#eceae3'], ['5', '#e8e8e4'], ['6', '#e7e8e8'], ['7', '#d6d5cf'], ['8', '#cfd0d1']] },
  { key: 'green', name: 'Evergreen', use: 'The action color in all three products. 575 is the primary fill; 350 is the top heatmap step; 625 is Added: light action text that keeps 4.5:1 on the hover surface.', steps: [['50', '#ecfaf3'], ['100', '#d0f1e0'], ['200', '#a3e2c1'], ['300', '#6dcc9c'], ['350', '#5ed2a0'], ['400', '#3eb582'], ['500', '#1d9e75'], ['575', '#178563'], ['600', '#167e5e'], ['625', '#157658'], ['700', '#115f48'], ['800', '#0c4232'], ['900', '#082822'], ['tint-d', '#102221'], ['edge-d', '#193d37'], ['edge-l', '#bbe2d6']] },
  { key: 'iris', name: 'Iris', use: 'Kovari commerce only.', steps: [['50', '#f3edfc'], ['100', '#dccbf6'], ['300', '#c79cff'], ['600', '#7536d6'], ['650', '#7b3fd0'], ['tint-d', '#251c38'], ['edge-d', '#47336e']] },
  { key: 'amber', name: 'Amber', use: 'Warning, rating stars, carbs, data 3.', steps: [['400', '#fbbf24'], ['500', '#f59e0b'], ['600', '#d97706'], ['700', '#b45309'], ['800', '#a34a0c'], ['tint-d', '#2a2617'], ['edge-d', '#55451a'], ['tint-l', '#f6ecd9'], ['edge-l', '#fce2b6']] },
  { key: 'red', name: 'Red', use: 'Danger and destructive actions.', steps: [['400', '#f87171'], ['500', '#ef4444'], ['600', '#dc2626'], ['700', '#b91c1c'], ['tint-d', '#2a1d20'], ['edge-d', '#542e31'], ['tint-l', '#f5e3df'], ['edge-l', '#fac7c7']] },
  { key: 'sky', name: 'Sky', use: 'Info, calories.', steps: [['400', '#38bdf8'], ['500', '#0ea5e9'], ['700', '#0369a1'], ['tint-d', '#132630'], ['edge-d', '#1b4559'], ['tint-l', '#dfedef'], ['edge-l', '#b7e4f8']] },
  { key: 'blue', name: 'Blue', use: 'Data 2, weight, code functions.', steps: [['400', '#60a5fa'], ['500', '#3b82f6'], ['700', '#1d4ed8']] },
  { key: 'violet', name: 'Violet', use: 'Data 4, fat, code keywords.', steps: [['400', '#a78bfa'], ['500', '#8b5cf6'], ['700', '#6d28d9']] },
  { key: 'pink', name: 'Pink', use: 'Data 5, waist. Data only.', steps: [['400', '#f472b6'], ['500', '#ec4899'], ['600', '#db2777']] },
  { key: 'cyan', name: 'Cyan', use: 'Data 6, water, code types. Data only.', steps: [['400', '#22d3ee'], ['500', '#06b6d4'], ['600', '#0891b2']] },
  { key: 'blurple', name: 'Blurple', use: "Discord's brand color, for actions that happen in Discord. 600 is Discord's own hover.", steps: [['500', '#5865f2'], ['600', '#4752c4']] },
  { key: 'gold', name: 'PCX gold', use: "Added (PCX theme, proposed). PCX's accent: 400 is the brand gold (#F6B93B) for accent marks and the focus ring; 650 is the primary fill (white label, 5.0:1); 300 is dark action text and 700 light action text.", steps: [['50', '#fef7e6'], ['100', '#fdecc6'], ['200', '#fbd98c'], ['300', '#f8c862'], ['400', '#f6b93b'], ['500', '#e0a020'], ['650', '#9a6400'], ['700', '#855600'], ['800', '#6b4500'], ['tint-d', '#2a2314'], ['edge-d', '#5a4517'], ['edge-l', '#f0d79a']] },
  { key: 'carbon', name: 'PCX carbon', use: "Added (PCX theme, proposed). PCX's cool graphite neutrals, light to dark. 900, 800 and 650 are the PCX banner's stops (#0F1115, #1F232B, #343B47).", steps: [['0', '#ffffff'], ['25', '#fafbfc'], ['50', '#f3f4f6'], ['100', '#eceef1'], ['150', '#e3e6ea'], ['175', '#e1e4e8'], ['200', '#d0d5dc'], ['300', '#c3c9d1'], ['400', '#98a1ad'], ['500', '#596270'], ['600', '#4a5260'], ['650', '#343b47'], ['700', '#2b313b'], ['750', '#262b34'], ['800', '#1f232b'], ['850', '#171a20'], ['900', '#0f1115'], ['950', '#0a0c0f']] },
  // Added: the reference uses these values but keeps them off its ramps.
  { key: 'accent', name: 'Developer accents', use: "Added. Kovari's six developer accents (the square beside a seller's name and the monogram tile). Never for text or UI.", steps: [['pine-d', '#6dcc9c'], ['pine-l', '#167e5e'], ['sky-d', '#6cc6ee'], ['sky-l', '#0a6890'], ['indigo-d', '#9aa8ff'], ['indigo-l', '#4150c0'], ['amber-d', '#efb453'], ['amber-l', '#8f4f0c'], ['rose-d', '#f38fb3'], ['rose-l', '#ad2b5d'], ['slate-d', '#a9b6c8'], ['slate-l', '#4a5668']] },
  { key: 'code', name: 'Code', use: 'Added. Syntax colors the reference uses that sit between ramp steps. Code blocks only.', steps: [['bg-l', '#f1f0ea'], ['comment-d', '#7d858e'], ['comment-l', '#666d76'], ['string-l', '#116149'], ['number-l', '#9a3f06'], ['type-l', '#0e6b84'], ['property-l', '#a21a5b']] },
  { key: 'discord', name: 'Discord client', use: "Added. Discord's own client colors, only inside a Discord embed preview.", steps: [['bg', '#313338'], ['embed', '#2b2d31'], ['fg', '#dbdee1'], ['muted', '#949ba4'], ['head', '#f2f3f5'], ['mention-bg', 'rgb(88 101 242 / 0.3)'], ['mention-fg', '#c9cdfb'], ['success', '#248046'], ['secondary', '#4e5058'], ['link', '#00a8fc'], ['danger', '#da373c'], ['spoiler', '#1e1f22'], ['code-bg', '#2b2d31']] },
  { key: 'art', name: 'Placeholder art', use: 'Added. The dark stops (and teal) of the placeholder art gradients behind a product without an image (TileArt, bundle tiles). Art only, never text or UI.', steps: [['blue-deep', '#1e3a8a'], ['amber-deep', '#7c2d12'], ['violet-deep', '#4c1d95'], ['pink-deep', '#831843'], ['teal-deep', '#134e4a'], ['teal', '#14b8a6']] },
]

export interface Role {
  /** Token name without the leading `--eg-`. */
  name: string
  dark: RoleValue
  light: RoleValue
  use: string
}

export interface RoleGroup {
  group: string
  roles: Role[]
}

/**
 * Role tokens by mode. A value is a primitive reference (`ink-900` becomes
 * `var(--eg-color-ink-900)`), a role reference (`@text-primary` becomes `var(--eg-text-primary)`)
 * or a raw CSS value (`raw:...`).
 */
export const ROLES: RoleGroup[] = [
  {
    group: 'Surface',
    roles: [
      { name: 'surface-canvas', dark: 'ink-900', light: 'paper-2', use: 'The page behind everything' },
      { name: 'surface-sunken', dark: 'ink-950', light: 'paper-2', use: 'Fields, code, the server rail' },
      { name: 'surface-1', dark: 'ink-800', light: 'paper-0', use: 'Cards and panels' },
      { name: 'surface-2', dark: 'graphite-1', light: 'paper-1', use: 'Popovers, toasts, Honedly tiles' },
      { name: 'surface-3', dark: 'graphite-2', light: 'paper-3', use: 'Selected rows, pressed segments, neutral pills' },
      { name: 'surface-track', dark: 'graphite-2', light: 'paper-5', use: 'Added. Progress, meter and step tracks and skeletons: visible on the canvas in light mode, where surface-3 is one step off it' },
      { name: 'surface-shimmer', dark: 'graphite-4', light: 'paper-1', use: 'Added. The highlight that sweeps across a skeleton track' },
      { name: 'surface-hover', dark: 'graphite-4', light: 'paper-5', use: "Hover on rows and menu items (shadcn's accent). Solid in every product (0.3.3: Honedly's translucent hover retired)" },
      { name: 'surface-hover-raised', dark: '@surface-hover', light: '@surface-hover', use: 'Added. Hover on a control that has its own fill (the secondary button on surface 1)' },
      { name: 'surface-pressed', dark: 'raw:color-mix(in oklab, var(--eg-surface-hover) 90%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-surface-hover) 90%, var(--eg-text-primary))', use: 'Added. Pressed rows, menu items and quiet buttons: one step deeper than hover' },
      { name: 'surface-rail', dark: 'raw:color-mix(in oklab, var(--eg-surface-1) 55%, var(--eg-surface-canvas))', light: 'raw:color-mix(in oklab, var(--eg-surface-1) 55%, var(--eg-surface-canvas))', use: 'Added. The labeled or icon rail behind navigation (surface 1 at 55% over the canvas)' },
      { name: 'surface-scrim', dark: 'raw:rgb(10 12 15 / 0.72)', light: 'raw:rgb(14 17 21 / 0.4)', use: 'Behind dialogs and sheets (opacity-scrim over ink)' },
    ],
  },
  {
    group: 'Text',
    roles: [
      { name: 'text-primary', dark: 'ink-50', light: 'ink-900', use: 'Titles, body, values' },
      { name: 'text-secondary', dark: 'ink-200', light: 'ink-700', use: 'Running text beside a title, table cells' },
      { name: 'text-muted', dark: 'ink-325', light: 'ink-500', use: 'Labels, captions, meta. Dark is ink-325 (Changed from ink-350): 6.08:1 on surface 1 and 4.66:1 on the solid hover surface' },
      { name: 'text-disabled', dark: 'ink-500', light: 'ink-300', use: 'Disabled labels; never for content' },
      { name: 'text-on-action', dark: 'paper-0', light: 'paper-0', use: 'Added. Label on the primary, danger and Discord fills (white)' },
      { name: 'text-on-accent', dark: 'ink-900', light: 'ink-900', use: 'Added. Glyph on the accent fill: checks, switch thumbs (Ink, 5.59:1)' },
      { name: 'text-inverse', dark: 'ink-900', light: 'ink-50', use: 'Added. Text on a text-primary fill (tooltips)' },
    ],
  },
  {
    group: 'Border',
    roles: [
      { name: 'border-subtle', dark: 'graphite-3', light: 'paper-6', use: "Hairlines: card edges, dividers, table rules. Solid in every product (0.3.3: Honedly's translucent hairline retired)" },
      { name: 'border-strong', dark: 'graphite-5', light: 'paper-8', use: 'Field outlines, secondary buttons' },
      { name: 'border-hover', dark: 'ink-500', light: 'ink-300', use: 'Added (0.3.2). A field outline under the pointer: one step stronger than border-strong (Input, Textarea, the select and date triggers)' },
      { name: 'divider-subtle', dark: '@border-subtle', light: '@border-subtle', use: 'Added (0.3.3). The quiet divider: between rows, menu groups and items in a list. The default' },
      { name: 'divider-default', dark: '@border-strong', light: '@border-strong', use: 'Added (0.3.3). Between sections of one panel or page, and a labeled divider ("or", a date)' },
      { name: 'divider-strong', dark: 'ink-500', light: 'ink-300', use: 'Added (0.3.3). Between major regions where no surface change separates them (a long settings page, an article end). At most one strength per run of dividers' },
      { name: 'segment-selected-edge', dark: 'raw:color-mix(in oklab, var(--eg-text-primary) 45%, var(--eg-surface-sunken))', light: 'raw:color-mix(in oklab, var(--eg-text-primary) 45%, var(--eg-surface-sunken))', use: 'Added (0.2.0). 1px inset edge of the selected segment in segmented controls and the mode and product switches: at least 3:1 against the sunken track, where the selected fill alone is 1.01:1 in light mode' },
    ],
  },
  {
    group: 'Action',
    roles: [
      { name: 'action-primary', dark: 'green-575', light: 'green-575', use: 'The one primary button per view, white label (4.59:1)' },
      { name: 'action-primary-hover', dark: 'green-600', light: 'green-600', use: 'Hover on the primary fill' },
      { name: 'action-primary-pressed', dark: 'raw:color-mix(in oklab, var(--eg-color-green-600) 86%, black)', light: 'raw:color-mix(in oklab, var(--eg-color-green-600) 86%, black)', use: 'Added. Pressed primary fill, one step deeper than hover' },
      { name: 'action-accent', dark: 'green-500', light: 'green-500', use: 'Checked boxes, on switches, active marks, with an Ink glyph (5.59:1)' },
      { name: 'action-text', dark: 'green-300', light: 'green-625', use: 'Links and accent text. Light is green-625 (Changed from green-600): 5.58:1 on white and 4.54:1 on the solid hover surface' },
      { name: 'action-selected', dark: 'green-tint-d', light: 'green-50', use: 'Selected option fill' },
      { name: 'action-selected-edge', dark: 'green-edge-d', light: 'green-edge-l', use: 'Edge of a selected option' },
      { name: 'action-discord', dark: 'blurple-500', light: 'blurple-500', use: 'Continue with Discord and other actions that happen in Discord' },
      { name: 'action-discord-hover', dark: 'blurple-600', light: 'blurple-600', use: "Added. Hover on the Discord fill (Discord's own hover)" },
      { name: 'action-discord-pressed', dark: 'raw:color-mix(in oklab, var(--eg-color-blurple-500) 78%, black)', light: 'raw:color-mix(in oklab, var(--eg-color-blurple-500) 78%, black)', use: 'Added. Pressed Discord fill' },
      { name: 'action-danger', dark: 'red-600', light: 'red-600', use: 'Destructive fill, white label' },
      { name: 'action-danger-hover', dark: 'red-700', light: 'red-700', use: 'Added. Hover on the destructive fill' },
      { name: 'action-danger-pressed', dark: 'raw:color-mix(in oklab, var(--eg-color-red-600) 80%, black)', light: 'raw:color-mix(in oklab, var(--eg-color-red-600) 80%, black)', use: 'Added. Pressed destructive fill' },
      { name: 'focus-ring', dark: 'green-400', light: 'green-600', use: '2px ring, 2px offset, on every focusable element' },
    ],
  },
  {
    group: 'Commerce',
    roles: [
      { name: 'base-iris-text', dark: 'iris-300', light: 'iris-650', use: "Theme input: Kovari's commerce text. Use --eg-commerce-text" },
      { name: 'base-iris-tint', dark: 'iris-tint-d', light: 'iris-50', use: "Theme input: Kovari's commerce tint. Use --eg-commerce-tint" },
      { name: 'base-iris-edge', dark: 'iris-edge-d', light: 'iris-100', use: "Theme input: Kovari's commerce edge. Use --eg-commerce-edge" },
    ],
  },
  {
    group: 'Status',
    roles: [
      { name: 'status-success', dark: 'green-400', light: 'green-600', use: 'Active, operational, passed' },
      { name: 'status-success-tint', dark: 'green-tint-d', light: 'green-50', use: 'Success pill fill' },
      { name: 'status-success-edge', dark: 'green-edge-d', light: 'green-edge-l', use: 'Success pill edge' },
      { name: 'status-warning', dark: 'amber-400', light: 'amber-800', use: 'Needs attention, degraded' },
      { name: 'status-warning-tint', dark: 'amber-tint-d', light: 'amber-tint-l', use: 'Warning pill fill' },
      { name: 'status-warning-edge', dark: 'amber-edge-d', light: 'amber-edge-l', use: 'Warning pill edge' },
      { name: 'status-danger', dark: 'red-400', light: 'red-700', use: 'Suspended, failed, banned' },
      { name: 'status-danger-tint', dark: 'red-tint-d', light: 'red-tint-l', use: 'Danger pill fill' },
      { name: 'status-danger-edge', dark: 'red-edge-d', light: 'red-edge-l', use: 'Danger pill edge' },
      { name: 'status-info', dark: 'sky-400', light: 'sky-700', use: 'Neutral news, beta, pending' },
      { name: 'status-info-tint', dark: 'sky-tint-d', light: 'sky-tint-l', use: 'Info pill fill' },
      { name: 'status-info-edge', dark: 'sky-edge-d', light: 'sky-edge-l', use: 'Info pill edge' },
    ],
  },
  {
    group: 'Rating',
    roles: [{ name: 'rating', dark: 'amber-400', light: 'amber-700', use: 'Review stars and nothing else. 10.24:1 and 5.02:1 on surface 1' }],
  },
  {
    group: 'Data',
    roles: [
      { name: 'data-1', dark: 'green-500', light: 'green-500', use: 'First series' },
      { name: 'data-single', dark: 'green-400', light: 'green-500', use: "Added. A chart's only series (the reference's --chart-1)" },
      { name: 'data-other', dark: 'ink-350', light: 'ink-500', use: 'Added. The Other series that a seventh and later series fold into; never a palette hue' },
      { name: 'data-muted', dark: 'ink-500', light: 'ink-300', use: 'Added. A muted comparison series and goal lines (Honedly)' },
      { name: 'data-2', dark: 'blue-500', light: 'blue-500', use: 'Second series; Honedly weight' },
      { name: 'data-3', dark: 'amber-600', light: 'amber-700', use: 'Third series. Light is amber-700 so a mark reaches 3:1 on the light canvas' },
      { name: 'data-4', dark: 'violet-500', light: 'violet-500', use: 'Fourth series' },
      { name: 'data-5', dark: 'pink-500', light: 'pink-600', use: 'Fifth series; Honedly waist' },
      { name: 'data-6', dark: 'cyan-600', light: 'cyan-600', use: 'Sixth series; Honedly water. A seventh folds into Other' },
      { name: 'data-grid', dark: 'ink-700', light: 'ink-100', use: 'Gridlines' },
      { name: 'data-axis', dark: 'ink-300', light: 'ink-500', use: 'Tick labels, 7.81:1 and 6.28:1' },
      { name: 'data-heat-0', dark: 'graphite-0', light: 'ink-100', use: 'Heatmap empty step' },
      { name: 'data-heat-1', dark: 'green-700', light: 'green-700', use: 'Heatmap step 1' },
      { name: 'data-heat-2', dark: 'green-500', light: 'green-500', use: 'Heatmap step 2' },
      { name: 'data-heat-3', dark: 'green-400', light: 'green-400', use: 'Heatmap step 3' },
      { name: 'data-heat-4', dark: 'green-350', light: 'green-350', use: 'Heatmap top step' },
      { name: 'data-macro-protein', dark: 'green-400', light: 'green-500', use: 'Honedly only: protein' },
      { name: 'data-macro-carbs', dark: 'amber-400', light: 'amber-500', use: 'Honedly only: carbs' },
      { name: 'data-macro-fat', dark: 'violet-400', light: 'violet-500', use: 'Honedly only: fat' },
      { name: 'data-macro-calories', dark: 'sky-400', light: 'sky-500', use: 'Honedly only: calories' },
      { name: 'data-zone-1', dark: 'raw:var(--eg-data-2)', light: 'raw:var(--eg-data-2)', use: 'Added (0.3.4). Heart-rate zone 1, Recovery (Honedly). Cool to warm by effort; the same in every theme' },
      { name: 'data-zone-2', dark: 'raw:var(--eg-data-1)', light: 'raw:var(--eg-data-1)', use: 'Added (0.3.4). Heart-rate zone 2, Easy' },
      { name: 'data-zone-3', dark: 'raw:var(--eg-data-3)', light: 'raw:var(--eg-data-3)', use: 'Added (0.3.4). Heart-rate zone 3, Aerobic' },
      { name: 'data-zone-4', dark: 'raw:var(--eg-data-5)', light: 'raw:var(--eg-data-5)', use: 'Added (0.3.4). Heart-rate zone 4, Threshold' },
      { name: 'data-zone-5', dark: 'raw:var(--eg-data-4)', light: 'raw:var(--eg-data-4)', use: 'Added (0.3.4). Heart-rate zone 5, Max' },
      { name: 'data-phase-cut', dark: 'raw:var(--eg-data-2)', light: 'raw:var(--eg-data-2)', use: 'Added (0.3.4). Diet phase: cut (Honedly)' },
      { name: 'data-phase-maintain', dark: 'raw:var(--eg-data-3)', light: 'raw:var(--eg-data-3)', use: 'Added (0.3.4). Diet phase: maintain' },
      { name: 'data-phase-bulk', dark: 'raw:var(--eg-data-1)', light: 'raw:var(--eg-data-1)', use: 'Added (0.3.4). Diet phase: bulk' },
      { name: 'data-band-light', dark: 'raw:var(--eg-data-3)', light: 'raw:var(--eg-data-3)', use: 'Added (0.3.4). Weekly volume band: light, under 10 sets (Honedly)' },
      { name: 'data-band-target', dark: 'raw:var(--eg-data-1)', light: 'raw:var(--eg-data-1)', use: 'Added (0.3.4). Weekly volume band: on target, 10 to 20 sets' },
      { name: 'data-band-high', dark: 'raw:var(--eg-data-4)', light: 'raw:var(--eg-data-4)', use: 'Added (0.3.4). Weekly volume band: high, over 20 sets' },
    ],
  },
  {
    group: 'Illustration',
    roles: [
      { name: 'illustration-neutral', dark: 'raw:color-mix(in oklab, var(--eg-surface-3), var(--eg-text-primary) 22%)', light: 'raw:color-mix(in oklab, var(--eg-surface-3), var(--eg-text-primary) 22%)', use: 'Added (0.3.4). Neutral block faces in the illustration set' },
      { name: 'illustration-paper', dark: 'raw:color-mix(in oklab, var(--eg-color-paper-1), var(--eg-text-primary) 4%)', light: 'raw:color-mix(in oklab, var(--eg-color-paper-1), var(--eg-text-primary) 4%)', use: 'Added (0.3.4). Paper and screen faces in the illustration set' },
      { name: 'illustration-hero', dark: 'raw:var(--eg-action-accent)', light: 'raw:var(--eg-action-accent)', use: 'Added (0.3.4). The one accent block a scene leads with' },
      { name: 'illustration-floor', dark: 'raw:color-mix(in oklab, var(--eg-text-primary) 7%, transparent)', light: 'raw:color-mix(in oklab, var(--eg-text-primary) 7%, transparent)', use: 'Added (0.3.4). The floor tile under a scene' },
      { name: 'illustration-floor-side', dark: 'raw:color-mix(in oklab, var(--eg-text-primary) 12%, transparent)', light: 'raw:color-mix(in oklab, var(--eg-text-primary) 12%, transparent)', use: 'Added (0.3.4). The side of the floor tile' },
      { name: 'illustration-shadow', dark: 'raw:color-mix(in srgb, var(--eg-color-ink-950) 24%, transparent)', light: 'raw:color-mix(in srgb, var(--eg-color-ink-950) 24%, transparent)', use: 'Added (0.3.4). Contact shadows under blocks' },
      { name: 'illustration-line', dark: 'raw:color-mix(in oklab, var(--eg-text-primary) 38%, transparent)', light: 'raw:color-mix(in oklab, var(--eg-text-primary) 38%, transparent)', use: 'Added (0.3.4). Hairlines and details drawn on faces' },
    ],
  },
  {
    group: 'Developer accents',
    roles: [
      { name: 'dev-pine', dark: 'accent-pine-d', light: 'accent-pine-l', use: 'Kovari seller accent: the square and the monogram tile only' },
      { name: 'dev-sky', dark: 'accent-sky-d', light: 'accent-sky-l', use: 'Kovari seller accent' },
      { name: 'dev-indigo', dark: 'accent-indigo-d', light: 'accent-indigo-l', use: 'Kovari seller accent' },
      { name: 'dev-amber', dark: 'accent-amber-d', light: 'accent-amber-l', use: 'Kovari seller accent' },
      { name: 'dev-rose', dark: 'accent-rose-d', light: 'accent-rose-l', use: 'Kovari seller accent' },
      { name: 'dev-slate', dark: 'accent-slate-d', light: 'accent-slate-l', use: 'Kovari seller accent' },
    ],
  },
  {
    group: 'Code',
    roles: [
      { name: 'code-bg', dark: 'ink-950', light: 'code-bg-l', use: 'Code block background' },
      { name: 'code-fg', dark: 'ink-200', light: 'ink-700', use: 'Code text' },
      { name: 'code-comment', dark: 'code-comment-d', light: 'code-comment-l', use: 'Comments' },
      { name: 'code-punct', dark: 'ink-350', light: 'ink-500', use: 'Punctuation' },
      { name: 'code-keyword', dark: 'violet-400', light: 'violet-700', use: 'Keywords' },
      { name: 'code-string', dark: 'green-300', light: 'code-string-l', use: 'Strings' },
      { name: 'code-number', dark: 'amber-400', light: 'code-number-l', use: 'Numbers' },
      { name: 'code-function', dark: 'blue-400', light: 'blue-700', use: 'Functions' },
      { name: 'code-type', dark: 'cyan-400', light: 'code-type-l', use: 'Types' },
      { name: 'code-property', dark: 'pink-400', light: 'code-property-l', use: 'Added. Property and attribute names, variables, parameters (Kovari Licensing and the Kovari theme)' },
    ],
  },
  {
    group: 'Elevation',
    roles: [
      { name: 'shadow-sm', dark: 'raw:0 1px 2px rgb(4 5 7 / 0.5), 0 1px 1px rgb(4 5 7 / 0.3)', light: 'raw:0 1px 2px rgb(14 17 21 / 0.07), 0 1px 1px rgb(14 17 21 / 0.04)', use: 'Small shadow' },
      { name: 'shadow-md', dark: 'raw:0 4px 12px -2px rgb(4 5 7 / 0.55), 0 2px 4px -2px rgb(4 5 7 / 0.4)', light: 'raw:0 4px 12px -2px rgb(14 17 21 / 0.1), 0 2px 4px -2px rgb(14 17 21 / 0.06)', use: 'Medium shadow' },
      { name: 'shadow-lg', dark: 'raw:0 16px 40px -8px rgb(4 5 7 / 0.7), 0 4px 12px -4px rgb(4 5 7 / 0.5)', light: 'raw:0 16px 40px -8px rgb(14 17 21 / 0.14), 0 4px 12px -4px rgb(14 17 21 / 0.08)', use: 'Large shadow' },
      { name: 'shadow-xl', dark: 'raw:0 24px 64px -12px rgb(4 5 7 / 0.78), 0 8px 20px -8px rgb(4 5 7 / 0.55)', light: 'raw:0 24px 64px -12px rgb(14 17 21 / 0.18), 0 8px 20px -8px rgb(14 17 21 / 0.1)', use: 'Added. Sheets and drawers; the reference names it without a value' },
      { name: 'highlight', dark: 'raw:inset 0 1px 0 rgb(255 255 255 / 0.04)', light: 'raw:inset 0 1px 0 rgb(255 255 255 / 0.7)', use: '1px top highlight on panels' },
      { name: 'glow', dark: 'raw:rgb(29 158 117 / 0.13)', light: 'raw:rgb(29 158 117 / 0.1)', use: 'Radial glow behind a landing hero' },
      { name: 'elevation-0', dark: 'raw:none', light: 'raw:none', use: 'Flat: tables, Honedly cards' },
      { name: 'elevation-1', dark: '@shadow-sm, var(--eg-highlight)', light: '@shadow-sm, var(--eg-highlight)', use: 'Panels (Kovari). Use --eg-elevation-panel, which each product sets' },
      { name: 'elevation-2', dark: '@shadow-md', light: '@shadow-md', use: 'Menus, popovers, select lists' },
      { name: 'elevation-3', dark: '@shadow-lg', light: '@shadow-lg', use: 'Toasts, dialogs, the save bar' },
      { name: 'elevation-4', dark: '@shadow-xl', light: '@shadow-xl', use: 'Sheets and drawers' },
      { name: 'elevation-panel', dark: '@elevation-1', light: '@elevation-1', use: 'Depth of panels and cards: shadow-sm with the 1px top highlight, in every product (0.3.3)' },
      { name: 'elevation-glow', dark: 'raw:0 0 0 1px var(--eg-color-green-edge-d), 0 8px 28px -6px rgb(29 158 117 / 0.45)', light: 'raw:0 0 0 1px var(--eg-color-green-edge-l), 0 8px 24px -8px rgb(29 158 117 / 0.35)', use: 'The one primary action on a marketing page (Kovu). Added value; the reference names it only' },
    ],
  },
  {
    group: 'Logo',
    roles: [
      { name: 'mark-body', dark: 'ink-50', light: 'ink-900', use: 'Logo body (Snow on dark, Ink on light)' },
      { name: 'mark-spark', dark: 'green-500', light: 'green-600', use: 'Logo spark or leg (Evergreen on dark, Pine on light)' },
    ],
  },
  {
    group: 'Navigation',
    roles: [
      { name: 'nav-marker', dark: 'raw:linear-gradient(var(--eg-color-green-300), var(--eg-color-green-500), var(--eg-color-green-700))', light: 'raw:linear-gradient(var(--eg-color-green-300), var(--eg-color-green-500), var(--eg-color-green-700))', use: 'Added. Background of the 3px current-item marker on rails (an image, so use the background shorthand): the green gradient in every product (0.3.3: Kovu\'s cut solid marker retired)' },
    ],
  },
  {
    group: 'Content',
    roles: [
      { name: 'content-blue', dark: 'raw:color-mix(in oklab, var(--eg-data-2) 70%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-data-2) 70%, var(--eg-text-primary))', use: 'Added (0.2.0). Text color a writer picks in the editor (XenForo [COLOR]); 4.5:1 or better on surface 1' },
      { name: 'content-violet', dark: 'raw:color-mix(in oklab, var(--eg-data-4) 70%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-data-4) 70%, var(--eg-text-primary))', use: 'Added (0.2.0). Editor text color' },
      { name: 'content-pink', dark: 'raw:color-mix(in oklab, var(--eg-data-5) 70%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-data-5) 70%, var(--eg-text-primary))', use: 'Added (0.2.0). Editor text color' },
      { name: 'content-amber', dark: 'raw:color-mix(in oklab, var(--eg-data-3) 70%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-data-3) 70%, var(--eg-text-primary))', use: 'Added (0.2.0). Editor text color' },
      { name: 'content-cyan', dark: 'raw:color-mix(in oklab, var(--eg-data-6) 70%, var(--eg-text-primary))', light: 'raw:color-mix(in oklab, var(--eg-data-6) 70%, var(--eg-text-primary))', use: 'Added (0.2.0). Editor text color' },
    ],
  },
  {
    group: 'Browser surfaces',
    roles: [
      { name: 'selection-bg', dark: 'raw:color-mix(in oklab, var(--eg-color-green-500) 42%, var(--eg-color-ink-900))', light: 'green-100', use: 'Added (0.2.0). ::selection fill: opaque, so selected text reads the same on green, Iris and Blurple fills' },
      { name: 'selection-text', dark: 'ink-50', light: 'ink-900', use: 'Added (0.2.0). ::selection text' },
      { name: 'scrollbar-thumb', dark: 'raw:color-mix(in oklab, var(--eg-text-muted) 62%, var(--eg-surface-canvas))', light: 'raw:color-mix(in oklab, var(--eg-text-muted) 70%, var(--eg-surface-canvas))', use: 'Added (0.2.0). Scrollbar thumb: 3:1 or better against the canvas and surface 1' },
      { name: 'scrollbar-thumb-hover', dark: '@text-muted', light: '@text-muted', use: 'Added (0.2.0). Scrollbar thumb under the pointer' },
      { name: 'scrollbar-thumb-active', dark: '@text-secondary', light: '@text-secondary', use: 'Added (0.2.0). Scrollbar thumb while dragged' },
      { name: 'scrollbar-track', dark: 'raw:transparent', light: 'raw:transparent', use: 'Added (0.2.0). Scrollbar track: the surface shows through' },
      { name: 'caret', dark: '@action-text', light: '@action-text', use: 'Added (0.2.0). Text caret in fields and the editor' },
      { name: 'autofill-bg', dark: 'ink-950', light: 'paper-0', use: 'Added (0.2.0). Field fill the browser keeps after autofill (sunken in dark, white in light), instead of its yellow or blue' },
      { name: 'search-highlight', dark: 'raw:color-mix(in oklab, var(--eg-color-amber-400) 30%, var(--eg-color-ink-900))', light: 'amber-edge-l', use: 'Added (0.2.0; light mode changed in 0.3.0 from amber-tint-l, which was about 1.07:1 on surface 1). <mark>, search highlights. Text stays text-primary' },
    ],
  },
  {
    group: 'Media',
    roles: [
      { name: 'media-ink', dark: 'ink-950', light: 'ink-950', use: 'Added (0.3.0). Scrim and default-cover base under text laid on a cover; the same in both modes' },
      { name: 'text-on-media', dark: 'paper-0', light: 'paper-0', use: 'Added (0.3.0). Names and titles laid on a cover, over a media-ink scrim; white in both modes' },
      { name: 'media-scrim-max', dark: 'raw:0.72', light: 'raw:0.72', use: 'Added (0.3.0). Strongest cover scrim (media-ink at this opacity): 8.6:1 white text even on a pure white image' },
      { name: 'qr-module', dark: 'ink-950', light: 'ink-950', use: 'Added (0.3.0). QR code modules: dark on light in every mode, because scanners need it' },
      { name: 'qr-plate', dark: 'paper-0', light: 'paper-0', use: 'Added (0.3.0). The plate behind a QR code' },
    ],
  },
  {
    group: 'Community roles',
    roles: [
      { name: 'role-neutral', dark: '@border-strong', light: '@border-strong', use: 'Added (0.3.0). A member role badge with no color' },
      { name: 'role-pine', dark: '@dev-pine', light: '@dev-pine', use: 'Added (0.3.0). Role badge color (an alias, so a role is not tied to the developer-accent name)' },
      { name: 'role-sky', dark: '@dev-sky', light: '@dev-sky', use: 'Added (0.3.0). Role badge color' },
      { name: 'role-indigo', dark: '@dev-indigo', light: '@dev-indigo', use: 'Added (0.3.0). Role badge color' },
      { name: 'role-amber', dark: '@dev-amber', light: '@dev-amber', use: 'Added (0.3.0). Role badge color' },
      { name: 'role-rose', dark: '@dev-rose', light: '@dev-rose', use: 'Added (0.3.0). Role badge color' },
      { name: 'role-slate', dark: '@dev-slate', light: '@dev-slate', use: 'Added (0.3.0). Role badge color' },
    ],
  },
  {
    group: 'Opacity',
    roles: [{ name: 'opacity-scrim', dark: 'raw:0.72', light: 'raw:0.4', use: 'Scrim opacity behind dialogs' }],
  },
]

/**
 * Role tokens a product theme sets. Every product sets every one of these, so the nearest
 * `data-product` always wins. Values are role references (`@`), primitives or raw values.
 */
export interface ThemeToken {
  name: string
  use: string
  values: Record<ThemeName, string>
}

export const THEME_TOKENS: ThemeToken[] = [
  { name: 'commerce-text', use: 'Sale price, Featured', values: { kovari: '@base-iris-text', kovu: '@text-primary', honedly: '@text-primary', pcx: '@text-primary' } },
  { name: 'commerce-fill', use: 'Sale and Promoted badges', values: { kovari: 'iris-600', kovu: '@surface-3', honedly: '@surface-3', pcx: '@surface-3' } },
  { name: 'commerce-on-fill', use: 'Label on the commerce fill', values: { kovari: 'paper-0', kovu: '@text-primary', honedly: '@text-primary', pcx: '@text-primary' } },
  { name: 'commerce-tint', use: 'Commerce pill fill', values: { kovari: '@base-iris-tint', kovu: '@surface-3', honedly: '@surface-3', pcx: '@surface-3' } },
  { name: 'commerce-edge', use: 'Commerce pill edge', values: { kovari: '@base-iris-edge', kovu: '@border-strong', honedly: '@border-strong', pcx: '@border-strong' } },
  { name: 'chart-1', use: 'Chart series 1 in this product', values: { kovari: '@data-1', kovu: '@data-1', honedly: '@data-1', pcx: '@data-3' } },
  { name: 'chart-2', use: "Chart series 2. Kovari's second series stays amber (data 3)", values: { kovari: '@data-3', kovu: '@data-2', honedly: '@data-2', pcx: '@data-2' } },
  { name: 'chart-3', use: 'Chart series 3', values: { kovari: '@data-2', kovu: '@data-3', honedly: '@data-3', pcx: '@data-1' } },
  { name: 'chart-4', use: "Chart series 4. Kovari takes data 5 here so blue and violet are not neighbors (they fail color-blind checks side by side)", values: { kovari: '@data-5', kovu: '@data-4', honedly: '@data-4', pcx: '@data-5' } },
  { name: 'chart-5', use: 'Chart series 5', values: { kovari: '@data-4', kovu: '@data-5', honedly: '@data-5', pcx: '@data-4' } },
  { name: 'chart-6', use: 'Chart series 6', values: { kovari: '@data-6', kovu: '@data-6', honedly: '@data-6', pcx: '@data-6' } },
]

/**
 * What a product theme may set (0.3.3, "one shape for all three brands"): accent roles
 * (commerce-*) and the chart order (chart-1..6), nothing else. Radii, density, elevation, hover,
 * hairlines and motion are shared scales and roles. test/drift.test.ts enforces it.
 */
export const THEME_OVERRIDABLE = /^(commerce-[a-z-]+|chart-[1-6])$/

/**
 * Brand themes (proposed with the PCX theme, for review). PCX is not one of the three products:
 * it is a separate brand that uses Evergreen with its own colors. Besides the theme tokens above,
 * a brand theme sets the color roles below, per mode: its surfaces, text and lines, and its action
 * color (what marks what you can act on). It never sets shape: radii, density, elevation, motion and
 * every scale stay shared, so components look and behave the same. Kovari, Kovu and Honedly set
 * none of these (one shape, 0.3.3). test/drift.test.ts holds a brand theme to this list and
 * test/pcx-theme.test.ts measures its contrast.
 */
export interface ProductRole {
  name: string
  dark: RoleValue
  light: RoleValue
  use: string
}

export const BRAND_ROLE_OVERRIDABLE =
  /^(surface-(canvas|sunken|1|2|3|track|shimmer|hover)|text-(primary|secondary|muted|disabled)|border-(subtle|strong|hover)|divider-strong|action-(primary|primary-hover|primary-pressed|accent|text|selected|selected-edge)|focus-ring|selection-bg|autofill-bg|code-bg|glow|elevation-glow|mark-spark|nav-marker)$/

export const BRAND_ROLES: Record<Brand, ProductRole[]> = {
  pcx: [
    { name: 'surface-canvas', dark: 'carbon-900', light: 'carbon-50', use: 'The page: the banner\'s darkest stop in dark mode' },
    { name: 'surface-sunken', dark: 'carbon-950', light: 'carbon-50', use: 'Fields, code' },
    { name: 'surface-1', dark: 'carbon-850', light: 'carbon-0', use: 'Cards and panels' },
    { name: 'surface-2', dark: 'carbon-800', light: 'carbon-25', use: 'Popovers, toasts: the banner\'s middle stop' },
    { name: 'surface-3', dark: 'carbon-750', light: 'carbon-100', use: 'Selected rows, neutral pills' },
    { name: 'surface-track', dark: 'carbon-750', light: 'carbon-150', use: 'Tracks and skeletons' },
    { name: 'surface-shimmer', dark: 'carbon-700', light: 'carbon-25', use: 'Skeleton highlight' },
    { name: 'surface-hover', dark: 'carbon-700', light: 'carbon-150', use: 'Hover on rows and menu items (solid)' },
    { name: 'text-primary', dark: 'carbon-50', light: 'carbon-900', use: 'Titles, body, values' },
    { name: 'text-secondary', dark: 'carbon-200', light: 'carbon-700', use: 'Running text' },
    { name: 'text-muted', dark: 'carbon-400', light: 'carbon-500', use: 'Labels, meta: 5.0:1 dark and 4.9:1 light on the hover surface' },
    { name: 'text-disabled', dark: 'carbon-600', light: 'carbon-400', use: 'Disabled labels; never for content' },
    { name: 'border-subtle', dark: 'carbon-700', light: 'carbon-175', use: 'Hairlines (solid)' },
    { name: 'border-strong', dark: 'carbon-650', light: 'carbon-300', use: 'Field outlines, secondary buttons: the banner\'s lightest stop in dark mode' },
    { name: 'border-hover', dark: 'carbon-500', light: 'carbon-400', use: 'A field outline under the pointer' },
    { name: 'divider-strong', dark: 'carbon-500', light: 'carbon-400', use: 'Between major regions' },
    { name: 'action-primary', dark: 'gold-650', light: 'gold-650', use: 'The one primary fill per view, white label (5.0:1). Deeper than the brand gold, as Evergreen\'s primary is deeper than its accent' },
    { name: 'action-primary-hover', dark: 'gold-700', light: 'gold-700', use: 'Hover on the primary fill (6.3:1)' },
    { name: 'action-primary-pressed', dark: 'raw:color-mix(in oklab, var(--eg-color-gold-700) 86%, black)', light: 'raw:color-mix(in oklab, var(--eg-color-gold-700) 86%, black)', use: 'Pressed primary fill' },
    { name: 'action-accent', dark: 'gold-400', light: 'gold-400', use: 'The brand gold: checked boxes, on switches, active marks, with an ink glyph (10.7:1)' },
    { name: 'action-text', dark: 'gold-300', light: 'gold-700', use: 'Links and accent text: 8.4:1 dark and 5.0:1 light on the hover surface' },
    { name: 'action-selected', dark: 'gold-tint-d', light: 'gold-50', use: 'Selected option fill' },
    { name: 'action-selected-edge', dark: 'gold-edge-d', light: 'gold-edge-l', use: 'Edge of a selected option' },
    { name: 'focus-ring', dark: 'gold-400', light: 'gold-700', use: '2px ring, 2px offset' },
    { name: 'selection-bg', dark: 'raw:color-mix(in oklab, var(--eg-color-gold-400) 34%, var(--eg-color-carbon-900))', light: 'gold-100', use: '::selection fill' },
    { name: 'autofill-bg', dark: 'carbon-950', light: 'carbon-0', use: 'Field fill after autofill' },
    { name: 'code-bg', dark: 'carbon-950', light: 'carbon-50', use: 'Code block background' },
    { name: 'glow', dark: 'raw:rgb(246 185 59 / 0.12)', light: 'raw:rgb(246 185 59 / 0.14)', use: 'Radial glow behind a landing hero' },
    { name: 'elevation-glow', dark: 'raw:0 0 0 1px var(--eg-color-gold-edge-d), 0 8px 28px -6px rgb(246 185 59 / 0.35)', light: 'raw:0 0 0 1px var(--eg-color-gold-edge-l), 0 8px 24px -8px rgb(154 100 0 / 0.3)', use: 'The one primary action on a landing page' },
    { name: 'mark-spark', dark: 'gold-400', light: 'gold-650', use: 'Logo spark' },
    { name: 'nav-marker', dark: 'raw:linear-gradient(var(--eg-color-gold-300), var(--eg-color-gold-400), var(--eg-color-gold-650))', light: 'raw:linear-gradient(var(--eg-color-gold-300), var(--eg-color-gold-400), var(--eg-color-gold-650))', use: 'The current-item marker on rails: the gold gradient' },
  ],
}

/** Scale tokens: the same in every mode and product. Name without `--eg-`. */
export interface ScaleToken {
  name: string
  value: string
  use: string
}
export interface Scale {
  scale: string
  tokens: ScaleToken[]
}

const TYPE: Array<[step: string, size: number, line: number, weight: string, face: string, use: string]> = [
  ['2xs', 11, 14, '500', 'sans', 'Tiny counts, legend text, tab bar labels'],
  ['xs', 12, 16, '400–500', 'sans', 'Meta, captions, table headers'],
  ['sm', 13, 18, '400–500', 'sans', 'Secondary UI, help text'],
  ['base', 14, 20, '400–600', 'sans', 'UI text, buttons, table cells (matches Discord)'],
  ['read', 15.5, 26, '400', 'sans', 'Reading column in docs and help'],
  ['title', 15, 20, '600', 'sans', 'Panel and section titles inside a page: panel headings, banners, empty states'],
  ['md', 16, 24, '600', 'sans', 'Card and section titles (title 3)'],
  ['lg', 18, 26, '400–600', 'sans', 'Ledes, article subheads'],
  ['read-wide', 18, 32, '400', 'sans', 'Added (0.3.3). Long-form text in a column 720px or wider (the Reading width)'],
  ['xl', 22, 28, '600', 'display', 'Page title on phones, Honedly numbers; sans 600 for section titles on desktop'],
  ['2xl', 28, 34, '600', 'display', 'Page title (h1) on desktop'],
  ['3xl', 36, 40, '600', 'display', 'Hero on phones, big figures'],
  ['4xl', 48, 52, '600', 'display', 'Marketing hero, the one figure on a report'],
  ['mono', 12.5, 20, '400–500', 'mono', 'Keys, ids, IPs, versions, code; slashed zero'],
]

export const TYPE_STEPS = TYPE.map(([step, size, line, weight, face, use]) => ({ step, size, line, weight, face, use }))

export const SCALES: Scale[] = [
  {
    scale: 'font',
    tokens: [
      { name: 'font-display', value: "'Unbounded', ui-sans-serif, system-ui, sans-serif", use: 'Wordmarks, page titles (h1), prices and big figures. Never below 22px' },
      { name: 'font-sans', value: "'Instrument Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif", use: 'Everything else' },
      { name: 'font-mono', value: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace", use: 'Keys, ids, IPs, versions, code' },
      { name: 'tracking-display', value: '-0.02em', use: 'Letter spacing for Unbounded' },
    ],
  },
  {
    scale: 'type',
    tokens: TYPE.flatMap(([step, size, line, , , use]) => [
      { name: `type-${step}`, value: `${size}px`, use },
      { name: `type-${step}-line`, value: `${line}px`, use: `Line height for type-${step}` },
    ]),
  },
  {
    scale: 'space',
    tokens: ([['0', 0], ['0-5', 2], ['1', 4], ['1-5', 6], ['2', 8], ['3', 12], ['4', 16], ['5', 20], ['6', 24], ['8', 32], ['10', 40], ['12', 48], ['16', 64], ['20', 80], ['24', 96]] as const).map(([n, v]) => ({ name: `space-${n}`, value: `${v}px`, use: '4px grid' })),
  },
  {
    scale: 'radius',
    tokens: [
      { name: 'radius-xs', value: '4px', use: 'Checkboxes, kbd' },
      { name: 'radius-chip', value: '6px', use: 'Chips, badges. One value in every product (0.3.3; Kovari was 5px)' },
      { name: 'radius-control', value: '8px', use: 'Buttons, fields, segmented' },
      { name: 'radius-panel', value: '12px', use: 'Cards, popovers, toasts. One value in every product (0.3.3; Honedly was 10px)' },
      { name: 'radius-dialog', value: '16px', use: 'Dialogs, sheets, hero. One value in every product (0.3.3; Kovari was 14px, Honedly 18px)' },
      { name: 'radius-pill', value: '9999px', use: 'Pills: a capsule in every product (0.3.3; Kovari was 5px). Avatars, switches and dots use radius-round' },
      { name: 'radius-tile', value: '12px', use: 'Added. Kovu server tiles in the icon rail (40px)' },
      { name: 'radius-media', value: '24px', use: 'Hero media frames (Kovu)' },
      { name: 'radius-round', value: '9999px', use: 'Added. Avatars, switches, dots: round in every product' },
    ],
  },
  {
    scale: 'control',
    tokens: [
      { name: 'control-sm', value: '32px', use: 'Small control height. One value in every product (0.3.3; Honedly was 28px)' },
      { name: 'control-md', value: '36px', use: 'Default control height (0.3.3; Honedly was 32px)' },
      { name: 'control-lg', value: '44px', use: 'Large control height; full-width phone actions' },
      { name: 'badge-height', value: '21px', use: 'Added. Pills and badges (0.3.3; Honedly was 18px)' },
      { name: 'switch-width', value: '34px', use: 'Added. Switch track width; height is 20 (0.3.3; Honedly was 36px)' },
      { name: 'switch-travel', value: '14px', use: 'Added. How far the 14px thumb moves (0.3.3; Honedly was 16px)' },
    ],
  },
  {
    scale: 'border',
    tokens: [
      { name: 'border-1', value: '1px', use: 'Hairlines, field outlines' },
      { name: 'border-2', value: '2px', use: 'Focus ring, tab underline, selected thumbnail' },
      { name: 'border-3', value: '3px', use: 'Active rail marker (Kovu cuts it at 45°)' },
      { name: 'border-4', value: '4px', use: 'Discord embed edge' },
    ],
  },
  {
    scale: 'z',
    tokens: [
      { name: 'z-base', value: '0', use: 'Page' },
      { name: 'z-sticky', value: '20', use: 'Sticky headers and save bars' },
      { name: 'z-header', value: '30', use: 'The app header' },
      { name: 'z-nav-progress', value: '31', use: 'Added (0.3.0). The navigation progress bar: above the sticky header, below overlays' },
      { name: 'z-overlay', value: '40', use: 'Scrims, drawers' },
      { name: 'z-modal', value: '50', use: 'Dialogs, sheets' },
      { name: 'z-popover', value: '60', use: 'Menus, selects' },
      { name: 'z-toast', value: '70', use: 'Toasts' },
      { name: 'z-tooltip', value: '80', use: 'Tooltips' },
    ],
  },
  {
    scale: 'breakpoint',
    tokens: [
      { name: 'bp-sm', value: '640px', use: 'Phone to large phone' },
      { name: 'bp-md', value: '768px', use: 'Honedly: tab bar becomes the sidebar' },
      { name: 'bp-lg', value: '1024px', use: 'Kovu: module list leaves its drawer; rails leave their drawer' },
      { name: 'bp-xl', value: '1280px', use: 'Wide desktop' },
    ],
  },
  {
    scale: 'size',
    tokens: [
      { name: 'density-step', value: '0px', use: 'Added (0.3.2). Taken off row padding (table cells, list rows); 4px under data-reader-density="compact"' },
      { name: 'container-prose', value: '68ch', use: 'Reading column' },
      { name: 'container-task-sm', value: '500px', use: 'Focused flows (Kovari checkout)' },
      { name: 'container-task', value: '640px', use: 'Focused flows (Kovu setup), settings forms' },
      { name: 'size-rail', value: '240px', use: 'Labeled rail (Kovu module list 256)' },
      { name: 'size-rail-icon', value: '64px', use: 'Icon or server rail' },
      { name: 'size-header', value: '56px', use: 'App header; 64px on marketing' },
      { name: 'size-header-marketing', value: '64px', use: 'Marketing top bar' },
      { name: 'size-touch', value: '44px', use: 'Minimum touch target on touch screens' },
      { name: 'nav-progress-height', value: '3px', use: 'Added (0.3.0). The navigation progress bar' },
      { name: 'nav-panel-width', value: '50rem', use: 'Added (0.3.3). The wide navigation dropdown panel (NavDropdownPanel), 800px' },
      { name: 'scroll-header-slim', value: '12px', use: 'Added (0.3.3). How far ScrollHeader slims once the page scrolls' },
      { name: 'scroll-header-visible', value: '52px', use: 'Added (0.3.3). The slimmed header height: StickyHeading top and the anchor scroll margin under it' },
    ],
  },
  {
    scale: 'width',
    tokens: [
      { name: 'width-narrow', value: '480px', use: 'Added (0.3.3). Narrow: forms, sign-in, checkout, one focused task. Utility page-narrow or max-w-narrow' },
      { name: 'width-reading', value: '900px', use: 'Added (0.3.3). Reading: docs, wiki, threads, news; side columns take the rest. Utility page-reading or max-w-reading' },
      { name: 'width-standard-fluid', value: '90%', use: 'Added (0.3.3). The share of the window Standard takes from 1024px (100% below, where the gutters alone hold the edge)' },
      { name: 'width-standard', value: 'min(var(--eg-width-standard-fluid), 1600px)', use: 'Added (0.3.3). Standard: public pages; about 90% of the window up to 1600px (1152 at 1280, 1440 at 1600). Utility page-standard or max-w-standard' },
      { name: 'width-wide', value: '1600px', use: 'Added (0.3.3). Wide: tools with a rail (Studio, admin, dashboards) fill the room beside the rail up to 1600px. Utility page-wide or max-w-wide' },
      { name: 'width-full', value: 'none', use: 'Added (0.3.3). Full: edge to edge (bands, media, maps); content inside a Full band uses the gutters. Utility page-full' },
      { name: 'gutter-sm', value: '16px', use: 'Added (0.3.3). Side gutter under 640px' },
      { name: 'gutter-md', value: '24px', use: 'Added (0.3.3). Side gutter from 640px' },
      { name: 'gutter-lg', value: '32px', use: 'Added (0.3.3). Side gutter from 1024px' },
      { name: 'gutter', value: 'var(--eg-gutter-sm)', use: 'Added (0.3.3). The gutter for the current screen size (16, 24 from 640px, 32 from 1024px; base-utilities.css switches it). Utility px-gutter' },
    ],
  },
  {
    scale: 'divider',
    tokens: [
      { name: 'divider-width', value: '1px', use: 'Added (0.3.3). Every divider is a 1px hairline; strength is color (divider-subtle, -default, -strong)' },
      { name: 'divider-gap-tight', value: '8px', use: 'Added (0.3.3). Space on each side of a divider in menus and dense lists' },
      { name: 'divider-gap', value: '16px', use: 'Added (0.3.3). Space on each side of a divider between groups in a panel' },
      { name: 'divider-gap-loose', value: '32px', use: 'Added (0.3.3). Space on each side of a divider between page sections' },
      { name: 'divider-label-gap', value: '12px', use: 'Added (0.3.3). Space between a divider label and its lines' },
      { name: 'divider-inset', value: '16px', use: 'Added (0.3.3). Start inset of an inset divider (lines up with row text, not the row edge)' },
    ],
  },
  {
    scale: 'safe-area',
    tokens: [
      { name: 'safe-top', value: 'env(safe-area-inset-top, 0px)', use: 'Added (0.3.0). Notch and home-indicator inset; read by pt-safe and friends' },
      { name: 'safe-right', value: 'env(safe-area-inset-right, 0px)', use: 'Added (0.3.0). Right safe-area inset' },
      { name: 'safe-bottom', value: 'env(safe-area-inset-bottom, 0px)', use: 'Added (0.3.0). Bottom safe-area inset (home indicator)' },
      { name: 'safe-left', value: 'env(safe-area-inset-left, 0px)', use: 'Added (0.3.0). Left safe-area inset' },
    ],
  },
  {
    scale: 'icon',
    tokens: [
      { name: 'icon-xs', value: '12px', use: 'Pills' },
      { name: 'icon-sm', value: '14px', use: 'Fields' },
      { name: 'icon-md', value: '16px', use: 'Dense UI, buttons' },
      { name: 'icon-lg', value: '20px', use: 'Navigation' },
      { name: 'icon-xl', value: '24px', use: 'Tiles' },
      { name: 'icon-2xl', value: '32px', use: 'Empty states' },
      { name: 'icon-3xl', value: '40px', use: 'Feature tiles' },
      { name: 'icon-secondary', value: '0.4', use: 'Duotone secondary layer opacity; Evergreen when selected' },
    ],
  },
  {
    scale: 'focus',
    tokens: [
      { name: 'focus-width', value: '2px', use: 'Ring width, drawn with outline (never box-shadow)' },
      { name: 'focus-offset', value: '2px', use: 'Ring offset' },
      { name: 'focus-gutter', value: '4px', use: 'Added. Minimum inner padding of anything that clips or scrolls, so a ring is never cut' },
    ],
  },
  {
    scale: 'scroll',
    tokens: [
      { name: 'scrollbar-size', value: '12px', use: 'Added (0.2.0). Scrollbar width on the page and in large panels' },
      { name: 'scrollbar-size-thin', value: '8px', use: 'Added (0.2.0). Scrollbar width in menus, code, tables, the editor, sheets and shelves' },
      { name: 'scrollbar-radius', value: '9999px', use: 'Added (0.2.0). Thumb corner' },
      { name: 'scroll-offset', value: '72px', use: 'Added (0.2.0). scroll-padding-top under a 56px sticky header plus 16px, so anchors and focus never hide under it' },
    ],
  },
  {
    scale: 'opacity',
    tokens: [{ name: 'opacity-disabled', value: '0.5', use: 'Disabled controls, with pointer events off' }],
  },
  {
    scale: 'motion',
    tokens: [
      { name: 'duration-instant', value: '80ms', use: 'Press feedback' },
      { name: 'duration-fast', value: '140ms', use: 'Hover and color changes. One value in every product (0.3.3; Honedly was 120ms)' },
      { name: 'duration-base', value: '200ms', use: 'Menus, toasts, tabs' },
      { name: 'duration-slow', value: '320ms', use: 'Page entrance; arrows turning on open (motion-turn-duration, 0.3.4)' },
      { name: 'duration-slower', value: '480ms', use: 'Logo and empty-state reveals' },
      { name: 'duration-spring', value: '560ms', use: 'Added (0.3.3). Anything on a spring easing: the curve settles in its last third, so it needs more time than an ease' },
      { name: 'duration-count', value: '900ms', use: 'Added (0.3.3). A number counting up to its value, a bar or ring filling' },
      { name: 'duration-float', value: '4800ms', use: 'Added (0.3.3). One float cycle (up and back) on a waiting or empty illustration' },
      { name: 'duration-pulse', value: '2400ms', use: 'Added (0.3.3). One soft-pulse cycle on a waiting placeholder' },
      { name: 'duration-shimmer', value: '1600ms', use: 'Added (0.3.3). One shimmer sweep across a loading placeholder' },
      { name: 'stagger-step', value: '50ms', use: 'Added (0.3.3). Delay between siblings rising in (set --i on each); capped at stagger-cap steps' },
      { name: 'stagger-cap', value: '10', use: 'Added (0.3.3). Siblings after the tenth arrive with the tenth, so a long list never waits' },
      { name: 'motion-rise-distance', value: '12px', use: 'Added (0.3.3). How far rise-in travels' },
      { name: 'motion-float-distance', value: '4px', use: 'Added (0.3.3). Float amplitude' },
      { name: 'motion-settle-scale', value: '0.96', use: 'Added (0.3.3). Starting scale of settle (cards and panels)' },
      { name: 'motion-pop-scale', value: '0.6', use: 'Added (0.3.3). Starting scale of pop (reactions, counts, a saved mark)' },
      { name: 'motion-pulse-opacity', value: '0.55', use: 'Added (0.3.3). Low point of soft pulse' },
      { name: 'motion-turn', value: '180deg', use: 'Added (0.3.3). How far an arrow turns on open (90deg on tree rows and side arrows)' },
      { name: 'motion-turn-duration', value: 'var(--eg-duration-slow)', use: 'Added (0.3.4). How long an arrow takes to turn on open (320ms, on ease-spring-soft). Icon animations keep icon-motion-duration (the spring duration)' },
      { name: 'motion-marquee-speed', value: '32', use: 'Added (0.3.4). Speed of the logo and feature strip in px per second (a plain number, read by script)' },
      { name: 'motion-marquee-loops', value: '3', use: 'Added (0.3.4). Passes the logo and feature strip makes before it rests' },
      { name: 'icon-motion-duration', value: 'var(--eg-duration-spring)', use: 'Added (0.3.3). One timing for every icon animation (css/icon-motion.css)' },
      { name: 'icon-motion-ease', value: 'var(--eg-ease-standard)', use: 'Added (0.3.3). Easing between icon keyframes; the overshoot is written into the keyframes' },
      { name: 'icon-motion-lag', value: '60ms', use: 'Added (0.3.3). How far the second duotone layer follows the first' },
      { name: 'icon-motion-turn', value: '14deg', use: 'Added (0.3.3). The largest turn an icon makes (full and quarter turns excepted)' },
      { name: 'icon-motion-shift', value: '18%', use: 'Added (0.3.3). The largest move, as a share of the moving layer' },
      { name: 'icon-motion-scale', value: '1.18', use: 'Added (0.3.3). The largest scale an icon reaches' },
      { name: 'ease-standard', value: 'cubic-bezier(0.2, 0, 0, 1)', use: 'Most movement' },
      { name: 'ease-enter', value: 'cubic-bezier(0.05, 0.7, 0.1, 1)', use: 'Things arriving' },
      { name: 'ease-exit', value: 'cubic-bezier(0.3, 0, 0.8, 0.15)', use: 'Things leaving' },
      { name: 'ease-spring', value: 'cubic-bezier(0.34, 1.36, 0.64, 1)', use: 'A quick overshoot: the switch thumb, toasts, short pops at duration-base' },
      { name: 'ease-spring-soft', value: 'linear(0, 0.052, 0.175, 0.329, 0.488, 0.634, 0.759, 0.858, 0.933, 0.985, 1.018, 1.037, 1.045, 1.046, 1.041, 1.035, 1.028, 1.021, 1.014, 1.009, 1)', use: 'Added (0.3.3). A damped spring (5% overshoot, then settles): entrances, the sliding marker, arrows turning. Use with duration-spring (arrows: motion-turn-duration, 320ms)' },
      { name: 'ease-spring-bouncy', value: 'linear(0, 0.077, 0.256, 0.474, 0.685, 0.863, 0.993, 1.076, 1.117, 1.126, 1.114, 1.09, 1.062, 1.036, 1.015, 0.999, 0.989, 0.985, 0.984, 0.986, 0.989, 0.993, 0.996, 0.999, 1)', use: 'Added (0.3.3). A livelier spring (13% overshoot and one small bounce back): pop only (reactions, a saved mark, a count badge)' },
      { name: 'ease-settle', value: 'linear(0, 0.053, 0.174, 0.321, 0.469, 0.602, 0.714, 0.804, 0.873, 0.923, 0.959, 0.982, 0.997, 1.005, 1.01, 1.011, 1.011, 1.01, 1.008, 1.006, 1)', use: 'Added (0.3.3). Nearly critically damped: settles without a visible bounce. Cards and panels arriving, numbers counting up, bars filling' },
    ],
  },
]

export const PRODUCTS: Product[] = ['kovari', 'kovu', 'honedly']
export const BRANDS: Brand[] = ['pcx']
/** Every theme: the products, then the brands. */
export const THEMES: ThemeName[] = [...PRODUCTS, ...BRANDS]

/**
 * The five page widths (0.3.3), the same in every product. Every layout pattern and full-page
 * example names the one it uses; a page never sets its own max width (a gate in the docs app fails
 * a route file that does). `utility` centers the page and keeps the gutter on each side;
 * `maxW` is the plain Tailwind max-width for a box inside a page.
 */
export interface PageWidth {
  name: 'narrow' | 'reading' | 'standard' | 'wide' | 'full'
  label: string
  token: string
  utility: string
  maxW: string | null
  use: string
}

export const PAGE_WIDTHS: PageWidth[] = [
  { name: 'narrow', label: 'Narrow', token: 'width-narrow', utility: 'page-narrow', maxW: 'max-w-narrow', use: 'Forms and sign-in, checkout, a single focused task (about 480px)' },
  { name: 'reading', label: 'Reading', token: 'width-reading', utility: 'page-reading', maxW: 'max-w-reading', use: 'The text column of docs, wiki, threads and news (about 900px); raise the reading type step at this width' },
  { name: 'standard', label: 'Standard', token: 'width-standard', utility: 'page-standard', maxW: 'max-w-standard', use: 'Public pages: about 90% of the window up to 1600px' },
  { name: 'wide', label: 'Wide', token: 'width-wide', utility: 'page-wide', maxW: 'max-w-wide', use: 'Tools with a rail (Studio, admin, dashboards): the room beside the rail up to 1600px' },
  { name: 'full', label: 'Full', token: 'width-full', utility: 'page-full', maxW: null, use: 'Edge to edge: bands, media, maps. Content inside uses px-gutter' },
]

/**
 * Motion recipes (0.3.3): named, CSS only (transform and opacity, plus the three documented
 * exceptions), each a class in css/motion.css with its keyframes. Every one collapses to a short
 * fade (or to its end state) under prefers-reduced-motion and under data-reduce-motion on the root.
 */
export interface MotionRecipe {
  name: string
  className: string
  keyframes: string | null
  timing: string
  use: string
  avoid: string
}

export const MOTION_RECIPES: MotionRecipe[] = [
  { name: 'Rise in', className: 'motion-rise-in', keyframes: 'eg-rise-in', timing: 'duration-spring, ease-spring-soft; --i times stagger-step later', use: 'Content arriving after a load: list rows, review cards, search results, FAQ items, a panel replacing its skeleton. Put motion-stagger on the parent (or --i on each child) so they arrive one after another', avoid: 'Content already on screen when the page paints (server-rendered first view), every re-render or filter change of the same list, anything the person is typing into' },
  { name: 'Settle', className: 'motion-settle', keyframes: 'eg-settle', timing: 'duration-spring, ease-settle', use: 'Cards, panels, dialogs content and popover panels arriving: a slight scale up from 96% that settles without a bounce', avoid: 'Rows in a table, text inside a card that is already there, full pages' },
  { name: 'Pop', className: 'motion-pop', keyframes: 'eg-pop-in', timing: 'duration-spring, ease-spring-bouncy', use: 'Small confirmations: a reaction added, a saved mark, a count badge changing, a new notification dot', avoid: 'Anything larger than an icon or badge, errors, anything that repeats more than once a second' },
  { name: 'Float', className: 'motion-float', keyframes: 'eg-float', timing: 'duration-float, ease-in-out, alternates, loops while waiting', use: 'The illustration of an empty, first-time, waiting or offline state', avoid: 'Text, buttons, anything once real content shows (it stops by itself under aria-busy="false" or data-loaded)' },
  { name: 'Soft pulse', className: 'motion-soft-pulse', keyframes: 'eg-soft-pulse', timing: 'duration-pulse, ease-in-out, loops while waiting', use: 'A placeholder or a "waiting for the other side" mark: a pending connection, a typing indicator, a skeleton that is not a text line', avoid: 'Status meaning (live is pulse-dot), errors, anything once real content shows' },
  { name: 'Shimmer', className: 'motion-shimmer', keyframes: 'eg-shimmer-sweep', timing: 'duration-shimmer, linear, loops while loading', use: 'Skeleton placeholders the shape of the content that is coming', avoid: 'Loads under 300ms (show nothing), anything that is not a placeholder' },
  { name: 'Count up', className: 'motion-count-up', keyframes: 'eg-count-up', timing: 'duration-count, ease-settle', use: 'A whole number arriving on a stat tile, a rating summary, a goal: set --eg-count-to; the real value stays in the text for screen readers', avoid: 'Money with cents, numbers that update live (use num-change), tables' },
  { name: 'Draw check', className: 'motion-draw-check', keyframes: 'eg-draw-check', timing: 'duration-slow, ease-settle', use: 'A success check after an action completes (saved, paid, verified). The path needs pathLength="1"', avoid: 'Checkboxes (check-motion), static lists of features' },
  { name: 'Slide marker', className: 'motion-slide-marker', keyframes: null, timing: 'duration-spring, ease-spring-soft (a transition, so it turns around mid-way)', use: 'The marker under tabs, the selected fill of a segmented control, the current-item marker in a rail: set --eg-marker-x and --eg-marker-w', avoid: 'Moving the marker by left or width' },
  { name: 'Turn', className: 'motion-turn', keyframes: null, timing: 'motion-turn-duration (duration-slow, 320ms), ease-spring-soft (a transition)', use: 'Arrows and chevrons that turn when what they control opens: menus, the Community tab, accordions, selects, tree rows (--eg-motion-turn: 90deg)', avoid: 'Arrows that point somewhere (links), spinners' },
]
