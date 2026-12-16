import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'

import { CodeBlock } from './CodeBlock'

const NOTE = {
  note: { label: 'Note', bar: 'var(--link)' },
  tip: { label: 'Tip', bar: 'var(--ok)' },
  warning: { label: 'Heads up', bar: 'var(--accent)' },
} as const

/** `<Callout type="warning">…</Callout>` inside MDX. */
export function Callout({
  type = 'note',
  title,
  children,
}: {
  type?: keyof typeof NOTE
  title?: string
  children: ReactNode
}) {
  const kind = NOTE[type]
  return (
    <aside
      className="rounded-xl border border-line bg-surface px-5 py-4 [&>*+*]:mt-2"
      style={{ borderLeft: `4px solid ${kind.bar}` }}
    >
      <p className="font-bold">{title ?? kind.label}</p>
      <div className="text-[0.98rem]">{children}</div>
    </aside>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd>{children}</kbd>
}

export function MdxLink({ href = '', children, ...rest }: ComponentProps<'a'>) {
  // In-site links go through the router; everything else opens a new tab.
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} {...(rest as object)}>
        {children}
      </Link>
    )
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    )
  }
  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  )
}

export function MdxPre(props: ComponentProps<'pre'>) {
  return <CodeBlock>{props.children}</CodeBlock>
}

export function MdxTable(props: ComponentProps<'table'>) {
  return (
    <div className="table-wrap" tabIndex={0} role="group" aria-label="Scrollable table">
      <table {...props} />
    </div>
  )
}
