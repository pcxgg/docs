// Synced from Evergreen (apps/docs/src/components/evergreen/code-block-frame.tsx) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * The code block's frame without the highlighter (0.3.6): the bar (name and Copy) and the scrolling
 * code area. CodeBlock fills it with highlighted code; LazyCodeBlock draws it with the plain text
 * while the highlighter loads, so the block never changes size when the colors arrive.
 */
import type { ComponentProps, ReactNode } from 'react'
import { CopyButton } from './copy-button'
import { cn } from '../../lib/utils'
import type { LabelArg } from './labels'

/** The words this file prints, in English. Override them with `LabelsProvider` (id "code-block"). */
export const codeBlockLabels = {
  copy: "Copy",
  code: (p0: LabelArg) => `${p0} code`,
}
export type CodeBlockLabels = typeof codeBlockLabels

export type CodeLang =
  | 'bash'
  | 'css'
  | 'java'
  | 'javascript'
  | 'json'
  | 'html'
  | 'kotlin'
  | 'php'
  | 'python'
  | 'sql'
  | 'swift'
  | 'ts'
  | 'tsx'
  | 'yaml'
  | 'dockerfile'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'text'

/** The name shown in a code bar or tab for each language. */
export const CODE_LANG_LABEL: Record<CodeLang, string> = {
  bash: 'Shell',
  css: 'CSS',
  java: 'Java',
  javascript: 'JavaScript',
  json: 'JSON',
  php: 'PHP',
  python: 'Python',
  sql: 'SQL',
  html: 'HTML',
  kotlin: 'Kotlin',
  swift: 'Swift',
  ts: 'TypeScript',
  tsx: 'TSX',
  yaml: 'YAML',
  dockerfile: 'Dockerfile',
  csharp: 'C#',
  go: 'Go',
  rust: 'Rust',
  text: 'Text',
}

export interface CodeBlockFrameProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the bar says: the file name or the language's name. */
  name: string
  /** The code as text (what Copy copies). */
  text: string
  /** The code as drawn: highlighted nodes, or the text. */
  body: ReactNode
  copy?: boolean
  words: CodeBlockLabels
  maxHeight?: string
}

export function CodeBlockFrame({ name, text, body, copy = true, words, maxHeight, className, ...props }: CodeBlockFrameProps) {
  return (
    <div data-slot="code-block" className={cn('w-full min-w-0 rounded-panel border border-line-subtle bg-code-bg', className)} {...props}>
      <div className="flex min-h-10 min-w-0 items-center justify-between gap-3 border-b border-line-subtle py-1 pr-1 pl-3.5">
        <span className="min-w-0 truncate font-mono text-2xs text-fg-muted" title={name}>
          {name}
        </span>
        {copy ? <CopyButton value={text} label={words.copy} variant="ghost" size="sm" /> : null}
      </div>
      <pre
        tabIndex={0}
        // A focusable, named scroll area: aria-label needs a role on a <pre>. A group, not a
        // region: a page of code samples is not a page of landmarks (and many blocks share a name).
        role="group"
        aria-label={words.code(name)}
        className="m-0 overflow-auto rounded-b-panel px-4 py-3.5 font-mono text-mono text-code-fg [font-variant-ligatures:none] [scrollbar-width:thin] state-focus:outline-offset-[-2px]"
        style={{ maxHeight, tabSize: 2 }}
      >
        <code>{body}</code>
      </pre>
    </div>
  )
}
