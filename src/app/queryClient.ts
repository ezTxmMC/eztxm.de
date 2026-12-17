import { QueryClient } from '@tanstack/react-query'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'

import { GitHubError } from '@/lib/github'

const HALF_HOUR = 30 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // GitHub allows 60 unauthenticated requests an hour per IP, so cache hard.
      staleTime: HALF_HOUR,
      gcTime: DAY,
      refetchOnWindowFocus: false,
      // Retrying a rate limit or a 404 only makes it worse.
      retry: (count, error) => !(error instanceof GitHubError) && count < 1,
    },
  },
})

export const persister = createSyncStoragePersister({
  storage: typeof window === 'undefined' ? undefined : window.localStorage,
  key: 'eztxm-query-cache',
})

/** Only public data is cached on the visitor's device. The admin session never is. */
const PERSISTED = new Set(['gh', 'site-config'])

export const persistOptions = {
  persister,
  maxAge: DAY,
  // Bump to drop every visitor's cached shape after a breaking change.
  buster: '4',
  dehydrateOptions: {
    shouldDehydrateQuery: (query: { state: { status: string }; queryKey: readonly unknown[] }) =>
      query.state.status === 'success' && PERSISTED.has(String(query.queryKey[0])),
  },
}
