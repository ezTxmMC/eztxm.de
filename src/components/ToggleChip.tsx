import { Icon } from './Icon'

interface Props {
  pressed: boolean
  onChange: (pressed: boolean) => void
  children: string
}

/** An on/off chip, in place of a browser checkbox. */
export function ToggleChip({ pressed, onChange, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className={[
        'inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-[0.95rem] font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:scale-[0.97]',
        pressed
          ? 'border-accent bg-surface-2 text-fg'
          : 'border-line-strong bg-bg/60 text-muted hover:border-fg hover:text-fg',
      ].join(' ')}
    >
      <span
        aria-hidden
        className={`grid size-4 place-items-center rounded-full border transition-colors duration-200 ${
          pressed
            ? 'border-[var(--accent)] bg-[var(--accent)] text-on-accent'
            : 'border-line-strong'
        }`}
      >
        {pressed && <Icon name="check" size={11} />}
      </span>
      {children}
    </button>
  )
}
