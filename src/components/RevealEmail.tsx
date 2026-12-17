import { useState, type ReactNode } from 'react'

import { hasContact, openPuzzle, pickPuzzle, type ContactKind } from '@/lib/contact'

import { Icon } from './Icon'

interface Props {
  kind: ContactKind
  /** Class for the revealed address. */
  linkClassName?: string
  /** Class for the button that starts the question. */
  buttonClassName?: string
  /** What the address looks like once shown, for example a bigger heading. */
  render?: (email: string) => ReactNode
  /** Button text. */
  label?: string
}

type Puzzle = NonNullable<ReturnType<typeof pickPuzzle>>

type State =
  | { step: 'idle' }
  | { step: 'asking'; puzzle: Puzzle; error?: string }
  | { step: 'checking'; puzzle: Puzzle }
  | { step: 'shown'; email: string }

/**
 * Shows no address at first. A click asks a small sum, and only a right answer opens the
 * encrypted address, so it is neither in the page nor in the code.
 */
export function RevealEmail({
  kind,
  linkClassName = 'link',
  buttonClassName = 'link inline-flex items-center gap-2',
  render,
  label = 'Show email address',
}: Props) {
  const [state, setState] = useState<State>({ step: 'idle' })
  const [answer, setAnswer] = useState('')

  if (!hasContact(kind)) return null

  function ask(error?: string, previous?: string) {
    const puzzle = pickPuzzle(kind, previous)
    if (!puzzle) return
    setAnswer('')
    setState({ step: 'asking', puzzle, error })
  }

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (state.step !== 'asking' || !answer.trim()) return
    const { puzzle } = state
    setState({ step: 'checking', puzzle })
    const email = await openPuzzle(puzzle, answer)
    if (email) setState({ step: 'shown', email })
    else ask('That is not the right answer. Here is another one.', puzzle.q)
  }

  if (state.step === 'shown') {
    return (
      <a className={linkClassName} href={`mailto:${state.email}`}>
        {render ? render(state.email) : state.email}
      </a>
    )
  }

  if (state.step === 'asking' || state.step === 'checking') {
    const busy = state.step === 'checking'
    const error = state.step === 'asking' ? state.error : undefined
    return (
      <form onSubmit={submit} className="inline-flex flex-wrap items-center gap-2 text-[0.95rem]">
        <label className="flex items-center gap-2">
          <span className="font-mono font-semibold">{state.puzzle.q} =</span>
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            aria-label={`What is ${state.puzzle.q}?`}
            aria-invalid={error ? true : undefined}
            className="w-20 rounded-md border border-line-strong bg-surface px-2 py-1 font-mono text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          />
        </label>
        <button type="submit" disabled={busy || !answer.trim()} className="btn !min-h-9 !px-3">
          {busy ? 'Checking…' : 'Show'}
        </button>
        {error && (
          <span role="alert" className="text-[var(--danger)]">
            {error}
          </span>
        )}
      </form>
    )
  }

  return (
    <button type="button" onClick={() => ask()} className={buttonClassName}>
      <Icon name="mail" size={16} />
      {label}
    </button>
  )
}
