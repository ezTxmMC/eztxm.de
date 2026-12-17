import { useEffect, useId, useRef, useState } from 'react'

import { Icon } from './Icon'

export interface SelectOption {
  value: string
  label: string
}

interface Props {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  /** Accessible name, also shown as a small prefix when `showLabel` is set. */
  label: string
  className?: string
}

/** A dropdown that matches the site, in place of the browser's own <select>. */
export function Select({ value, onChange, options, label, className = '' }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const [active, setActive] = useState(selected)

  // Close on a click anywhere else.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  function show() {
    setActive(selected)
    setOpen(true)
  }

  function pick(index: number) {
    const option = options[index]
    if (option) onChange(option.value)
    setOpen(false)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return show()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => Math.min(Math.max(i + step, 0), options.length - 1))
    } else if (e.key === 'Home' || e.key === 'End') {
      if (!open) return
      e.preventDefault()
      setActive(e.key === 'Home' ? 0 : options.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (open) pick(active)
      else show()
    } else if (e.key === 'Escape') {
      setOpen(false)
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Type a letter to jump to the next option that starts with it.
      const from = open ? active + 1 : selected + 1
      const letter = e.key.toLowerCase()
      const hit = [...options.slice(from), ...options.slice(0, from)].find((o) =>
        o.label.toLowerCase().startsWith(letter),
      )
      if (hit) {
        const index = options.indexOf(hit)
        if (open) setActive(index)
        else onChange(hit.value)
      }
    }
  }

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className="group inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-line-strong bg-bg/60 px-4 text-[0.95rem] font-medium text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] aria-expanded:border-accent"
      >
        <span className="truncate">{options[selected]?.label}</span>
        <Icon
          name="chevron"
          size={16}
          className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className="pop absolute left-0 z-30 mt-2 max-h-72 min-w-full overflow-y-auto rounded-xl border border-line-strong bg-bg p-1.5 shadow-xl"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o.value === value}
              onMouseEnter={() => setActive(i)}
              onPointerDown={(e) => {
                e.preventDefault()
                pick(i)
              }}
              className={`flex cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-lg px-3 py-2 text-[0.95rem] ${
                i === active ? 'bg-surface-2' : ''
              } ${o.value === value ? 'font-semibold text-fg' : 'text-muted'}`}
            >
              {o.label}
              {o.value === value && (
                <Icon name="check" size={15} className="text-[var(--accent)]" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
