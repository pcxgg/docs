/**
 * The page frame: Evergreen's ReadingLayout (top bar, contents sidebar that becomes a drawer on
 * phones, on-this-page column) with the PCX logo, search, the mode switch and the footer.
 */
import { Link } from '@tanstack/react-router';
import type { CSSProperties, ReactNode } from 'react';
import { SiteFooter } from '~/evergreen/components/evergreen/footer';
import type { ContentsGroup } from '~/evergreen/components/evergreen/layouts/reading';
import { ReadingLayout } from '~/evergreen/components/evergreen/layouts/reading';
import { ModeSwitch } from '~/evergreen/components/evergreen/mode-switch';
import { type PluginInfo, SITE } from '~/site/plugins';
import { SearchButton, SearchProvider } from './search';

export function Logo() {
  return (
    <Link
      to="/"
      activeOptions={{ exact: true }}
      aria-label="PCX Docs home"
      className="inline-flex items-center gap-2.5 text-fg-primary no-underline"
    >
      <img src="/pcx-icon.png" alt="" width={28} height={28} className="size-7 rounded-control" />
      <span className="text-md font-semibold">PCX Docs</span>
    </Link>
  );
}

function Place({ plugin }: { plugin?: PluginInfo }) {
  if (!plugin) return null;
  return (
    <Link
      to="/$plugin"
      params={{ plugin: plugin.id }}
      activeOptions={{ exact: true }}
      className="hidden h-badge items-center min-[480px]:inline-flex gap-1.5 rounded-pill border border-line-subtle bg-surface-1 px-2.5 text-sm text-fg-secondary no-underline"
    >
      <span className="section-marker" aria-hidden="true" />
      {plugin.name}
    </Link>
  );
}

export function Footer({ plugin }: { plugin?: PluginInfo }) {
  const links = [
    ...(plugin?.released && !plugin.premium
      ? [{ label: `${plugin.name} issues`, href: `${SITE.github}/${plugin.repo}/issues` }]
      : []),
    { label: 'Status', href: SITE.status },
    { label: 'More from PCX', href: '/more/kovu' },
    { label: 'GitHub', href: SITE.github },
    { label: 'Donate', href: SITE.donate },
  ];
  return (
    <SiteFooter
      container="full"
      base={<>PCX documentation. Text CC BY 4.0, code samples MIT.</>}
      baseEnd={
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-fg-muted no-underline state-hover:text-fg-primary"
                rel={l.href.startsWith('/') ? undefined : 'noopener noreferrer'}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      }
    />
  );
}

export interface SiteShellProps {
  plugin?: PluginInfo;
  contents?: ContentsGroup[];
  section?: string;
  onThisPage?: ReactNode;
  children: ReactNode;
}

export function SiteShell({ plugin, contents, section, onThisPage, children }: SiteShellProps) {
  return (
    <SearchProvider plugin={plugin?.id}>
      <div
        className="flex min-h-dvh flex-col"
        style={plugin ? ({ '--pcx-section': plugin.accent } as CSSProperties) : undefined}
      >
        <ReadingLayout
          className="flex-1"
          logo={<Logo />}
          place={<Place plugin={plugin} />}
          search={<SearchButton />}
          end={<ModeSwitch variant="menu" />}
          phoneEnd={
            <>
              <SearchButton compact />
              <ModeSwitch variant="menu" />
            </>
          }
          contents={contents}
          section={section}
          onThisPage={onThisPage}
          footer={<Footer plugin={plugin} />}
        >
          {children}
        </ReadingLayout>
      </div>
    </SearchProvider>
  );
}
