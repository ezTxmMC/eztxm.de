import { queryOptions, useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query'

import type { AppInfo } from '@/data/apps'
import { TEAMS_ENABLED } from '@/data/site'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import {
  ghFetch,
  isProject,
  orgMembersPath,
  orgPath,
  orgReposPath,
  userPath,
  userReposPath,
  type GitHubMember,
  type GitHubOrg,
  type GitHubUser,
  type Repo,
} from '@/lib/github'
import {
  normalizeGithubRelease,
  pickLatest,
  pickLatestStable,
  type GitHubRelease,
  type Release,
} from '@/lib/releases'

const userReposQuery = queryOptions({
  queryKey: ['gh', 'user-repos'],
  queryFn: ({ signal }) => ghFetch<Repo[]>(userReposPath, signal),
})

const orgReposQuery = (org: string) =>
  queryOptions({
    queryKey: ['gh', 'org-repos', org],
    queryFn: ({ signal }) => ghFetch<Repo[]>(orgReposPath(org), signal),
  })

export interface AllRepos {
  repos: Repo[]
  pending: boolean
  error: Error | null
  refetch: () => void
}

// Defined once so `useQueries` can keep the combined result referentially stable.
function combineRepos(results: UseQueryResult<Repo[], Error>[]): AllRepos {
  const [user, ...orgs] = results
  const seen = new Set<number>()
  const repos: Repo[] = []
  for (const r of results) {
    for (const repo of r.data ?? []) {
      if (seen.has(repo.id) || !isProject(repo)) continue
      seen.add(repo.id)
      repos.push(repo)
    }
  }
  repos.sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))

  // Personal repos are the backbone. A failing organisation just goes missing,
  // unless everything failed.
  const everythingFailed = results.every((r) => r.error)
  return {
    repos,
    pending: results.some((r) => r.isPending) && repos.length === 0,
    error: user?.error ?? (everythingFailed ? (orgs[0]?.error ?? null) : null),
    refetch: () => results.forEach((r) => void r.refetch()),
  }
}

/** Your repos plus those of the browsable teams from the site config, newest push first. */
export function useAllRepos(): AllRepos {
  const { orgs } = useSiteConfig()
  const logins = TEAMS_ENABLED ? orgs.filter((o) => o.browsable).map((o) => o.login) : []
  return useQueries({
    queries: [userReposQuery, ...logins.map(orgReposQuery)],
    combine: combineRepos,
  })
}

export function useGitHubUser() {
  return useQuery({
    queryKey: ['gh', 'user'],
    queryFn: ({ signal }) => ghFetch<GitHubUser>(userPath, signal),
  })
}

export function useOrg(login: string) {
  return useQuery({
    queryKey: ['gh', 'org', login],
    queryFn: ({ signal }) => ghFetch<GitHubOrg>(orgPath(login), signal),
  })
}

export function useOrgRepos(login: string) {
  return useQuery({ ...orgReposQuery(login), select: (repos) => repos.filter(isProject) })
}

export function useOrgMembers(login: string) {
  return useQuery({
    queryKey: ['gh', 'org-members', login],
    queryFn: ({ signal }) => ghFetch<GitHubMember[]>(orgMembersPath(login), signal),
  })
}

/**
 * A product's releases live on GitHub (CORS-enabled), so its page shows the build-time snapshot
 * immediately and swaps in the newest release when it arrives. Without a repo the snapshot is
 * all there is. The query key is shared, so the home page and the product page use one request
 * and one cached answer (30 minutes fresh, kept on the device for a day).
 */
export function useLatestRelease(
  snapshot: Release,
  { product, repo, stable }: { product: string; repo: string | null; stable: boolean },
) {
  return useQuery({
    queryKey: ['gh', 'release', product],
    queryFn: async ({ signal }) => {
      const list = await ghFetch<GitHubRelease[]>(`/repos/${repo}/releases?per_page=15`, signal)
      const latest = stable ? pickLatestStable(list) : pickLatest(list)
      return latest ? normalizeGithubRelease(product, latest) : snapshot
    },
    enabled: repo !== null,
    initialData: snapshot,
    initialDataUpdatedAt: 0,
  })
}

/** The newest release of an app, from its configured GitHub repo. */
export function useAppRelease(app: AppInfo) {
  return useLatestRelease(app.release, {
    product: app.id,
    repo: app.github?.repo ?? null,
    stable: app.github?.stable ?? true,
  })
}
