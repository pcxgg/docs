// Synced from Evergreen (apps/docs/src/components/evergreen/code-block.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * CodeBlock and InlineCode: code in a product (reference `.code`, `code.ic`): a docs article, an
 * install step, a config snippet. Highlighting uses refractor (Prism grammars) colored by the
 * --eg-code-* role tokens, so it follows the mode.
 *
 *   <CodeBlock code={source} lang="java" filename="LicenseCheck.java" />
 *   Run <InlineCode>/kovu setup</InlineCode> in your server.
 *
 * - The block: code-bg, a 1px border-subtle, panel radius. A bar with the file name (mono, type
 *   2xs, text-muted; truncates with the full name in the title) and a Copy button that reads
 *   "Copied" for two seconds. The code: JetBrains Mono, type mono (12.5px / 20px), 14px 16px
 *   padding, tab size 2.
 * - Long lines never wrap and never widen the page: the code scrolls sideways inside the block.
 *   The scrolling area is focusable (keyboard scrolling) and draws its focus ring 2px inside
 *   itself, so the block needs no outer gutter. `maxHeight` scrolls tall code inside too.
 * - Languages: bash, css, java, javascript, json, html, kotlin, php, python, sql, swift, ts, tsx,
 *   yaml, csharp, go, rust, and `text` (plain text, no highlighting: the text/plain part of an
 *   email, a log line). `highlightCode(code, lang)` is the same highlighter for other surfaces
 *   (CodeTabs), so there is one grammar list and one token-to-color map.
 * - InlineCode: mono, type mono, surface-3 with a 1px border-subtle, xs radius, 0 5px padding,
 *   text-secondary. It may break anywhere so a long key never overflows a sentence.
 */
import { useMemo } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { refractor } from 'refractor/core'
import bash from 'refractor/bash'
import clike from 'refractor/clike'
import csharp from 'refractor/csharp'
import css from 'refractor/css'
import go from 'refractor/go'
import java from 'refractor/java'
import javascript from 'refractor/javascript'
import json from 'refractor/json'
import kotlin from 'refractor/kotlin'
import markup from 'refractor/markup'
import markupTemplating from 'refractor/markup-templating'
import php from 'refractor/php'
import python from 'refractor/python'
import rust from 'refractor/rust'
import sql from 'refractor/sql'
import swift from 'refractor/swift'
import tsx from 'refractor/tsx'
import typescript from 'refractor/typescript'
import yaml from 'refractor/yaml'
import docker from 'refractor/docker'
import { CODE_LANG_LABEL, CodeBlockFrame, codeBlockLabels } from './code-block-frame'
import type { CodeBlockLabels, CodeLang } from './code-block-frame'
import { cn } from '../../lib/utils'
import { useLabels } from './labels'

export { CODE_LANG_LABEL, codeBlockLabels } from './code-block-frame'
export type { CodeBlockLabels, CodeLang } from './code-block-frame'

for (const language of [clike, markup, markupTemplating, bash, css, csharp, go, java, javascript, json, kotlin, php, python, rust, sql, swift, typescript, tsx, yaml, docker]) {
  if (!refractor.registered(language.displayName)) refractor.register(language)
}

/** The Prism grammar for each language; null is plain text (no highlighting). */
const GRAMMAR: Record<CodeLang, string | null> = {
  bash: 'bash',
  css: 'css',
  java: 'java',
  javascript: 'javascript',
  json: 'json',
  php: 'php',
  python: 'python',
  sql: 'sql',
  html: 'markup',
  kotlin: 'kotlin',
  swift: 'swift',
  ts: 'typescript',
  tsx: 'tsx',
  yaml: 'yaml',
  dockerfile: 'docker',
  csharp: 'csharp',
  go: 'go',
  rust: 'rust',
  text: null,
}

type HastNode = { type: 'text'; value: string } | { type: 'element'; properties: { className?: string[] }; children: HastNode[] }

function tokenClass(classes: string[] | undefined): string | undefined {
  if (!classes) return undefined
  const c = new Set(classes)
  if (c.has('comment') || c.has('prolog') || c.has('doctype')) return 'text-code-comment italic'
  if (c.has('keyword') || c.has('atrule') || c.has('important') || c.has('selector')) return 'text-code-keyword'
  if (c.has('string') || c.has('attr-value') || c.has('char') || c.has('url')) return 'text-code-string'
  if (c.has('number') || c.has('boolean') || c.has('constant')) return 'text-code-number'
  if (c.has('function') || c.has('tag') || c.has('macro')) return 'text-code-function'
  if (c.has('property') || c.has('attr-name') || c.has('variable') || c.has('parameter') || c.has('key') || c.has('lifetime-annotation')) return 'text-code-property'
  if (c.has('class-name') || c.has('builtin') || c.has('namespace')) return 'text-code-type'
  if (c.has('punctuation') || c.has('operator')) return 'text-code-punct'
  return undefined
}

function toReact(nodes: HastNode[]): ReactNode {
  return nodes.map((node, i) =>
    node.type === 'text' ? (
      node.value
    ) : (
      <span key={i} className={tokenClass(node.properties.className)}>
        {toReact(node.children)}
      </span>
    ),
  )
}

/**
 * Highlights `code` in `lang` as React nodes colored by the --eg-code-* tokens. Plain text (`text`,
 * or a grammar that fails) comes back as the string itself.
 */
export function highlightCode(code: string, lang: CodeLang): ReactNode {
  const grammar = GRAMMAR[lang]
  if (!grammar) return code
  try {
    return toReact(refractor.highlight(code, grammar).children as HastNode[])
  } catch {
    return code
  }
}

export interface CodeBlockProps extends Omit<ComponentProps<'div'>, 'children'> {
  code: string
  lang?: CodeLang
  /** The copy button's word (0.3.5), from your catalog. Default "Copy". */
  copyLabel?: string
  /** Words (English defaults in `codeBlockLabels`). */
  labels?: Partial<CodeBlockLabels>
  /** Shown in the bar; defaults to the language name. */
  filename?: string
  /** Scroll tall code inside, e.g. "320px". */
  maxHeight?: string
  /** Hide the Copy button (output you should not paste). */
  copy?: boolean
}

export function CodeBlock({ code, lang, filename, maxHeight, copy = true, copyLabel, labels, className, ...props }: CodeBlockProps) {
  const words = useLabels("code-block", codeBlockLabels, labels, { copy: copyLabel })
  const text = code.replace(/^\n+|\s+$/g, '')
  const body = useMemo<ReactNode>(() => (lang ? highlightCode(text, lang) : text), [text, lang])
  const name = filename ?? (lang ? CODE_LANG_LABEL[lang] : 'Code')
  return <CodeBlockFrame name={name} text={text} body={body} copy={copy} words={words} maxHeight={maxHeight} className={className} {...props} />
}

export function InlineCode({ className, ...props }: ComponentProps<'code'>) {
  return (
    <code
      data-slot="inline-code"
      className={cn('rounded-xs border border-line-subtle bg-surface-3 px-[5px] font-mono text-mono text-fg-secondary [overflow-wrap:anywhere]', className)}
      {...props}
    />
  )
}
