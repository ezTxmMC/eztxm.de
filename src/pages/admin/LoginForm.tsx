import { useState, type FormEvent } from 'react'

import { AdminApiError, adminApi } from '@/lib/siteApi'

import { Field, inputClass } from './fields'

export function LoginForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy || !password) return
    setBusy(true)
    setError(null)
    try {
      await adminApi.login(password)
      setPassword('')
      onSignedIn()
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 429) {
        const minutes = Math.max(1, Math.ceil((err.retryAfter ?? 900) / 60))
        setError(
          `Too many wrong attempts. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`,
        )
      } else if (err instanceof AdminApiError && err.status === 401) {
        setError('That password is not right.')
      } else if (err instanceof AdminApiError && err.unreachable) {
        setError(
          'The admin API is not reachable. Check that it is running and that nginx proxies /api.',
        )
      } else {
        setError('Signing in failed. Try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_28rem] lg:gap-20">
      <header className="space-y-4">
        <h1 className="text-[clamp(2.75rem,1.4rem+5.5vw,6rem)] font-extrabold leading-[0.95] tracking-tight">
          Admin
        </h1>
        <p className="lede">
          Sign in to edit the teams, projects, links and profile shown on the site.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="space-y-5 self-start rounded-2xl border border-line bg-surface/80 p-6 sm:p-8"
        aria-label="Sign in"
      >
        <Field label="Password">
          {({ id }) => (
            <input
              id={id}
              type="password"
              name="password"
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'login-error' : undefined}
              className={inputClass}
            />
          )}
        </Field>

        {error && (
          <p id="login-error" role="alert" className="font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full justify-center"
          disabled={busy || !password}
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
