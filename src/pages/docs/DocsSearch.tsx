import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { Icon } from '@/components/Icon'
import { docPath } from '@/content/docs/manifest'
import { loadDocsIndex, searchDocs, type DocEntry } from '@/content/docs/search'

interface Props {
  className?: string
  placeholder?: string
  autoFocus?: boolean
  /** Called after a result was opened, for example to close a menu. */
  onNavigate?: () => void
}

/** Search box for the docs. Press / or Ctrl+K anywhere to jump into it. */
export function DocsSearch({
  className = '',
  placeholder = 'Search the docs',
  autoFocus,
  onNavigate,
}: Props) {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [entries, setEntries] = useState<DocEntry[] | null>(null)

  const hits = useMemo(() => (entries ? searchDocs(entries, query) : []), [entries, query])

  // Read the pages once, the first time the box is used.
  const warm = () => {
    if (!entries) void loadDocsIndex().then(setEntries)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      const typing = target?.matches('input, textarea, select, [contenteditable="true"]')
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        if (!input.current || input.current.offsetParent === null) return
        e.preventDefault()
        input.current.focus()
        input.current.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function go(hit: (typeof hits)[number] | undefined) {
    if (!hit) return
    void navigate(docPath(hit.entry.product, hit.entry.slug))
    setOpen(false)
    setQuery('')
    input.current?.blur()
    onNavigate?.()
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, hits.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(hits[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      input.current?.blur()
    }
  }

  const showList = open && query.trim().length > 0

  return (
    <div className={`relative ${className}`}>
      <label className="relative block">
        <span className="sr-only">Search the docs</span>
        <Icon
          name="search"
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          ref={input}
          type="search"
          value={query}
          autoFocus={autoFocus}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && hits[active] ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => {
            warm()
            setOpen(true)
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-xl border border-line-strong bg-surface pl-9 pr-12 text-[0.95rem] text-fg outline-offset-2 placeholder:text-muted focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-xs text-muted sm:block">
          /
        </kbd>
      </label>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="pop absolute left-0 right-0 z-30 mt-2 max-h-[26rem] min-w-[18rem] overflow-y-auto rounded-xl border border-line-strong bg-bg p-1.5 shadow-xl"
        >
          {!entries && <li className="px-3 py-3 text-sm text-muted">Loading…</li>}
          {entries && hits.length === 0 && (
            <li className="px-3 py-3 text-sm text-muted">Nothing found for “{query.trim()}”.</li>
          )}
          {hits.map((hit, i) => (
            <li
              key={`${hit.entry.product}/${hit.entry.slug}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault()
                go(hit)
              }}
              className={`cursor-pointer rounded-lg px-3 py-2.5 ${i === active ? 'bg-surface-2' : ''}`}
            >
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{hit.entry.title}</span>
                <span className="shrink-0 text-xs text-muted">{hit.entry.productName}</span>
              </p>
              <p className="mt-0.5 line-clamp-2 text-[0.85rem] text-muted">{hit.snippet}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
