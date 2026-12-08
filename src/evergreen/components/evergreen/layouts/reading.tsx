// Synced from Evergreen (apps/docs/src/components/evergreen/layouts/reading.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Document and reading. Anything read top to bottom: docs, help articles, changelogs, status,
 * legal. Typography does the work: the article on the Reading width (up to 900px, 0.3.3), real
 * headings, code, one callout style and tables set inside the column. Navigation sits at the
 * edges and stays quiet.
 *
 * The type step follows the article's own width: 15.5/26 up to 720px of column; from 720px the
 * wide reading step (18/32, headings one step up), so a 900px line stays readable.
 *
 *   ≥ 1152px   top bar 60px · [contents, at least 248, uses the rest] [article to 900px, 56px side
 *              padding] [on this page, at least 216, uses the rest]
 *   ≥ 1024px   the on-this-page list leaves; contents and article remain
 *   < 1024px   56px top bar with a menu button: contents move into a drawer, and a bar under
 *              the top bar names the section and opens "On this page" in place
 *
 * Container queries on the root, so it behaves the same full page and inside a frame. Callouts
 * inside the article are Callout (@evergreen/callout); code is CodeBlock (@evergreen/code-block).
 */
import { useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { Landmark, LayoutDrawer, LayoutIconButton, drawerOpenerProps, useDrawerId } from './layout-primitives'
import { useLabels } from '../labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "layouts/reading"). */
export const readingLabels = {
  openContents: "Open contents",
  onThisPage: "On this page",
  contents: "Contents",
  previousAndNext: "Previous and next",
  previous: "Previous",
  next: "Next",
}
export type ReadingLabels = typeof readingLabels

export interface ContentsGroup {
  title: string
  items: Array<{ label: string; href: string; current?: boolean }>
}

export interface ReadingLayoutProps {
  /** The lockup, 24px (the mark alone below 1024px when space is short). */
  logo: ReactNode
  /** Beside the logo: a pill naming the place ("Docs", "Help center", "Status"). */
  place?: ReactNode
  /** Search, 340px wide at 1024px and up. */
  search?: ReactNode
  /** Right end of the top bar. */
  end?: ReactNode
  /** Right end of the top bar below 1024px, before the menu button (a search icon). */
  phoneEnd?: ReactNode
  /** The contents sidebar. Omit for a single page (status, legal). */
  contents?: ContentsGroup[]
  /** The section the page is in, named in the phone bar ("Licensing"). */
  section?: string
  /** The on-this-page list (OnThisPage). */
  onThisPage?: ReactNode
  /** The compact footer (SiteFooter with only base and baseEnd), under the whole layout. */
  footer?: ReactNode
  /** The article. */
  children: ReactNode
  className?: string
}

export function ReadingLayout({ logo, place, search, end, phoneEnd, contents, section, onThisPage, footer, children, className }: ReadingLayoutProps) {
  const words = useLabels("layouts/reading", readingLabels)
  const [open, setOpen] = useState(false)
  const drawerId = useDrawerId()
  const contentsNav = contents ? <ContentsNav groups={contents} /> : null
  return (
    <div className={cn('relative @container/read flex w-full min-w-0 flex-col bg-surface-canvas text-fg-primary', className)}>
      <Landmark as="header" className="flex h-(--eg-size-header) min-w-0 shrink-0 items-center gap-2.5 border-b border-line-subtle px-3.5 @min-[1024px]/read:h-[60px] @min-[1024px]/read:gap-5 @min-[1024px]/read:px-7">
        <div className="inline-flex shrink-0 items-center">{logo}</div>
        {place ? <div className="shrink-0 @min-[1024px]/read:-ml-2">{place}</div> : null}
        {search ? <div className="ml-3 hidden min-w-0 @min-[1024px]/read:block">{search}</div> : null}
        <span className="flex-1" />
        {end ? <div className="hidden shrink-0 items-center gap-3 @min-[1024px]/read:flex">{end}</div> : null}
        {phoneEnd ? <div className="flex shrink-0 items-center gap-1 @min-[1024px]/read:hidden">{phoneEnd}</div> : null}
        {contents ? (
          <LayoutIconButton label={words.openContents} aria-expanded={open} onClick={() => setOpen(true)} {...drawerOpenerProps(drawerId)} className="@min-[1024px]/read:hidden">
            <Menu aria-hidden="true" />
          </LayoutIconButton>
        ) : null}
      </Landmark>

      {onThisPage ? (
        <details className="group border-b border-line-subtle @min-[1024px]/read:hidden">
          <summary className="flex h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm text-fg-secondary [&::-webkit-details-marker]:hidden outline-offset-[-2px] [outline-width:var(--eg-focus-width)]">
            <span className="min-w-0 truncate">{section}</span>
            <span className="flex-1" />
            <span className="text-fg-muted">{words.onThisPage}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-fg-muted transition-transform duration-(--eg-motion-turn-duration) ease-spring-soft group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          {/* The summary already says "On this page", so the list's own heading is hidden here. */}
          <div className="px-4 pt-1 pb-4 [&_[data-slot=on-this-page-title]]:hidden">{onThisPage}</div>
        </details>
      ) : null}

      {/* The article column is the Reading width plus its side padding; from 1152px the side
          columns take at least 248 and 216 and share what is left, so the article stays centered
          between them on wide screens. */}
      <div
        data-slot="reading-grid"
        className={cn(
          'grid min-w-0 flex-1 grid-cols-1 [--eg-read-col:calc(var(--eg-width-reading)+2*var(--eg-read-pad))] [--eg-read-pad:56px]',
          contents && '@min-[1024px]/read:grid-cols-[248px_minmax(0,1fr)]',
          contents && onThisPage && '@min-[1152px]/read:grid-cols-[minmax(248px,1fr)_minmax(0,var(--eg-read-col))_minmax(216px,1fr)]',
          contents && !onThisPage && '@min-[1152px]/read:grid-cols-[minmax(248px,1fr)_minmax(0,var(--eg-read-col))_minmax(0,1fr)]',
          !contents && onThisPage && '@min-[1152px]/read:grid-cols-[minmax(0,1fr)_minmax(0,var(--eg-read-col))_minmax(216px,1fr)]',
          !contents && !onThisPage && '@min-[1152px]/read:grid-cols-[minmax(0,1fr)_minmax(0,var(--eg-read-col))_minmax(0,1fr)]',
        )}
      >
        {contentsNav ? (
          <div className="hidden border-r border-line-subtle px-3.5 py-6 @min-[1024px]/read:block">
            <div className="ml-auto w-full max-w-[300px]">{contentsNav}</div>
          </div>
        ) : (
          <div aria-hidden="true" className="hidden @min-[1152px]/read:block" />
        )}
        <Landmark as="main" className="min-w-0 px-4 pt-[18px] pb-10 @min-[1024px]/read:px-(--eg-read-pad) @min-[1024px]/read:pt-9 @min-[1024px]/read:pb-14">
          {children}
        </Landmark>
        {onThisPage ? (
          <Landmark as="aside" className="hidden px-5 py-9 @min-[1152px]/read:block">
            <div className="sticky top-6 w-full max-w-[260px]">{onThisPage}</div>
          </Landmark>
        ) : null}
      </div>

      {footer}

      {contentsNav ? (
        <LayoutDrawer open={open} onOpenChange={setOpen} title={words.contents} firstPaintId={drawerId} width={300}>
          <div className="px-3.5 pb-6">{contentsNav}</div>
        </LayoutDrawer>
      ) : null}
    </div>
  )
}

/** The contents sidebar: group headings and page links; the current page is a tinted row. */
export function ContentsNav({ groups, label = 'Contents' }: { groups: ContentsGroup[]; label?: string }) {
  return (
    <nav aria-label={label} className="grid content-start gap-px text-[13.5px]">
      {groups.map((g, gi) => (
        <div key={g.title} className="grid gap-px">
          <p className={cn('m-0 px-2.5 pb-1.5 text-sm font-semibold text-fg-primary', gi > 0 && 'pt-3.5')}>{g.title}</p>
          <ul className="m-0 grid list-none gap-px p-0">
            {g.items.map((i) => (
              <li key={i.href}>
                <a
                  href={i.href}
                  aria-current={i.current ? 'page' : undefined}
                  className={cn(
                    'block rounded-control px-2.5 py-1.5 no-underline pointer-coarse:py-3',
                    i.current ? 'bg-action-selected font-medium text-action-text' : 'text-fg-muted state-hover:bg-surface-hover state-hover:text-fg-primary',
                  )}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/**
 * The article, on the Reading width (up to 900px). Its type follows its own width (a container
 * query), so it is right full page, in a frame and in a split view:
 *
 *   under 720px   15.5px text at 26px leading; h1 26px (32px from 768px of layout), h2 21px, h3 16px
 *   from 720px    the wide reading step: 18px text at 32px leading, h1 36px, h2 24px, h3 18px,
 *                 lede 20px. A 900px line is about 95 characters, past the usual 65 to 75, so
 *                 the larger step and the looser leading keep it readable.
 *
 * h1 in Unbounded (the only display line); h2 and h3 in Instrument Sans; inline code in mono on
 * surface 3; tables at 13.5px (15px at the wide step).
 */
export const READ_WIDE =
  // The wide reading step (--eg-type-read-wide: 18px at 32px) once the column is 720px or wider.
  '@min-[720px]/article:text-read-wide'

export function Article({ className, children, ...props }: ComponentProps<'article'>) {
  return (
    <article data-slot="article" className={cn('@container/article w-full max-w-reading min-w-0', className)} {...props}>
      <div
        className={cn(
          'grid min-w-0 gap-4 text-read text-fg-secondary @min-[720px]/article:gap-5',
          READ_WIDE,
          '[&_h1]:m-0 [&_h1]:font-display [&_h1]:text-[26px] [&_h1]:leading-[1.15] [&_h1]:font-semibold [&_h1]:tracking-(--eg-tracking-display) [&_h1]:text-balance [&_h1]:text-fg-primary @min-[768px]/read:[&_h1]:text-[32px] @min-[720px]/article:[&_h1]:text-3xl',
          '[&_h2]:m-0 [&_h2]:mt-[18px] [&_h2]:text-[21px] [&_h2]:leading-[1.3] [&_h2]:font-semibold [&_h2]:text-fg-primary @min-[720px]/article:[&_h2]:mt-6 @min-[720px]/article:[&_h2]:text-[24px]',
          '[&_h3]:m-0 [&_h3]:mt-1.5 [&_h3]:text-md [&_h3]:font-semibold [&_h3]:text-fg-primary @min-[720px]/article:[&_h3]:text-lg',
          '[&_p]:m-0 [&_:not(pre)>code]:rounded-xs [&_:not(pre)>code]:border [&_:not(pre)>code]:border-line-subtle [&_:not(pre)>code]:bg-surface-3 [&_:not(pre)>code]:px-[5px] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[12.5px] [&_:not(pre)>code]:text-fg-secondary @min-[720px]/article:[&_:not(pre)>code]:text-[14px]',
          '[&_ul]:m-0 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-1 [&_ul]:pl-5',
        )}
      >
        {children}
      </div>
    </article>
  )
}

/** The lede under the title: 17.5px, 20px at the wide reading step. */
export function ArticleLede({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('m-0 text-[17.5px] leading-[1.6] text-fg-secondary @min-[720px]/article:text-[20px]', className)} {...props} />
}

/** Previous and next, as two links. Stacks below 560px. */
export function ArticlePager({ previous, next }: { previous?: { label: string; href: string }; next?: { label: string; href: string } }) {
  const words = useLabels("layouts/reading", readingLabels)
  const cell = 'grid gap-0.5 rounded-control border border-line-subtle px-3.5 py-3 text-base no-underline state-hover:border-line-strong'
  return (
    <nav aria-label={words.previousAndNext} className="mt-[18px] grid grid-cols-1 gap-3.5 @min-[560px]/read:grid-cols-2">
      {previous ? (
        <a href={previous.href} className={cell}>
          <span className="text-xs text-fg-muted">{words.previous}</span>
          <b className="font-medium text-action-text">{previous.label}</b>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a href={next.href} className={cn(cell, 'text-right')}>
          <span className="text-xs text-fg-muted">{words.next}</span>
          <b className="font-medium text-action-text">{next.label}</b>
        </a>
      ) : null}
    </nav>
  )
}
