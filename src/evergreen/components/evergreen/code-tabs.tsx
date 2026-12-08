// Synced from Evergreen (apps/docs/src/components/evergreen/code-tabs.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * CodeTabs: one example in several languages, with a language switcher. Kovari's licensing client
 * in Java, Kotlin, C#, Python, TypeScript, Go, PHP and Rust. Spec: /components/code-tabs.
 *
 *   <CodeTabs label="Validate a license" items={[
 *     { lang: 'java', filename: 'KovariLicensingClient.java', code: javaSource },
 *     { lang: 'ts', filename: 'licensing.ts', code: tsSource },
 *   ]} />
 *
 * - The same block as CodeBlock (code-bg, 1px border-subtle, panel radius, JetBrains Mono, the
 *   --eg-code-* colors), with the languages as tabs in its bar and Copy at the end. The file name
 *   of the chosen language sits under the bar (mono, 2xs, muted; truncates, full name in title).
 * - The choice is shared: every CodeTabs on the page (and on later pages; it is remembered in
 *   this browser) switches together, because a reader wants their language everywhere. A block
 *   without that language shows its first one and says so ("No Rust example; showing Java").
 *   `group` keeps unrelated blocks apart; `sync={false}` opts out.
 * - Tabs: a real tablist (arrow keys, Home, End; the panel follows). Eight tabs never squeeze or
 *   wrap: the tab row scrolls sideways inside the bar with the 4px focus gutter, and the chosen
 *   tab is scrolled into view. Copy never moves.
 * - The code scrolls sideways inside its panel; `maxHeight` scrolls tall code inside too. The
 *   panel is focusable for keyboard scrolling and draws its ring 2px inside itself.
 * - Highlighting: code-block's `highlightCode` (refractor, Prism grammars, the --eg-code-* colors),
 *   so code blocks and code tabs color the same token the same way.
 */
import * as React from 'react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { useFirstPaint } from './first-paint'
import { cn } from '../../lib/utils'
import { CopyButton } from './copy-button'
import { highlightCode as highlight } from './code-block'
import { useLabels } from './labels'
import type { LabelArg } from './labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "code-tabs"). */
export const codeTabsLabels = {
  copy: "Copy",
  noExampleShowing: (p0: LabelArg, p1: LabelArg) => `No ${p0} example; showing ${p1}.`,
  code: (p0: LabelArg, p1: LabelArg) => `${p0} code${p1}`,
}
export type CodeTabsLabels = typeof codeTabsLabels


export type CodeTabLang = 'java' | 'kotlin' | 'csharp' | 'python' | 'ts' | 'tsx' | 'javascript' | 'go' | 'php' | 'rust' | 'bash' | 'json' | 'yaml'

export const CODE_TAB_LABELS: Record<CodeTabLang, string> = {
  java: 'Java',
  kotlin: 'Kotlin',
  csharp: 'C#',
  python: 'Python',
  ts: 'TypeScript',
  tsx: 'TSX',
  javascript: 'JavaScript',
  go: 'Go',
  php: 'PHP',
  rust: 'Rust',
  bash: 'Shell',
  json: 'JSON',
  yaml: 'YAML',
}

/** Highlighted React nodes for code in a language: code-block's highlighter (one grammar set, one token-to-color map). */
export function highlightCode(code: string, lang: CodeTabLang): React.ReactNode {
  return highlight(code, lang)
}

/* ---------- The shared choice ---------- */

const STORE_KEY = 'eg-code-lang'
const listeners = new Set<() => void>()
let memory: Record<string, CodeTabLang> = {}
let loaded = false

function readStore(): Record<string, CodeTabLang> {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true
    try {
      memory = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? '{}') as Record<string, CodeTabLang>
    } catch {
      memory = {}
    }
  }
  return memory
}

function writeStore(group: string, lang: CodeTabLang) {
  memory = { ...readStore(), [group]: lang }
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(memory))
  } catch {
    /* private mode: the choice holds for this page only */
  }
  for (const l of listeners) l()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** The language chosen for a group across the page, or null before anyone chose. */
export function useCodeLanguage(group = 'default'): [CodeTabLang | null, (lang: CodeTabLang) => void] {
  const chosen = React.useSyncExternalStore(
    subscribe,
    () => readStore()[group] ?? null,
    () => null,
  )
  return [chosen, React.useCallback((lang: CodeTabLang) => writeStore(group, lang), [group])]
}

/* ---------- CodeTabs ---------- */

export interface CodeTabItem {
  /** The tab: which language this example is for. */
  lang: CodeTabLang
  code: string
  filename?: string
  /** Highlight with another grammar (an install command on the C# tab is shell). Default `lang`. */
  highlight?: CodeTabLang
}

export interface CodeTabsProps extends Omit<React.ComponentProps<'div'>, 'children' | 'defaultValue' | 'dir'> {
  /** Names the tab list ("Validate a license, client code"). */
  label: string
  items: CodeTabItem[]
  /** Blocks in the same group switch together. Default "default". */
  group?: string
  /** Follow and set the shared choice. Default true. */
  sync?: boolean
  /** Scroll tall code inside, e.g. "360px". */
  maxHeight?: string
  /** The first language when nothing was chosen yet. Default the first item. */
  defaultLang?: CodeTabLang
  /**
   * The words (0.3.2): the tab names (by language) and the line when the chosen language has no
   * example here. Any left out stay English.
   */
  labels?: { langs?: Partial<Record<CodeTabLang, string>>; missing?: (missing: string, shown: string) => string; copy?: string; code?: (lang: string, filename?: string) => string }
}

export function CodeTabs({ label, items, group = 'default', sync = true, maxHeight, defaultLang, labels, className, ...props }: CodeTabsProps) {
  const copy_ = useLabels("code-tabs", codeTabsLabels)
  const langLabel = (l: CodeTabLang) => labels?.langs?.[l] ?? CODE_TAB_LABELS[l]
  const [shared, setShared] = useCodeLanguage(group)
  const [own, setOwn] = React.useState<CodeTabLang | null>(null)
  const first = items[0]?.lang ?? 'ts'
  // Synced blocks follow the shared choice (so a click in one block moves them all); others keep their own.
  const wanted = (sync ? shared : own) ?? defaultLang ?? first
  const has = items.some((i) => i.lang === wanted)
  const value = has ? wanted : (defaultLang && items.some((i) => i.lang === defaultLang) ? defaultLang : first)
  const missing = sync && shared && !items.some((i) => i.lang === shared) ? shared : null
  const current = items.find((i) => i.lang === value) ?? items[0]
  const listRef = React.useRef<HTMLDivElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const uid = React.useId()
  // Before the script (0.3.6) the tabs are radios drawn as the tabs and a style rule per panel
  // shows the checked one, so the languages switch at first paint; the choice carries over.
  const firstPaint = useFirstPaint(() => {
    const checked = rootRef.current?.querySelector<HTMLInputElement>(`input[data-code-tab="${uid}"]:checked`)
    if (!checked || checked.value === value) return
    const lang = checked.value as CodeTabLang
    if (sync) setShared(lang)
    else setOwn(lang)
  })

  // Keep the chosen tab in view in the scrolling row (without scrolling the page).
  React.useEffect(() => {
    const list = listRef.current
    const tab = list?.querySelector<HTMLElement>('[data-state=active]')
    if (!list || !tab) return
    // Measured against the list itself (offsetLeft would be relative to a positioned ancestor).
    // 4px on each side keeps the focus ring (2px at 2px offset) inside the row.
    const lr = list.getBoundingClientRect()
    const tr = tab.getBoundingClientRect()
    const l = tr.left - lr.left + list.scrollLeft - 4
    const r = tr.right - lr.left + list.scrollLeft + 4
    if (l < list.scrollLeft) list.scrollLeft = Math.max(0, l)
    else if (r > list.scrollLeft + list.clientWidth) list.scrollLeft = r - list.clientWidth
  }, [value])

  if (!current) return null
  const text = current.code.replace(/^\n+|\s+$/g, '')

  const tabClass = cn(
    'press relative inline-flex h-8 scroll-mx-1.5 pointer-coarse:min-h-touch pointer-coarse:min-w-touch pointer-coarse:justify-center shrink-0 items-center rounded-control px-2.5 text-sm font-medium whitespace-nowrap text-fg-muted',
    'state-hover:bg-surface-hover state-hover:text-fg-primary',
  )
  // The list's scroll shadows paint the code ground; at the panel's top-left it rounds with the panel (0.3.8).
  const listClass = 'flex min-w-0 scroll-px-1 gap-0.5 overflow-x-auto rounded-tl-[calc(var(--eg-radius-panel)-1px)] p-1 pointer-coarse:scroll-px-1.5 pointer-coarse:p-1.5 scrollbar-none scroll-shadows-x [--eg-scroll-shadow-bg:var(--eg-code-bg)]'
  const q = (v: string) => `"${v.replace(/["\\]/g, (c) => `\\${c}`)}"`

  return (
    <TabsPrimitive.Root
      ref={rootRef}
      data-code-tabs-uid={uid}
      data-slot="code-tabs"
      value={value}
      onValueChange={(v) => {
        const lang = v as CodeTabLang
        if (sync) setShared(lang)
        else setOwn(lang)
      }}
      className={cn('grid w-full min-w-0 rounded-panel border border-line-subtle bg-code-bg', className)}
      {...props}
    >
      <div className="grid min-h-10 min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-line-subtle pr-1">
        {firstPaint ? (
          <div role="radiogroup" aria-label={label} className={listClass}>
            {items.map((i) => (
              <label key={i.lang} data-value={i.lang} className={cn(tabClass, 'cursor-pointer has-checked:bg-surface-3 has-checked:text-fg-primary has-focus-visible:outline-(length:--eg-focus-width) has-focus-visible:outline-offset-(--eg-focus-offset) has-focus-visible:outline-(--eg-focus-ring) has-focus-visible:outline-solid')}>
                <input type="radio" className="sr-only" name={uid} form={`${uid}-none`} value={i.lang} defaultChecked={i.lang === value} data-code-tab={uid} />
                {langLabel(i.lang)}
              </label>
            ))}
          </div>
        ) : (
        <TabsPrimitive.List ref={listRef} aria-label={label} className={listClass}>
          {items.map((i) => (
            <TabsPrimitive.Trigger
              key={i.lang}
              value={i.lang}
              // A tab at the row's edge: bring it in with its ring's room (scroll-mx-1.5); a focus
              // scroll alone stops as soon as the tab itself is visible.
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
              className={cn(tabClass, 'state-selected:bg-surface-3 state-selected:text-fg-primary')}
            >
              {langLabel(i.lang)}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
        )}
        <CopyButton value={text} label={labels?.copy ?? copy_.copy} variant="ghost" size="sm" />
      </div>
      {current.filename || missing ? (
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-line-subtle px-3.5 py-1.5">
          {current.filename ? (
            <span className="min-w-0 truncate font-mono text-2xs text-fg-muted" title={current.filename}>
              {current.filename}
            </span>
          ) : null}
          {missing ? (
            <span className="min-w-0 text-2xs text-fg-muted">
              {labels?.missing ? labels.missing(langLabel(missing), langLabel(current.lang)) : copy_.noExampleShowing(langLabel(missing), langLabel(current.lang))}
            </span>
          ) : null}
        </div>
      ) : null}
      {items.map((i) => (
        <React.Fragment key={i.lang}>
        {firstPaint ? <style>{`[data-code-tabs-uid=${q(uid)}]:not(:has(input[data-code-tab=${q(uid)}][value=${q(i.lang)}]:checked)) [data-code-panel=${q(uid)}][data-value=${q(i.lang)}]{display:none!important}`}</style> : null}
        <TabsPrimitive.Content value={i.lang} tabIndex={-1} forceMount={firstPaint || undefined} data-code-panel={firstPaint ? uid : undefined} data-value={i.lang} className="min-w-0">
          <pre
            tabIndex={0}
            aria-label={labels?.code ? labels.code(langLabel(i.lang), i.filename) : copy_.code(langLabel(i.lang), i.filename ? `, ${i.filename}` : '')}
            className="m-0 overflow-auto rounded-b-panel px-4 py-3.5 font-mono text-mono text-code-fg [font-variant-ligatures:none] [scrollbar-width:thin] state-focus:outline-offset-[-2px]"
            style={{ maxHeight, tabSize: 4 }}
          >
            <code>{highlightCode(i.code.replace(/^\n+|\s+$/g, ''), i.highlight ?? i.lang)}</code>
          </pre>
        </TabsPrimitive.Content>
        </React.Fragment>
      ))}
    </TabsPrimitive.Root>
  )
}
