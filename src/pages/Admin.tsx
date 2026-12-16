import { useQuery, useQueryClient } from '@tanstack/react-query'

import { AdminApiError, adminApi } from '@/lib/siteApi'

import { Editor } from './admin/Editor'
import { LoginForm } from './admin/LoginForm'

const SESSION_KEY = ['admin', 'session'] as const

export function Component() {
  const queryClient = useQueryClient()
  const session = useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => adminApi.session(),
    retry: false,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const setAuthenticated = (authenticated: boolean) =>
    queryClient.setQueryData(SESSION_KEY, { authenticated })

  return (
    <div className="wrap pb-8 pt-10 md:pt-16">
      <title>Admin · ezTxmMC</title>
      <meta name="robots" content="noindex, nofollow" />

      {session.isPending ? (
        <p className="py-10 text-lg text-muted">Checking your session…</p>
      ) : session.error instanceof AdminApiError && session.error.unreachable ? (
        <div
          role="alert"
          className="max-w-2xl space-y-3 rounded-2xl border border-line bg-surface p-6 sm:p-8"
        >
          <h1 className="text-2xl font-bold">The admin API isn’t reachable.</h1>
          <p className="text-muted">
            Start it with{' '}
            <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em]">
              pnpm api
            </code>{' '}
            and make sure nginx forwards{' '}
            <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em]">/api</code>{' '}
            to it. The public site keeps working without it.
          </p>
          <button type="button" className="btn" onClick={() => void session.refetch()}>
            Try again
          </button>
        </div>
      ) : session.data?.authenticated ? (
        <Editor onSignedOut={() => setAuthenticated(false)} />
      ) : (
        <LoginForm onSignedIn={() => setAuthenticated(true)} />
      )}
    </div>
  )
}
