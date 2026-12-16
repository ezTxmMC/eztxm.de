import { isValidElement, useRef, useState, type ReactElement, type ReactNode } from 'react'

import { Icon } from './Icon'

const LABELS: Record<string, string> = {
  ts: 'TypeScript',
  typescript: 'TypeScript',
  js: 'JavaScript',
  bash: 'Shell',
  sh: 'Shell',
  shell: 'Shell',
  java: 'Java',
  xml: 'XML',
  json: 'JSON',
  nv: 'Novus',
  kotlin: 'Kotlin',
  bat: 'Batch',
  text: 'Text',
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Clipboard API needs a secure context; fall back for plain HTTP.
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

interface Props {
  children: ReactNode
  /** Language id such as "ts". Read from the highlighted <code> when omitted. */
  lang?: string
}

export function CodeBlock({ children, lang }: Props) {
  const ref = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)

  let language = lang
  if (!language && isValidElement(children)) {
    const cls = (children as ReactElement<{ className?: string }>).props.className ?? ''
    language = /language-([\w-]+)/.exec(cls)?.[1]
  }
  const label = language ? (LABELS[language] ?? language) : undefined

  async function onCopy() {
    const ok = await copyText(ref.current?.innerText.replace(/\n$/, '') ?? '')
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <figure className="not-prose my-0 overflow-hidden rounded-xl border border-line bg-[var(--code-bg)] text-left">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-1.5 text-xs text-muted">
        <span>{label ?? 'Code'}</span>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors hover:bg-surface-2 hover:text-fg"
        >
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Copied' : 'Copy'}
          <span className="sr-only" role="status">
            {copied ? 'Code copied to clipboard' : ''}
          </span>
        </button>
      </figcaption>
      <pre ref={ref} className="code" tabIndex={0}>
        {children}
      </pre>
    </figure>
  )
}
