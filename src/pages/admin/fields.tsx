import { useId, useState, type ReactNode } from 'react'

import { Icon } from '@/components/Icon'

export const inputClass =
  'min-h-12 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-base text-fg transition-colors placeholder:text-muted/80 hover:border-fg focus-visible:border-accent'

interface FieldProps {
  label: string
  hint?: string
  children: (props: { id: string; describedBy?: string }) => ReactNode
}

export function Field({ label, hint, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[0.95rem] font-semibold">
        {label}
      </label>
      {children({ id, describedBy: hintId })}
      {hint && (
        <p id={hintId} className="text-[0.9rem] text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}

interface TextProps {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  placeholder?: string
  type?: 'text' | 'email' | 'url'
  maxLength?: number
}

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = 'text',
  maxLength,
}: TextProps) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          type={type}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  )
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  rows = 3,
  maxLength,
}: Omit<TextProps, 'type' | 'placeholder'> & { rows?: number }) {
  return (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          value={value}
          rows={rows}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} py-2.5 leading-relaxed`}
        />
      )}
    </Field>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: string
}) {
  const id = useId()
  return (
    <div className="flex min-h-12 items-start gap-3 pt-1.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-5 accent-[var(--accent)]"
      />
      <label htmlFor={id} className="text-base">
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-[0.9rem] text-muted">{hint}</span>}
      </label>
    </div>
  )
}

const toLines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

/**
 * One item per line. Keeps its own text so blank lines survive while you type, and
 * re-syncs when the list changes from outside (for example when a card is moved).
 */
export function LinesInput({
  label,
  value,
  onChange,
  hint,
  rows = 4,
}: {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  hint?: string
  rows?: number
}) {
  const joined = value.join('\n')
  const [text, setText] = useState(joined)
  if (toLines(text).join('\n') !== joined) setText(joined)
  return (
    <TextArea
      label={label}
      hint={hint}
      rows={rows}
      value={text}
      onChange={(next) => {
        setText(next)
        onChange(toLines(next))
      }}
    />
  )
}

const iconButton =
  'grid size-10 place-items-center rounded-lg border border-line-strong text-muted transition-colors hover:border-fg hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:text-muted'

interface ItemCardProps {
  title: string
  index: number
  count: number
  onMove: (by: -1 | 1) => void
  onRemove: () => void
  children: ReactNode
}

/** A list entry with order and remove controls. */
export function ItemCard({ title, index, count, onMove, onRemove, children }: ItemCardProps) {
  return (
    <fieldset className="min-w-0 rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="truncate text-lg font-bold" aria-hidden>
          {title}
        </h3>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            className={iconButton}
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label={`Move ${title} up`}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
          </button>
          <button
            type="button"
            className={iconButton}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
            aria-label={`Move ${title} down`}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className={`${iconButton} hover:!border-danger hover:!text-danger`}
            onClick={onRemove}
            aria-label={`Remove ${title}`}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    </fieldset>
  )
}

export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="btn" onClick={onClick}>
      {children}
    </button>
  )
}

export function Wide({ children }: { children: ReactNode }) {
  return <div className="md:col-span-2">{children}</div>
}
