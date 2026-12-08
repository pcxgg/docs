// Synced from Evergreen (apps/docs/src/components/ui/tabs.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Tabs: shadcn's tabs (Radix), restyled as Evergreen's underline tabs (reference `.tabs`).
 *
 *   <Tabs defaultValue="cases">
 *     <TabsList aria-label="Moderation">
 *       <TabsTrigger value="cases">Cases</TabsTrigger>
 *       <TabsTrigger value="reports">Reports<TabsCount>2</TabsCount></TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="cases">…</TabsContent>
 *   </Tabs>
 *
 * - 40px tall triggers (44px on touch screens), no horizontal padding, 22px between them, type base (14px) 500 in
 *   text-muted. The current tab is text-primary with a 2px Evergreen line (action-accent) on the
 *   hairline. Hover changes the text color only. A count sits 5px after the label in text-muted.
 * - Labels never wrap or truncate. When the tabs do not fit (phones, long sets) the list scrolls
 *   sideways inside itself; the page never scrolls. The list is its own scroll container with the
 *   4px focus gutter on every side, pulled back with -m-1 so the first label lines up with the page
 *   and the focus ring is never cut. The hairline is painted on the content box, so it sits under
 *   the triggers, not under the gutter.
 * - Gliding marker (0.3.3, `marker="glide"`, the default): once the list has measured its tabs, one
 *   2px line (motion-slide-marker: a 1px bar placed with translateX and stretched with scaleX)
 *   glides to the chosen tab on duration-spring with ease-spring-soft; it turns around mid-way if
 *   you choose again. Before it measures (the server render), each tab draws its own line, so the
 *   current tab is marked from the first paint. `marker="static"` keeps a line per tab that moves
 *   at once.
 * - Cross-over content (0.3.3, `transition="cross"`, the default): when you choose another tab the
 *   old panel fades out in place (fast, ease-exit, taken out of the flow so nothing jumps) while the
 *   new one slides 16px in from the side you moved toward and fades in (duration-slow,
 *   ease-spring-soft). Nothing waits: the new panel is in place and usable at once. The first panel
 *   shown does not animate. `transition="none"` switches at once.
 * - Under reduced motion (the device or the "reduce motion" preference) the marker jumps and the
 *   panels switch at once.
 * - Before the script (0.3.6): every panel is in the server HTML, and the tabs switch from the
 *   first paint with no script at all. Until hydration the list is a radio group (each tab a
 *   label around a visually hidden radio; a small style rule per panel shows the panel whose
 *   radio is checked), drawn exactly as the live tabs. After hydration the tabs become Radix's
 *   tab list on the tab the person chose meanwhile (`onValueChange` reports it), focus stays on
 *   it, and the panels already in place are not remounted. Inactive panels then unmount as
 *   before unless `forceMount` is set.
 */
import * as React from 'react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { focusWasIn, useFirstPaint } from '../evergreen/first-paint'
import { cn } from '../../lib/utils'

/** The first-paint form's facts, shared by the parts of one Tabs. */
const FirstPaintContext = React.createContext<{ uid: string; value: string | undefined } | null>(null)

/** A value inside a quoted CSS attribute selector. */
const q = (v: string) => `"${v.replace(/["\\\n]/g, (c) => (c === '\n' ? '\\a ' : `\\${c}`))}"`

type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & {
  /** How panels change. 'cross' (default): the old fades out while the new slides in. 'none': at once. */
  transition?: 'cross' | 'none'
}

/** The direct children of this Tabs (not those of a Tabs nested inside a panel). */
function own(root: HTMLElement, slot: string) {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)).filter((el) => el.closest('[data-slot="tabs"]') === root)
}

/**
 * Cross-over bookkeeping. Radix commits the new choice before it calls onValueChange, so this
 * watches the DOM instead: when a tab changes state it sets data-dir (next or prev) on the root
 * before the frame paints, and it keeps the shown panel's offset in --tabs-exit-top, so a panel
 * that starts leaving fades out exactly where it was.
 */
function watchTabs(root: HTMLDivElement | null) {
  if (!root || root.dataset.transition !== 'cross') return
  const keepTop = () => {
    const shown = own(root, 'tabs-content').find((c) => c.dataset.state === 'active')
    if (shown && getComputedStyle(shown).position !== 'absolute') shown.style.setProperty('--tabs-exit-top', `${shown.offsetTop}px`)
  }
  keepTop()
  const mo = new MutationObserver((records) => {
    let from = -1
    let to = -1
    const triggers = own(root, 'tabs-trigger')
    for (const r of records) {
      const el = r.target as HTMLElement
      if (el.dataset.slot !== 'tabs-trigger' || el.closest('[data-slot="tabs"]') !== root) continue
      if (r.oldValue === 'active' && el.dataset.state !== 'active') from = triggers.indexOf(el)
      if (r.oldValue !== 'active' && el.dataset.state === 'active') to = triggers.indexOf(el)
    }
    if (from >= 0 && to >= 0) root.dataset.dir = to < from ? 'prev' : 'next'
    keepTop()
  })
  mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['data-state'], attributeOldValue: true })
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(keepTop)
  ro?.observe(root)
  return () => {
    mo.disconnect()
    ro?.disconnect()
  }
}

function Tabs({ className, transition = 'cross', value: valueProp, defaultValue, onValueChange, ref, ...props }: TabsProps) {
  const uid = React.useId()
  const root = React.useRef<HTMLDivElement | null>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : inner
  const choose = (v: string) => {
    if (!controlled) setInner(v)
    onValueChange?.(v)
  }
  const [focusTab, setFocusTab] = React.useState<string | null>(null)
  const firstPaint = useFirstPaint(() => {
    // Carry what the person did before the script: the tab they chose, and focus on it.
    const el = root.current
    const checked = el?.querySelector<HTMLInputElement>(`input[data-tabs-radio=${q(uid)}]:checked`)
    if (checked && checked.value !== value) choose(checked.value)
    if (checked && focusWasIn(el?.querySelector(`[data-tabs-fp-list=${q(uid)}]`))) setFocusTab(checked.value)
  })
  React.useLayoutEffect(() => {
    if (firstPaint || focusTab === null) return
    const tab = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-slot="tabs-trigger"]') ?? []).find((t) => t.dataset.value === focusTab && t.closest('[data-slot="tabs"]') === root.current)
    tab?.focus()
    setFocusTab(null)
  }, [firstPaint, focusTab])
  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el
      const stop = watchTabs(el)
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
      return () => {
        stop?.()
        root.current = null
        if (typeof ref === 'function') ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref],
  )
  return (
    <FirstPaintContext.Provider value={firstPaint ? { uid, value } : null}>
      <TabsPrimitive.Root
        ref={setRef}
        data-slot="tabs"
        // No cross-over before the script: the CSS switch shows panels in place.
        data-transition={firstPaint ? 'none' : transition}
        data-first-paint={firstPaint || undefined}
        data-tabs-uid={uid}
        value={value ?? ''}
        onValueChange={choose}
        className={cn('group/tabs relative flex w-full min-w-0 flex-col gap-5', className)}
        {...props}
      />
    </FirstPaintContext.Provider>
  )
}

/** Room for the 2px ring at a 2px offset beside a tab. */
const RING_ROOM = 4

/**
 * Scrolls the list sideways (never the page) so a tab and its focus ring are whole. Chromium does
 * not scroll a partly visible element into view on focus, so a tab cut by the list's edge (the
 * usual case on phones) would take focus with its label and ring still cut.
 */
function revealTab(tab: HTMLElement) {
  const list = tab.closest<HTMLElement>('[data-slot="tabs-list"]')
  if (!list) return
  const box = list.getBoundingClientRect()
  const r = tab.getBoundingClientRect()
  if (r.left - RING_ROOM < box.left) list.scrollLeft -= box.left - (r.left - RING_ROOM)
  else if (r.right + RING_ROOM > box.right) list.scrollLeft += r.right + RING_ROOM - box.right
}

/** The chosen tab of this list (not of a list nested deeper). */
function activeTab(list: HTMLElement) {
  return Array.from(list.querySelectorAll<HTMLElement>('[data-slot="tabs-trigger"][data-state="active"]')).find((t) => t.closest('[data-slot="tabs-list"]') === list)
}

/**
 * Reveals the active tab when the list mounts and whenever another tab becomes active, and keeps
 * the gliding marker under it: it slides when the choice changes, and is placed without sliding on
 * the first measure and when the list or a label changes size.
 */
function watchActiveTab(list: HTMLElement | null) {
  if (!list) return
  const marker = list.querySelector<HTMLElement>(':scope > [data-slot="tabs-marker"]')
  const place = (slide: boolean) => {
    if (!marker) return
    const tab = activeTab(list)
    if (!tab) {
      list.removeAttribute('data-glide')
      return
    }
    if (!slide) marker.style.transition = 'none'
    marker.style.setProperty('--eg-marker-x', `${tab.offsetLeft}px`)
    marker.style.setProperty('--eg-marker-w', String(tab.offsetWidth))
    if (!slide) {
      void marker.offsetWidth
      marker.style.transition = ''
    }
    list.setAttribute('data-glide', '')
  }
  const reveal = () => {
    const active = activeTab(list)
    if (active) revealTab(active)
  }
  reveal()
  place(false)
  const mo = new MutationObserver(() => {
    reveal()
    place(true)
  })
  mo.observe(list, { subtree: true, attributes: true, attributeFilter: ['data-state'] })
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => place(false))
  if (ro) {
    ro.observe(list)
    for (const t of list.querySelectorAll('[data-slot="tabs-trigger"]')) ro.observe(t)
  }
  return () => {
    mo.disconnect()
    ro?.disconnect()
  }
}

type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> & {
  /** 'glide' (default): one line slides to the chosen tab. 'static': each tab draws its own line. */
  marker?: 'glide' | 'static'
}

const listClass = cn(
  'group/tabs-list relative -m-1 flex w-[calc(100%+8px)] min-w-0 gap-[22px] overflow-x-auto p-1 [scrollbar-width:thin]',
  // The hairline: 1px at the bottom of the content box (not under the 4px gutter).
  'bg-[linear-gradient(var(--eg-border-subtle),var(--eg-border-subtle))] bg-[length:100%_1px] bg-[position:0_100%] bg-no-repeat bg-origin-content [background-clip:content-box]',
)

function TabsList({ className, children, marker = 'glide', ...props }: TabsListProps) {
  const fp = React.useContext(FirstPaintContext)
  if (fp) {
    // Before the script: a radio group drawn as the tab list (each tab carries its own line).
    const { loop: _loop, asChild: _asChild, ref: _ref, ...rest } = props
    return (
      <div role="radiogroup" data-slot="tabs-list" data-tabs-fp-list={fp.uid} className={cn(listClass, className)} {...(rest as React.ComponentProps<'div'>)}>
        {children}
      </div>
    )
  }
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      ref={watchActiveTab}
      className={cn(listClass, className)}
      {...props}
    >
      {children}
      {marker === 'glide' ? (
        <span
          aria-hidden="true"
          data-slot="tabs-marker"
          data-forced-colors="fill"
          className="motion-slide-marker pointer-events-none absolute bottom-1 left-0 h-0.5 w-px rounded-[2px] bg-action-accent opacity-0 group-data-[glide]/tabs-list:opacity-100"
        />
      ) : null}
    </TabsPrimitive.List>
  )
}

const triggerClass = cn(
  'relative inline-flex h-10 shrink-0 items-center justify-center [@media(pointer:coarse)]:h-11 pointer-coarse:min-w-touch gap-[5px] rounded-xs text-base font-medium whitespace-nowrap text-fg-muted',
  'transition-colors duration-(--eg-duration-fast) ease-standard',
  'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-[2px] after:bg-action-accent after:opacity-0 after:content-[""]',
  'state-hover:text-fg-primary state-active:text-fg-primary',
  'state-disabled:pointer-events-none state-disabled:opacity-(--eg-opacity-disabled)',
  '[&_svg]:pointer-events-none [&_svg]:size-icon-md [&_svg]:shrink-0',
)

function TabsTrigger({ className, onFocus, value, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const fp = React.useContext(FirstPaintContext)
  if (fp) {
    // Before the script: a label around a hidden radio. Checked draws the current tab's look; the
    // radio's focus draws the ring on the label. `form` keeps the radio out of any page form.
    const { children, disabled, id } = props
    return (
      <label
        id={id ?? `${fp.uid}-tab-${value}`}
        data-slot="tabs-trigger"
        data-value={value}
        data-disabled={disabled || undefined}
        className={cn(
          triggerClass,
          'cursor-pointer has-checked:text-fg-primary has-checked:after:opacity-100',
          'has-focus-visible:outline-(length:--eg-focus-width) has-focus-visible:outline-offset-(--eg-focus-offset) has-focus-visible:outline-(--eg-focus-ring) has-focus-visible:outline-solid',
          className,
        )}
      >
        <input type="radio" className="sr-only" name={fp.uid} form={`${fp.uid}-none`} value={value} defaultChecked={value === fp.value} disabled={disabled} data-tabs-radio={fp.uid} />
        {children}
      </label>
    )
  }
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-value={value}
      value={value}
      onFocus={(e) => {
        onFocus?.(e)
        revealTab(e.currentTarget)
      }}
      className={cn(
        triggerClass,
        'state-selected:text-fg-primary state-selected:after:opacity-100',
        // The gliding marker draws the chosen tab's line once the list has measured.
        'group-data-[glide]/tabs-list:data-[state=active]:after:opacity-0!',
        className,
      )}
      {...props}
    />
  )
}

/** A count after the label: "Reviews 212". Muted in every state; tabular figures. */
function TabsCount({ className, ...props }: React.ComponentProps<'span'>) {
  return <span data-slot="tabs-count" className={cn('text-sm font-normal text-fg-muted tabular-nums', className)} {...props} />
}

function TabsContent({ className, value, forceMount, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  const fp = React.useContext(FirstPaintContext)
  // Before the script every panel is in the page; this rule hides it unless its radio is checked.
  // The panel element is the same in both forms, so the switch never remounts what is inside it.
  const rule = fp ? `[data-tabs-uid=${q(fp.uid)}]:not(:has(input[data-tabs-radio=${q(fp.uid)}][value=${q(value)}]:checked)) [data-tabs-panel=${q(fp.uid)}][data-value=${q(value)}]{display:none!important}` : null
  return (
    <>
      {rule ? <style data-slot="tabs-first-paint">{rule}</style> : null}
      <TabsPrimitive.Content
        value={value}
        forceMount={fp ? true : forceMount}
        data-value={value}
        data-tabs-panel={fp?.uid}
        aria-labelledby={fp ? `${fp.uid}-tab-${value}` : undefined}
        data-slot="tabs-content"
        className={cn(
          'min-w-0 flex-1',
          // Cross-over: the new panel slides in from the side the choice moved toward (only after a
          // change, never on the first render).
          'group-data-[transition=cross]/tabs:group-data-[dir]/tabs:data-[state=active]:animate-[eg-tip-in_var(--eg-duration-slow)_var(--eg-ease-spring-soft)_both]',
          '[--eg-motion-dy:0px] group-data-[dir=next]/tabs:[--eg-motion-dx:16px] group-data-[dir=prev]/tabs:[--eg-motion-dx:-16px]',
          // The old panel fades out where it was, out of the flow (Radix keeps it until the fade ends).
          'group-data-[transition=cross]/tabs:data-[state=inactive]:pointer-events-none group-data-[transition=cross]/tabs:data-[state=inactive]:absolute group-data-[transition=cross]/tabs:data-[state=inactive]:inset-x-0 group-data-[transition=cross]/tabs:data-[state=inactive]:top-(--tabs-exit-top)',
          'group-data-[transition=cross]/tabs:data-[state=inactive]:animate-[eg-fade-out_var(--eg-duration-fast)_var(--eg-ease-exit)_both]',
          className,
        )}
        {...props}
      />
    </>
  )
}

/** The list's and a tab's look, for tabs drawn as links (a GET form's types before the script). */
const tabsListClass = listClass
const tabsTriggerClass = cn(triggerClass, 'no-underline aria-[current=page]:text-fg-primary aria-[current=page]:after:opacity-100')

export { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent, tabsListClass, tabsTriggerClass }
