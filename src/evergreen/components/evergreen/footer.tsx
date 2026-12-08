// Synced from Evergreen (apps/docs/src/components/evergreen/footer.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Footer: the end of a page that is not inside an app shell. Spec: /components/footer.
 *
 * Three variants, all from the reference specimens (`.lfoot`, `.sfoot`) and the products' sites:
 * - SiteFooter with `brand` or `columns` (landing pages): the lockup and one line about the
 *   product, then two to five link columns, then a base row (copyright left; locale, currency or
 *   legal links right).
 * - SiteFooter with only `base` (storefront, docs, status): one row, copyright left, a few links
 *   right. This is the compact footer.
 * - MinimalFooter (focused flows: checkout, sign-in, onboarding): centered legal and help links,
 *   no logo, no columns.
 * Shells (a rail or an icon rail around signed-in work) have no site footer. Version, status and
 * legal links live in the rail's foot or the account menu.
 *
 * Rules built in:
 * - One footer landmark (contentinfo) per page; each link column is a nav named by its title.
 * - Columns: 2 to 5. The footer measures its own width (a container query, so it behaves the same
 *   in a frame): at 1024px and up the brand takes 1.4 parts and each column one part; from 640px
 *   two columns beside each other; under 640px one column. Gaps 32px (24px under 640px).
 * - Links are text-muted, text-primary on hover, the global focus ring on focus. On touch
 *   screens each link is at least 44px tall, so a column stays tappable without looking loose.
 * - The base row wraps: copyright first, the rest on the next line when it does not fit. Long
 *   link labels wrap inside their column; nothing truncates and nothing scrolls sideways.
 * - Padding: 44px top and 28px bottom for the columns (32px and 24px on phones); 18px for the
 *   base row, plus the device's bottom safe area so a phone's home indicator never covers it.
 * - No motion. The footer never animates in, never sticks and never floats: on a short page the
 *   page grows (flex column with min-h-dvh and the main content flex-1) so the footer sits at the
 *   bottom of the viewport.
 *
 * It renders a real <footer> unless a layout is embedded in a docs page (see layout-primitives).
 */
import type { ComponentProps, ReactNode } from 'react'
import { Landmark } from './layouts/landmark'
import { cn } from '../../lib/utils'
import { useLabels } from './labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "footer"). */
export const footerLabels = {
  legalAndHelp: "Legal and help",
}
export type FooterLabels = typeof footerLabels

export interface FooterLink {
  label: string
  href: string
  /** The page you are on: aria-current="page" and text-primary. */
  current?: boolean
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

const linkClass = cn(
  'inline-flex items-center rounded-xs py-[3px] text-fg-muted no-underline [overflow-wrap:anywhere]',
  'transition-colors duration-(--eg-duration-fast) ease-standard motion-reduce:transition-none',
  'state-hover:text-fg-primary state-current:text-fg-primary',
  'pointer-coarse:min-h-touch pointer-coarse:min-w-touch pointer-coarse:justify-center',
)

/** A footer link, for the base row's slots. */
export function FooterLinkItem({ label, href, current, className }: FooterLink & { className?: string }) {
  return (
    <a href={href} aria-current={current ? 'page' : undefined} className={cn(linkClass, className)}>
      {label}
    </a>
  )
}

/** A row of footer links separated by gaps (not dots, so each link keeps its own target). */
export function FooterLinks({ links, label, className }: { links: FooterLink[]; label?: string; className?: string }) {
  const list = (
    <ul className={cn('m-0 flex list-none flex-wrap gap-x-4 gap-y-0 p-0', className)}>
      {links.map((l) => (
        <li key={l.href + l.label}>
          <FooterLinkItem {...l} />
        </li>
      ))}
    </ul>
  )
  return label ? <nav aria-label={label}>{list}</nav> : list
}

export interface SiteFooterProps extends Omit<ComponentProps<'footer'>, 'children'> {
  /** The lockup and one line about the product, as one slot. Omit for the compact footer. */
  brand?: ReactNode
  /** Or as two slots: the lockup (`logo`) and one line under it (`description`). Ignored when `brand` is set. */
  logo?: ReactNode
  description?: ReactNode
  /** Two to five link columns. Omit for the compact footer. */
  columns?: FooterColumn[]
  /** The base row's start: "© 2026 Kovari". */
  base: ReactNode
  /** The base row's end: locale and currency, a theme switch, or legal links (FooterLinks). */
  baseEnd?: ReactNode
  /**
   * The language picker's own place (0.3.7): at the base row's end, before `baseEnd`, kept apart
   * from policy links (a NativeSelect, which posts without a script and is compact at 375).
   */
  language?: ReactNode
  /** The width the content is held to. Default: the Standard width (90% of the window, up to 1600px). */
  container?: 'content' | 'prose' | 'full'
}

const CONTAINER = {
  content: 'max-w-standard',
  prose: 'max-w-(--eg-container-prose)',
  full: 'max-w-none',
} as const

/** The site footer (with brand or columns) or the compact one-row footer (base only). */
export function SiteFooter({ brand: brandSlot, logo, description, columns, base, baseEnd, language, container = 'content', className, ...props }: SiteFooterProps) {
  const brand =
    brandSlot ??
    (logo || description ? (
      <>
        {logo}
        {description ? <p className="m-0 max-w-[36ch] text-fg-muted">{description}</p> : null}
      </>
    ) : null)
  const wide = Boolean(brand) || Boolean(columns?.length)
  const inner = cn('mx-auto w-full min-w-0 px-(--eg-gutter-sm) @min-[640px]/footer:px-(--eg-gutter-md) @min-[1024px]/footer:px-(--eg-gutter-lg)', CONTAINER[container])
  return (
    <Landmark as="footer" data-slot="site-footer" data-variant={wide ? 'site' : 'compact'} className={cn('@container/footer border-t border-line-subtle', className)} {...(props as ComponentProps<'div'>)}>
      {wide ? (
        <div
          className={cn(
            inner,
            'grid grid-cols-1 gap-6 pt-8 pb-6 text-[13.5px] @min-[640px]/footer:grid-cols-2 @min-[640px]/footer:gap-8 @min-[1024px]/footer:pt-11 @min-[1024px]/footer:pb-7',
            columns && columns.length > 0 && '@min-[1024px]/footer:grid-cols-[minmax(0,1.4fr)_repeat(var(--footer-cols),minmax(0,1fr))]',
          )}
          style={{ ['--footer-cols' as string]: String(columns?.length ?? 0) }}
        >
          {brand ? <div className="grid min-w-0 content-start gap-2.5 @min-[640px]/footer:col-span-2 @min-[1024px]/footer:col-span-1">{brand}</div> : null}
          {columns?.map((c) => (
            <nav key={c.title} aria-label={c.title} className="min-w-0">
              <h2 className="m-0 mb-2.5 text-sm font-semibold text-fg-primary">{c.title}</h2>
              <ul className="m-0 grid list-none gap-0 p-0">
                {c.links.map((l) => (
                  <li key={l.href + l.label} className="min-w-0">
                    <FooterLinkItem {...l} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      ) : null}
      <div className={inner}>
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-[18px] pb-[calc(18px+env(safe-area-inset-bottom))] text-sm text-fg-muted',
            wide && 'border-t border-line-subtle',
          )}
        >
          <span className="min-w-0">{base}</span>
          {baseEnd || language ? (
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              {language ? (
                <div data-slot="footer-language" className="flex max-w-full min-w-0 items-center">
                  {language}
                </div>
              ) : null}
              {baseEnd}
            </div>
          ) : null}
        </div>
      </div>
    </Landmark>
  )
}

export interface MinimalFooterProps extends Omit<ComponentProps<'footer'>, 'children'> {
  /** Legal and help links: Terms, Refund policy, Help. */
  links?: FooterLink[]
  /** Free content instead of links (one muted line). */
  children?: ReactNode
}

/** The focused-flow footer: one centered, muted line of legal and help links under a hairline. */
export function MinimalFooter({ links, children, className, ...props }: MinimalFooterProps) {
  const words = useLabels("footer", footerLabels)
  return (
    <Landmark
      as="footer"
      data-slot="minimal-footer"
      className={cn('border-t border-line-subtle px-4 pt-3.5 pb-[calc(14px+env(safe-area-inset-bottom))] text-center text-xs text-fg-muted', className)}
      {...(props as ComponentProps<'div'>)}
    >
      {links ? <FooterLinks links={links} label={words.legalAndHelp} className="justify-center" /> : children}
    </Landmark>
  )
}
