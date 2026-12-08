/**
 * Renders a page's HAST (compiled at build time by build/markdown.ts) with Evergreen's parts:
 * Callout for admonitions, CodeBlockFrame for code, Table for GFM tables, router links for
 * internal links. No Markdown parser or highlighter runs in the browser.
 */
import { Link } from '@tanstack/react-router';
import type { Root } from 'hast';
import { type Components, toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { ComponentProps, ReactNode } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { Callout } from '~/evergreen/components/evergreen/callout';
import { CodeBlockFrame, codeBlockLabels } from '~/evergreen/components/evergreen/code-block-frame';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/evergreen/components/ui/table';

interface CodeProps {
  'data-lang'?: string;
  'data-title'?: string;
  'data-code'?: string;
  children?: ReactNode;
}

function Code(props: CodeProps) {
  const name = props['data-title'] ?? 'Code';
  return (
    <CodeBlockFrame
      name={name}
      text={props['data-code'] ?? ''}
      body={props.children}
      words={codeBlockLabels}
    />
  );
}

interface CalloutProps {
  'data-kind'?: string;
  'data-title'?: string;
  children?: ReactNode;
}

function Admonition(props: CalloutProps) {
  const kind = props['data-kind'];
  const variant = kind === 'caution' || kind === 'danger' ? 'warning' : 'info';
  return (
    <Callout variant={variant} title={props['data-title']} data-kind={kind}>
      {props.children}
    </Callout>
  );
}

function Anchor({ href = '', children, ...rest }: ComponentProps<'a'>) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    const [to = '/', hash] = href.split('#', 2);
    return (
      <Link
        to={to}
        hash={hash}
        className={rest.className}
        aria-label={rest['aria-label']}
        activeOptions={{ exact: true, includeHash: false }}
        activeProps={{ className: rest.className }}
      >
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} {...rest} target={external ? '_blank' : undefined}>
      {children}
    </a>
  );
}

const components = {
  'pcx-code': Code,
  'pcx-callout': Admonition,
  a: Anchor,
  table: ({ children }: ComponentProps<'table'>) => <Table>{children}</Table>,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
} as unknown as Partial<Components>;

export function DocBody({ hast }: { hast: Root }) {
  return toJsxRuntime(hast, { Fragment, jsx, jsxs, components, ignoreInvalidStyle: true });
}
